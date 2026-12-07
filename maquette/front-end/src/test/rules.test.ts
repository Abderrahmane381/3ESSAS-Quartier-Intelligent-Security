import { describe, expect, it } from "vitest";

import { averageTakeChargeMinutes, canTransition, nextStatuses, type Incident } from "@/lib/incidents";
import { conflictsWith, findConflicts, type Shift } from "@/lib/planning";
import { canAccess, modulesForRole } from "@/lib/roles";

// Local fixtures: runtime data now comes from the API, tests define their own cases.
const SHIFTS: Shift[] = [
  { id: "S1", agentId: "AG-01", date: "2026-11-14", debut: "06:00", fin: "14:00", site: "Site", libelle: "Matin" },
  { id: "S2", agentId: "AG-01", date: "2026-11-14", debut: "12:00", fin: "18:00", site: "Site", libelle: "Chevauchement" },
  { id: "S3", agentId: "AG-02", date: "2026-11-14", debut: "14:00", fin: "22:00", site: "Site", libelle: "Après-midi" },
];

function incident(ref: string, declaredAt: string, affectedAt: string): Incident {
  return {
    ref,
    categorie: "Propreté",
    priorite: "Basse",
    statut: "Affecté",
    site: "Site",
    zone: "Parking",
    date: declaredAt,
    agentId: "AG-01",
    description: "Fixture de test",
    declarant: "Tests",
    historique: [
      { statut: "Nouveau", date: declaredAt, auteur: "Tests" },
      { statut: "Affecté", date: affectedAt, auteur: "Tests" },
    ],
  };
}

const INCIDENTS: Incident[] = [
  incident("INC-1", "2026-11-14T08:00", "2026-11-14T08:30"),
  incident("INC-2", "2026-11-14T09:00", "2026-11-14T10:00"),
];

describe("role menus", () => {
  it("a resident does not see the manager dashboard", () => {
    expect(canAccess("resident", "dashboard")).toBe(false);
  });
  it("a manager sees the dashboard", () => {
    expect(canAccess("gestionnaire", "dashboard")).toBe(true);
  });
  it("an administrator sees all six modules", () => {
    expect(modulesForRole("admin")).toHaveLength(6);
  });
});

describe("incident statuses", () => {
  it("a new incident can only be qualified or rejected", () => {
    expect(nextStatuses("Nouveau")).toEqual(["Qualifié", "Rejeté"]);
  });
  it("a closed incident cannot change status", () => {
    expect(nextStatuses("Clos")).toEqual([]);
  });
  it("an incident cannot jump from Nouveau to Clos", () => {
    expect(canTransition("Nouveau", "Clos")).toBe(false);
  });
});

describe("schedule conflicts", () => {
  it("flags the overlapping shifts of the same agent on the same day", () => {
    const pairs = findConflicts(SHIFTS);
    expect(pairs.map(([a, b]) => [a.id, b.id])).toEqual([["S1", "S2"]]);
  });
  it("back-to-back shifts (06:00–14:00 then 14:00–22:00) are not a conflict", () => {
    const candidate = { id: "X", agentId: "AG-02", date: "2026-11-14", debut: "22:00", fin: "23:00", site: "", libelle: "" };
    expect(conflictsWith(candidate, SHIFTS)).toEqual([]);
  });
});

describe("take-charge delay", () => {
  it("averages declaration-to-assignment minutes", () => {
    // 30 and 60 minutes
    expect(averageTakeChargeMinutes(INCIDENTS)).toBe(45);
  });
});
