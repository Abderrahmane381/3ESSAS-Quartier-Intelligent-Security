from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import CurrentUser, get_current_user
from app.core.db import get_session
from app.schemas import IncidentCreateIn, IncidentOut, IncidentTransitionIn
from app.services import incidents

router = APIRouter(prefix="/incidents", tags=["incidents"])


@router.get("", response_model=list[IncidentOut])
async def list_incidents(
    site: str | None = None,
    status: str | None = None,
    priority: str | None = None,
    q: str | None = None,
    limit: int = Query(default=100, ge=1, le=500),
    current: CurrentUser = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> list[dict]:
    return await incidents.list_incidents(session, current, site, status, priority, q, limit)


@router.post("", response_model=IncidentOut, status_code=201)
async def create_incident(
    payload: IncidentCreateIn,
    current: CurrentUser = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> dict:
    return await incidents.create_incident(session, current, payload)


@router.get("/{ref}", response_model=IncidentOut)
async def get_incident(
    ref: str,
    current: CurrentUser = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> dict:
    return await incidents.get_incident(session, current, ref)


@router.post("/{ref}/transitions", response_model=IncidentOut)
async def transition_incident(
    ref: str,
    payload: IncidentTransitionIn,
    current: CurrentUser = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> dict:
    return await incidents.transition(session, current, ref, payload)
