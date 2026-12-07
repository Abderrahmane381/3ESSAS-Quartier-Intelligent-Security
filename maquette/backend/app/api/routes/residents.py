import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import CurrentUser, get_current_user
from app.core.db import get_session
from app.schemas import CardUpdateIn, RequestCreateIn, RequestDecisionIn, ResidentOut
from app.services import residents

router = APIRouter(tags=["residents"])


@router.get("/residents", response_model=list[ResidentOut])
async def list_residents(
    site: str | None = None,
    q: str | None = None,
    current: CurrentUser = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> list[dict]:
    return await residents.list_residents(session, current, site, q)


@router.get("/residents/{code}", response_model=ResidentOut)
async def get_resident(
    code: str,
    current: CurrentUser = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> dict:
    return await residents.get_resident(session, current, code)


@router.patch("/residents/{code}/card", response_model=ResidentOut)
async def update_card(
    code: str,
    payload: CardUpdateIn,
    current: CurrentUser = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> dict:
    return await residents.update_card(session, current, code, payload)


@router.post("/residents/{code}/requests", response_model=ResidentOut, status_code=201)
async def create_request(
    code: str,
    payload: RequestCreateIn,
    current: CurrentUser = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> dict:
    return await residents.create_request(session, current, code, payload)


@router.post("/requests/{request_id}/decision", response_model=ResidentOut)
async def decide_request(
    request_id: uuid.UUID,
    payload: RequestDecisionIn,
    current: CurrentUser = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> dict:
    return await residents.decide_request(session, current, request_id, payload)
