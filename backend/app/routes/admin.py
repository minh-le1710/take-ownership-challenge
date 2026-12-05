"""Admin: create, update and delete products; list orders, change their status; overview numbers."""

from fastapi import APIRouter, Depends, HTTPException, Query, Response
from sqlalchemy import Engine, delete, func, select, update

from ..db import IMAGES_DIR, get_engine
from ..models import order_lines, orders, products
from ..schemas import (
    Customer,
    Order,
    OrderLineOut,
    Overview,
    Product,
    ProductInput,
    StatusUpdate,
    product_from_row,
)
from .orders import load_order

router = APIRouter(prefix="/api/admin")

LOW_STOCK_MAX = 3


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


@router.delete("/products/{product_id}", status_code=204)
def delete_product(product_id: str, engine: Engine = Depends(get_engine)) -> Response:
    """Delete a product that no order uses; one that was ordered is kept so its orders stay complete."""
    with engine.begin() as conn:
        exists = conn.execute(select(products.c.stock).where(products.c.id == product_id)).first()
        if exists is None:
            raise HTTPException(status_code=404, detail="Not found")
        ordered = conn.execute(
            select(order_lines.c.id).where(order_lines.c.product_id == product_id).limit(1)
        ).first()
        if ordered is not None:
            raise HTTPException(
                status_code=409,
                detail={"code": "has_orders", "product_id": product_id, "available": exists.stock},
            )
        conn.execute(delete(products).where(products.c.id == product_id))
    return Response(status_code=204)


# Completed and cancelled are final: moving out of them is refused.
FINAL_STATUSES = {"completed", "cancelled"}


@router.patch("/orders/{code}")
@router.put("/orders/{code}/status")  # kept for callers of the first version
def change_order_status(code: str, body: StatusUpdate, engine: Engine = Depends(get_engine)) -> Order:
    """Move an order to a new status. Cancelling puts its items back in stock, in the same transaction."""
    with engine.begin() as conn:
        row = conn.execute(select(orders.c.id, orders.c.status).where(orders.c.code == code)).first()
        if row is None:
            raise HTTPException(status_code=404, detail="Not found")
        order_id, current = row
        if body.status != current:
            if current in FINAL_STATUSES:
                raise HTTPException(
                    status_code=409,
                    detail={"code": "invalid_transition", "order_code": code, "status": current},
                )
            if body.status == "cancelled":
                lines = conn.execute(
                    select(order_lines.c.product_id, order_lines.c.quantity).where(order_lines.c.order_id == order_id)
                ).all()
                for product_id, quantity in lines:
                    conn.execute(
                        update(products).where(products.c.id == product_id).values(stock=products.c.stock + quantity)
                    )
            conn.execute(update(orders).where(orders.c.id == order_id).values(status=body.status))
    return load_order(engine, code)



@router.get("/overview")
def overview(engine: Engine = Depends(get_engine)) -> Overview:
    """Shop numbers: products on sale and sold out, total stock, new orders, revenue, devices with stock <= 3.

    Revenue is the total of every order not cancelled, shipping included.
    """
    with engine.connect() as conn:
        revenue = conn.execute(
            select(func.coalesce(func.sum(orders.c.total), 0)).where(orders.c.status != "cancelled")
        ).scalar_one()
        order_count = conn.execute(select(func.count()).select_from(orders)).scalar_one()
        new_orders = conn.execute(select(func.count()).where(orders.c.status == "new")).scalar_one()
        on_sale = conn.execute(select(func.count()).where(products.c.stock > 0)).scalar_one()
        sold_out = conn.execute(select(func.count()).where(products.c.stock == 0)).scalar_one()
        total_stock = conn.execute(select(func.coalesce(func.sum(products.c.stock), 0))).scalar_one()
    low_stock = _low_stock(engine, LOW_STOCK_MAX)
    return Overview(
        on_sale=on_sale,
        sold_out=sold_out,
        total_stock=total_stock,
        new_orders=new_orders,
        revenue=revenue,
        order_count=order_count,
        low_stock_count=len(low_stock),
        low_stock=low_stock,
    )


@router.get("/products/low-stock")
def low_stock_products(max: int = Query(default=LOW_STOCK_MAX, ge=0), engine: Engine = Depends(get_engine)) -> list[Product]:
    """Products with stock <= max (sold out included), lowest stock first."""
    return _low_stock(engine, max)


def _low_stock(engine: Engine, max_stock: int) -> list[Product]:
    with engine.connect() as conn:
        rows = conn.execute(
            select(products).where(products.c.stock <= max_stock).order_by(products.c.stock, products.c.id)
        ).all()
    return [product_from_row(r) for r in rows]
