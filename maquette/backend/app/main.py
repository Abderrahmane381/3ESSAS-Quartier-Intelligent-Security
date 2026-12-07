from contextlib import asynccontextmanager

from fastapi import APIRouter, Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.routes import auth, dashboard, incidents, parking, planning, reference, residents
from app.core.config import settings
from app.core.db import get_session, init_db
from app.core.errors import install_error_handlers
from app.schemas import HealthOut


@asynccontextmanager
async def lifespan(_: FastAPI):
    await init_db()
    yield


app = FastAPI(title="3ESSAS API", version="0.1.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
install_error_handlers(app)

api = APIRouter(prefix="/api")


@api.get("/health", response_model=HealthOut, tags=["health"])
async def health(session: AsyncSession = Depends(get_session)) -> dict:
    await session.execute(text("select 1"))
    return {"status": "ok", "database": "ok"}


for module in (auth, incidents, planning, parking, residents, dashboard, reference):
    api.include_router(module.router)

app.include_router(api)
