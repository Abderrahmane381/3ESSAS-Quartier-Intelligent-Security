"""Generate randomized prototype data and ingest it into PostgreSQL.

Usage (from `maquette/backend`):

    uv run python -m app.generate
    uv run python -m app.generate --seed 42 --incidents 60 --residents 20

The referential data (sites, zones, agents, users, documents) comes from `app.seed`;
this module replaces the operational data (incidents + history, shifts, missions,
pointages, residents + requests, place states + history) with random records.
"""

import argparse
import asyncio
import random
from datetime import UTC, datetime, time, timedelta

from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.db import SessionLocal, init_db
from app.enums import (
    INCIDENT_CATEGORIES,
    REQUEST_TYPES,
    CardStatus,
    IncidentStatus,
    MissionSource,
    MissionStatus,
    PlaceState,
    PointageSource,
    PointageType,
    Priority,
    RequestStatus,
)
from app.models import (
    Agent,
    Incident,
    IncidentEvent,
    Mission,
    Place,
    PlaceChange,
    Pointage,
    Resident,
    ResidentRequest,
    Shift,
    Site,
    User,
)
from app.seed import PASSWORD, seed

RESIDENT_EMAIL = "resident@3essas.test"

INCIDENT_PATHS: dict[IncidentStatus, list[IncidentStatus]] = {
    IncidentStatus.nouveau: [IncidentStatus.nouveau],
    IncidentStatus.qualifie: [IncidentStatus.nouveau, IncidentStatus.qualifie],
    IncidentStatus.affecte: [IncidentStatus.nouveau, IncidentStatus.qualifie, IncidentStatus.affecte],
    IncidentStatus.en_cours: [
        IncidentStatus.nouveau,
        IncidentStatus.qualifie,
        IncidentStatus.affecte,
        IncidentStatus.en_cours,
    ],
    IncidentStatus.verifie: [
        IncidentStatus.nouveau,
        IncidentStatus.qualifie,
        IncidentStatus.affecte,
        IncidentStatus.en_cours,
        IncidentStatus.verifie,
    ],
    IncidentStatus.clos: [
        IncidentStatus.nouveau,
        IncidentStatus.qualifie,
        IncidentStatus.affecte,
        IncidentStatus.en_cours,
        IncidentStatus.verifie,
        IncidentStatus.clos,
    ],
    IncidentStatus.rejete: [IncidentStatus.nouveau, IncidentStatus.rejete],
}

STATUS_WEIGHTS = {
    IncidentStatus.nouveau: 20,
    IncidentStatus.qualifie: 14,
    IncidentStatus.affecte: 15,
    IncidentStatus.en_cours: 20,
    IncidentStatus.verifie: 9,
    IncidentStatus.clos: 17,
    IncidentStatus.rejete: 5,
}

ZONES = [
    "Entrée principale",
    "Parking",
    "Bâtiment A",
    "Bâtiment B",
    "Espaces verts",
    "Local poubelles",
]

DESCRIPTIONS = [
    "Portail bloqué en position ouverte (donnée générée).",
    "Deux lampadaires éteints près de l'aire de jeux (donnée générée).",
    "Conteneurs débordants devant le local (donnée générée).",
    "Véhicule stationné devant l'accès pompiers (donnée générée).",
    "Vitre fissurée au niveau du hall (donnée générée).",
    "Néon clignotant au niveau -1 (donnée générée).",
    "Personne non identifiée près du portail (donnée générée).",
    "Bruit répété signalé en soirée (donnée générée).",
    "Trace de vandalisme sur une place visiteurs (donnée générée).",
]

SHIFT_LABELS = [
    "Surveillance parking",
    "Gardiennage",
    "Ronde de sécurité",
    "Renfort ronde",
    "Contrôle des accès",
]

MISSION_TITLES = [
    "Contrôle du stationnement",
    "Ronde de sécurité des bâtiments",
    "Vérification de l'éclairage",
    "Contrôle des accès visiteurs",
    "Ronde des espaces verts",
    "Vérification du local poubelles",
]

REJECT_REASONS = [
    "Hors périmètre de la plateforme (généré)",
    "Doublon d'un signalement existant (généré)",
    "Informations insuffisantes (généré)",
]

REQUEST_COMMENTS = [
    "Demande générée automatiquement",
    "Carte déclarée perdue (généré)",
    "Mise à jour après déménagement (généré)",
]

PLACE_REASONS = [
    "Marquage au sol en cours",
    "Fuite d'eau signalée",
    "Travaux de maintenance",
    "Place réservée à un prestataire",
]

AUTHOR_BY_STATUS = {
    IncidentStatus.nouveau: "Déclaration (générée)",
    IncidentStatus.qualifie: "Gestionnaire (généré)",
    IncidentStatus.affecte: "Gestionnaire (généré)",
    IncidentStatus.en_cours: "Agent de terrain (généré)",
    IncidentStatus.verifie: "Gestionnaire (généré)",
    IncidentStatus.clos: "Gestionnaire (généré)",
    IncidentStatus.rejete: "Gestionnaire (généré)",
}


def _weighted(rng: random.Random, weights: dict) -> object:
    population = list(weights.keys())
    return rng.choices(population, weights=list(weights.values()), k=1)[0]


def _at(day, hour: int, minute: int = 0) -> datetime:
    return datetime.combine(day, time(hour, minute), tzinfo=UTC)


async def _clear_operational(session: AsyncSession) -> None:
    for model in (
        PlaceChange,
        IncidentEvent,
        Incident,
        Pointage,
        Mission,
        Shift,
        ResidentRequest,
        Resident,
    ):
        await session.execute(delete(model))
    await session.flush()


async def generate(
    session: AsyncSession,
    random_seed: int = 7,
    incidents: int = 40,
    residents: int = 12,
    shifts: int = 24,
    missions: int = 16,
    history: int = 40,
    requests: int = 18,
    pointages: int = 20,
) -> dict:
    rng = random.Random(random_seed)
    now = datetime.now(UTC)
    today = now.date()

    await _clear_operational(session)

    sites = list(await session.scalars(select(Site)))
    agents = list(await session.scalars(select(Agent).where(Agent.is_active.is_(True))))
    agents_by_site: dict = {}
    for agent in agents:
        agents_by_site.setdefault(agent.site_id, []).append(agent)

    # --- residents (+ requests) -------------------------------------------------
    resident_user = await session.scalar(
        select(User).where(User.email == RESIDENT_EMAIL)
    )
    resident_rows: list[Resident] = []
    for index in range(1, residents + 1):
        resident = Resident(
            code=f"RES-{index:03d}",
            full_name=f"Résident Aléatoire {index:02d}",
            site_id=rng.choice(sites).id,
            unit_label=f"Bât. {rng.choice('ABCD')} – Apt {rng.randint(1, 40):02d}",
            card_number=f"CARTE-R-{rng.randint(1000, 9999)}",
            card_status=CardStatus.bloquee.value
            if rng.random() < 0.12
            else CardStatus.active.value,
            user_id=resident_user.id if index == 1 else None,
        )
        session.add(resident)
        resident_rows.append(resident)
    await session.flush()

    if resident_rows and resident_user is not None:
        # The demo resident only sees their own record: make the card active.
        resident_rows[0].card_status = CardStatus.active.value

    for _ in range(requests):
        resident = rng.choice(resident_rows)
        target = _weighted(
            rng,
            {
                RequestStatus.en_attente: 40,
                RequestStatus.acceptee: 42,
                RequestStatus.refusee: 18,
            },
        )
        request_type = rng.choice(REQUEST_TYPES)
        created_at = now - timedelta(hours=rng.randint(2, 30 * 24))
        decided = target is not RequestStatus.en_attente
        request = ResidentRequest(
            resident_id=resident.id,
            type=request_type,
            status=target.value,
            created_at=created_at,
            decided_at=created_at + timedelta(hours=rng.randint(1, 20)) if decided else None,
            decided_by="Gestionnaire (généré)" if decided else None,
            comment=rng.choice(REQUEST_COMMENTS)
            if target is RequestStatus.refusee
            else None,
        )
        if target is RequestStatus.acceptee and request_type.startswith("Blocage de carte"):
            resident.card_status = CardStatus.bloquee.value
        session.add(request)

    # --- incidents (+ history) --------------------------------------------------
    statuses = list(STATUS_WEIGHTS.keys())
    weights = list(STATUS_WEIGHTS.values())
    year = now.year
    for index in range(1, incidents + 1):
        target = rng.choices(statuses, weights=weights, k=1)[0]
        path = list(INCIDENT_PATHS[target])
        if target is IncidentStatus.rejete and rng.random() < 0.3:
            path = [IncidentStatus.nouveau, IncidentStatus.qualifie, IncidentStatus.rejete]

        site = rng.choice(sites)
        site_agents = agents_by_site.get(site.id) or agents
        agent = rng.choice(site_agents) if IncidentStatus.affecte in path else None
        declared_at = now - timedelta(hours=rng.randint(12, 30 * 24))

        incident = Incident(
            ref=f"INC-{year}-{index:04d}",
            category=rng.choice(INCIDENT_CATEGORIES),
            priority=rng.choice(list(Priority)).value,
            status=path[-1].value,
            site_id=site.id,
            zone_label=rng.choice(ZONES),
            description=rng.choice(DESCRIPTIONS),
            declarant_label=rng.choice(
                ["Résident (généré)", "Gardien (généré)", "Agent parking (généré)"]
            ),
            declared_at=declared_at,
            agent_id=agent.id if agent else None,
        )

        moment = declared_at
        for step in path:
            comment = None
            if step is IncidentStatus.affecte and agent is not None:
                comment = f"Affecté à {agent.full_name} ({agent.code})"
            elif step is IncidentStatus.rejete:
                comment = rng.choice(REJECT_REASONS)
            incident.events.append(
                IncidentEvent(
                    status=step.value,
                    at=moment,
                    author_label=AUTHOR_BY_STATUS[step],
                    comment=comment,
                )
            )
            moment = moment + timedelta(minutes=rng.randint(4, 70))
        session.add(incident)

    # --- shifts -----------------------------------------------------------------
    created_shifts: list[Shift] = []
    attempts = 0
    while len(created_shifts) < shifts and attempts < shifts * 25:
        attempts += 1
        agent = rng.choice(agents)
        day = today + timedelta(days=rng.randint(-2, 3))
        start_hour = rng.randint(6, 19)
        duration = rng.choice([4, 6, 8])
        end_hour = min(start_hour + duration, 23)
        if end_hour <= start_hour:
            continue
        overlaps = any(
            existing.agent_id == agent.id
            and existing.date == day
            and existing.start_time < time(end_hour, 0)
            and existing.end_time > time(start_hour, 0)
            for existing in created_shifts
        )
        if overlaps:
            continue
        shift = Shift(
            agent_id=agent.id,
            site_id=agent.site_id,
            date=day,
            start_time=time(start_hour, 0),
            end_time=time(end_hour, 0),
            label=rng.choice(SHIFT_LABELS),
        )
        created_shifts.append(shift)
        session.add(shift)

    # --- missions ---------------------------------------------------------------
    for index in range(1, missions + 1):
        agent = rng.choice(agents)
        start_hour = rng.randint(6, 19)
        session.add(
            Mission(
                code=f"MIS-{400 + index}",
                title=rng.choice(MISSION_TITLES),
                agent_id=agent.id,
                site_id=agent.site_id,
                starts_at=_at(today, start_hour),
                ends_at=_at(today, min(start_hour + rng.randint(1, 3), 23)),
                status=rng.choices(
                    list(MissionStatus),
                    weights=[35, 30, 30, 5],
                    k=1,
                )[0].value,
                source=MissionSource.manager.value,
            )
        )

    # --- pointages --------------------------------------------------------------
    created_pointages = 0
    last_type: dict = {}
    attempts = 0
    while created_pointages < pointages and agents and attempts < pointages * 20:
        attempts += 1
        agent = rng.choice(agents)
        current = last_type.get(agent.id)
        entry = current != PointageType.entree.value
        pointage_type = PointageType.entree if entry else PointageType.sortie
        hour = rng.randint(5, 9) if entry else rng.randint(13, 18)
        session.add(
            Pointage(
                agent_id=agent.id,
                type=pointage_type.value,
                at=_at(today, hour, rng.choice([0, 5, 15, 30])),
                source=PointageSource.qr.value,
            )
        )
        last_type[agent.id] = pointage_type.value
        created_pointages += 1

    # --- parking states + history ----------------------------------------------
    places = list(await session.scalars(select(Place)))
    for place in places:
        place.state = rng.choices(
            list(PlaceState), weights=[62, 28, 10], k=1
        )[0].value

    for _ in range(history):
        place = rng.choice(places)
        from_state, to_state = rng.sample(list(PlaceState), k=2)
        session.add(
            PlaceChange(
                place_id=place.id,
                from_state=from_state.value,
                to_state=to_state.value,
                author_label=rng.choice(["Agent parking (généré)", "Gestionnaire (généré)"]),
                at=now - timedelta(hours=rng.randint(1, 20 * 24)),
                reason=rng.choice(PLACE_REASONS) if rng.random() < 0.6 else None,
            )
        )

    await session.commit()

    return {
        "incidents": incidents,
        "residents": residents,
        "shifts": len(created_shifts),
        "missions": missions,
        "pointages": created_pointages,
        "place_changes": history,
        "requests": requests,
        "password": PASSWORD,
    }


def _parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Generate randomized prototype data.")
    parser.add_argument("--seed", type=int, default=7, help="random seed (reproducible)")
    parser.add_argument("--incidents", type=int, default=40)
    parser.add_argument("--residents", type=int, default=12)
    parser.add_argument("--shifts", type=int, default=24)
    parser.add_argument("--missions", type=int, default=16)
    parser.add_argument("--history", type=int, default=40)
    parser.add_argument("--requests", type=int, default=18)
    parser.add_argument("--pointages", type=int, default=20)
    return parser.parse_args()


async def _main() -> None:
    args = _parse_args()
    await init_db()
    async with SessionLocal() as session:
        await seed(session)
        summary = await generate(
            session,
            random_seed=args.seed,
            incidents=args.incidents,
            residents=args.residents,
            shifts=args.shifts,
            missions=args.missions,
            history=args.history,
            requests=args.requests,
            pointages=args.pointages,
        )
    print("Generated:", summary)


if __name__ == "__main__":
    asyncio.run(_main())
