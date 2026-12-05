"""JSON shapes of the API (pydantic). Field names follow the locked contract."""

from pydantic import BaseModel


class Product(BaseModel):
    id: str
    name: str
    category: str
    grade: str
    battery: int | None
    price: int
    stock: int
    description: str
    image: str | None
    image_url: str | None
    sold_out: bool


def product_from_row(row) -> Product:
    data = dict(row._mapping)
    image = data["image"]
    return Product(**data, image_url=f"/{image}" if image else None, sold_out=data["stock"] == 0)
