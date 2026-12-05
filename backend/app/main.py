"""FastAPI app factory. Run with: uvicorn app.main:create_app --factory --app-dir backend"""

import os
from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from .db import IMAGES_DIR, db_path_from_env, init_db, make_engine
from .routes import admin, cart, orders, products


def create_app(db_path: Path | None = None, reset: bool | None = None) -> FastAPI:
    if reset is None:
        reset = os.environ.get("TO_RESET_DB") == "1"
    engine = make_engine(db_path or db_path_from_env())
    init_db(engine, reset=reset)

    app = FastAPI(title="Take Ownership")
    app.state.engine = engine
    app.include_router(products.router)
    app.include_router(cart.router)
    app.include_router(orders.router)
    app.include_router(admin.router)
    # The seed `image` field is relative to seed/, e.g. images/pixel-6.jpg -> /images/pixel-6.jpg
    app.mount("/images", StaticFiles(directory=IMAGES_DIR), name="images")
    return app
