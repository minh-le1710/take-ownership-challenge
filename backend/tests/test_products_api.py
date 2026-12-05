def ids(res):
    assert res.status_code == 200, res.text
    return [p["id"] for p in res.json()]


def test_search_by_name_ignores_case(client):
    assert ids(client.get("/api/products", params={"q": "macbook"})) == ["d01"]
    assert ids(client.get("/api/products", params={"q": "IPHONE"})) == ["d04"]


def test_search_folds_vietnamese_letters(client):
    assert ids(client.get("/api/products", params={"q": "THẾ HỆ"})) == ["d07", "d10"]
    assert ids(client.get("/api/products", params={"q": "sạc"})) == ["d09"]


def test_search_treats_like_wildcards_as_text(client):
    assert ids(client.get("/api/products", params={"q": "%"})) == []
    assert ids(client.get("/api/products", params={"q": "_"})) == []


def test_blank_search_returns_everything(client):
    assert len(ids(client.get("/api/products", params={"q": "  "}))) == 10


def test_filter_by_category(client):
    assert ids(client.get("/api/products", params={"category": "dien-thoai"})) == ["d04", "d05", "d06"]
    assert ids(client.get("/api/products", params={"category": "phu-kien"})) == ["d09", "d10"]


def test_filter_by_grade(client):
    assert ids(client.get("/api/products", params={"grade": "Parts"})) == ["d06"]
    assert ids(client.get("/api/products", params={"grade": "A"})) == ["d01", "d04", "d07", "d09"]


def test_filters_combine(client):
    params = {"q": "pro", "category": "dien-thoai", "grade": "A"}
    assert ids(client.get("/api/products", params=params)) == ["d04"]


def test_unknown_filter_values_are_rejected(client):
    assert client.get("/api/products", params={"category": "car"}).status_code == 422
    assert client.get("/api/products", params={"grade": "D"}).status_code == 422


def test_sold_out_means_stock_zero(client):
    sold_out = [p["id"] for p in client.get("/api/products").json() if p["sold_out"]]
    assert sold_out == ["d03", "d08"]


def test_product_detail(client):
    res = client.get("/api/products/d09")
    assert res.status_code == 200
    body = res.json()
    assert body["name"] == "Sạc USB-C 20 W"
    assert body["battery"] is None
    assert body["image_url"] == "/images/usb-c-charger-20w.jpg"


def test_product_detail_not_found(client):
    res = client.get("/api/products/nope")
    assert res.status_code == 404
    assert res.json() == {"detail": "Not found"}


def test_meta(client):
    body = client.get("/api/meta").json()
    assert [c["slug"] for c in body["categories"]] == ["laptop", "dien-thoai", "may-tinh-bang", "phu-kien"]
    assert [g["code"] for g in body["grades"]] == ["A", "B", "C", "Parts"]
    assert body["statuses"] == ["new", "shipping", "completed", "cancelled"]
    assert len(body["images"]) == 10
    assert "images/pixel-6.jpg" in body["images"]
