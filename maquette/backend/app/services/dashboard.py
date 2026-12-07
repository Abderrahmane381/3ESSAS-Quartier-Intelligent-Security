from datetime import UTC, datetime, timedelta

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import CurrentUser
from app.core.errors import ApiError
from app.core.policies import ROLE_MODULES
from app.enums import IncidentStatus, MissionStatus
from app.models import (
    Incident,
    IncidentEvent,
    Mission,
    ParkingZone,
    Place,
    PlaceChange,
    Shift,
    Site,
)
from app.services import parking


async def build_dashboard(
    session: AsyncSession,
    current: CurrentUser,
    site: str | None = None,
    period: str = "7d",
) -> dict:
    if "dashboard" not in ROLE_MODULES[current.role]:
        raise ApiError("FORBIDDEN", "Tableau de bord non autorisé pour ce rôle", 403)

    now = datetime.now(UTC)
    if period == "today":
        start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    elif period == "30d":
        start = now - timedelta(days=30)
    else:
        start = now - timedelta(days=7)

    site_id = None
    if site:
        found = await session.scalar(select(Site.id).where(Site.code == site))
        if found is None or not current.allows_site(found):
            raise ApiError("SITE_NOT_FOUND", "Site inconnu ou hors périmètre", 404)
        site_id = found

    def scoped(stmt, column):
        if current.role.value != "admin":
            stmt = stmt.where(column.in_(current.site_ids))
        if site_id is not None:
            stmt = stmt.where(column == site_id)
        return stmt

    incident_filter = [Incident.declared_at >= start, Incident.declared_at <= now]
    status_rows = (
        await session.execute(
            scoped(
                select(Incident.status, func.count())
                .select_from(Incident)
                .where(*incident_filter)
                .group_by(Incident.status),
                Incident.site_id,
            )
        )
    ).all()
    by_status = {status: count for status, count in status_rows}

    priority_rows = (
        await session.execute(
            scoped(
                select(Incident.priority, func.count())
                .select_from(Incident)
                .where(
                    *incident_filter,
                    Incident.status.not_in(
                        [IncidentStatus.clos.value, IncidentStatus.rejete.value]
                    ),
                )
                .group_by(Incident.priority),
                Incident.site_id,
            )
        )
    ).all()
    by_priority = {priority: count for priority, count in priority_rows}
    open_total = sum(
        count
        for status, count in by_status.items()
        if status not in (IncidentStatus.clos.value, IncidentStatus.rejete.value)
    )

    incidents_with_events = (
        await session.execute(
            scoped(
                select(Incident).where(*incident_filter), Incident.site_id
            )
        )
    ).scalars()
    delays = []
    for incident in incidents_with_events:
        affected = next(
            (event for event in incident.events if event.status == IncidentStatus.affecte.value),
            None,
        )
        if affected is not None:
            delays.append((affected.at - incident.declared_at).total_seconds() / 60)
    average_delay = round(sum(delays) / len(delays), 1) if delays else None

    zones = await parking.list_zones(session, current, site=site)
    parking_totals = {"total": 0, "libre": 0, "occupee": 0, "indisponible": 0}
    for zone in zones:
        for key in parking_totals:
            parking_totals[key] += zone["counts"][key]

    shifts_today = await session.scalar(
        scoped(
            select(func.count()).select_from(Shift).where(Shift.date == now.date()),
            Shift.site_id,
        )
    )
    missions_in_progress = await session.scalar(
        scoped(
            select(func.count())
            .select_from(Mission)
            .where(Mission.status == MissionStatus.en_cours.value),
            Mission.site_id,
        )
    )

    events_stmt = (
        select(IncidentEvent.at, IncidentEvent.status, IncidentEvent.author_label, Incident.ref)
        .join(Incident, IncidentEvent.incident_id == Incident.id)
    )
    events_stmt = scoped(events_stmt.where(IncidentEvent.at >= start), Incident.site_id)
    events_stmt = events_stmt.order_by(IncidentEvent.at.desc()).limit(10)

    changes_stmt = (
        select(PlaceChange.at, PlaceChange.author_label, Place.code, PlaceChange.to_state)
        .join(Place, PlaceChange.place_id == Place.id)
        .join(ParkingZone, Place.zone_id == ParkingZone.id)
    )
    changes_stmt = scoped(changes_stmt.where(PlaceChange.at >= start), ParkingZone.site_id)
    changes_stmt = changes_stmt.order_by(PlaceChange.at.desc()).limit(10)

    activity = [
        {"at": at, "kind": "incident", "label": f"{ref} → {status}", "actor": author}
        for at, status, author, ref in (await session.execute(events_stmt)).all()
    ]
    activity += [
        {"at": at, "kind": "parking", "label": f"{code} → {state}", "actor": author}
        for at, author, code, state in (await session.execute(changes_stmt)).all()
    ]
    activity.sort(key=lambda item: item["at"], reverse=True)

    return {
        "site": site,
        "period_from": start,
        "period_to": now,
        "incidents": {
            "open": open_total,
            "by_status": by_status,
            "by_priority": by_priority,
        },
        "average_take_charge_minutes": average_delay,
        "parking": {**parking_totals, "by_zone": zones},
        "shifts_today": shifts_today or 0,
        "missions_in_progress": missions_in_progress or 0,
        "recent_activity": activity[:12],
    }
