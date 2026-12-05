"""Extras: sort, order status with stock return, overview, order lookup by phone, product delete."""

CUSTOMER = {"name": "Nguyễn Văn A", "phone": "0901234567", "email": "a@example.com", "address": "12 Lê Lợi"}


def place(client, lines, customer=CUSTOMER):
    res = client.post("/api/orders", json={"customer": customer, "lines": lines})
    assert res.status_code == 201, res.text
    return res.json()


def stock(client, product_id):
    return client.get(f"/api/products/{product_id}").json()["stock"]


def set_status(client, code, status):
    return client.patch(f"/api/admin/orders/{code}", json={"status": status})


# Sort


def test_sort_by_price(client):
    asc = [p["price"] for p in client.get("/api/products", params={"sort": "price_asc"}).json()]
    assert asc == sorted(asc)
    desc = [p["price"] for p in client.get("/api/products", params={"sort": "price_desc"}).json()]
    assert desc == sorted(desc, reverse=True)


def test_sort_by_battery_puts_accessories_last(client):
    ids = [p["id"] for p in client.get("/api/products", params={"sort": "battery_desc"}).json()]
    assert ids[0] == "d07"  # 95 %
    assert ids[-2:] == ["d09", "d10"]  # no battery
    ids = [p["id"] for p in client.get("/api/products", params={"sort": "battery_asc"}).json()]
    assert ids[0] == "d06"  # 61 %
    assert ids[-2:] == ["d09", "d10"]


def test_sort_combines_with_filters(client):
    res = client.get("/api/products", params={"category": "dien-thoai", "sort": "price_asc"})
    assert [p["id"] for p in res.json()] == ["d06", "d05", "d04"]


def test_unknown_sort_is_rejected(client):
    assert client.get("/api/products", params={"sort": "name"}).status_code == 422


# Filters: battery, price range, in stock


def ids(client, **params):
    res = client.get("/api/products", params=params)
    assert res.status_code == 200, res.text
    return [p["id"] for p in res.json()]


def test_battery_min_leaves_out_accessories(client):
    assert ids(client, battery_min=88) == ["d01", "d04", "d07", "d08"]
    assert "d09" not in ids(client, battery_min=0)


def test_price_range(client):
    assert ids(client, price_min=5_000_000, price_max=9_000_000) == ["d02", "d03", "d07"]
    assert ids(client, price_max=200_000) == ["d09"]


def test_in_stock_hides_sold_out(client):
    found = ids(client, in_stock="true")
    assert len(found) == 8
    assert "d03" not in found and "d08" not in found


def test_filters_and_sort_combine(client):
    assert ids(client, in_stock="true", category="may-tinh-bang", sort="price_desc") == ["d07"]


def test_bad_filter_values_are_rejected(client):
    assert client.get("/api/products", params={"battery_min": 101}).status_code == 422
    assert client.get("/api/products", params={"price_min": -1}).status_code == 422
    assert client.get("/api/products", params={"in_stock": "maybe"}).status_code == 422


# Order status


def test_status_change(client):
    order = place(client, [{"product_id": "d09", "quantity": 1}])
    res = set_status(client, order["code"], "shipping")
    assert res.status_code == 200
    assert res.json()["status"] == "shipping"


def test_cancel_returns_items_to_stock(client):
    order = place(client, [{"product_id": "d09", "quantity": 3}, {"product_id": "d06", "quantity": 2}])
    assert (stock(client, "d09"), stock(client, "d06")) == (27, 0)
    assert set_status(client, order["code"], "cancelled").status_code == 200
    assert (stock(client, "d09"), stock(client, "d06")) == (30, 2)


def test_cancel_twice_returns_stock_once(client):
    order = place(client, [{"product_id": "d09", "quantity": 3}])
    set_status(client, order["code"], "cancelled")
    set_status(client, order["code"], "cancelled")
    assert stock(client, "d09") == 30


def test_cancelled_order_cannot_reopen(client):
    order = place(client, [{"product_id": "d09", "quantity": 1}])
    set_status(client, order["code"], "cancelled")
    res = set_status(client, order["code"], "new")
    assert res.status_code == 409
    assert res.json()["detail"]["code"] == "invalid_transition"


def test_completed_order_cannot_move_back(client):
    order = place(client, [{"product_id": "d09", "quantity": 2}])
    set_status(client, order["code"], "completed")
    for status in ("shipping", "cancelled"):
        res = set_status(client, order["code"], status)
        assert res.status_code == 409
        assert res.json()["detail"]["code"] == "invalid_transition"
    assert stock(client, "d09") == 28  # a refused cancel returns nothing


def test_shipping_order_can_still_be_cancelled(client):
    order = place(client, [{"product_id": "d09", "quantity": 2}])
    set_status(client, order["code"], "shipping")
    assert set_status(client, order["code"], "cancelled").status_code == 200
    assert stock(client, "d09") == 30


def test_old_put_status_route_still_works(client):
    order = place(client, [{"product_id": "d09", "quantity": 1}])
    res = client.put(f"/api/admin/orders/{order['code']}/status", json={"status": "shipping"})
    assert res.status_code == 200
    assert res.json()["status"] == "shipping"


def test_status_change_errors(client):
    assert set_status(client, "TO-999999", "shipping").status_code == 404
    order = place(client, [{"product_id": "d09", "quantity": 1}])
    assert set_status(client, order["code"], "lost").status_code == 422


# Overview


def test_overview_empty_shop(client):
    body = client.get("/api/admin/overview").json()
    assert body["revenue"] == 0
    assert body["order_count"] == 0
    assert body["new_orders"] == 0
    assert (body["on_sale"], body["sold_out"], body["total_stock"]) == (8, 2, 65)
    # stock <= 3, sold out included: d03 (0), d08 (0), d06 (2), d04 (3)
    assert [p["id"] for p in body["low_stock"]] == ["d03", "d08", "d06", "d04"]
    assert body["low_stock_count"] == 4


def test_overview_counts_follow_orders(client):
    first = place(client, [{"product_id": "d06", "quantity": 2}])  # d06 now sold out
    place(client, [{"product_id": "d09", "quantity": 1}])
    set_status(client, first["code"], "shipping")
    body = client.get("/api/admin/overview").json()
    assert body["new_orders"] == 1
    assert (body["on_sale"], body["sold_out"], body["total_stock"]) == (7, 3, 62)


def test_low_stock_endpoint(client):
    res = client.get("/api/admin/products/low-stock")
    assert [p["id"] for p in res.json()] == ["d03", "d08", "d06", "d04"]
    assert [p["id"] for p in client.get("/api/admin/products/low-stock", params={"max": 0}).json()] == ["d03", "d08"]
    assert client.get("/api/admin/products/low-stock", params={"max": -1}).status_code == 422


def test_overview_revenue_skips_cancelled_and_includes_shipping(client):
    place(client, [{"product_id": "d09", "quantity": 1}])  # 190.000 + 30.000 ship
    cancelled = place(client, [{"product_id": "d10", "quantity": 1}])  # 2.900.000, free ship
    set_status(client, cancelled["code"], "cancelled")
    body = client.get("/api/admin/overview").json()
    assert body["revenue"] == 220_000
    assert body["order_count"] == 2


# Order lookup by phone


def test_lookup_by_phone_newest_first(client):
    first = place(client, [{"product_id": "d09", "quantity": 1}])
    place(client, [{"product_id": "d10", "quantity": 1}], {**CUSTOMER, "phone": "0911111111"})
    second = place(client, [{"product_id": "d05", "quantity": 1}])
    res = client.get("/api/orders", params={"phone": " 0901234567 "})
    assert res.status_code == 200
    assert [o["code"] for o in res.json()] == [second["code"], first["code"]]
    assert res.json()[0]["status"] == "new"


def test_lookup_unknown_phone_is_empty(client):
    assert client.get("/api/orders", params={"phone": "0999999999"}).json() == []


def test_lookup_needs_a_phone(client):
    assert client.get("/api/orders").status_code == 422
    assert client.get("/api/orders", params={"phone": "  "}).status_code == 422


def test_lookup_route_by_phone(client):
    first = place(client, [{"product_id": "d09", "quantity": 1}])
    place(client, [{"product_id": "d10", "quantity": 1}], {**CUSTOMER, "phone": "0911111111"})
    second = place(client, [{"product_id": "d05", "quantity": 1}])
    res = client.get("/api/orders/lookup", params={"phone": "0901234567"})
    assert res.status_code == 200
    assert [o["code"] for o in res.json()] == [second["code"], first["code"]]
    assert client.get("/api/orders/lookup", params={"phone": "0999999999"}).json() == []


def test_lookup_route_checks_phone_format(client):
    for bad in ("", "090123456", "09012345678", "1901234567", "09012a4567"):
        assert client.get("/api/orders/lookup", params={"phone": bad}).status_code == 422, bad
    assert client.get("/api/orders/lookup").status_code == 422


# Delete product


def test_delete_product(client):
    assert client.delete("/api/admin/products/d10").status_code == 204
    assert client.get("/api/products/d10").status_code == 404
    assert len(client.get("/api/products").json()) == 9


def test_delete_missing_product(client):
    assert client.delete("/api/admin/products/nope").status_code == 404


def test_ordered_product_cannot_be_deleted(client):
    place(client, [{"product_id": "d10", "quantity": 1}])
    res = client.delete("/api/admin/products/d10")
    assert res.status_code == 409
    assert res.json()["detail"] == {"code": "has_orders", "product_id": "d10", "available": 6}
    assert client.get("/api/products/d10").status_code == 200
