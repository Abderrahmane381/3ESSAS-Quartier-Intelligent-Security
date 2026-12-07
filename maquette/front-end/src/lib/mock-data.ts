/**
 * Types and closed lists shared by the UI. No fixture data lives here any more:
 * every record now comes from the FastAPI backend (see `demo-store.tsx`).
 */

export type Agent = { id: string; nom: string; fonction: "Agent parking" | "Gardien" | "Agent de sécurité" };

export const MISSION_STATUSES = ["Planifiée", "En cours", "Terminée", "Annulée"] as const;
export type MissionStatus = (typeof MISSION_STATUSES)[number];

export type Mission = {
  id: string;
  titre: string;
  agentId: string;
  site: string;
  creneau: string;
  statut: MissionStatus;
};

export type Pointage = { id: string; agentId: string; type: "Entrée" | "Sortie"; date: string };

export const PLACE_STATES = ["Libre", "Occupée", "Indisponible"] as const;
export type PlaceState = (typeof PLACE_STATES)[number];

export type ParkingZone = { id: string; nom: string; site: string };
export type Place = { id: string; zoneId: string; etat: PlaceState };
export type PlaceChange = {
  id: string;
  placeId: string;
  ancien: PlaceState;
  nouveau: PlaceState;
  auteur: string;
  date: string;
  motif?: string | undefined;
};

export type CardStatus = "Active" | "Bloquée";
export type RequestStatus = "En attente" | "Acceptée" | "Refusée";
export const REQUEST_TYPES = [
  "Blocage de carte (perte)",
  "Renouvellement de carte",
  "Accès visiteur ponctuel",
  "Mise à jour du logement",
] as const;

export type ResidentRequest = {
  id: string;
  type: string;
  date: string;
  statut: RequestStatus;
  commentaire?: string | undefined;
};

export type Resident = {
  id: string;
  nom: string;
  logement: string;
  site: string;
  carte: { numero: string; statut: CardStatus };
  demandes: ResidentRequest[];
};

