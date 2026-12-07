"""Seed the prototype database with the fictional fixtures of the maquette."""

import asyncio
from datetime import UTC, datetime, time, timedelta

from sqlalchemy import delete
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.db import SessionLocal, init_db
from app.core.security import hash_password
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
from app.models import (
    Agent,
    AuthSession,
    Document,
    Incident,
    IncidentEvent,
    Mission,
    ParkingZone,
    Place,
    PlaceChange,
    Pointage,
    Resident,
    ResidentRequest,
    Shift,
    Site,
    User,
    UserSite,
)

PASSWORD = "demo1234"

SITE_ROWS = [
    ("ORANGERS", "Résidence Les Orangers"),
    ("ANDALOUS", "Résidence Al Andalous"),
    ("PALMIERS", "Résidence Les Palmiers"),
]

AGENT_ROWS = [
    ("AG-01", "Y. Démo", Fonction.agent_parking, "ORANGERS"),
    ("AG-02", "S. Exemple", Fonction.gardien, "ORANGERS"),
    ("AG-03", "K. Fictif", Fonction.gardien, "ANDALOUS"),
    ("AG-04", "M. Test", Fonction.agent_parking, "ANDALOUS"),
    ("AG-05", "R. Modèle", Fonction.agent_securite, "PALMIERS"),
]

USER_ROWS = [
    ("admin@3essas.test", "Administrateur Test", Role.admin, ["ORANGERS", "ANDALOUS", "PALMIERS"], None),
    ("gestionnaire@3essas.test", "Gestionnaire Test", Role.gestionnaire, ["ORANGERS", "ANDALOUS", "PALMIERS"], None),
    ("securite@3essas.test", "Responsable Sécurité Test", Role.responsable_securite, ["ORANGERS", "ANDALOUS", "PALMIERS"], None),
    ("gardien@3essas.test", "S. Exemple", Role.gardien, ["ORANGERS"], "AG-02"),
    ("parking@3essas.test", "Y. Démo", Role.agent_parking, ["ORANGERS"], "AG-01"),
]

ZONE_ROWS = [
    ("A", "Zone A — Sous-sol", "ORANGERS", "Sous-sol"),
    ("B", "Zone B — Extérieur", "ORANGERS", "Extérieur"),
    ("C", "Zone C — Cour", "ANDALOUS", "Cour"),
    ("D", "Zone D — Visiteurs", "PALMIERS", "Extérieur"),
]

# L = Libre, O = Occupée, I = Indisponible
ZONE_LAYOUTS = {"A": "OOLOOLIOOLOO", "B": "LOLLOOLIOL", "C": "OOOLOLOI", "D": "LLOLLLOL"}
STATE_BY_LETTER = {
    "L": PlaceState.libre.value,
    "O": PlaceState.occupee.value,
    "I": PlaceState.indisponible.value,
}


def _at(day, hour: int, minute: int = 0) -> datetime:
    return datetime.combine(day, time(hour, minute), tzinfo=UTC)


async def _clear(session: AsyncSession) -> None:
    for model in (
        PlaceChange,
        Place,
        ParkingZone,
        IncidentEvent,
        Incident,
        Pointage,
        Mission,
        Shift,
        ResidentRequest,
        Resident,
        Agent,
        Document,
        UserSite,
        AuthSession,
        User,
        Site,
    ):
        await session.execute(delete(model))
    await session.commit()


async def seed(session: AsyncSession, reset: bool = True) -> None:
    if reset:
        await _clear(session)

    now = datetime.now(UTC)
    today = now.date()

    sites: dict[str, Site] = {}
    for code, name in SITE_ROWS:
        site = Site(code=code, name=name)
        session.add(site)
        sites[code] = site
    await session.flush()

    users: dict[str, User] = {}
    for email, full_name, role, _site_codes, _agent_code in USER_ROWS:
        user = User(
            email=email,
            password_hash=hash_password(PASSWORD),
            full_name=full_name,
            role=role.value,
        )
        session.add(user)
        users[email] = user
    await session.flush()

    for email, _full_name, _role, site_codes, _agent_code in USER_ROWS:
        for site_code in site_codes:
            session.add(UserSite(user_id=users[email].id, site_id=sites[site_code].id))
    await session.flush()

    agents: dict[str, Agent] = {}
    agent_user = {row[4]: row[0] for row in USER_ROWS if row[4]}
    for code, full_name, fonction, site_code in AGENT_ROWS:
        email = agent_user.get(code)
        agent = Agent(
            code=code,
            full_name=full_name,
            fonction=fonction.value,
            site_id=sites[site_code].id,
            user_id=users[email].id if email else None,
        )
        session.add(agent)
        agents[code] = agent
    await session.flush()

    zones: dict[str, ParkingZone] = {}
    for code, name, site_code, level in ZONE_ROWS:
        zone = ParkingZone(code=code, name=name, site_id=sites[site_code].id, level=level)
        session.add(zone)
        zones[code] = zone
    await session.flush()

    places: dict[str, Place] = {}
    for zone_code, layout in ZONE_LAYOUTS.items():
        for index, letter in enumerate(layout, start=1):
            place = Place(
                zone_id=zones[zone_code].id,
                code=f"{zone_code}-{index:02d}",
                state=STATE_BY_LETTER[letter],
            )
            session.add(place)
            places[place.code] = place
    await session.flush()

    session.add_all(
        [
            PlaceChange(
                place_id=places["C-08"].id,
                from_state=PlaceState.libre.value,
                to_state=PlaceState.indisponible.value,
                author_label="Agent parking (simulé)",
                at=now - timedelta(hours=2),
                reason="Marquage au sol en cours",
            ),
            PlaceChange(
                place_id=places["A-07"].id,
                from_state=PlaceState.occupee.value,
                to_state=PlaceState.indisponible.value,
                author_label="Gestionnaire (simulé)",
                at=now - timedelta(hours=3),
                reason="Fuite d'eau signalée",
            ),
            PlaceChange(
                place_id=places["B-02"].id,
                from_state=PlaceState.libre.value,
                to_state=PlaceState.occupee.value,
                author_label="Agent parking (simulé)",
                at=now - timedelta(hours=4),
            ),
        ]
    )

    session.add_all(
        [
            Shift(
                agent_id=agents["AG-01"].id,
                site_id=sites["ORANGERS"].id,
                date=today,
                start_time=time(6, 0),
                end_time=time(14, 0),
                label="Surveillance parking",
            ),
            Shift(
                agent_id=agents["AG-02"].id,
                site_id=sites["ORANGERS"].id,
                date=today,
                start_time=time(14, 0),
                end_time=time(22, 0),
                label="Gardiennage",
            ),
            Shift(
                agent_id=agents["AG-03"].id,
                site_id=sites["ANDALOUS"].id,
                date=today,
                start_time=time(6, 0),
                end_time=time(14, 0),
                label="Gardiennage",
            ),
            Shift(
                agent_id=agents["AG-03"].id,
                site_id=sites["PALMIERS"].id,
                date=today,
                start_time=time(12, 0),
                end_time=time(18, 0),
                label="Renfort ronde",
            ),
            Shift(
                agent_id=agents["AG-04"].id,
                site_id=sites["ANDALOUS"].id,
                date=today,
                start_time=time(14, 0),
                end_time=time(22, 0),
                label="Surveillance parking",
            ),
            Shift(
                agent_id=agents["AG-05"].id,
                site_id=sites["PALMIERS"].id,
                date=today,
                start_time=time(8, 0),
                end_time=time(16, 0),
                label="Sécurité",
            ),
        ]
    )

    mission_rows = [
        ("MIS-301", "Contrôle du stationnement — Zone A", "AG-01", "ORANGERS", 8, 0, 10, 0, MissionStatus.en_cours),
        ("MIS-302", "Ronde de sécurité des bâtiments", "AG-02", "ORANGERS", 14, 0, 16, 0, MissionStatus.planifiee),
        ("MIS-303", "Vérification de l'éclairage parking", "AG-03", "ANDALOUS", 7, 0, 8, 0, MissionStatus.terminee),
        ("MIS-304", "Intervention INC-2026-0143", "AG-05", "PALMIERS", 9, 0, 11, 0, MissionStatus.en_cours),
        ("MIS-305", "Accueil d'un prestataire (fictif)", "AG-04", "ANDALOUS", 15, 0, 15, 30, MissionStatus.planifiee),
        ("MIS-306", "Ronde espaces verts", "AG-03", "PALMIERS", 12, 30, 13, 30, MissionStatus.annulee),
    ]
    for code, title, agent_code, site_code, start_hour, start_min, end_hour, end_min, status in mission_rows:
        session.add(
            Mission(
                code=code,
                title=title,
                agent_id=agents[agent_code].id,
                site_id=sites[site_code].id,
                starts_at=_at(today, start_hour, start_min),
                ends_at=_at(today, end_hour, end_min),
                status=status.value,
                source=MissionSource.manager.value,
            )
        )

    session.add_all(
        [
            Pointage(agent_id=agents["AG-05"].id, type=PointageType.entree.value, at=now - timedelta(hours=3), source=PointageSource.qr.value),
            Pointage(agent_id=agents["AG-03"].id, type=PointageType.entree.value, at=now - timedelta(hours=4), source=PointageSource.qr.value),
            Pointage(agent_id=agents["AG-01"].id, type=PointageType.entree.value, at=now - timedelta(hours=4, minutes=5), source=PointageSource.qr.value),
        ]
    )

    incident_rows = [
        (
            "INC-2026-0149", "Accès / portail", Priority.haute, IncidentStatus.en_cours, "ORANGERS",
            "Entrée principale", 3, "AG-04",
            "Portail d'entrée bloqué en position ouverte (exemple fictif).", "Gardien (simulé)",
            [
                (IncidentStatus.nouveau, "Déclaration"),
                (IncidentStatus.qualifie, None),
                (IncidentStatus.affecte, "Affecté à M. Test (AG-04)"),
                (IncidentStatus.en_cours, None),
            ],
        ),
        (
            "INC-2026-0148", "Éclairage défaillant", Priority.moyenne, IncidentStatus.nouveau, "ORANGERS",
            "Espaces verts", 1, None,
            "Deux lampadaires éteints près de l'aire de jeux (exemple fictif).", "Résident (simulé)",
            [(IncidentStatus.nouveau, "Déclaration")],
        ),
        (
            "INC-2026-0147", "Propreté", Priority.basse, IncidentStatus.nouveau, "PALMIERS",
            "Local poubelles", 2, None,
            "Conteneurs débordants (exemple fictif).", "Résident (simulé)",
            [(IncidentStatus.nouveau, "Déclaration")],
        ),
        (
            "INC-2026-0146", "Stationnement gênant", Priority.moyenne, IncidentStatus.qualifie, "ORANGERS",
            "Parking", 2, None,
            "Véhicule stationné devant l'accès pompiers (exemple fictif).", "Résident (simulé)",
            [(IncidentStatus.nouveau, "Déclaration"), (IncidentStatus.qualifie, None)],
        ),
        (
            "INC-2026-0145", "Nuisance sonore", Priority.basse, IncidentStatus.rejete, "ANDALOUS",
            "Bâtiment B", 6, None,
            "Bruit signalé dans un appartement (exemple fictif).", "Résident (simulé)",
            [(IncidentStatus.nouveau, "Déclaration"), (IncidentStatus.rejete, "Hors périmètre de la plateforme")],
        ),
        (
            "INC-2026-0144", "Intrusion suspecte", Priority.critique, IncidentStatus.affecte, "ORANGERS",
            "Entrée principale", 8, "AG-02",
            "Personne non identifiée près du portail (exemple fictif).", "Gardien (simulé)",
            [
                (IncidentStatus.nouveau, "Déclaration"),
                (IncidentStatus.qualifie, None),
                (IncidentStatus.affecte, "Affecté à S. Exemple (AG-02)"),
            ],
        ),
        (
            "INC-2026-0143", "Dégradation", Priority.haute, IncidentStatus.en_cours, "PALMIERS",
            "Bâtiment A", 26, "AG-05",
            "Vitre de la porte du hall fissurée (exemple fictif).", "Résident (simulé)",
            [
                (IncidentStatus.nouveau, "Déclaration"),
                (IncidentStatus.qualifie, None),
                (IncidentStatus.affecte, "Affecté à R. Modèle (AG-05)"),
                (IncidentStatus.en_cours, None),
            ],
        ),
        (
            "INC-2026-0142", "Éclairage défaillant", Priority.basse, IncidentStatus.verifie, "ANDALOUS",
            "Parking", 120, "AG-03",
            "Néon clignotant au niveau -1 (exemple fictif).", "Résident (simulé)",
            [
                (IncidentStatus.nouveau, "Déclaration"),
                (IncidentStatus.qualifie, None),
                (IncidentStatus.affecte, "Affecté à K. Fictif (AG-03)"),
                (IncidentStatus.en_cours, None),
                (IncidentStatus.verifie, None),
            ],
        ),
        (
            "INC-2026-0141", "Stationnement gênant", Priority.moyenne, IncidentStatus.clos, "ORANGERS",
            "Parking", 240, "AG-01",
            "Place réservée occupée par un véhicule inconnu (exemple fictif).", "Résident (simulé)",
            [
                (IncidentStatus.nouveau, "Déclaration"),
                (IncidentStatus.qualifie, None),
                (IncidentStatus.affecte, "Affecté à Y. Démo (AG-01)"),
                (IncidentStatus.en_cours, None),
                (IncidentStatus.verifie, None),
                (IncidentStatus.clos, None),
            ],
        ),
    ]

    for ref, category, priority, status, site_code, zone, hours_ago, agent_code, description, declarant, events in incident_rows:
        declared_at = now - timedelta(hours=hours_ago)
        incident = Incident(
            ref=ref,
            category=category,
            priority=priority.value,
            status=status.value,
            site_id=sites[site_code].id,
            zone_label=zone,
            declared_at=declared_at,
            agent_id=agents[agent_code].id if agent_code else None,
            description=description,
            declarant_label=declarant,
        )
        for index, (event_status, comment) in enumerate(events):
            incident.events.append(
                IncidentEvent(
                    status=event_status.value,
                    at=declared_at + timedelta(minutes=index * 8),
                    author_label=declarant if index == 0 else "Gestionnaire (simulé)",
                    comment=comment,
                )
            )
        session.add(incident)

    resident_rows = [
        ("RES-001", "Résident Fictif 01", "ORANGERS", "Bât. A – Apt 03", "CARTE-F-1001", CardStatus.active),
        ("RES-002", "Résident Fictif 02", "ORANGERS", "Bât. B – Apt 12", "CARTE-F-1002", CardStatus.bloquee),
        ("RES-003", "Résident Fictif 03", "ANDALOUS", "Bât. A – Apt 21", "CARTE-F-2001", CardStatus.active),
        ("RES-004", "Résident Fictif 04", "PALMIERS", "Villa 7", "CARTE-F-3001", CardStatus.active),
    ]
    residents: dict[str, Resident] = {}
    resident_user = User(
        email="resident@3essas.test",
        password_hash=hash_password(PASSWORD),
        full_name="Résident Fictif 01",
        role=Role.resident.value,
    )
    session.add(resident_user)
    await session.flush()
    session.add(UserSite(user_id=resident_user.id, site_id=sites["ORANGERS"].id))
    await session.flush()

    for code, full_name, site_code, unit, card_number, card_status in resident_rows:
        resident = Resident(
            code=code,
            full_name=full_name,
            site_id=sites[site_code].id,
            unit_label=unit,
            card_number=card_number,
            card_status=card_status.value,
            user_id=resident_user.id if code == "RES-001" else None,
        )
        session.add(resident)
        residents[code] = resident
    await session.flush()

    session.add_all(
        [
            ResidentRequest(
                resident_id=residents["RES-001"].id,
                type="Renouvellement de carte",
                status=RequestStatus.en_attente.value,
                created_at=now - timedelta(hours=20),
            ),
            ResidentRequest(
                resident_id=residents["RES-002"].id,
                type="Blocage de carte (perte)",
                status=RequestStatus.acceptee.value,
                created_at=now - timedelta(hours=48),
                decided_at=now - timedelta(hours=47),
                decided_by="Gestionnaire Test",
            ),
            ResidentRequest(
                resident_id=residents["RES-004"].id,
                type="Accès visiteur ponctuel",
                status=RequestStatus.refusee.value,
                created_at=now - timedelta(hours=30),
                decided_at=now - timedelta(hours=29),
                decided_by="Gestionnaire Test",
                comment="Demande incomplète (simulation)",
            ),
        ]
    )

    session.add_all(
        [
            Document(
                title="Règlement de stationnement — Résidence Les Orangers (document fictif)",
                reference="REG-PARK-01, art. 4",
                excerpt=(
                    "Le stationnement est limité aux places attribuées. Les places visiteurs sont "
                    "utilisables 4 heures au maximum. Tout véhicule gênant fait l'objet d'un "
                    "signalement à l'agent parking."
                ),
                keywords=["stationnement", "stationner", "parking", "place", "visiteur", "vehicule", "voiture", "garer", "genant"],
            ),
            Document(
                title="Procédure de déclaration d'incident (document fictif)",
                reference="PROC-INC-02, §2",
                excerpt=(
                    "Tout incident est déclaré avec une catégorie, une zone et une description. "
                    "Il est ensuite qualifié par le gestionnaire puis affecté à un agent. Le statut "
                    "évolue jusqu'à la vérification et la clôture."
                ),
                keywords=["incident", "declarer", "declaration", "signaler", "signalement", "statut", "qualification", "cloture", "probleme"],
            ),
            Document(
                title="Charte des rondes de gardiennage (document fictif)",
                reference="CHA-GARD-01, §3",
                excerpt=(
                    "Les rondes ont lieu toutes les deux heures entre 22 h et 6 h. Le gardien pointe "
                    "son entrée et sa sortie à chaque prise de poste."
                ),
                keywords=["ronde", "gardien", "gardiennage", "nuit", "pointage", "pointer", "poste", "horaire", "surveillance"],
            ),
            Document(
                title="Note d'information — cartes résidents (document fictif)",
                reference="NOTE-CARTE-03",
                excerpt=(
                    "En cas de perte, la carte d'accès peut être bloquée sur demande auprès du "
                    "gestionnaire. Une nouvelle carte est remise après vérification. Aucun paiement "
                    "n'est géré par la plateforme."
                ),
                keywords=["carte", "badge", "perte", "perdu", "bloquer", "blocage", "acces", "renouvellement", "renouveler"],
            ),
            Document(
                title="Consignes en cas d'urgence (document fictif)",
                reference="CONS-URG-01",
                excerpt=(
                    "En cas de danger immédiat, contactez d'abord les services d'urgence officiels. "
                    "La plateforme ne remplace en aucun cas les secours."
                ),
                keywords=["urgence", "danger", "secours", "police", "pompier", "pompiers", "accident", "incendie", "feu"],
            ),
        ]
    )

    await session.commit()


async def _main() -> None:
    await init_db()
    async with SessionLocal() as session:
        await seed(session)
    print(f"Seeded. Accounts all use the password {PASSWORD!r}.")


if __name__ == "__main__":
    asyncio.run(_main())
