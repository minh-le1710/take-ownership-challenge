"""Admin: create and update products, list orders."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import Engine, select

from ..db import IMAGES_DIR, get_engine
from ..models import order_lines, orders, products
from ..schemas import Customer, Order, OrderLineOut, Product, ProductInput, product_from_row

router = APIRouter(prefix="/api/admin")


def _available_images() -> set[str]:
    return {f"images/{p.name}" for p in IMAGES_DIR.glob("*.jpg")}


def _validate_product(body: ProductInput) -> None:
    """BR-2 battery rule and image check. Returns nothing; raises 422 on a bad body."""
    errors = []
    if body.category == "phu-kien":
        if body.battery is not None:
            errors.append({"loc": ["body", "battery"], "msg": "accessories have no battery"})
    else:
        if body.battery is None:
            errors.append({"loc": ["body", "battery"], "msg": "battery required for this category"})
    if body.image is not None and body.image not in _available_images():
        errors.append({"loc": ["body", "image"], "msg": "unknown image"})
    if errors:
        raise HTTPException(status_code=422, detail=errors)


def _next_product_id(conn) -> str:
    rows = conn.execute(select(products.c.id)).all()
    nums = [int(r[0][1:]) for r in rows if r[0][1:].isdigit()]
    return f"d{(max(nums) + 1) if nums else 1:02d}"


@router.post("/products", status_code=201)
def create_product(body: ProductInput, engine: Engine = Depends(get_engine)) -> Product:
    _validate_product(body)
    with engine.begin() as conn:
        new_id = _next_product_id(conn)
        conn.execute(products.insert().values(id=new_id, **body.model_dump()))
        row = conn.execute(select(products).where(products.c.id == new_id)).first()
    return product_from_row(row)


@router.put("/products/{product_id}")
def update_product(product_id: str, body: ProductInput, engine: Engine = Depends(get_engine)) -> Product:
    _validate_product(body)
    with engine.begin() as conn:
        exists = conn.execute(select(products.c.id).where(products.c.id == product_id)).first()
        if exists is None:
            raise HTTPException(status_code=404, detail="Not found")
        conn.execute(products.update().where(products.c.id == product_id).values(**body.model_dump()))
        row = conn.execute(select(products).where(products.c.id == product_id)).first()
    return product_from_row(row)


@router.get("/orders")
def list_orders(engine: Engine = Depends(get_engine)) -> list[Order]:
    with engine.connect() as conn:
        order_rows = conn.execute(select(orders).order_by(orders.c.id.desc())).all()
        line_rows = conn.execute(select(order_lines).order_by(order_lines.c.id)).all()
    lines_by_order: dict[int, list[OrderLineOut]] = {}
    for r in line_rows:
        lm = dict(r._mapping)
        lines_by_order.setdefault(lm["order_id"], []).append(
            OrderLineOut(
                product_id=lm["product_id"],
                product_name=lm["product_name"],
                quantity=lm["quantity"],
                unit_price=lm["unit_price"],
                line_total=lm["unit_price"] * lm["quantity"],
            )
        )
    result = []
    for r in order_rows:
        o = dict(r._mapping)
        result.append(
            Order(
                code=o["code"],
                customer=Customer(
                    name=o["customer_name"], phone=o["customer_phone"],
                    email=o["customer_email"], address=o["customer_address"],
                ),
                lines=lines_by_order.get(o["id"], []),
                subtotal=o["subtotal"],
                shipping_fee=o["shipping_fee"],
                total=o["total"],
                status=o["status"],
                created_at=o["created_at"],
            )
        )
    return result
