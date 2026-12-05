"""Cart quote. The backend is the source of truth for prices, stock and totals."""

from fastapi import APIRouter, Depends
from sqlalchemy import Engine, select

from ..db import get_engine
from ..models import products
from ..rules import order_totals, stock_error
from ..schemas import Quote, QuoteLine, QuoteRequest

router = APIRouter(prefix="/api")


def merge_lines(lines) -> dict[str, int]:
    """Sum quantities for duplicate product ids, keeping first-seen order."""
    merged: dict[str, int] = {}
    for line in lines:
        merged[line.product_id] = merged.get(line.product_id, 0) + line.quantity
    return merged


def build_quote_lines(conn, merged: dict[str, int]) -> list[QuoteLine]:
    result: list[QuoteLine] = []
    for product_id, quantity in merged.items():
        row = conn.execute(select(products).where(products.c.id == product_id)).first()
        if row is None:
            result.append(
                QuoteLine(
                    product_id=product_id, name=None, image_url=None, unit_price=None,
                    quantity=quantity, line_total=0, stock=0, error="not_found",
                )
            )
            continue
        p = dict(row._mapping)
        error = stock_error(quantity, p["stock"])
        line_total = 0 if error else p["price"] * quantity
        image = p["image"]
        result.append(
            QuoteLine(
                product_id=product_id,
                name=p["name"],
                image_url=f"/{image}" if image else None,
                unit_price=p["price"],
                quantity=quantity,
                line_total=line_total,
                stock=p["stock"],
                error=error,
            )
        )
    return result


@router.post("/cart/quote")
def quote_cart(body: QuoteRequest, engine: Engine = Depends(get_engine)) -> Quote:
    merged = merge_lines(body.lines)
    with engine.connect() as conn:
        lines = build_quote_lines(conn, merged)
    can_order = bool(lines) and all(line.error is None for line in lines)
    # Totals cover only lines that can be bought; a cart with none of them costs (0, 0, 0), not a lone shipping fee.
    subtotal, shipping_fee, total = order_totals([line.line_total for line in lines if line.error is None])
    return Quote(lines=lines, subtotal=subtotal, shipping_fee=shipping_fee, total=total, can_order=can_order)
