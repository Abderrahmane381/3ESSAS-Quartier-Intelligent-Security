import uuid
from datetime import date as date_type
from datetime import datetime

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import CurrentUser
from app.core.errors import ApiError
from app.core.security import qr_site_code, qr_token
from app.enums import MissionSource, MissionStatus, PointageSource, PointageType
from app.models import Agent, Mission, Pointage, Shift, Site
from app.schemas import MissionCreateIn, ShiftIn
from app.services.incidents import site_by_code


async def list_sites(session: AsyncSession, current: CurrentUser) -> list[dict]:
    stmt = select(Site).order_by(Site.code)
    if current.role.value != "admin":
        stmt = stmt.where(Site.id.in_(current.site_ids))
    return [{"code": site.code, "name": site.name} for site in await session.scalars(stmt)]


async def list_agents(session: AsyncSession, current: CurrentUser) -> list[dict]:
    stmt = (
        select(Agent, Site.code)
        .join(Site, Agent.site_id == Site.id)
        .where(Agent.is_active.is_(True))
        .order_by(Agent.code)
    )
    if current.role.value != "admin":
        stmt = stmt.where(Agent.site_id.in_(current.site_ids))
    rows = (await session.execute(stmt)).all()
    return [
        {
            "id": agent.id,
            "code": agent.code,
            "full_name": agent.full_name,
            "fonction": agent.fonction,
            "phone": agent.phone,
            "site": site_code,
        }
        for agent, site_code in rows
    ]


async def agent_by_code(session: AsyncSession, current: CurrentUser, code: str) -> Agent:
    agent = await session.scalar(
        select(Agent).where(Agent.code == code, Agent.is_active.is_(True))
    )
    if agent is None or not current.allows_site(agent.site_id):
        raise ApiError("AGENT_NOT_FOUND", "Agent inconnu ou hors périmètre", 404)
    return agent


def shift_payload(shift: Shift, agent: Agent, site_code: str) -> dict:
    return {
        "id": shift.id,
        "agent_code": agent.code,
        "agent_name": agent.full_name,
        "site": site_code,
        "date": shift.date,
        "start": shift.start_time,
        "end": shift.end_time,
        "label": shift.label,
    }


async def list_shifts(
    session: AsyncSession,
    current: CurrentUser,
    day: date_type | None = None,
    site: str | None = None,
) -> list[dict]:
    stmt = (
        select(Shift, Agent, Site.code)
        .join(Agent, Shift.agent_id == Agent.id)
        .join(Site, Shift.site_id == Site.id)
        .order_by(Shift.date, Shift.start_time)
    )
    if current.role.value != "admin":
        stmt = stmt.where(Shift.site_id.in_(current.site_ids))
    if day:
        stmt = stmt.where(Shift.date == day)
    if site:
        stmt = stmt.where(Site.code == site)
    rows = (await session.execute(stmt)).all()
    return [shift_payload(shift, agent, site_code) for shift, agent, site_code in rows]


async def create_shift(session: AsyncSession, current: CurrentUser, payload: ShiftIn) -> dict:
    current.require("planning:manage")
    if payload.end <= payload.start:
        raise ApiError("INVALID_RANGE", "L'heure de fin doit suivre l'heure de début", 422)

    agent = await agent_by_code(session, current, payload.agent_code)
    site = await site_by_code(session, current, payload.site_code)
    if agent.site_id != site.id:
        raise ApiError("AGENT_OUT_OF_SITE", "Cet agent n'appartient pas au site", 422)

    # Serialise concurrent inserts for the same agent before checking overlaps.
    await session.execute(select(Agent.id).where(Agent.id == agent.id).with_for_update())
    conflicts = list(
        await session.scalars(
            select(Shift).where(
                Shift.agent_id == agent.id,
                Shift.date == payload.date,
                Shift.start_time < payload.end,
                Shift.end_time > payload.start,
            )
        )
    )
    if conflicts:
        raise ApiError(
            "SHIFT_CONFLICT",
            "Ce créneau chevauche un service existant",
            409,
            {"conflicts": [str(shift.id) for shift in conflicts]},
        )

    shift = Shift(
        agent_id=agent.id,
        site_id=site.id,
        date=payload.date,
        start_time=payload.start,
        end_time=payload.end,
        label=payload.label,
    )
    session.add(shift)
    await session.commit()
    return shift_payload(shift, agent, site.code)


def mission_payload(mission: Mission, agent: Agent, site_code: str) -> dict:
    return {
        "id": mission.id,
        "code": mission.code,
        "title": mission.title,
        "agent_code": agent.code,
        "site": site_code,
        "starts_at": mission.starts_at,
        "ends_at": mission.ends_at,
        "status": mission.status,
        "source": mission.source,
    }


async def list_missions(
    session: AsyncSession,
    current: CurrentUser,
    day: date_type | None = None,
    status: str | None = None,
) -> list[dict]:
    stmt = (
        select(Mission, Agent, Site.code)
        .join(Agent, Mission.agent_id == Agent.id)
        .join(Site, Mission.site_id == Site.id)
        .order_by(Mission.starts_at)
    )
    if current.role.value != "admin":
        stmt = stmt.where(Mission.site_id.in_(current.site_ids))
    if day:
        stmt = stmt.where(Mission.starts_at >= datetime.combine(day, datetime.min.time()))
        stmt = stmt.where(Mission.starts_at < datetime.combine(day, datetime.max.time()))
    if status:
        stmt = stmt.where(Mission.status == status)
    rows = (await session.execute(stmt)).all()
    return [mission_payload(mission, agent, site_code) for mission, agent, site_code in rows]


async def create_mission(
    session: AsyncSession, current: CurrentUser, payload: MissionCreateIn
) -> dict:
    if payload.source == MissionSource.guard_request.value:
        if current.agent is None or current.agent.code != payload.agent_code:
            raise ApiError("FORBIDDEN", "Une demande de mission ne peut viser que soi-même", 403)
    else:
        current.require("planning:manage")

    if payload.ends_at <= payload.starts_at:
        raise ApiError("INVALID_RANGE", "La fin doit suivre le début", 422)
    if payload.source not in {member.value for member in MissionSource}:
        raise ApiError("UNKNOWN_SOURCE", "Origine de mission inconnue", 422)

    agent = await agent_by_code(session, current, payload.agent_code)
    site = await site_by_code(session, current, payload.site_code)
    if agent.site_id != site.id:
        raise ApiError("AGENT_OUT_OF_SITE", "Cet agent n'appartient pas au site", 422)

    count = len(list(await session.scalars(select(Mission.id))))
    mission = Mission(
        code=f"MIS-{300 + count + 1}",
        title=payload.title,
        agent_id=agent.id,
        site_id=site.id,
        starts_at=payload.starts_at,
        ends_at=payload.ends_at,
        status=MissionStatus.planifiee.value,
        source=payload.source,
    )
    session.add(mission)
    await session.commit()
    return mission_payload(mission, agent, site.code)


async def set_mission_status(
    session: AsyncSession, current: CurrentUser, mission_id: uuid.UUID, status: str
) -> dict:
    try:
        target = MissionStatus(status)
    except ValueError:
        raise ApiError("UNKNOWN_STATUS", "Statut de mission inconnu", 422) from None

    row = (
        await session.execute(
            select(Mission, Agent, Site)
            .join(Agent, Mission.agent_id == Agent.id)
            .join(Site, Mission.site_id == Site.id)
            .where(Mission.id == mission_id)
        )
    ).first()
    if row is None or not current.allows_site(row[2].id):
        raise ApiError("MISSION_NOT_FOUND", "Mission introuvable", 404)
    mission, agent, site = row

    if not current.can("planning:manage"):
        is_own = current.agent is not None and current.agent.id == mission.agent_id
        allowed = {MissionStatus.en_cours, MissionStatus.terminee}
        if not is_own or target not in allowed:
            raise ApiError("FORBIDDEN", "Statut de mission non autorisé pour ce rôle", 403)

    mission.status = target.value
    await session.commit()
    return mission_payload(mission, agent, site.code)


def pointage_payload(pointage: Pointage, agent: Agent) -> dict:
    return {
        "id": pointage.id,
        "agent_code": agent.code,
        "type": pointage.type,
        "at": pointage.at,
        "source": pointage.source,
    }


async def qr_for_site(session: AsyncSession, current: CurrentUser, site_code: str) -> dict:
    current.require("pointage:self")
    if current.agent is None:
        raise ApiError("AGENT_PROFILE_REQUIRED", "Aucun profil agent associé à ce compte", 403)
    site = await site_by_code(session, current, site_code)
    return {"site": site.code, "token": qr_token(site.code)}


async def punch(session: AsyncSession, current: CurrentUser, token: str) -> dict:
    current.require("pointage:self")
    if current.agent is None:
        raise ApiError("AGENT_PROFILE_REQUIRED", "Aucun profil agent associé à ce compte", 403)

    code = qr_site_code(token)
    if code is None:
        raise ApiError("INVALID_QR", "QR code invalide", 422)
    site = await session.scalar(select(Site).where(Site.code == code))
    if site is None or not current.allows_site(site.id):
        raise ApiError("SITE_NOT_FOUND", "Site inconnu ou hors périmètre", 404)

    last = await session.scalar(
        select(Pointage)
        .where(Pointage.agent_id == current.agent.id)
        .order_by(Pointage.at.desc())
        .limit(1)
    )
    next_type = (
        PointageType.sortie
        if last is not None and last.type == PointageType.entree.value
        else PointageType.entree
    )
    pointage = Pointage(
        agent_id=current.agent.id,
        type=next_type.value,
        source=PointageSource.qr.value,
    )
    session.add(pointage)
    await session.commit()
    return pointage_payload(pointage, current.agent)


async def list_pointages(
    session: AsyncSession, current: CurrentUser, agent_code: str | None = None, limit: int = 50
) -> list[dict]:
    stmt = select(Pointage, Agent).join(Agent, Pointage.agent_id == Agent.id)
    stmt = stmt.order_by(Pointage.at.desc()).limit(limit)

    if not current.can("pointage:any"):
        if current.agent is None:
            raise ApiError("FORBIDDEN", "Historique de pointage non accessible", 403)
        stmt = stmt.where(Pointage.agent_id == current.agent.id)
    elif agent_code:
        agent = await agent_by_code(session, current, agent_code)
        stmt = stmt.where(Pointage.agent_id == agent.id)

    if current.role.value != "admin":
        stmt = stmt.where(Agent.site_id.in_(current.site_ids))

    rows = (await session.execute(stmt)).all()
    return [pointage_payload(pointage, agent) for pointage, agent in rows]
