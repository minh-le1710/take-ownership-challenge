"""Store product endpoints."""

from fastapi import APIRouter, Depends
from sqlalchemy import Engine, select

from ..db import get_engine
from ..models import products
from ..schemas import Product, product_from_row

router = APIRouter(prefix="/api")


@router.get("/health")
def health() -> dict:
    return {"status": "ok"}


@router.get("/products")
def list_products(engine: Engine = Depends(get_engine)) -> list[Product]:
    with engine.connect() as conn:
        rows = conn.execute(select(products).order_by(products.c.id)).all()
    return [product_from_row(r) for r in rows]
