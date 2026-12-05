"""Engine creation, schema setup and seeding from seed/seed-products.json."""

import json
import os
from functools import lru_cache
from pathlib import Path

from fastapi import Request
from sqlalchemy import Engine, create_engine, event, insert, inspect
from sqlalchemy.engine import URL

from .models import metadata, products

ROOT = Path(__file__).resolve().parents[2]
SEED_FILE = ROOT / "seed" / "seed-products.json"
IMAGES_DIR = ROOT / "seed" / "images"
DEFAULT_DB_PATH = ROOT / "backend" / "data" / "shop.db"

PRODUCT_FIELDS = ("id", "name", "category", "grade", "battery", "price", "stock", "description", "image")


def db_path_from_env() -> Path:
    return Path(os.environ.get("TO_DB_PATH") or DEFAULT_DB_PATH)


def _casefold(value: str | None) -> str | None:
    return value.casefold() if value is not None else None


def make_engine(db_path: Path) -> Engine:
    db_path = Path(db_path)
    db_path.parent.mkdir(parents=True, exist_ok=True)
    engine = create_engine(URL.create("sqlite", database=str(db_path)))

    @event.listens_for(engine, "connect")
    def _on_connect(dbapi_conn, _record):
        # SQLite's lower() only folds ASCII; this lets name search ignore case for "Sạc", "THẾ HỆ", etc.
        dbapi_conn.create_function("casefold", 1, _casefold, deterministic=True)

    return engine


@lru_cache
def load_seed() -> dict:
    return json.loads(SEED_FILE.read_text(encoding="utf-8"))


def init_db(engine: Engine, reset: bool = False) -> None:
    """Create the tables. A new database (or reset=True) gets the seed products and no orders."""
    is_new = not inspect(engine).has_table("products")
    if reset:
        metadata.drop_all(engine)
    metadata.create_all(engine)
    if is_new or reset:
        rows = [{field: p[field] for field in PRODUCT_FIELDS} for p in load_seed()["products"]]
        with engine.begin() as conn:
            conn.execute(insert(products), rows)


def get_engine(request: Request) -> Engine:
    return request.app.state.engine
