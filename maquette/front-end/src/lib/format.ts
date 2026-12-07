import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";

export function fmtDateTime(iso: string): string {
  return format(parseISO(iso), "dd/MM/yyyy HH:mm", { locale: fr });
}

export function fmtShort(iso: string): string {
  return format(parseISO(iso), "dd MMM, HH:mm", { locale: fr });
}

export function fmtTime(iso: string): string {
  return format(parseISO(iso), "HH:mm", { locale: fr });
}

/** Current time as a local ISO string without timezone, matching the mock data format. */
export function nowLocal(): string {
  return format(new Date(), "yyyy-MM-dd'T'HH:mm");
}

export function fmtDuration(minutes: number | null): string {
  if (minutes === null) return "—";
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${m.toString().padStart(2, "0")}` : `${h} h`;
}
