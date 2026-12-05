"""Reset the database to seed/seed-products.json and delete every order.

Run from the repo root with: npm run seed  (or: uv run python backend/seed.py)
"""

from app.db import db_path_from_env, init_db, make_engine


def main() -> None:
    path = db_path_from_env()
    engine = make_engine(path)
    init_db(engine, reset=True)
    engine.dispose()
    print(f"Database reset to the sample data: {path}")


if __name__ == "__main__":
    main()
