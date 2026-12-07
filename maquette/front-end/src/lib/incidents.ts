import { differenceInMinutes, parseISO } from "date-fns";

export const INCIDENT_STATUSES = [
  "Nouveau",
  "Qualifié",
  "Affecté",
  "En cours",
  "Vérifié",
  "Clos",
  "Rejeté",
] as const;
export type IncidentStatus = (typeof INCIDENT_STATUSES)[number];

export const CATEGORIES = [
  "Stationnement gênant",
  "Dégradation",
  "Éclairage défaillant",
  "Intrusion suspecte",
  "Nuisance sonore",
  "Propreté",
  "Accès / portail",
] as const;

export const PRIORITIES = ["Basse", "Moyenne", "Haute", "Critique"] as const;
export type Priority = (typeof PRIORITIES)[number];

export const SITES = [
  "Résidence Les Orangers",
  "Résidence Al Andalous",
  "Résidence Les Palmiers",
] as const;

export const ZONES = [
  "Entrée principale",
  "Parking",
  "Bâtiment A",
  "Bâtiment B",
  "Espaces verts",
  "Local poubelles",
] as const;

export type StatusEvent = {
  statut: IncidentStatus;
  date: string; // local ISO "yyyy-MM-ddTHH:mm"
  auteur: string;
  commentaire?: string | undefined;
};

export type Incident = {
  ref: string;
  categorie: string;
  priorite: Priority;
  statut: IncidentStatus;
  site: string;
  zone: string;
  date: string;
  agentId: string | null;
  description: string;
  declarant: string;
  historique: StatusEvent[];
};

/** Allowed next statuses. Clos and Rejeté are final. */
export const TRANSITIONS: Record<IncidentStatus, IncidentStatus[]> = {
  Nouveau: ["Qualifié", "Rejeté"],
  Qualifié: ["Affecté", "Rejeté"],
  Affecté: ["En cours"],
  "En cours": ["Vérifié"],
  Vérifié: ["Clos", "En cours"],
  Clos: [],
  Rejeté: [],
};

export function nextStatuses(status: IncidentStatus): IncidentStatus[] {
  return TRANSITIONS[status];
}

export function canTransition(from: IncidentStatus, to: IncidentStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

export function isOpen(status: IncidentStatus): boolean {
  return status !== "Clos" && status !== "Rejeté";
}

/** Minutes between declaration and the first "Affecté" event. */
export function takeChargeMinutes(incident: Incident): number | null {
  const affected = incident.historique.find((e) => e.statut === "Affecté");
  if (!affected) return null;
  return differenceInMinutes(parseISO(affected.date), parseISO(incident.date));
}

export function averageTakeChargeMinutes(incidents: Incident[]): number | null {
  const values = incidents.map(takeChargeMinutes).filter((v): v is number => v !== null);
  if (values.length === 0) return null;
  return Math.round(values.reduce((a, b) => a + b, 0) / values.length);
}
