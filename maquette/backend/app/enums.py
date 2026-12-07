"""Domain enums, mirroring the French values of maquette/src/lib/*.ts."""

from enum import StrEnum


class Role(StrEnum):
    resident = "resident"
    agent_parking = "agent_parking"
    gardien = "gardien"
    gestionnaire = "gestionnaire"
    responsable_securite = "responsable_securite"
    admin = "admin"


class Fonction(StrEnum):
    agent_parking = "Agent parking"
    gardien = "Gardien"
    agent_securite = "Agent de sécurité"


class IncidentStatus(StrEnum):
    nouveau = "Nouveau"
    qualifie = "Qualifié"
    affecte = "Affecté"
    en_cours = "En cours"
    verifie = "Vérifié"
    clos = "Clos"
    rejete = "Rejeté"


class Priority(StrEnum):
    basse = "Basse"
    moyenne = "Moyenne"
    haute = "Haute"
    critique = "Critique"


# Allowed next statuses. Clos and Rejeté are terminal.
TRANSITIONS: dict[IncidentStatus, set[IncidentStatus]] = {
    IncidentStatus.nouveau: {IncidentStatus.qualifie, IncidentStatus.rejete},
    IncidentStatus.qualifie: {IncidentStatus.affecte, IncidentStatus.rejete},
    IncidentStatus.affecte: {IncidentStatus.en_cours},
    IncidentStatus.en_cours: {IncidentStatus.verifie},
    IncidentStatus.verifie: {IncidentStatus.clos, IncidentStatus.en_cours},
    IncidentStatus.clos: set(),
    IncidentStatus.rejete: set(),
}

# Targets reserved to incident managers, the rest belongs to field workers.
MANAGE_TARGETS = {
    IncidentStatus.qualifie,
    IncidentStatus.affecte,
    IncidentStatus.rejete,
    IncidentStatus.clos,
}
WORK_TARGETS = {IncidentStatus.en_cours, IncidentStatus.verifie}


def can_transition(current: IncidentStatus, target: IncidentStatus) -> bool:
    return target in TRANSITIONS[current]


class PlaceState(StrEnum):
    libre = "Libre"
    occupee = "Occupée"
    indisponible = "Indisponible"


class MissionStatus(StrEnum):
    planifiee = "Planifiée"
    en_cours = "En cours"
    terminee = "Terminée"
    annulee = "Annulée"


class MissionSource(StrEnum):
    manager = "manager"
    guard_request = "guard_request"


class PointageType(StrEnum):
    entree = "Entrée"
    sortie = "Sortie"


class PointageSource(StrEnum):
    qr = "qr"
    manual = "manual"


class CardStatus(StrEnum):
    active = "Active"
    bloquee = "Bloquée"


class RequestStatus(StrEnum):
    en_attente = "En attente"
    acceptee = "Acceptée"
    refusee = "Refusée"


REQUEST_TYPES = [
    "Blocage de carte (perte)",
    "Renouvellement de carte",
    "Accès visiteur ponctuel",
    "Mise à jour du logement",
]

INCIDENT_CATEGORIES = [
    "Stationnement gênant",
    "Dégradation",
    "Éclairage défaillant",
    "Intrusion suspecte",
    "Nuisance sonore",
    "Propreté",
    "Accès / portail",
]
