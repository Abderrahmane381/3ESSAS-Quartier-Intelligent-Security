from datetime import UTC, datetime

from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import CurrentUser
from app.core.errors import ApiError
from app.core.policies import ROLE_LABELS
from app.enums import (
    INCIDENT_CATEGORIES,
    MANAGE_TARGETS,
    WORK_TARGETS,
    IncidentStatus,
    Priority,
    can_transition,
)
from app.models import Agent, Incident, IncidentEvent, Site
from app.schemas import IncidentCreateIn, IncidentTransitionIn


def actor_label(current: CurrentUser) -> str:
    label = ROLE_LABELS[current.role]
    return f"{label} — {current.agent.code}" if current.agent else label


async def site_by_code(session: AsyncSession, current: CurrentUser, code: str) -> Site:
    site = await session.scalar(select(Site).where(Site.code == code))
    if site is None or not current.allows_site(site.id):
        raise ApiError("SITE_NOT_FOUND", "Site inconnu ou hors périmètre", 404)
    return site


def incident_payload(incident: Incident, site_code: str, agent: Agent | None) -> dict:
    return {
        "ref": incident.ref,
        "category": incident.category,
        "priority": incident.priority,
        "status": incident.status,
        "site": site_code,
        "zone": incident.zone_label,
        "declared_at": incident.declared_at,
        "agent_code": agent.code if agent else None,
        "agent_name": agent.full_name if agent else None,
        "description": incident.description,
        "declarant": incident.declarant_label,
        "events": [
            {
                "status": event.status,
                "at": event.at,
                "author": event.author_label,
                "comment": event.comment,
            }
            for event in incident.events
        ],
    }


async def _load(session: AsyncSession, current: CurrentUser, ref: str) -> tuple[Incident, Site]:
    row = await session.execute(
        select(Incident, Site).join(Site, Incident.site_id == Site.id).where(Incident.ref == ref)
    )
    found = row.first()
    if found is None or not current.allows_site(found[1].id):
        raise ApiError("INCIDENT_NOT_FOUND", "Incident introuvable", 404)
    return found[0], found[1]


async def list_incidents(
    session: AsyncSession,
    current: CurrentUser,
    site: str | None = None,
    status: str | None = None,
    priority: str | None = None,
    query: str | None = None,
    limit: int = 100,
) -> list[dict]:
    stmt = (
        select(Incident, Site.code, Agent)
        .join(Site, Incident.site_id == Site.id)
        .outerjoin(Agent, Incident.agent_id == Agent.id)
        .order_by(Incident.declared_at.desc())
        .limit(limit)
    )
    if current.role.value != "admin":
        stmt = stmt.where(Incident.site_id.in_(current.site_ids))
    if site:
        stmt = stmt.where(Site.code == site)
    if status:
        stmt = stmt.where(Incident.status == status)
    if priority:
        stmt = stmt.where(Incident.priority == priority)
    if query:
        needle = f"%{query}%"
        stmt = stmt.where(or_(Incident.ref.ilike(needle), Incident.description.ilike(needle)))
    rows = (await session.execute(stmt)).all()
    return [incident_payload(incident, site_code, agent) for incident, site_code, agent in rows]


async def get_incident(session: AsyncSession, current: CurrentUser, ref: str) -> dict:
    incident, site = await _load(session, current, ref)
    agent = await session.get(Agent, incident.agent_id) if incident.agent_id else None
    return incident_payload(incident, site.code, agent)


async def create_incident(
    session: AsyncSession, current: CurrentUser, payload: IncidentCreateIn
) -> dict:
    current.require("incident:declare")
    if payload.category not in INCIDENT_CATEGORIES:
        raise ApiError("UNKNOWN_CATEGORY", "Catégorie inconnue", 422)
    try:
        priority = Priority(payload.priority)
    except ValueError:
        raise ApiError("UNKNOWN_PRIORITY", "Priorité inconnue", 422) from None

    site = await site_by_code(session, current, payload.site_code)
    year = datetime.now(UTC).year
    refs = list(
        await session.scalars(select(Incident.ref).where(Incident.ref.like(f"INC-{year}-%")))
    )
    last = max(
        (int(ref.rsplit("-", 1)[1]) for ref in refs if ref.rsplit("-", 1)[1].isdigit()),
        default=0,
    )
    ref = f"INC-{year}-{last + 1:04d}"

    incident = Incident(
        ref=ref,
        category=payload.category,
        priority=priority.value,
        status=IncidentStatus.nouveau.value,
        site_id=site.id,
        zone_label=payload.zone,
        description=payload.description,
        declarant_label=actor_label(current),
        created_by=current.user.id,
    )
    incident.events.append(
        IncidentEvent(
            status=IncidentStatus.nouveau.value,
            author_user_id=current.user.id,
            author_label=actor_label(current),
            comment="Déclaration",
        )
    )
    session.add(incident)
    await session.commit()
    return incident_payload(incident, site.code, None)


async def transition(
    session: AsyncSession, current: CurrentUser, ref: str, payload: IncidentTransitionIn
) -> dict:
    incident, site = await _load(session, current, ref)
    try:
        target = IncidentStatus(payload.to)
    except ValueError:
        raise ApiError("UNKNOWN_STATUS", "Statut inconnu", 422) from None
    current_status = IncidentStatus(incident.status)

    if not can_transition(current_status, target):
        raise ApiError(
            "INVALID_TRANSITION",
            f"Transition impossible : {current_status.value} → {target.value}",
            409,
            {"from": current_status.value, "to": target.value},
        )

    if target in MANAGE_TARGETS:
        current.require("incident:manage")
    elif target in WORK_TARGETS:
        current.require("incident:work")

    agent: Agent | None = None
    comment = payload.comment
    if target is IncidentStatus.affecte:
        if not payload.agent_code:
            raise ApiError("ASSIGNEE_REQUIRED", "Un agent est requis pour affecter", 422)
        agent = await session.scalar(
            select(Agent).where(Agent.code == payload.agent_code, Agent.is_active.is_(True))
        )
        if agent is None:
            raise ApiError("AGENT_NOT_FOUND", "Agent inconnu ou inactif", 422)
        if agent.site_id != incident.site_id:
            raise ApiError("AGENT_OUT_OF_SITE", "Cet agent n'appartient pas au site", 422)
        base = f"Affecté à {agent.full_name} ({agent.code})"
        comment = f"{base} — {payload.comment}" if payload.comment else base
        incident.agent_id = agent.id

    if target is IncidentStatus.rejete and not (comment or "").strip():
        raise ApiError("COMMENT_REQUIRED", "Un motif de rejet est requis", 422)

    incident.status = target.value
    incident.events.append(
        IncidentEvent(
            status=target.value,
            author_user_id=current.user.id,
            author_label=actor_label(current),
            comment=comment,
        )
    )
    await session.commit()
    return incident_payload(incident, site.code, agent)
