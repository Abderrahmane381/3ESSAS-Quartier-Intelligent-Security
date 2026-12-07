import uuid
from dataclasses import dataclass

from fastapi import Depends, Request
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.db import get_session
from app.core.errors import ApiError
from app.core.policies import can
from app.core.security import token_fingerprint
from app.enums import Role
from app.models import Agent, AuthSession, Resident, User, UserSite, now_utc


@dataclass
class CurrentUser:
    user: User
    site_ids: list[uuid.UUID]
    agent: Agent | None
    resident: Resident | None

    @property
    def role(self) -> Role:
        return Role(self.user.role)

    def can(self, capability: str) -> bool:
        return can(self.role, capability)

    def allows_site(self, site_id: uuid.UUID) -> bool:
        return self.role is Role.admin or site_id in self.site_ids

    def require(self, capability: str) -> None:
        if not can(self.role, capability):
            raise ApiError("FORBIDDEN", f"Action non autorisée : {capability}", 403)


async def load_current_user(session: AsyncSession, user: User) -> CurrentUser:
    site_ids = list(
        await session.scalars(select(UserSite.site_id).where(UserSite.user_id == user.id))
    )
    agent = await session.scalar(select(Agent).where(Agent.user_id == user.id))
    resident = await session.scalar(select(Resident).where(Resident.user_id == user.id))
    return CurrentUser(user=user, site_ids=site_ids, agent=agent, resident=resident)


async def get_current_user(
    request: Request, session: AsyncSession = Depends(get_session)
) -> CurrentUser:
    token = request.cookies.get(settings.session_cookie)
    if not token:
        raise ApiError("UNAUTHENTICATED", "Authentification requise", 401)

    row = await session.scalar(
        select(AuthSession).where(
            AuthSession.token_hash == token_fingerprint(token),
            AuthSession.expires_at > now_utc(),
        )
    )
    if row is None:
        raise ApiError("UNAUTHENTICATED", "Session expirée ou invalide", 401)

    user = await session.get(User, row.user_id)
    if user is None or not user.is_active:
        raise ApiError("UNAUTHENTICATED", "Compte indisponible", 401)

    return await load_current_user(session, user)


def require(*capabilities: str):
    async def dependency(current: CurrentUser = Depends(get_current_user)) -> CurrentUser:
        for capability in capabilities:
            if not current.can(capability):
                raise ApiError("FORBIDDEN", f"Action non autorisée : {capability}", 403)
        return current

    return dependency
