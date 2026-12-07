import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import CurrentUser
from app.core.errors import ApiError
from app.enums import REQUEST_TYPES, CardStatus, RequestStatus
from app.models import Resident, ResidentRequest, Site, now_utc
from app.schemas import CardUpdateIn, RequestCreateIn, RequestDecisionIn


def request_payload(request: ResidentRequest) -> dict:
    return {
        "id": request.id,
        "type": request.type,
        "status": request.status,
        "created_at": request.created_at,
        "decided_at": request.decided_at,
        "decided_by": request.decided_by,
        "comment": request.comment,
    }


def resident_payload(resident: Resident, site_code: str) -> dict:
    return {
        "id": resident.id,
        "code": resident.code,
        "full_name": resident.full_name,
        "site": site_code,
        "unit": resident.unit_label,
        "card": {"number": resident.card_number, "status": resident.card_status},
        "requests": [
            request_payload(request)
            for request in sorted(
                resident.requests, key=lambda item: item.created_at, reverse=True
            )
        ],
    }


def _can_read_all(current: CurrentUser) -> bool:
    return current.can("residents:read")


def _allows_resident(current: CurrentUser, resident: Resident) -> bool:
    if current.role.value == "admin" or _can_read_all(current):
        return current.allows_site(resident.site_id)
    return current.resident is not None and current.resident.id == resident.id


async def list_residents(
    session: AsyncSession,
    current: CurrentUser,
    site: str | None = None,
    query: str | None = None,
) -> list[dict]:
    if not _can_read_all(current) and current.resident is None:
        raise ApiError("FORBIDDEN", "Accès aux résidents non autorisé", 403)

    stmt = select(Resident, Site.code).join(Site, Resident.site_id == Site.id).order_by(Resident.code)
    if _can_read_all(current):
        if current.role.value != "admin":
            stmt = stmt.where(Resident.site_id.in_(current.site_ids))
        if site:
            stmt = stmt.where(Site.code == site)
        if query:
            needle = f"%{query}%"
            stmt = stmt.where(Resident.full_name.ilike(needle))
    else:
        stmt = stmt.where(Resident.id == current.resident.id)

    rows = (await session.execute(stmt)).all()
    return [resident_payload(resident, site_code) for resident, site_code in rows]


async def _load(
    session: AsyncSession, current: CurrentUser, code: str
) -> tuple[Resident, Site]:
    row = (
        await session.execute(
            select(Resident, Site).join(Site, Resident.site_id == Site.id).where(Resident.code == code)
        )
    ).first()
    if row is None or not _allows_resident(current, row[0]):
        raise ApiError("RESIDENT_NOT_FOUND", "Résident introuvable", 404)
    return row[0], row[1]


async def get_resident(session: AsyncSession, current: CurrentUser, code: str) -> dict:
    resident, site = await _load(session, current, code)
    return resident_payload(resident, site.code)


async def update_card(
    session: AsyncSession, current: CurrentUser, code: str, payload: CardUpdateIn
) -> dict:
    current.require("cards:manage")
    try:
        target = CardStatus(payload.status)
    except ValueError:
        raise ApiError("UNKNOWN_CARD_STATUS", "Statut de carte inconnu", 422) from None

    resident, site = await _load(session, current, code)
    resident.card_status = target.value
    await session.commit()
    return resident_payload(resident, site.code)


async def create_request(
    session: AsyncSession, current: CurrentUser, code: str, payload: RequestCreateIn
) -> dict:
    owns_record = current.resident is not None and current.resident.code == code
    if not owns_record and not current.can("cards:manage"):
        raise ApiError("FORBIDDEN", "Demande possible uniquement pour son propre logement", 403)
    if payload.type not in REQUEST_TYPES:
        raise ApiError("UNKNOWN_REQUEST_TYPE", "Type de demande inconnu", 422)

    resident, site = await _load(session, current, code)
    resident.requests.append(
        ResidentRequest(
            type=payload.type,
            status=RequestStatus.en_attente.value,
            comment=payload.comment,
            created_at=now_utc(),
        )
    )
    await session.commit()
    return resident_payload(resident, site.code)


async def decide_request(
    session: AsyncSession, current: CurrentUser, request_id: uuid.UUID, payload: RequestDecisionIn
) -> dict:
    current.require("cards:manage")
    try:
        target = RequestStatus(payload.status)
    except ValueError:
        raise ApiError("UNKNOWN_REQUEST_STATUS", "Statut de demande inconnu", 422) from None
    if target is RequestStatus.en_attente:
        raise ApiError("INVALID_DECISION", "Une décision doit être acceptée ou refusée", 422)
    if target is RequestStatus.refusee and not (payload.comment or "").strip():
        raise ApiError("COMMENT_REQUIRED", "Un motif de refus est requis", 422)

    row = (
        await session.execute(
            select(ResidentRequest, Resident, Site)
            .join(Resident, ResidentRequest.resident_id == Resident.id)
            .join(Site, Resident.site_id == Site.id)
            .where(ResidentRequest.id == request_id)
        )
    ).first()
    if row is None or not current.allows_site(row[2].id):
        raise ApiError("REQUEST_NOT_FOUND", "Demande introuvable", 404)
    request, resident, site = row

    if RequestStatus(request.status) is not RequestStatus.en_attente:
        raise ApiError("REQUEST_ALREADY_DECIDED", "Cette demande a déjà été traitée", 409)

    request.status = target.value
    request.decided_at = now_utc()
    request.decided_by = current.user.full_name
    request.comment = payload.comment or request.comment

    # Accepting a card-loss request blocks the card in the same transaction.
    if target is RequestStatus.acceptee and request.type.startswith("Blocage de carte"):
        resident.card_status = CardStatus.bloquee.value

    await session.commit()
    return resident_payload(resident, site.code)
