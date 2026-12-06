import { Link, createFileRoute } from "@tanstack/react-router";
import { differenceInMinutes, parseISO } from "date-fns";
import { Car, Clock, ListChecks, TriangleAlert, type LucideIcon } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";

import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDemo } from "@/lib/demo-store";
import { fmtDuration, fmtShort } from "@/lib/format";
import { INCIDENT_STATUSES, SITES, averageTakeChargeMinutes, isOpen } from "@/lib/incidents";
import { AGENTS, PARKING_ZONES, REF_NOW, agentName } from "@/lib/mock-data";

export const Route = createFileRoute("/_espace/tableau-de-bord")({
  head: () => ({
    meta: [
      { title: "Tableau de bord gestionnaire — 3ESSAS (maquette)" },
      { name: "description", content: "Indicateurs fictifs : incidents, missions, parking et délais de prise en charge." },
      { property: "og:title", content: "Tableau de bord gestionnaire — 3ESSAS (maquette)" },
      { property: "og:description", content: "Indicateurs fictifs : incidents, missions, parking et délais de prise en charge." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardPage,
});

const PERIODS = [
  { id: "24h", label: "Dernières 24 h", minutes: 24 * 60 },
  { id: "7j", label: "7 derniers jours", minutes: 7 * 24 * 60 },
  { id: "30j", label: "30 derniers jours", minutes: 30 * 24 * 60 },
  { id: "all", label: "Toute la période", minutes: Infinity },
] as const;

type Activity = { id: string; date: string; titre: string; detail: string; badge?: string };

function inPeriod(iso: string, minutes: number) {
  return differenceInMinutes(parseISO(REF_NOW), parseISO(iso)) <= minutes;
}

function DashboardPage() {
  const { incidents, missions, places, placeHistory, pointages } = useDemo();
  const [site, setSite] = useState<string>("all");
  const [periodId, setPeriodId] = useState<string>("7j");
  const period = PERIODS.find((p) => p.id === periodId)!;

  const data = useMemo(() => {
    const siteOk = (s: string) => site === "all" || s === site;
    const inc = incidents.filter((i) => siteOk(i.site) && inPeriod(i.date, period.minutes));
    const open = inc.filter((i) => isOpen(i.statut));
    const urgent = open.filter((i) => i.priorite === "Haute" || i.priorite === "Critique");
    const mis = missions.filter((m) => siteOk(m.site));
    const zones = PARKING_ZONES.filter((z) => siteOk(z.site)).map((z) => z.id);
    const pl = places.filter((p) => zones.includes(p.zoneId));
    const libres = pl.filter((p) => p.etat === "Libre").length;
    const occupees = pl.filter((p) => p.etat === "Occupée").length;
    const indispo = pl.filter((p) => p.etat === "Indisponible").length;
    const byStatus = INCIDENT_STATUSES.map((s) => ({ s, n: inc.filter((i) => i.statut === s).length }));

    const agentSite = (agentId: string) => missions.find((m) => m.agentId === agentId)?.site ?? "";
    const activity: Activity[] = [
      ...inc.flatMap((i) =>
        i.historique.map((e, k) => ({
          id: `${i.ref}-${k}`,
          date: e.date,
          titre: `${i.ref} · ${i.categorie}`,
          detail: `${e.auteur}${e.commentaire ? ` — ${e.commentaire}` : ""}`,
          badge: e.statut,
        })),
      ),
      ...placeHistory
        .filter((h) => zones.includes(h.placeId.split("-")[0] ?? ""))
        .map((h) => ({
          id: h.id,
          date: h.date,
          titre: `Place ${h.placeId} : ${h.ancien} → ${h.nouveau}`,
          detail: `${h.auteur}${h.motif ? ` — ${h.motif}` : ""}`,
          badge: h.nouveau,
        })),
      ...pointages
        .filter((p) => site === "all" || agentSite(p.agentId) === site)
        .map((p) => ({
          id: p.id,
          date: p.date,
          titre: `Pointage ${p.type.toLowerCase()} · ${agentName(p.agentId)}`,
          detail: "Pointage simulé",
        })),
    ]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 9);

    return {
      open: open.length,
      urgent: urgent.length,
      enCours: mis.filter((m) => m.statut === "En cours").length,
      planifiees: mis.filter((m) => m.statut === "Planifiée").length,
      libres,
      occupees,
      indispo,
      total: pl.length,
      delai: averageTakeChargeMinutes(inc),
      byStatus,
      maxStatus: Math.max(1, ...byStatus.map((b) => b.n)),
      activity,
      incCount: inc.length,
    };
  }, [incidents, missions, places, placeHistory, pointages, site, period.minutes]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tableau de bord gestionnaire"
        description={`Vue d'ensemble simulée, calculée sur les données fictives de la maquette (référence : 14/11/2026 10:00).`}
        actions={
          <>
            <Select value={site} onValueChange={setSite}>
              <SelectTrigger className="w-full sm:w-56" aria-label="Filtrer par site">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les sites</SelectItem>
                {SITES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={periodId} onValueChange={setPeriodId}>
              <SelectTrigger className="w-full sm:w-48" aria-label="Filtrer par période">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PERIODS.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={TriangleAlert} label="Incidents ouverts" value={String(data.open)} hint={`dont ${data.urgent} de priorité haute ou critique`} />
        <Kpi icon={ListChecks} label="Missions en cours" value={String(data.enCours)} hint={`${data.planifiees} autre(s) planifiée(s) — ${AGENTS.length} agents fictifs`} />
        <Kpi
          icon={Car}
          label="Places libres / occupées"
          value={`${data.libres} / ${data.occupees}`}
          hint={`${data.indispo} indisponible(s) sur ${data.total} places`}
        >
          {data.total > 0 && (
            <div className="mt-3 flex h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="bg-success" style={{ width: `${(data.libres / data.total) * 100}%` }} />
              <div className="bg-danger" style={{ width: `${(data.occupees / data.total) * 100}%` }} />
            </div>
          )}
        </Kpi>
        <Kpi icon={Clock} label="Délai moyen de prise en charge" value={fmtDuration(data.delai)} hint="entre la déclaration et l'affectation" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="shadow-card lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Activité récente</CardTitle>
          </CardHeader>
          <CardContent>
            {data.activity.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">Aucune activité pour ces filtres.</p>
            ) : (
              <ul className="divide-y">
                {data.activity.map((a) => (
                  <li key={a.id} className="flex items-start gap-3 py-3">
                    <span className="w-24 shrink-0 pt-0.5 font-mono text-xs text-muted-foreground">{fmtShort(a.date)}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{a.titre}</p>
                      <p className="truncate text-xs text-muted-foreground">{a.detail}</p>
                    </div>
                    {a.badge && <StatusBadge value={a.badge} />}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Incidents par statut</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.byStatus.map(({ s, n }) => (
              <div key={s} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>{s}</span>
                  <span className="font-mono text-muted-foreground">{n}</span>
                </div>
                <div className="h-1.5 rounded-full bg-muted">
                  <div className="h-1.5 rounded-full bg-primary" style={{ width: `${(n / data.maxStatus) * 100}%` }} />
                </div>
              </div>
            ))}
            <Link to="/incidents" className="inline-block pt-2 text-sm font-medium text-primary hover:underline">
              Voir les {data.incCount} incidents →
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Kpi({
  icon: Icon,
  label,
  value,
  hint,
  children,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  hint: string;
  children?: ReactNode;
}) {
  return (
    <Card className="shadow-card">
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <div className="flex size-8 items-center justify-center rounded-md bg-primary-soft text-primary">
            <Icon className="size-4" />
          </div>
        </div>
        <p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p>
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
        {children}
        <p className="mt-3 text-[10px] uppercase tracking-wider text-muted-foreground/70">Valeur simulée</p>
      </CardContent>
    </Card>
  );
}
