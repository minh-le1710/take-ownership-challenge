import json

from app.db import SEED_FILE


def test_health(client):
    assert client.get("/api/health").json() == {"status": "ok"}


def test_new_database_has_the_seed_products(client):
    seed = json.loads(SEED_FILE.read_text(encoding="utf-8"))["products"]
    got = client.get("/api/products").json()
    assert len(got) == 10
    for want, have in zip(seed, got):
        for field in ("id", "name", "category", "grade", "battery", "price", "stock", "image"):
            assert have[field] == want[field]
    assert got[2]["sold_out"] is True  # d03 has stock 0
    assert got[0]["image_url"] == "/images/macbook-air-m1.jpg"


def test_images_are_served(client):
    res = client.get("/images/macbook-air-m1.jpg")
    assert res.status_code == 200
    assert res.headers["content-type"] == "image/jpeg"
