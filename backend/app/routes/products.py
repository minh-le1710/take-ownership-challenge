"""Store endpoints: health, meta, product list and product detail."""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import Engine, func, nulls_last, select

from ..db import IMAGES_DIR, get_engine, load_seed
from ..models import products
from ..schemas import STATUSES, CategoryCode, GradeCode, Meta, Product, ProductSort, product_from_row

router = APIRouter(prefix="/api")

SORT_ORDER = {
    "price_asc": products.c.price.asc(),
    "price_desc": products.c.price.desc(),
    # Accessories have no battery; they go last either way.
    "battery_asc": nulls_last(products.c.battery.asc()),
    "battery_desc": nulls_last(products.c.battery.desc()),
}


@router.get("/health")
def health() -> dict:
    return {"status": "ok"}


@router.get("/meta")
def meta() -> Meta:
    seed = load_seed()
    images = sorted(f"images/{p.name}" for p in IMAGES_DIR.glob("*.jpg"))
    return Meta(categories=seed["categories"], grades=seed["grades"], statuses=STATUSES, images=images)


@router.get("/products")
def list_products(
    q: str | None = None,
    category: CategoryCode | None = None,
    grade: GradeCode | None = None,
    sort: ProductSort | None = None,
    battery_min: int | None = Query(default=None, ge=0, le=100),
    price_min: int | None = Query(default=None, ge=0),
    price_max: int | None = Query(default=None, ge=0),
    in_stock: bool = False,
    engine: Engine = Depends(get_engine),
) -> list[Product]:
    stmt = select(products)
    stmt = stmt.order_by(SORT_ORDER[sort], products.c.id) if sort else stmt.order_by(products.c.id)
    term = (q or "").strip()
    if term:
        stmt = stmt.where(func.casefold(products.c.name).contains(term.casefold(), autoescape=True))
    if category:
        stmt = stmt.where(products.c.category == category)
    if grade:
        stmt = stmt.where(products.c.grade == grade)
    if battery_min is not None:
        # Accessories have no battery (null), so a battery filter leaves them out.
        stmt = stmt.where(products.c.battery >= battery_min)
    if price_min is not None:
        stmt = stmt.where(products.c.price >= price_min)
    if price_max is not None:
        stmt = stmt.where(products.c.price <= price_max)
    if in_stock:
        stmt = stmt.where(products.c.stock > 0)
    with engine.connect() as conn:
        rows = conn.execute(stmt).all()
    return [product_from_row(r) for r in rows]


@router.get("/products/{product_id}")
def get_product(product_id: str, engine: Engine = Depends(get_engine)) -> Product:
    with engine.connect() as conn:
        row = conn.execute(select(products).where(products.c.id == product_id)).first()
    if row is None:
        raise HTTPException(status_code=404, detail="Not found")
    return product_from_row(row)
