import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import CurrentUser
from app.core.errors import ApiError
from app.enums import PlaceState
from app.models import ParkingZone, Place, PlaceChange, Site, now_utc
from app.schemas import PlaceUpdateIn


async def list_zones(
    session: AsyncSession, current: CurrentUser, site: str | None = None
) -> list[dict]:
    stmt = (
        select(ParkingZone, Site.code)
        .join(Site, ParkingZone.site_id == Site.id)
        .order_by(ParkingZone.code)
    )
    if current.role.value != "admin":
        stmt = stmt.where(ParkingZone.site_id.in_(current.site_ids))
    if site:
        stmt = stmt.where(Site.code == site)
    zones = (await session.execute(stmt)).all()

    place_stmt = select(Place.zone_id, Place.state)
    place_stmt = place_stmt.where(Place.zone_id.in_([zone.id for zone, _ in zones]))
    counts: dict[uuid.UUID, dict[str, int]] = {}
    for zone_id, state in (await session.execute(place_stmt)).all():
        bucket = counts.setdefault(zone_id, {"libre": 0, "occupee": 0, "indisponible": 0})
        bucket[_state_key(state)] += 1

    payload = []
    for zone, site_code in zones:
        bucket = counts.get(zone.id, {"libre": 0, "occupee": 0, "indisponible": 0})
        payload.append(
            {
                "id": zone.id,
                "code": zone.code,
                "name": zone.name,
                "site": site_code,
                "counts": {**bucket, "total": sum(bucket.values())},
            }
        )
    return payload


def _state_key(state: str) -> str:
    return {
        PlaceState.libre.value: "libre",
        PlaceState.occupee.value: "occupee",
        PlaceState.indisponible.value: "indisponible",
    }[state]


def place_payload(place: Place, zone: ParkingZone, site_code: str) -> dict:
    return {
        "id": place.id,
        "code": place.code,
        "zone": zone.code,
        "site": site_code,
        "state": place.state,
        "updated_at": place.updated_at,
    }


async def _load_place(
    session: AsyncSession, current: CurrentUser, place_id: uuid.UUID
) -> tuple[Place, ParkingZone, Site]:
    row = (
        await session.execute(
            select(Place, ParkingZone, Site)
            .join(ParkingZone, Place.zone_id == ParkingZone.id)
            .join(Site, ParkingZone.site_id == Site.id)
            .where(Place.id == place_id)
        )
    ).first()
    if row is None or not current.allows_site(row[2].id):
        raise ApiError("PLACE_NOT_FOUND", "Place introuvable", 404)
    return row[0], row[1], row[2]


async def list_places(
    session: AsyncSession,
    current: CurrentUser,
    site: str | None = None,
    zone: str | None = None,
) -> list[dict]:
    stmt = (
        select(Place, ParkingZone, Site.code)
        .join(ParkingZone, Place.zone_id == ParkingZone.id)
        .join(Site, ParkingZone.site_id == Site.id)
        .order_by(ParkingZone.code, Place.code)
    )
    if current.role.value != "admin":
        stmt = stmt.where(Site.id.in_(current.site_ids))
    if site:
        stmt = stmt.where(Site.code == site)
    if zone:
        stmt = stmt.where(ParkingZone.code == zone)
    rows = (await session.execute(stmt)).all()
    return [place_payload(place, parking_zone, site_code) for place, parking_zone, site_code in rows]


async def update_place(
    session: AsyncSession, current: CurrentUser, place_id: uuid.UUID, payload: PlaceUpdateIn
) -> dict:
    current.require("parking:edit")
    try:
        target = PlaceState(payload.state)
    except ValueError:
        raise ApiError("UNKNOWN_STATE", "État de place inconnu", 422) from None

    place, zone, site = await _load_place(session, current, place_id)
    if place.state == target.value:
        return {"changed": False, "place": place_payload(place, zone, site.code)}

    previous = place.state
    place.state = target.value
    place.updated_at = now_utc()
    session.add(
        PlaceChange(
            place_id=place.id,
            from_state=previous,
            to_state=target.value,
            author_user_id=current.user.id,
            author_label=current.user.full_name,
            reason=payload.reason,
        )
    )
    await session.commit()
    return {"changed": True, "place": place_payload(place, zone, site.code)}


async def list_history(
    session: AsyncSession,
    current: CurrentUser,
    site: str | None = None,
    place_code: str | None = None,
    limit: int = 50,
) -> list[dict]:
    stmt = (
        select(PlaceChange, Place, ParkingZone, Site.code)
        .join(Place, PlaceChange.place_id == Place.id)
        .join(ParkingZone, Place.zone_id == ParkingZone.id)
        .join(Site, ParkingZone.site_id == Site.id)
        .order_by(PlaceChange.at.desc())
        .limit(limit)
    )
    if current.role.value != "admin":
        stmt = stmt.where(Site.id.in_(current.site_ids))
    if site:
        stmt = stmt.where(Site.code == site)
    if place_code:
        stmt = stmt.where(Place.code == place_code)
    rows = (await session.execute(stmt)).all()
    return [
        {
            "id": change.id,
            "place_code": place.code,
            "zone": zone.code,
            "from_state": change.from_state,
            "to_state": change.to_state,
            "author": change.author_label,
            "at": change.at,
            "reason": change.reason,
        }
        for change, place, zone, _site_code in rows
    ]
