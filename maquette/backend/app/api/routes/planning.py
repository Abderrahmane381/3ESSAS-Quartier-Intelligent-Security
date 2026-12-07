import uuid
from datetime import date

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import CurrentUser, get_current_user
from app.core.db import get_session
from app.schemas import (
    AgentOut,
    MissionCreateIn,
    MissionOut,
    MissionStatusIn,
    PointageOut,
    PunchIn,
    QrOut,
    ShiftIn,
    ShiftOut,
)
from app.services import planning

router = APIRouter(tags=["planning"])


@router.get("/agents", response_model=list[AgentOut])
async def list_agents(
    current: CurrentUser = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> list[dict]:
    return await planning.list_agents(session, current)


@router.get("/shifts", response_model=list[ShiftOut])
async def list_shifts(
    day: date | None = None,
    site: str | None = None,
    current: CurrentUser = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> list[dict]:
    return await planning.list_shifts(session, current, day, site)


@router.post("/shifts", response_model=ShiftOut, status_code=201)
async def create_shift(
    payload: ShiftIn,
    current: CurrentUser = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> dict:
    return await planning.create_shift(session, current, payload)


@router.get("/missions", response_model=list[MissionOut])
async def list_missions(
    day: date | None = None,
    status: str | None = None,
    current: CurrentUser = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> list[dict]:
    return await planning.list_missions(session, current, day, status)


@router.post("/missions", response_model=MissionOut, status_code=201)
async def create_mission(
    payload: MissionCreateIn,
    current: CurrentUser = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> dict:
    return await planning.create_mission(session, current, payload)


@router.post("/missions/{mission_id}/status", response_model=MissionOut)
async def set_mission_status(
    mission_id: uuid.UUID,
    payload: MissionStatusIn,
    current: CurrentUser = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> dict:
    return await planning.set_mission_status(session, current, mission_id, payload.status)


@router.get("/pointage/qr", response_model=QrOut)
async def pointage_qr(
    site: str,
    current: CurrentUser = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> dict:
    return await planning.qr_for_site(session, current, site)


@router.post("/pointage/punch", response_model=PointageOut, status_code=201)
async def pointage_punch(
    payload: PunchIn,
    current: CurrentUser = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> dict:
    return await planning.punch(session, current, payload.token)


@router.get("/pointage", response_model=list[PointageOut])
async def list_pointages(
    agent: str | None = None,
    limit: int = Query(default=50, ge=1, le=200),
    current: CurrentUser = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> list[dict]:
    return await planning.list_pointages(session, current, agent, limit)
