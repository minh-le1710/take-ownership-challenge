"""Admin product create/update (BR-2 battery rule) and order listing (criterion 5)."""

LAPTOP = {
    "name": "Framework Laptop 13",
    "category": "laptop",
    "grade": "B",
    "battery": 90,
    "price": 11000000,
    "stock": 3,
    "description": "Core i5, 16 GB RAM.",
    "image": None,
}


def test_create_product_gets_next_id(client):
    res = client.post("/api/admin/products", json=LAPTOP)
    assert res.status_code == 201, res.text
    assert res.json()["id"] == "d11"
    assert client.get("/api/products/d11").status_code == 200


def test_create_product_reuses_seed_image(client):
    body = {**LAPTOP, "image": "images/pixel-6.jpg"}
    res = client.post("/api/admin/products", json=body)
    assert res.status_code == 201
    assert res.json()["image_url"] == "/images/pixel-6.jpg"


def test_create_product_rejects_unknown_image(client):
    res = client.post("/api/admin/products", json={**LAPTOP, "image": "images/nope.jpg"})
    assert res.status_code == 422


def test_laptop_requires_battery(client):
    res = client.post("/api/admin/products", json={**LAPTOP, "battery": None})
    assert res.status_code == 422


def test_accessory_must_have_no_battery(client):
    body = {**LAPTOP, "category": "phu-kien", "battery": 80}
    assert client.post("/api/admin/products", json=body).status_code == 422


def test_accessory_without_battery_is_ok(client):
    body = {**LAPTOP, "category": "phu-kien", "battery": None, "name": "Ốp lưng"}
    assert client.post("/api/admin/products", json=body).status_code == 201


def test_create_rejects_empty_name(client):
    assert client.post("/api/admin/products", json={**LAPTOP, "name": "  "}).status_code == 422


def test_create_rejects_negative_price(client):
    assert client.post("/api/admin/products", json={**LAPTOP, "price": -1}).status_code == 422


def test_update_product(client):
    res = client.put("/api/admin/products/d01", json={**LAPTOP, "name": "MacBook Air M1 (đã sửa)", "price": 15000000})
    assert res.status_code == 200
    assert client.get("/api/products/d01").json()["name"] == "MacBook Air M1 (đã sửa)"


def test_update_missing_product(client):
    assert client.put("/api/admin/products/nope", json=LAPTOP).status_code == 404


def test_admin_orders_newest_first(client):
    customer = {"name": "A", "phone": "0901234567", "email": "a@b.com", "address": "x"}
    client.post("/api/orders", json={"customer": customer, "lines": [{"product_id": "d09", "quantity": 1}]})
    client.post("/api/orders", json={"customer": customer, "lines": [{"product_id": "d10", "quantity": 1}]})
    codes = [o["code"] for o in client.get("/api/admin/orders").json()]
    assert codes == ["TO-000002", "TO-000001"]
