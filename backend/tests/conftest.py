import pytest
from fastapi.testclient import TestClient

from app.main import create_app


@pytest.fixture
def client(tmp_path):
    """A client over a fresh, seeded database of its own."""
    app = create_app(db_path=tmp_path / "test.db", reset=False)
    with TestClient(app) as c:
        yield c
    app.state.engine.dispose()
