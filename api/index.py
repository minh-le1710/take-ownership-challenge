"""Vercel entry point: the FastAPI app as a Python serverless function.

vercel.json rewrites /api/* and /images/* here. Vercel's file system is read-only except /tmp,
so the SQLite database lives in /tmp and is created and seeded on a cold start. Orders and
admin edits last only while the function instance stays warm (demo deploy, not real storage).
"""

import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))
os.environ.setdefault("TO_DB_PATH", "/tmp/take-ownership/shop.db")

from app.main import create_app  # noqa: E402

app = create_app()
