"""Cart quote and order placement, including the stock rules (criterion 3, 4)."""


def quote(client, lines):
    return client.post("/api/cart/quote", json={"lines": lines})


def test_quote_charges_shipping_under_threshold(client):
    res = quote(client, [{"product_id": "d09", "quantity": 2}])  # 190_000 * 2
    assert res.status_code == 200, res.text
    body = res.json()
    assert body["subtotal"] == 380_000
    assert body["shipping_fee"] == 30_000
    assert body["total"] == 410_000
    assert body["can_order"] is True


def test_quote_free_shipping_over_threshold(client):
    res = quote(client, [{"product_id": "d05", "quantity": 1}])  # 4_900_000
    body = res.json()
    assert body["shipping_fee"] == 0
    assert body["total"] == 4_900_000


def test_quote_merges_duplicate_lines(client):
    res = quote(client, [{"product_id": "d09", "quantity": 1}, {"product_id": "d09", "quantity": 2}])
    body = res.json()
    assert len(body["lines"]) == 1
    assert body["lines"][0]["quantity"] == 3


def test_quote_flags_sold_out_and_blocks_order(client):
    res = quote(client, [{"product_id": "d03", "quantity": 1}])  # stock 0
    body = res.json()
    assert body["lines"][0]["error"] == "sold_out"
    assert body["can_order"] is False


def test_quote_flags_over_stock(client):
    res = quote(client, [{"product_id": "d06", "quantity": 99}])  # stock 2
    body = res.json()
    assert body["lines"][0]["error"] == "over_stock"
    assert body["can_order"] is False


def test_empty_cart_cannot_order(client):
    body = quote(client, []).json()
    assert body["can_order"] is False


CUSTOMER = {"name": "Nguyễn Văn A", "phone": "0901234567", "email": "a@example.com", "address": "12 Lê Lợi"}


def test_place_order_lowers_stock_and_returns_code(client):
    before = client.get("/api/products/d09").json()["stock"]
    res = client.post("/api/orders", json={"customer": CUSTOMER, "lines": [{"product_id": "d09", "quantity": 2}]})
    assert res.status_code == 201, res.text
    order = res.json()
    assert order["code"] == "TO-000001"
    assert order["status"] == "new"
    assert order["total"] == 410_000
    after = client.get("/api/products/d09").json()["stock"]
    assert after == before - 2


def test_order_code_increments(client):
    client.post("/api/orders", json={"customer": CUSTOMER, "lines": [{"product_id": "d09", "quantity": 1}]})
    res = client.post("/api/orders", json={"customer": CUSTOMER, "lines": [{"product_id": "d10", "quantity": 1}]})
    assert res.json()["code"] == "TO-000002"


def test_order_refuses_sold_out_and_saves_nothing(client):
    res = client.post("/api/orders", json={"customer": CUSTOMER, "lines": [{"product_id": "d03", "quantity": 1}]})
    assert res.status_code == 409
    assert res.json()["detail"]["code"] == "sold_out"
    assert client.get("/api/admin/orders").json() == []


def test_order_refuses_over_stock_and_keeps_stock(client):
    res = client.post("/api/orders", json={"customer": CUSTOMER, "lines": [{"product_id": "d06", "quantity": 99}]})
    assert res.status_code == 409
    assert res.json()["detail"]["code"] == "over_stock"
    assert client.get("/api/products/d06").json()["stock"] == 2


def test_order_refuses_empty_field(client):
    bad = {**CUSTOMER, "phone": "   "}
    res = client.post("/api/orders", json={"customer": bad, "lines": [{"product_id": "d09", "quantity": 1}]})
    assert res.status_code == 422
    assert client.get("/api/admin/orders").json() == []


def test_order_requires_at_least_one_line(client):
    res = client.post("/api/orders", json={"customer": CUSTOMER, "lines": []})
    assert res.status_code == 422


def test_get_order_by_code(client):
    client.post("/api/orders", json={"customer": CUSTOMER, "lines": [{"product_id": "d09", "quantity": 1}]})
    res = client.get("/api/orders/TO-000001")
    assert res.status_code == 200
    assert res.json()["customer"]["name"] == "Nguyễn Văn A"


def test_get_order_not_found(client):
    assert client.get("/api/orders/TO-999999").status_code == 404


def test_quote_with_only_bad_lines_charges_nothing(client):
    body = quote(client, [{"product_id": "d06", "quantity": 99}, {"product_id": "d03", "quantity": 1}]).json()
    assert (body["subtotal"], body["shipping_fee"], body["total"]) == (0, 0, 0)
    assert body["can_order"] is False


def test_quote_totals_skip_bad_lines(client):
    # One valid charger line (190.000) and one over-stock line: totals count only the valid line.
    body = quote(client, [{"product_id": "d09", "quantity": 1}, {"product_id": "d06", "quantity": 99}]).json()
    assert body["subtotal"] == 190_000
    assert body["shipping_fee"] == 30_000
    assert body["total"] == 220_000
    assert body["can_order"] is False
