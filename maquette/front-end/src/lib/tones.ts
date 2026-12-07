export type Tone = "success" | "warning" | "danger" | "info" | "neutral";

const TONES: Record<string, Tone> = {
  // Incident statuses
  Nouveau: "info",
  Qualifié: "info",
  Affecté: "warning",
  "En cours": "warning",
  Vérifié: "success",
  Clos: "neutral",
  Rejeté: "danger",
  // Priorities
  Basse: "neutral",
  Moyenne: "info",
  Haute: "warning",
  Critique: "danger",
  // Missions
  Planifiée: "info",
  Terminée: "success",
  Annulée: "neutral",
  // Parking
  Libre: "success",
  Occupée: "danger",
  Indisponible: "neutral",
  // Cards and requests
  Active: "success",
  Bloquée: "danger",
  "En attente": "warning",
  Acceptée: "success",
  Refusée: "danger",
  // Presence
  Présent: "success",
  Absent: "neutral",
};

export function toneFor(value: string): Tone {
  return TONES[value] ?? "neutral";
}
