export type Shift = {
  id: string;
  agentId: string;
  date: string; // yyyy-MM-dd
  debut: string; // HH:mm
  fin: string; // HH:mm
  site: string;
  libelle: string;
};

export function toMinutes(hhmm: string): number {
  const [h = 0, m = 0] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

/** Two shifts conflict when they belong to the same agent, same day, and their times overlap. */
export function shiftsOverlap(a: Shift, b: Shift): boolean {
  if (a.id === b.id || a.agentId !== b.agentId || a.date !== b.date) return false;
  return toMinutes(a.debut) < toMinutes(b.fin) && toMinutes(b.debut) < toMinutes(a.fin);
}

export function conflictsWith(candidate: Shift, shifts: Shift[]): Shift[] {
  return shifts.filter((s) => shiftsOverlap(candidate, s));
}

export function findConflicts(shifts: Shift[]): [Shift, Shift][] {
  const pairs: [Shift, Shift][] = [];
  shifts.forEach((a, i) => {
    shifts.slice(i + 1).forEach((b) => {
      if (shiftsOverlap(a, b)) pairs.push([a, b]);
    });
  });
  return pairs;
}

export function isValidRange(debut: string, fin: string): boolean {
  return toMinutes(fin) > toMinutes(debut);
}
