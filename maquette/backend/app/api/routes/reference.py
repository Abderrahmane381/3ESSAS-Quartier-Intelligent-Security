from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import CurrentUser, get_current_user
from app.core.db import get_session
from app.schemas import SiteOut
from app.services import planning

router = APIRouter(tags=["reference"])


@router.get("/sites", response_model=list[SiteOut])
async def list_sites(
    current: CurrentUser = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> list[dict]:
    return await planning.list_sites(session, current)
