import uuid
from datetime import date, datetime, time

from pydantic import BaseModel, Field


def to_camel(value: str) -> str:
    head, *tail = value.split("_")
    return head + "".join(part.capitalize() for part in tail)


class CamelModel(BaseModel):
    model_config = {
        "alias_generator": to_camel,
        "populate_by_name": True,
        "extra": "forbid",
    }


class LoginIn(CamelModel):
    email: str
    password: str


class UserOut(CamelModel):
    id: uuid.UUID
    email: str
    full_name: str
    role: str
    sites: list[str]
    agent_code: str | None = None
    resident_code: str | None = None


class MeOut(CamelModel):
    user: UserOut
    modules: list[str]
    home_path: str


class HealthOut(CamelModel):
    status: str
    database: str


class AgentOut(CamelModel):
    id: uuid.UUID
    code: str
    full_name: str
    fonction: str
    phone: str | None = None
    site: str


class SiteOut(CamelModel):
    code: str
    name: str


class ShiftIn(CamelModel):
    agent_code: str
    site_code: str
    date: date
    start: time
    end: time
    label: str = Field(min_length=1, max_length=120)


class ShiftOut(CamelModel):
    id: uuid.UUID
    agent_code: str
    agent_name: str
    site: str
    date: date
    start: time
    end: time
    label: str


class IncidentEventOut(CamelModel):
    status: str
    at: datetime
    author: str
    comment: str | None = None


class IncidentOut(CamelModel):
    ref: str
    category: str
    priority: str
    status: str
    site: str
    zone: str
    declared_at: datetime
    agent_code: str | None = None
    agent_name: str | None = None
    description: str
    declarant: str
    events: list[IncidentEventOut]


class IncidentCreateIn(CamelModel):
    category: str
    priority: str
    site_code: str
    zone: str
    description: str = Field(min_length=3, max_length=2000)


class IncidentTransitionIn(CamelModel):
    to: str
    agent_code: str | None = None
    comment: str | None = None


class PointageOut(CamelModel):
    id: uuid.UUID
    agent_code: str
    type: str
    at: datetime
    source: str


class PunchIn(CamelModel):
    token: str


class QrOut(CamelModel):
    site: str
    token: str


class MissionOut(CamelModel):
    id: uuid.UUID
    code: str
    title: str
    agent_code: str
    site: str
    starts_at: datetime
    ends_at: datetime
    status: str
    source: str


class MissionCreateIn(CamelModel):
    title: str = Field(min_length=3, max_length=160)
    agent_code: str
    site_code: str
    starts_at: datetime
    ends_at: datetime
    source: str = "manager"


class MissionStatusIn(CamelModel):
    status: str


class ZoneCounts(CamelModel):
    libre: int = 0
    occupee: int = 0
    indisponible: int = 0
    total: int = 0


class ZoneOut(CamelModel):
    id: uuid.UUID
    code: str
    name: str
    site: str
    counts: ZoneCounts


class PlaceOut(CamelModel):
    id: uuid.UUID
    code: str
    zone: str
    site: str
    state: str
    updated_at: datetime


class PlaceUpdateIn(CamelModel):
    state: str
    reason: str | None = Field(default=None, max_length=200)


class PlaceUpdateOut(CamelModel):
    changed: bool
    place: PlaceOut


class PlaceChangeOut(CamelModel):
    id: uuid.UUID
    place_code: str
    zone: str
    from_state: str
    to_state: str
    author: str
    at: datetime
    reason: str | None = None


class CardOut(CamelModel):
    number: str
    status: str


class RequestOut(CamelModel):
    id: uuid.UUID
    type: str
    status: str
    created_at: datetime
    decided_at: datetime | None = None
    decided_by: str | None = None
    comment: str | None = None


class ResidentOut(CamelModel):
    id: uuid.UUID
    code: str
    full_name: str
    site: str
    unit: str
    card: CardOut
    requests: list[RequestOut]


class CardUpdateIn(CamelModel):
    status: str
    reason: str | None = Field(default=None, max_length=200)


class RequestCreateIn(CamelModel):
    type: str
    comment: str | None = Field(default=None, max_length=500)


class RequestDecisionIn(CamelModel):
    status: str
    comment: str | None = Field(default=None, max_length=500)


class DashboardIncidents(CamelModel):
    open: int
    by_status: dict[str, int]
    by_priority: dict[str, int]


class DashboardParking(CamelModel):
    total: int
    libre: int
    occupee: int
    indisponible: int
    by_zone: list[ZoneOut]


class ActivityOut(CamelModel):
    at: datetime
    kind: str
    label: str
    actor: str


class DashboardOut(CamelModel):
    site: str | None
    period_from: datetime
    period_to: datetime
    incidents: DashboardIncidents
    average_take_charge_minutes: float | None
    parking: DashboardParking
    shifts_today: int
    missions_in_progress: int
    recent_activity: list[ActivityOut]


class SourceOut(CamelModel):
    reference: str
    title: str
    excerpt: str


class AskIn(CamelModel):
    question: str = Field(min_length=2, max_length=500)


class AskOut(CamelModel):
    status: str
    reponse: str | None = None
    message: str | None = None
    sources: list[SourceOut] = []
