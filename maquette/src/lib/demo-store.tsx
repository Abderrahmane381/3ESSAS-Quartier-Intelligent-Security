import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

import { canTransition, type Incident, type IncidentStatus, type Priority } from "./incidents";
import { conflictsWith, type Shift } from "./planning";
import { isRoleId, roleLabel, type RoleId } from "./roles";
import { nowLocal } from "./format";
import {
  INITIAL_INCIDENTS,
  INITIAL_MISSIONS,
  INITIAL_PLACES,
  INITIAL_PLACE_HISTORY,
  INITIAL_POINTAGES,
  INITIAL_RESIDENTS,
  INITIAL_SHIFTS,
  agentName,
  type Mission,
  type MissionStatus,
  type Place,
  type PlaceChange,
  type PlaceState,
  type Pointage,
  type RequestStatus,
  type Resident,
} from "./mock-data";

const ROLE_KEY = "3essas-maquette-role";

export type NewIncident = {
  categorie: string;
  priorite: Priority;
  site: string;
  zone: string;
  description: string;
};

type DemoState = {
  hydrated: boolean;
  role: RoleId | null;
  actor: string;
  setRole: (role: RoleId) => void;
  logout: () => void;

  incidents: Incident[];
  addIncident: (input: NewIncident) => string;
  changeIncidentStatus: (
    ref: string,
    statut: IncidentStatus,
    opts?: { agentId?: string | undefined; commentaire?: string | undefined },
  ) => boolean;

  shifts: Shift[];
  addShift: (shift: Omit<Shift, "id">) => Shift[];
  missions: Mission[];
  setMissionStatus: (id: string, statut: MissionStatus) => void;
  pointages: Pointage[];
  punch: (agentId: string) => Pointage;

  places: Place[];
  placeHistory: PlaceChange[];
  setPlaceState: (placeId: string, etat: PlaceState, motif?: string) => void;

  residents: Resident[];
  toggleCard: (residentId: string) => void;
  addRequest: (residentId: string, type: string, commentaire?: string) => void;
  decideRequest: (residentId: string, requestId: string, statut: RequestStatus) => void;
};

const DemoContext = createContext<DemoState | null>(null);

let seq = 1000;
const nextId = (prefix: string) => `${prefix}-${++seq}`;

/**
 * In-memory store for the mockup. Only the simulated role is remembered in the browser;
 * every other change lives in memory and is reset when the page is reloaded.
 */
export function DemoProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [role, setRoleState] = useState<RoleId | null>(null);
  const [incidents, setIncidents] = useState(INITIAL_INCIDENTS);
  const [shifts, setShifts] = useState(INITIAL_SHIFTS);
  const [missions, setMissions] = useState(INITIAL_MISSIONS);
  const [pointages, setPointages] = useState(INITIAL_POINTAGES);
  const [places, setPlaces] = useState(INITIAL_PLACES);
  const [placeHistory, setPlaceHistory] = useState(INITIAL_PLACE_HISTORY);
  const [residents, setResidents] = useState(INITIAL_RESIDENTS);

  useEffect(() => {
    const stored = window.localStorage.getItem(ROLE_KEY);
    if (stored && isRoleId(stored)) setRoleState(stored);
    setHydrated(true);
  }, []);

  const actor = role ? `${roleLabel(role)} (simulé)` : "Inconnu";

  const value: DemoState = {
    hydrated,
    role,
    actor,
    setRole: (r) => {
      window.localStorage.setItem(ROLE_KEY, r);
      setRoleState(r);
    },
    logout: () => {
      window.localStorage.removeItem(ROLE_KEY);
      setRoleState(null);
    },

    incidents,
    addIncident: (input) => {
      const max = Math.max(...incidents.map((i) => Number(i.ref.split("-")[2])));
      const ref = `INC-2026-${String(max + 1).padStart(4, "0")}`;
      const date = nowLocal();
      const incident: Incident = {
        ref,
        ...input,
        statut: "Nouveau",
        date,
        agentId: null,
        declarant: actor,
        historique: [{ statut: "Nouveau", date, auteur: actor, commentaire: "Déclaration (simulation)" }],
      };
      setIncidents((list) => [incident, ...list]);
      return ref;
    },
    changeIncidentStatus: (ref, statut, opts) => {
      const current = incidents.find((i) => i.ref === ref);
      if (!current || !canTransition(current.statut, statut)) return false;
      if (statut === "Affecté" && !opts?.agentId) return false;
      const commentaire =
        statut === "Affecté"
          ? [`Affecté à ${agentName(opts!.agentId!)}`, opts?.commentaire].filter(Boolean).join(" — ")
          : opts?.commentaire;
      setIncidents((list) =>
        list.map((i) =>
          i.ref === ref
            ? {
                ...i,
                statut,
                agentId: statut === "Affecté" ? opts!.agentId! : i.agentId,
                historique: [...i.historique, { statut, date: nowLocal(), auteur: actor, commentaire }],
              }
            : i,
        ),
      );
      return true;
    },

    shifts,
    addShift: (shift) => {
      const candidate: Shift = { ...shift, id: nextId("SH") };
      const conflicts = conflictsWith(candidate, shifts);
      if (conflicts.length === 0) setShifts((list) => [...list, candidate]);
      return conflicts;
    },
    missions,
    setMissionStatus: (id, statut) =>
      setMissions((list) => list.map((m) => (m.id === id ? { ...m, statut } : m))),
    pointages,
    punch: (agentId) => {
      const last = pointages.find((p) => p.agentId === agentId);
      const entry: Pointage = {
        id: nextId("PT"),
        agentId,
        type: last?.type === "Entrée" ? "Sortie" : "Entrée",
        date: nowLocal(),
      };
      setPointages((list) => [entry, ...list]);
      return entry;
    },

    places,
    placeHistory,
    setPlaceState: (placeId, etat, motif) => {
      const place = places.find((p) => p.id === placeId);
      if (!place || place.etat === etat) return;
      setPlaces((list) => list.map((p) => (p.id === placeId ? { ...p, etat } : p)));
      setPlaceHistory((list) => [
        { id: nextId("PH"), placeId, ancien: place.etat, nouveau: etat, auteur: actor, date: nowLocal(), motif },
        ...list,
      ]);
    },

    residents,
    toggleCard: (residentId) =>
      setResidents((list) =>
        list.map((r) =>
          r.id === residentId
            ? { ...r, carte: { ...r.carte, statut: r.carte.statut === "Active" ? "Bloquée" : "Active" } }
            : r,
        ),
      ),
    addRequest: (residentId, type, commentaire) =>
      setResidents((list) =>
        list.map((r) =>
          r.id === residentId
            ? {
                ...r,
                demandes: [
                  { id: nextId("DEM"), type, date: nowLocal(), statut: "En attente", commentaire },
                  ...r.demandes,
                ],
              }
            : r,
        ),
      ),
    decideRequest: (residentId, requestId, statut) =>
      setResidents((list) =>
        list.map((r) =>
          r.id === residentId
            ? { ...r, demandes: r.demandes.map((d) => (d.id === requestId ? { ...d, statut } : d)) }
            : r,
        ),
      ),
  };

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo(): DemoState {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used inside DemoProvider");
  return ctx;
}

/** Same as useDemo but asserts a role is selected (pages under the signed-in layout). */
export function useDemoWithRole(): DemoState & { role: RoleId } {
  const ctx = useDemo();
  if (!ctx.role) throw new Error("No simulated role selected");
  return ctx as DemoState & { role: RoleId };
}
