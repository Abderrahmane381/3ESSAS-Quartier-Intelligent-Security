export type RoleId =
  "resident" | "agent_parking" | "gardien" | "gestionnaire" | "responsable_securite" | "admin";

export type ModuleId = "dashboard" | "incidents" | "agents" | "parking" | "residents" | "assistant";

export const ROLES: { id: RoleId; label: string }[] = [
  { id: "resident", label: "Résident" },
  { id: "agent_parking", label: "Agent parking" },
  { id: "gardien", label: "Gardien" },
  { id: "gestionnaire", label: "Gestionnaire" },
  { id: "responsable_securite", label: "Responsable sécurité" },
  { id: "admin", label: "Administrateur" },
];

export type ModuleTag = "Conditionnel" | "Expérimental";

export const MODULES: Record<
  ModuleId,
  {
    label: string;
    path: "/tableau-de-bord" | "/incidents" | "/agents" | "/parking" | "/residents" | "/assistant";
    tag?: ModuleTag;
  }
> = {
  dashboard: { label: "Tableau de bord", path: "/tableau-de-bord" },
  incidents: { label: "Incidents", path: "/incidents" },
  agents: { label: "Agents et missions", path: "/agents" },
  parking: { label: "Parking", path: "/parking" },
  residents: { label: "Résidents et cartes", path: "/residents", tag: "Conditionnel" },
  assistant: { label: "Assistant IA", path: "/assistant", tag: "Expérimental" },
};

export const MODULE_ORDER: ModuleId[] = [
  "dashboard",
  "incidents",
  "agents",
  "parking",
  "residents",
  "assistant",
];

export const ROLE_MODULES: Record<RoleId, ModuleId[]> = {
  resident: ["incidents", "parking", "residents", "assistant"],
  agent_parking: ["incidents", "agents", "parking"],
  gardien: ["incidents", "agents", "assistant"],
  gestionnaire: ["dashboard", "incidents", "agents", "parking", "residents", "assistant"],
  responsable_securite: ["dashboard", "incidents", "agents", "assistant"],
  admin: [...MODULE_ORDER],
};

export function isRoleId(value: string): value is RoleId {
  return ROLES.some((r) => r.id === value);
}

export function roleLabel(role: RoleId): string {
  return ROLES.find((r) => r.id === role)?.label ?? role;
}

export function canAccess(role: RoleId, module: ModuleId): boolean {
  return ROLE_MODULES[role].includes(module);
}

export function modulesForRole(role: RoleId): ModuleId[] {
  return MODULE_ORDER.filter((m) => canAccess(role, m));
}

export function homePathForRole(role: RoleId) {
  return MODULES[modulesForRole(role)[0] ?? "incidents"].path;
}

export function moduleForPath(pathname: string): ModuleId | null {
  const hit = MODULE_ORDER.find(
    (m) => pathname === MODULES[m].path || pathname.startsWith(MODULES[m].path + "/"),
  );
  return hit ?? null;
}

/** Roles allowed to qualify, assign and close incidents. */
export function canManageIncidents(role: RoleId): boolean {
  return role === "gestionnaire" || role === "responsable_securite" || role === "admin";
}

/** Roles allowed to move an incident forward on the field (En cours / Vérifié). */
export function canWorkIncidents(role: RoleId): boolean {
  return canManageIncidents(role) || role === "gardien" || role === "agent_parking";
}

export function canEditParking(role: RoleId): boolean {
  return role === "agent_parking" || role === "gestionnaire" || role === "admin";
}

export function canManageCards(role: RoleId): boolean {
  return role === "gestionnaire" || role === "admin";
}

export function canPlanShifts(role: RoleId): boolean {
  return role === "gestionnaire" || role === "responsable_securite" || role === "admin";
}
