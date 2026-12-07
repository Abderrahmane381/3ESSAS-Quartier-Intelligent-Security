import os

os.environ["DATABASE_URL"] = "postgresql+psycopg://3essas:3essas@localhost:5432/3essas_test"
os.environ["SESSION_SECRET"] = "test-session-secret"
os.environ["QR_SECRET"] = "test-qr-secret"

import pytest_asyncio  # noqa: E402
from httpx import ASGITransport, AsyncClient  # noqa: E402

from app.core.db import SessionLocal, drop_db, init_db  # noqa: E402
from app.main import app  # noqa: E402
from app.seed import seed  # noqa: E402


@pytest_asyncio.fixture(autouse=True)
async def database():
    """Fresh schema + fixtures for every test, so tests never depend on each other."""
    await drop_db()
    await init_db()
    async with SessionLocal() as session:
        await seed(session)
    yield


@pytest_asyncio.fixture
async def client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://api.test") as http:
        yield http
