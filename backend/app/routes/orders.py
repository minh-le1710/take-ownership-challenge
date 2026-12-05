"""Place an order (one transaction, lowers stock) and read one by code."""

import re
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import Engine, select, update

from ..db import get_engine
from ..models import order_lines, orders, products
from ..rules import order_totals, stock_error
from ..schemas import Customer, Order, OrderLineOut, OrderRequest
from .cart import merge_lines

router = APIRouter(prefix="/api")

PHONE_RE = re.compile(r"0\d{9}")


def _now() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def _order_business_error(code: str, product_id: str, available: int) -> HTTPException:
    return HTTPException(status_code=409, detail={"code": code, "product_id": product_id, "available": available})


@router.post("/orders", status_code=201)
def place_order(body: OrderRequest, engine: Engine = Depends(get_engine)) -> Order:
    merged = merge_lines(body.lines)
    for field in ("name", "phone", "email", "address"):
        if not getattr(body.customer, field).strip():
            raise HTTPException(status_code=422, detail=[{"loc": ["body", "customer", field], "msg": "required"}])

    with engine.begin() as conn:
        resolved = []
        for product_id, quantity in merged.items():
            row = conn.execute(select(products).where(products.c.id == product_id)).first()
            if row is None:
                raise _order_business_error("not_found", product_id, 0)
            p = dict(row._mapping)
            error = stock_error(quantity, p["stock"])
            if error:
                raise _order_business_error(error, product_id, p["stock"])
            resolved.append((p, quantity))

        line_totals = [p["price"] * qty for p, qty in resolved]
        subtotal, shipping_fee, total = order_totals(line_totals)

        result = conn.execute(
            orders.insert().values(
                code="PENDING",
                customer_name=body.customer.name.strip(),
                customer_phone=body.customer.phone.strip(),
                customer_email=body.customer.email.strip(),
                customer_address=body.customer.address.strip(),
                subtotal=subtotal,
                shipping_fee=shipping_fee,
                total=total,
                status="new",
                created_at=_now(),
            )
        )
        order_id = result.inserted_primary_key[0]
        code = f"TO-{order_id:06d}"
        conn.execute(update(orders).where(orders.c.id == order_id).values(code=code))

        for p, qty in resolved:
            conn.execute(
                order_lines.insert().values(
                    order_id=order_id,
                    product_id=p["id"],
                    product_name=p["name"],
                    quantity=qty,
                    unit_price=p["price"],
                )
            )
            conn.execute(
                update(products).where(products.c.id == p["id"]).values(stock=p["stock"] - qty)
            )

    return load_order(engine, code)


@router.get("/orders")
def find_orders_by_phone(phone: str, engine: Engine = Depends(get_engine)) -> list[Order]:
    """Order lookup for customers: every order placed with this phone number, newest first."""
    phone = phone.strip()
    if not phone:
        raise HTTPException(status_code=422, detail=[{"loc": ["query", "phone"], "msg": "required"}])
    return _orders_for_phone(engine, phone)


@router.get("/orders/lookup")
def lookup_orders(phone: str, engine: Engine = Depends(get_engine)) -> list[Order]:
    """Order lookup with a checked phone number: exactly 10 digits starting with 0."""
    phone = phone.strip()
    if not PHONE_RE.fullmatch(phone):
        raise HTTPException(status_code=422, detail=[{"loc": ["query", "phone"], "msg": "10 digits starting with 0"}])
    return _orders_for_phone(engine, phone)


def _orders_for_phone(engine: Engine, phone: str) -> list[Order]:
    with engine.connect() as conn:
        codes = conn.execute(
            select(orders.c.code).where(orders.c.customer_phone == phone).order_by(orders.c.id.desc())
        ).scalars().all()
    return [load_order(engine, code) for code in codes]


@router.get("/orders/{code}")
def get_order(code: str, engine: Engine = Depends(get_engine)) -> Order:
    return load_order(engine, code)


def load_order(engine: Engine, code: str) -> Order:
    with engine.connect() as conn:
        order_row = conn.execute(select(orders).where(orders.c.code == code)).first()
        if order_row is None:
            raise HTTPException(status_code=404, detail="Not found")
        o = dict(order_row._mapping)
        line_rows = conn.execute(
            select(order_lines).where(order_lines.c.order_id == o["id"]).order_by(order_lines.c.id)
        ).all()
    lines = [
        OrderLineOut(
            product_id=lm["product_id"],
            product_name=lm["product_name"],
            quantity=lm["quantity"],
            unit_price=lm["unit_price"],
            line_total=lm["unit_price"] * lm["quantity"],
        )
        for lm in (dict(r._mapping) for r in line_rows)
    ]
    return Order(
        code=o["code"],
        customer=Customer(
            name=o["customer_name"], phone=o["customer_phone"],
            email=o["customer_email"], address=o["customer_address"],
        ),
        lines=lines,
        subtotal=o["subtotal"],
        shipping_fee=o["shipping_fee"],
        total=o["total"],
        status=o["status"],
        created_at=o["created_at"],
    )
