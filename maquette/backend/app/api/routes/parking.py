import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import CurrentUser, get_current_user
from app.core.db import get_session
from app.schemas import PlaceChangeOut, PlaceOut, PlaceUpdateIn, PlaceUpdateOut, ZoneOut
from app.services import parking

router = APIRouter(prefix="/parking", tags=["parking"])


@router.get("/zones", response_model=list[ZoneOut])
async def list_zones(
    site: str | None = None,
    current: CurrentUser = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> list[dict]:
    return await parking.list_zones(session, current, site)


@router.get("/places", response_model=list[PlaceOut])
async def list_places(
    site: str | None = None,
    zone: str | None = None,
    current: CurrentUser = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> list[dict]:
    return await parking.list_places(session, current, site, zone)


@router.patch("/places/{place_id}", response_model=PlaceUpdateOut)
async def update_place(
    place_id: uuid.UUID,
    payload: PlaceUpdateIn,
    current: CurrentUser = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> dict:
    return await parking.update_place(session, current, place_id, payload)


@router.get("/history", response_model=list[PlaceChangeOut])
async def history(
    site: str | None = None,
    place: str | None = None,
    limit: int = Query(default=50, ge=1, le=200),
    current: CurrentUser = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> list[dict]:
    return await parking.list_history(session, current, site, place, limit)
