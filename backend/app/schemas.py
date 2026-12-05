"""JSON shapes of the API (pydantic). Field names follow the locked contract."""

from typing import Literal

from pydantic import BaseModel, Field, field_validator

CategoryCode = Literal["laptop", "dien-thoai", "may-tinh-bang", "phu-kien"]
GradeCode = Literal["A", "B", "C", "Parts"]
StatusCode = Literal["new", "shipping", "completed", "cancelled"]
STATUSES: list[str] = ["new", "shipping", "completed", "cancelled"]
ProductSort = Literal["price_asc", "price_desc", "battery_asc", "battery_desc"]


class Category(BaseModel):
    slug: str
    name: str


class Grade(BaseModel):
    code: str
    name: str


class Meta(BaseModel):
    categories: list[Category]
    grades: list[Grade]
    statuses: list[str]
    images: list[str]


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


class ProductInput(BaseModel):
    """Admin create/update body. Battery rule (BR-2) and image check happen in the route."""

    name: str
    category: CategoryCode
    grade: GradeCode
    battery: int | None = None
    price: int = Field(ge=0)
    stock: int = Field(ge=0)
    description: str = ""
    image: str | None = None

    @field_validator("name")
    @classmethod
    def name_not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("name must not be empty")
        return v

    @field_validator("battery")
    @classmethod
    def battery_range(cls, v: int | None) -> int | None:
        if v is not None and not (0 <= v <= 100):
            raise ValueError("battery must be between 0 and 100")
        return v


class Customer(BaseModel):
    name: str
    phone: str
    email: str
    address: str


class CartLineInput(BaseModel):
    product_id: str
    quantity: int = Field(ge=1)


class QuoteRequest(BaseModel):
    lines: list[CartLineInput] = []


class OrderRequest(BaseModel):
    customer: Customer
    lines: list[CartLineInput] = Field(min_length=1)


class QuoteLine(BaseModel):
    product_id: str
    name: str | None
    image_url: str | None
    unit_price: int | None
    quantity: int
    line_total: int
    stock: int
    error: str | None


class Quote(BaseModel):
    lines: list[QuoteLine]
    subtotal: int
    shipping_fee: int
    total: int
    can_order: bool


class OrderLineOut(BaseModel):
    product_id: str
    product_name: str
    quantity: int
    unit_price: int
    line_total: int


class Order(BaseModel):
    code: str
    customer: Customer
    lines: list[OrderLineOut]
    subtotal: int
    shipping_fee: int
    total: int
    status: str
    created_at: str


class StatusUpdate(BaseModel):
    status: StatusCode


class Overview(BaseModel):
    on_sale: int
    sold_out: int
    total_stock: int
    new_orders: int
    revenue: int
    order_count: int
    low_stock_count: int
    low_stock: list[Product]
