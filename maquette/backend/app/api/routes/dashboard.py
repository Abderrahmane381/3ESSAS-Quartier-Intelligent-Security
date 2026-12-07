from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import CurrentUser, get_current_user
from app.core.db import get_session
from app.schemas import AskIn, AskOut, DashboardOut, SourceOut
from app.services import assistant, dashboard

router = APIRouter(tags=["dashboard"])


@router.get("/dashboard", response_model=DashboardOut)
async def get_dashboard(
    site: str | None = None,
    period: str = Query(default="7d", pattern="^(today|7d|30d)$"),
    current: CurrentUser = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> dict:
    return await dashboard.build_dashboard(session, current, site, period)


@router.get("/assistant/sources", response_model=list[SourceOut])
async def list_sources(session: AsyncSession = Depends(get_session)) -> list[dict]:
    return await assistant.list_sources(session)


@router.post("/assistant/ask", response_model=AskOut)
async def ask(
    payload: AskIn,
    current: CurrentUser = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> dict:
    return await assistant.answer(session, payload.question)
