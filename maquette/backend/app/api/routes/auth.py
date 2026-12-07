from datetime import timedelta

from fastapi import APIRouter, Depends, Request, Response
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import CurrentUser, get_current_user, load_current_user
from app.core.config import settings
from app.core.db import get_session
from app.core.errors import ApiError
from app.core.policies import home_path_for, modules_for
from app.core.security import new_session_token, token_fingerprint, verify_password
from app.models import AuthSession, Site, User, UserSite, now_utc
from app.schemas import LoginIn, MeOut

router = APIRouter(tags=["auth"])


async def me_payload(session: AsyncSession, current: CurrentUser) -> dict:
    site_codes = list(
        await session.scalars(
            select(Site.code)
            .join(UserSite, UserSite.site_id == Site.id)
            .where(UserSite.user_id == current.user.id)
            .order_by(Site.code)
        )
    )
    return {
        "user": {
            "id": current.user.id,
            "email": current.user.email,
            "full_name": current.user.full_name,
            "role": current.user.role,
            "sites": site_codes,
            "agent_code": current.agent.code if current.agent else None,
            "resident_code": current.resident.code if current.resident else None,
        },
        "modules": modules_for(current.role),
        "home_path": home_path_for(current.role),
    }


@router.post("/auth/login", response_model=MeOut)
async def login(
    payload: LoginIn,
    response: Response,
    session: AsyncSession = Depends(get_session),
) -> dict:
    user = await session.scalar(
        select(User).where(func.lower(User.email) == payload.email.strip().lower())
    )
    if user is None or not user.is_active or not verify_password(user.password_hash, payload.password):
        raise ApiError("INVALID_CREDENTIALS", "Identifiants invalides", 401)

    token = new_session_token()
    session.add(
        AuthSession(
            token_hash=token_fingerprint(token),
            user_id=user.id,
            expires_at=now_utc() + timedelta(hours=settings.session_ttl_hours),
        )
    )
    await session.commit()

    response.set_cookie(
        settings.session_cookie,
        token,
        httponly=True,
        samesite="lax",
        secure=False,  # local http; set True behind HTTPS in production
        path="/",
        max_age=settings.session_ttl_hours * 3600,
    )
    return await me_payload(session, await load_current_user(session, user))


@router.post("/auth/logout", status_code=204)
async def logout(
    request: Request,
    response: Response,
    session: AsyncSession = Depends(get_session),
) -> Response:
    token = request.cookies.get(settings.session_cookie)
    if token:
        row = await session.scalar(
            select(AuthSession).where(AuthSession.token_hash == token_fingerprint(token))
        )
        if row is not None:
            await session.delete(row)
            await session.commit()
    response.delete_cookie(settings.session_cookie, path="/")
    return Response(status_code=204)


@router.get("/me", response_model=MeOut)
async def me(
    current: CurrentUser = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> dict:
    return await me_payload(session, current)
