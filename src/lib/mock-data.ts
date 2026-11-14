/**
 * All data below is FICTITIOUS and exists only for the academic mockup.
 * Names are placeholders ("Démo", "Exemple", "Fictif"…) and match no real person.
 */
import type { Incident, StatusEvent } from "./incidents";
import type { Shift } from "./planning";

/** Fixed reference "now" for period filters, so the mockup is reproducible. */
export const REF_NOW = "2026-11-14T10:00";
export const PLANNING_DATE = "2026-11-14";

export type Agent = { id: string; nom: string; fonction: "Agent parking" | "Gardien" | "Agent de sécurité" };

export const AGENTS: Agent[] = [
  { id: "AG-01", nom: "Y. Démo", fonction: "Agent parking" },
  { id: "AG-02", nom: "S. Exemple", fonction: "Gardien" },
  { id: "AG-03", nom: "K. Fictif", fonction: "Gardien" },
  { id: "AG-04", nom: "M. Test", fonction: "Agent parking" },
  { id: "AG-05", nom: "R. Modèle", fonction: "Agent de sécurité" },
];

export function agentName(id: string | null): string {
  if (!id) return "Non affecté";
  const a = AGENTS.find((x) => x.id === id);
  return a ? `${a.nom} (${a.id})` : id;
}

const h = (statut: StatusEvent["statut"], date: string, auteur: string, commentaire?: string): StatusEvent => ({
  statut,
  date,
  auteur,
  commentaire,
});

export const INITIAL_INCIDENTS: Incident[] = [
  {
    ref: "INC-2026-0149",
    categorie: "Accès / portail",
    priorite: "Haute",
    statut: "En cours",
    site: "Résidence Al Andalous",
    zone: "Entrée principale",
    date: "2026-11-14T06:40",
    agentId: "AG-04",
    description: "Portail d'entrée bloqué en position ouverte (exemple fictif).",
    declarant: "Gardien (simulé)",
    historique: [
      h("Nouveau", "2026-11-14T06:40", "Gardien (simulé)", "Déclaration"),
      h("Qualifié", "2026-11-14T06:50", "Gestionnaire (simulé)"),
      h("Affecté", "2026-11-14T07:05", "Gestionnaire (simulé)", "Affecté à M. Test (AG-04)"),
      h("En cours", "2026-11-14T07:20", "Agent parking (simulé)"),
    ],
  },
  {
    ref: "INC-2026-0148",
    categorie: "Éclairage défaillant",
    priorite: "Moyenne",
    statut: "Nouveau",
    site: "Résidence Les Orangers",
    zone: "Espaces verts",
    date: "2026-11-14T09:20",
    agentId: null,
    description: "Deux lampadaires éteints près de l'aire de jeux (exemple fictif).",
    declarant: "Résident (simulé)",
    historique: [h("Nouveau", "2026-11-14T09:20", "Résident (simulé)", "Déclaration")],
  },
  {
    ref: "INC-2026-0147",
    categorie: "Propreté",
    priorite: "Basse",
    statut: "Nouveau",
    site: "Résidence Les Palmiers",
    zone: "Local poubelles",
    date: "2026-11-14T08:50",
    agentId: null,
    description: "Conteneurs débordants (exemple fictif).",
    declarant: "Résident (simulé)",
    historique: [h("Nouveau", "2026-11-14T08:50", "Résident (simulé)", "Déclaration")],
  },
  {
    ref: "INC-2026-0146",
    categorie: "Stationnement gênant",
    priorite: "Moyenne",
    statut: "Qualifié",
    site: "Résidence Les Orangers",
    zone: "Parking",
    date: "2026-11-14T07:45",
    agentId: null,
    description: "Véhicule stationné devant l'accès pompiers (exemple fictif).",
    declarant: "Résident (simulé)",
    historique: [
      h("Nouveau", "2026-11-14T07:45", "Résident (simulé)", "Déclaration"),
      h("Qualifié", "2026-11-14T08:05", "Gestionnaire (simulé)"),
    ],
  },
  {
    ref: "INC-2026-0145",
    categorie: "Nuisance sonore",
    priorite: "Basse",
    statut: "Rejeté",
    site: "Résidence Al Andalous",
    zone: "Bâtiment B",
    date: "2026-11-13T23:10",
    agentId: null,
    description: "Bruit signalé dans un appartement (exemple fictif).",
    declarant: "Résident (simulé)",
    historique: [
      h("Nouveau", "2026-11-13T23:10", "Résident (simulé)", "Déclaration"),
      h("Rejeté", "2026-11-14T08:30", "Gestionnaire (simulé)", "Hors périmètre de la plateforme"),
    ],
  },
  {
    ref: "INC-2026-0144",
    categorie: "Intrusion suspecte",
    priorite: "Critique",
    statut: "Affecté",
    site: "Résidence Les Orangers",
    zone: "Entrée principale",
    date: "2026-11-14T02:15",
    agentId: "AG-02",
    description: "Personne non identifiée près du portail (exemple fictif).",
    declarant: "Gardien (simulé)",
    historique: [
      h("Nouveau", "2026-11-14T02:15", "Gardien (simulé)", "Déclaration"),
      h("Qualifié", "2026-11-14T02:20", "Responsable sécurité (simulé)"),
      h("Affecté", "2026-11-14T02:32", "Responsable sécurité (simulé)", "Affecté à S. Exemple (AG-02)"),
    ],
  },
  {
    ref: "INC-2026-0143",
    categorie: "Dégradation",
    priorite: "Haute",
    statut: "En cours",
    site: "Résidence Les Palmiers",
    zone: "Bâtiment A",
    date: "2026-11-12T14:05",
    agentId: "AG-05",
    description: "Vitre de la porte du hall fissurée (exemple fictif).",
    declarant: "Résident (simulé)",
    historique: [
      h("Nouveau", "2026-11-12T14:05", "Résident (simulé)", "Déclaration"),
      h("Qualifié", "2026-11-12T14:20", "Gestionnaire (simulé)"),
      h("Affecté", "2026-11-12T14:45", "Gestionnaire (simulé)", "Affecté à R. Modèle (AG-05)"),
      h("En cours", "2026-11-12T15:10", "Agent de sécurité (simulé)"),
    ],
  },
  {
    ref: "INC-2026-0142",
    categorie: "Éclairage défaillant",
    priorite: "Basse",
    statut: "Vérifié",
    site: "Résidence Al Andalous",
    zone: "Parking",
    date: "2026-11-08T19:20",
    agentId: "AG-03",
    description: "Néon clignotant au niveau -1 (exemple fictif).",
    declarant: "Résident (simulé)",
    historique: [
      h("Nouveau", "2026-11-08T19:20", "Résident (simulé)", "Déclaration"),
      h("Qualifié", "2026-11-08T19:50", "Gestionnaire (simulé)"),
      h("Affecté", "2026-11-08T20:30", "Gestionnaire (simulé)", "Affecté à K. Fictif (AG-03)"),
      h("En cours", "2026-11-09T08:00", "Gardien (simulé)"),
      h("Vérifié", "2026-11-09T11:00", "Gestionnaire (simulé)"),
    ],
  },
  {
    ref: "INC-2026-0141",
    categorie: "Stationnement gênant",
    priorite: "Moyenne",
    statut: "Clos",
    site: "Résidence Les Orangers",
    zone: "Parking",
    date: "2026-11-02T09:10",
    agentId: "AG-01",
    description: "Place réservée occupée par un véhicule inconnu (exemple fictif).",
    declarant: "Résident (simulé)",
    historique: [
      h("Nouveau", "2026-11-02T09:10", "Résident (simulé)", "Déclaration"),
      h("Qualifié", "2026-11-02T09:25", "Gestionnaire (simulé)"),
      h("Affecté", "2026-11-02T09:40", "Gestionnaire (simulé)", "Affecté à Y. Démo (AG-01)"),
      h("En cours", "2026-11-02T10:05", "Agent parking (simulé)"),
      h("Vérifié", "2026-11-02T10:30", "Gestionnaire (simulé)"),
      h("Clos", "2026-11-02T10:45", "Gestionnaire (simulé)"),
    ],
  },
  {
    ref: "INC-2026-0139",
    categorie: "Dégradation",
    priorite: "Moyenne",
    statut: "Clos",
    site: "Résidence Al Andalous",
    zone: "Entrée principale",
    date: "2026-10-22T10:00",
    agentId: "AG-04",
    description: "Interphone endommagé (exemple fictif).",
    declarant: "Gardien (simulé)",
    historique: [
      h("Nouveau", "2026-10-22T10:00", "Gardien (simulé)", "Déclaration"),
      h("Qualifié", "2026-10-22T10:30", "Gestionnaire (simulé)"),
      h("Affecté", "2026-10-22T11:30", "Gestionnaire (simulé)", "Affecté à M. Test (AG-04)"),
      h("En cours", "2026-10-22T14:00", "Agent parking (simulé)"),
      h("Vérifié", "2026-10-23T09:00", "Gestionnaire (simulé)"),
      h("Clos", "2026-10-23T09:15", "Gestionnaire (simulé)"),
    ],
  },
];

export const INITIAL_SHIFTS: Shift[] = [
  { id: "SH-1", agentId: "AG-01", date: PLANNING_DATE, debut: "06:00", fin: "14:00", site: "Résidence Les Orangers", libelle: "Surveillance parking" },
  { id: "SH-2", agentId: "AG-02", date: PLANNING_DATE, debut: "14:00", fin: "22:00", site: "Résidence Les Orangers", libelle: "Gardiennage" },
  { id: "SH-3", agentId: "AG-03", date: PLANNING_DATE, debut: "06:00", fin: "14:00", site: "Résidence Al Andalous", libelle: "Gardiennage" },
  { id: "SH-4", agentId: "AG-03", date: PLANNING_DATE, debut: "12:00", fin: "18:00", site: "Résidence Les Palmiers", libelle: "Renfort ronde" },
  { id: "SH-5", agentId: "AG-04", date: PLANNING_DATE, debut: "14:00", fin: "22:00", site: "Résidence Al Andalous", libelle: "Surveillance parking" },
  { id: "SH-6", agentId: "AG-05", date: PLANNING_DATE, debut: "08:00", fin: "16:00", site: "Résidence Les Palmiers", libelle: "Sécurité" },
];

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

export const INITIAL_MISSIONS: Mission[] = [
  { id: "MIS-301", titre: "Contrôle du stationnement — Zone A", agentId: "AG-01", site: "Résidence Les Orangers", creneau: "08:00 – 10:00", statut: "En cours" },
  { id: "MIS-302", titre: "Ronde de sécurité des bâtiments", agentId: "AG-02", site: "Résidence Les Orangers", creneau: "14:00 – 16:00", statut: "Planifiée" },
  { id: "MIS-303", titre: "Vérification de l'éclairage parking", agentId: "AG-03", site: "Résidence Al Andalous", creneau: "07:00 – 08:00", statut: "Terminée" },
  { id: "MIS-304", titre: "Intervention INC-2026-0143", agentId: "AG-05", site: "Résidence Les Palmiers", creneau: "09:00 – 11:00", statut: "En cours" },
  { id: "MIS-305", titre: "Accueil d'un prestataire (fictif)", agentId: "AG-04", site: "Résidence Al Andalous", creneau: "15:00 – 15:30", statut: "Planifiée" },
  { id: "MIS-306", titre: "Ronde espaces verts", agentId: "AG-03", site: "Résidence Les Palmiers", creneau: "12:30 – 13:30", statut: "Annulée" },
];

export type Pointage = { id: string; agentId: string; type: "Entrée" | "Sortie"; date: string };

export const INITIAL_POINTAGES: Pointage[] = [
  { id: "PT-3", agentId: "AG-05", type: "Entrée", date: "2026-11-14T07:55" },
  { id: "PT-2", agentId: "AG-03", type: "Entrée", date: "2026-11-14T06:02" },
  { id: "PT-1", agentId: "AG-01", type: "Entrée", date: "2026-11-14T05:58" },
];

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

export const PARKING_ZONES: ParkingZone[] = [
  { id: "A", nom: "Zone A — Sous-sol", site: "Résidence Les Orangers" },
  { id: "B", nom: "Zone B — Extérieur", site: "Résidence Les Orangers" },
  { id: "C", nom: "Zone C — Cour", site: "Résidence Al Andalous" },
  { id: "D", nom: "Zone D — Visiteurs", site: "Résidence Les Palmiers" },
];

// L = Libre, O = Occupée, I = Indisponible — deterministic layout per zone.
const LAYOUT: Record<"A" | "B" | "C" | "D", string> = {
  A: "OOLOOLIOOLOO",
  B: "LOLLOOLIOL",
  C: "OOOLOLOI",
  D: "LLOLLLOL",
};
const CODE = { L: "Libre", O: "Occupée", I: "Indisponible" } as Record<string, PlaceState>;

export const INITIAL_PLACES: Place[] = PARKING_ZONES.flatMap((z) =>
  (LAYOUT[z.id as keyof typeof LAYOUT] ?? "").split("").map(
    (c, i): Place => ({
      id: `${z.id}-${String(i + 1).padStart(2, "0")}`,
      zoneId: z.id,
      etat: CODE[c] ?? "Libre",
    }),
  ),
);

export const INITIAL_PLACE_HISTORY: PlaceChange[] = [
  { id: "PH-4", placeId: "C-08", ancien: "Libre", nouveau: "Indisponible", auteur: "Agent parking (simulé)", date: "2026-11-14T08:10", motif: "Marquage au sol en cours" },
  { id: "PH-3", placeId: "A-07", ancien: "Occupée", nouveau: "Indisponible", auteur: "Gestionnaire (simulé)", date: "2026-11-14T07:30", motif: "Fuite d'eau signalée" },
  { id: "PH-2", placeId: "B-02", ancien: "Libre", nouveau: "Occupée", auteur: "Agent parking (simulé)", date: "2026-11-14T07:12" },
  { id: "PH-1", placeId: "D-03", ancien: "Libre", nouveau: "Occupée", auteur: "Agent parking (simulé)", date: "2026-11-13T18:40" },
];

export type CardStatus = "Active" | "Bloquée";
export type RequestStatus = "En attente" | "Acceptée" | "Refusée";
export const REQUEST_TYPES = [
  "Blocage de carte (perte)",
  "Renouvellement de carte",
  "Accès visiteur ponctuel",
  "Mise à jour du logement",
] as const;

export type ResidentRequest = { id: string; type: string; date: string; statut: RequestStatus; commentaire?: string | undefined };
export type Resident = {
  id: string;
  nom: string;
  logement: string;
  site: string;
  carte: { numero: string; statut: CardStatus };
  demandes: ResidentRequest[];
};

export const DEMO_RESIDENT_ID = "RES-001";

export const INITIAL_RESIDENTS: Resident[] = [
  {
    id: "RES-001",
    nom: "Résident Fictif 01",
    logement: "Bât. A – Apt 03",
    site: "Résidence Les Orangers",
    carte: { numero: "CARTE-F-1001", statut: "Active" },
    demandes: [{ id: "DEM-11", type: "Renouvellement de carte", date: "2026-11-12T10:15", statut: "En attente" }],
  },
  {
    id: "RES-002",
    nom: "Résident Fictif 02",
    logement: "Bât. B – Apt 12",
    site: "Résidence Les Orangers",
    carte: { numero: "CARTE-F-1002", statut: "Bloquée" },
    demandes: [{ id: "DEM-09", type: "Blocage de carte (perte)", date: "2026-11-10T18:02", statut: "Acceptée" }],
  },
  {
    id: "RES-003",
    nom: "Résident Fictif 03",
    logement: "Bât. A – Apt 21",
    site: "Résidence Al Andalous",
    carte: { numero: "CARTE-F-2001", statut: "Active" },
    demandes: [],
  },
  {
    id: "RES-004",
    nom: "Résident Fictif 04",
    logement: "Villa 7",
    site: "Résidence Les Palmiers",
    carte: { numero: "CARTE-F-3001", statut: "Active" },
    demandes: [{ id: "DEM-10", type: "Accès visiteur ponctuel", date: "2026-11-13T09:40", statut: "Refusée", commentaire: "Demande incomplète (simulation)" }],
  },
];
