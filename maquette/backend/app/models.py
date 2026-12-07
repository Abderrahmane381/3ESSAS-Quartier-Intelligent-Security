import uuid
from datetime import UTC, date, datetime, time
from typing import Any

from sqlalchemy import (
    JSON,
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    String,
    Text,
    Time,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.db import Base
from app.enums import (
    CardStatus,
    Fonction,
    IncidentStatus,
    MissionSource,
    MissionStatus,
    PlaceState,
    PointageSource,
    PointageType,
    Priority,
    RequestStatus,
    Role,
)


def _uuid() -> uuid.UUID:
    return uuid.uuid4()


def now_utc() -> datetime:
    return datetime.now(UTC)


def _enum_check(column: str, values: Any) -> str:
    joined = ", ".join(f"'{member.value}'" for member in values)
    return f"{column} IN ({joined})"


class Site(Base):
    __tablename__ = "sites"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=_uuid)
    code: Mapped[str] = mapped_column(String(32), unique=True)
    name: Mapped[str] = mapped_column(String(120))
    address: Mapped[str | None] = mapped_column(String(200), default=None)


class User(Base):
    __tablename__ = "users"
    __table_args__ = (CheckConstraint(_enum_check("role", Role), name="ck_users_role"),)

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=_uuid)
    email: Mapped[str] = mapped_column(String(200), unique=True)
    password_hash: Mapped[str] = mapped_column(String(200))
    full_name: Mapped[str] = mapped_column(String(120))
    role: Mapped[str] = mapped_column(String(32))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)


class UserSite(Base):
    __tablename__ = "user_sites"

    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    site_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("sites.id", ondelete="CASCADE"), primary_key=True)


class Agent(Base):
    __tablename__ = "agents"
    __table_args__ = (CheckConstraint(_enum_check("fonction", Fonction), name="ck_agents_fonction"),)

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=_uuid)
    code: Mapped[str] = mapped_column(String(16), unique=True)
    full_name: Mapped[str] = mapped_column(String(120))
    fonction: Mapped[str] = mapped_column(String(32))
    phone: Mapped[str | None] = mapped_column(String(32), default=None)
    site_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("sites.id"))
    user_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("users.id"), unique=True, default=None)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)


class Shift(Base):
    __tablename__ = "shifts"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=_uuid)
    agent_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("agents.id", ondelete="CASCADE"), index=True)
    site_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("sites.id"))
    date: Mapped[date] = mapped_column(Date)
    start_time: Mapped[time] = mapped_column(Time)
    end_time: Mapped[time] = mapped_column(Time)
    label: Mapped[str] = mapped_column(String(120))


class Mission(Base):
    __tablename__ = "missions"
    __table_args__ = (
        CheckConstraint(_enum_check("status", MissionStatus), name="ck_missions_status"),
        CheckConstraint(_enum_check("source", MissionSource), name="ck_missions_source"),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=_uuid)
    code: Mapped[str] = mapped_column(String(16), unique=True)
    title: Mapped[str] = mapped_column(String(160))
    agent_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("agents.id"))
    site_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("sites.id"))
    starts_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    ends_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    status: Mapped[str] = mapped_column(String(32), default=MissionStatus.planifiee.value)
    source: Mapped[str] = mapped_column(String(32), default=MissionSource.manager.value)


class Pointage(Base):
    __tablename__ = "pointages"
    __table_args__ = (
        CheckConstraint(_enum_check("type", PointageType), name="ck_pointages_type"),
        CheckConstraint(_enum_check("source", PointageSource), name="ck_pointages_source"),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=_uuid)
    agent_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("agents.id"), index=True)
    type: Mapped[str] = mapped_column(String(16))
    at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now_utc)
    source: Mapped[str] = mapped_column(String(16), default=PointageSource.qr.value)


class Incident(Base):
    __tablename__ = "incidents"
    __table_args__ = (
        CheckConstraint(_enum_check("priority", Priority), name="ck_incidents_priority"),
        CheckConstraint(_enum_check("status", IncidentStatus), name="ck_incidents_status"),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=_uuid)
    ref: Mapped[str] = mapped_column(String(24), unique=True, index=True)
    category: Mapped[str] = mapped_column(String(64))
    priority: Mapped[str] = mapped_column(String(16))
    status: Mapped[str] = mapped_column(String(16), default=IncidentStatus.nouveau.value)
    site_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("sites.id"), index=True)
    zone_label: Mapped[str] = mapped_column(String(64))
    declared_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now_utc)
    agent_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("agents.id"), default=None)
    description: Mapped[str] = mapped_column(Text)
    declarant_label: Mapped[str] = mapped_column(String(120))
    created_by: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("users.id"), default=None)

    events: Mapped[list["IncidentEvent"]] = relationship(
        back_populates="incident",
        cascade="all, delete-orphan",
        order_by="IncidentEvent.at",
        lazy="selectin",
    )


class IncidentEvent(Base):
    __tablename__ = "incident_events"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=_uuid)
    incident_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("incidents.id", ondelete="CASCADE"), index=True
    )
    status: Mapped[str] = mapped_column(String(16))
    at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now_utc)
    author_user_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("users.id"), default=None)
    author_label: Mapped[str] = mapped_column(String(120))
    comment: Mapped[str | None] = mapped_column(Text, default=None)

    incident: Mapped[Incident] = relationship(back_populates="events")


class ParkingZone(Base):
    __tablename__ = "parking_zones"
    __table_args__ = (UniqueConstraint("site_id", "code", name="uq_parking_zones_site_code"),)

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=_uuid)
    code: Mapped[str] = mapped_column(String(8))
    name: Mapped[str] = mapped_column(String(80))
    site_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("sites.id"), index=True)
    level: Mapped[str | None] = mapped_column(String(32), default=None)


class Place(Base):
    __tablename__ = "places"
    __table_args__ = (
        CheckConstraint(_enum_check("state", PlaceState), name="ck_places_state"),
        UniqueConstraint("zone_id", "code", name="uq_places_zone_code"),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=_uuid)
    zone_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("parking_zones.id"), index=True)
    code: Mapped[str] = mapped_column(String(16))
    state: Mapped[str] = mapped_column(String(16), default=PlaceState.libre.value)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now_utc)


class PlaceChange(Base):
    __tablename__ = "place_changes"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=_uuid)
    place_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("places.id"), index=True)
    from_state: Mapped[str] = mapped_column(String(16))
    to_state: Mapped[str] = mapped_column(String(16))
    author_user_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("users.id"), default=None)
    author_label: Mapped[str] = mapped_column(String(120))
    at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now_utc)
    reason: Mapped[str | None] = mapped_column(String(200), default=None)


class Resident(Base):
    __tablename__ = "residents"
    __table_args__ = (CheckConstraint(_enum_check("card_status", CardStatus), name="ck_residents_card"),)

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=_uuid)
    code: Mapped[str] = mapped_column(String(16), unique=True)
    full_name: Mapped[str] = mapped_column(String(120))
    site_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("sites.id"), index=True)
    unit_label: Mapped[str] = mapped_column(String(80))
    user_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("users.id"), unique=True, default=None)
    card_number: Mapped[str] = mapped_column(String(32))
    card_status: Mapped[str] = mapped_column(String(16), default=CardStatus.active.value)

    requests: Mapped[list["ResidentRequest"]] = relationship(
        back_populates="resident",
        cascade="all, delete-orphan",
        order_by="ResidentRequest.created_at.desc()",
        lazy="selectin",
    )


class ResidentRequest(Base):
    __tablename__ = "resident_requests"
    __table_args__ = (
        CheckConstraint(_enum_check("status", RequestStatus), name="ck_requests_status"),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=_uuid)
    resident_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("residents.id", ondelete="CASCADE"), index=True
    )
    type: Mapped[str] = mapped_column(String(64))
    status: Mapped[str] = mapped_column(String(16), default=RequestStatus.en_attente.value)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now_utc)
    decided_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), default=None)
    decided_by: Mapped[str | None] = mapped_column(String(120), default=None)
    comment: Mapped[str | None] = mapped_column(Text, default=None)

    resident: Mapped[Resident] = relationship(back_populates="requests")


class Document(Base):
    __tablename__ = "documents"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=_uuid)
    title: Mapped[str] = mapped_column(String(200))
    reference: Mapped[str] = mapped_column(String(64))
    excerpt: Mapped[str] = mapped_column(Text)
    keywords: Mapped[list[str]] = mapped_column(JSON, default=list)
    site_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("sites.id"), default=None)


class AuthSession(Base):
    __tablename__ = "sessions"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=_uuid)
    token_hash: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now_utc)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
