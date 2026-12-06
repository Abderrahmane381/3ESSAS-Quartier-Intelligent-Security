import { describe, expect, it } from "vitest";

import { answerQuestion } from "@/lib/assistant";
import { averageTakeChargeMinutes, canTransition, nextStatuses } from "@/lib/incidents";
import { INITIAL_INCIDENTS, INITIAL_SHIFTS } from "@/lib/mock-data";
import { findConflicts, conflictsWith } from "@/lib/planning";
import { canAccess, modulesForRole } from "@/lib/roles";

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
  it("flags the overlapping shifts of the same agent in the sample planning", () => {
    const pairs = findConflicts(INITIAL_SHIFTS);
    expect(pairs.map(([a, b]) => [a.id, b.id])).toEqual([["SH-3", "SH-4"]]);
  });
  it("back-to-back shifts (06:00–14:00 then 14:00–22:00) are not a conflict", () => {
    const candidate = { id: "X", agentId: "AG-01", date: "2026-11-14", debut: "14:00", fin: "22:00", site: "", libelle: "" };
    expect(conflictsWith(candidate, INITIAL_SHIFTS)).toEqual([]);
  });
});

describe("assistant", () => {
  it("refuses when no source covers the question", () => {
    expect(answerQuestion("Quel temps fera-t-il demain ?").status).toBe("refused");
  });
  it("answers an incident question citing the incident procedure", () => {
    const res = answerQuestion("Comment déclarer un incident ?");
    expect(res.status).toBe("answered");
    if (res.status === "answered") expect(res.sources[0]?.reference).toBe("PROC-INC-02, §2");
  });
});

describe("take-charge delay", () => {
  it("averages declaration-to-assignment minutes on the sample incidents", () => {
    // 25, 17, 40, 70, 30, 90 minutes
    expect(averageTakeChargeMinutes(INITIAL_INCIDENTS)).toBe(45);
  });
});
