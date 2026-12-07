import { Check, CircleParking, ClipboardCheck, QrCode, TriangleAlert, Users } from "lucide-react";

import { cn } from "@/lib/utils";

const places = [
  { label: "A01", state: "free" },
  { label: "A02", state: "occupied" },
  { label: "A03", state: "free" },
  { label: "A04", state: "unavailable" },
  { label: "A05", state: "occupied" },
  { label: "A06", state: "free" },
];

export function DashboardPreview() {
  return (
    <div className="dashboard-float relative mx-auto w-full max-w-[34rem]" aria-label="Illustration conceptuelle du tableau de bord 3ESSAS">
      <div className="absolute -inset-8 rounded-full bg-teal/15 blur-3xl" aria-hidden />
      <div className="relative overflow-hidden rounded-2xl border border-hero-line bg-card shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
              <CircleParking className="size-4" />
            </span>
            <div>
              <p className="text-xs font-semibold text-primary">Vue du parking</p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">Illustration d’interface</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-soft px-2.5 py-1 text-[10px] font-medium text-teal-strong">
            <span className="size-1.5 rounded-full bg-teal-strong" />
            Concept du MVP
          </span>
        </div>

        <div className="grid gap-4 p-4 sm:grid-cols-[1.35fr_1fr] sm:p-5">
          <div className="rounded-xl border border-border bg-background p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-primary">Zone A · Places</p>
              <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">Suivi manuel</span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {places.map((place) => (
                <div
                  key={place.label}
                  className={cn(
                    "flex aspect-[1.2] flex-col items-center justify-center rounded-lg border border-dashed",
                    place.state === "free" && "border-teal/45 bg-teal-soft text-teal-strong",
                    place.state === "occupied" && "border-primary/25 bg-primary-soft text-primary",
                    place.state === "unavailable" && "hatch border-border text-muted-foreground",
                  )}
                >
                  <span className="font-mono text-[10px] font-medium">{place.label}</span>
                  <span className="mt-1 text-[8px] uppercase tracking-wide">
                    {place.state === "free" ? "Libre" : place.state === "occupied" ? "Occupée" : "Indisponible"}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1.5 text-[9px] text-muted-foreground">
              <span className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-teal-strong" />Libre</span>
              <span className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-primary" />Occupée</span>
              <span className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-muted-foreground" />Indisponible</span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="rounded-xl border border-border bg-background p-4">
              <div className="flex items-center gap-2 text-primary">
                <QrCode className="size-4 text-teal-strong" />
                <p className="text-xs font-semibold">Pointage QR</p>
              </div>
              <p className="mt-3 text-[10px] leading-4 text-muted-foreground">Début et fin de service depuis le QR fixe du parking.</p>
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-teal-soft px-2 py-1 text-[9px] font-medium text-teal-strong">
                <Check className="size-3" /> Après authentification
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-border bg-background p-3">
                <ClipboardCheck className="size-4 text-teal-strong" />
                <p className="mt-2 text-[10px] font-semibold text-primary">Missions</p>
                <p className="mt-1 text-[9px] leading-3.5 text-muted-foreground">Créer · valider</p>
              </div>
              <div className="rounded-xl border border-border bg-background p-3">
                <TriangleAlert className="size-4 text-teal-strong" />
                <p className="mt-2 text-[10px] font-semibold text-primary">Incidents</p>
                <p className="mt-1 text-[9px] leading-3.5 text-muted-foreground">Suivre · tracer</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-5 -left-3 hidden items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-card sm:flex lg:-left-8">
        <span className="grid size-9 place-items-center rounded-lg bg-primary-soft text-primary"><Users className="size-4" /></span>
        <div>
          <p className="text-xs font-semibold text-primary">Deux rôles, un espace commun</p>
          <p className="mt-0.5 text-[10px] text-muted-foreground">Gestionnaire · Gardiens</p>
        </div>
      </div>
    </div>
  );
}
