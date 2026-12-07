"""Role -> modules and role -> capabilities, ported from maquette/src/lib/roles.ts."""

from app.enums import Role

MODULE_PATHS: dict[str, str] = {
    "dashboard": "/tableau-de-bord",
    "incidents": "/incidents",
    "agents": "/agents",
    "parking": "/parking",
    "residents": "/residents",
    "assistant": "/assistant",
}

MODULE_ORDER = ["dashboard", "incidents", "agents", "parking", "residents", "assistant"]

ROLE_LABELS: dict[Role, str] = {
    Role.resident: "Résident",
    Role.agent_parking: "Agent parking",
    Role.gardien: "Gardien",
    Role.gestionnaire: "Gestionnaire",
    Role.responsable_securite: "Responsable sécurité",
    Role.admin: "Administrateur",
}

ROLE_MODULES: dict[Role, list[str]] = {
    Role.resident: ["incidents", "parking", "residents", "assistant"],
    Role.agent_parking: ["incidents", "agents", "parking"],
    Role.gardien: ["incidents", "agents", "assistant"],
    Role.gestionnaire: ["dashboard", "incidents", "agents", "parking", "residents", "assistant"],
    Role.responsable_securite: ["dashboard", "incidents", "agents", "assistant"],
    Role.admin: list(MODULE_ORDER),
}

CAPABILITIES: dict[Role, set[str]] = {
    Role.resident: {"incident:declare", "request:create:self"},
    Role.agent_parking: {
        "incident:declare",
        "incident:work",
        "parking:edit",
        "pointage:self",
    },
    Role.gardien: {
        "incident:declare",
        "incident:work",
        "pointage:self",
    },
    Role.gestionnaire: {
        "incident:declare",
        "incident:manage",
        "incident:work",
        "parking:edit",
        "cards:manage",
        "planning:manage",
        "residents:read",
        "pointage:any",
    },
    Role.responsable_securite: {
        "incident:declare",
        "incident:manage",
        "incident:work",
        "planning:manage",
        "residents:read",
    },
    Role.admin: {
        "incident:declare",
        "incident:manage",
        "incident:work",
        "parking:edit",
        "cards:manage",
        "planning:manage",
        "residents:read",
        "pointage:any",
        "pointage:self",
        "request:create:self",
    },
}


def modules_for(role: Role) -> list[str]:
    return ROLE_MODULES[role]


def home_path_for(role: Role) -> str:
    modules = modules_for(role)
    return MODULE_PATHS[modules[0] if modules else "incidents"]


def can(role: Role, capability: str) -> bool:
    return capability in CAPABILITIES[role]
