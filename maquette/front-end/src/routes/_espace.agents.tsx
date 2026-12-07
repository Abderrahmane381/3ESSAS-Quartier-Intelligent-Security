import { createFileRoute } from "@tanstack/react-router";
import { CalendarClock, CircleAlert, LogIn, LogOut, TriangleAlert } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { PageHeader, SimulatedNote } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDemoWithRole } from "@/lib/demo-store";
import { fmtDateTime, fmtTime } from "@/lib/format";
import { SITES } from "@/lib/incidents";
import { MISSION_STATUSES, type MissionStatus } from "@/lib/mock-data";
import { findConflicts, isValidRange, toMinutes, type Shift } from "@/lib/planning";
import { canPlanShifts } from "@/lib/roles";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_espace/agents")({
  head: () => ({
    meta: [
      { title: "Agents et missions — 3ESSAS (maquette)" },
      { name: "description", content: "Planning fictif des agents, pointage simulé et suivi des missions avec alerte de conflit d'horaire." },
      { property: "og:title", content: "Agents et missions — 3ESSAS (maquette)" },
      { property: "og:description", content: "Planning fictif des agents, pointage simulé et suivi des missions avec alerte de conflit d'horaire." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AgentsPage,
});

const DAY_START = 6 * 60;
const DAY_END = 24 * 60;
const HOURS = [6, 8, 10, 12, 14, 16, 18, 20, 22, 24];

function AgentsPage() {
  const { shifts, agentName } = useDemoWithRole();
  const conflicts = useMemo(() => findConflicts(shifts), [shifts]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Agents et missions"
        description="Planning du jour, pointage et missions. Données servies par l'API."
      />

      {conflicts.length > 0 && (
        <Alert variant="destructive">
          <TriangleAlert className="size-4" />
          <AlertTitle>Conflit d'horaire détecté ({conflicts.length})</AlertTitle>
          <AlertDescription>
            <ul className="mt-1 list-disc space-y-0.5 pl-4">
              {conflicts.map(([a, b]) => (
                <li key={a.id + b.id}>
                  {agentName(a.agentId)} : « {a.libelle} » {a.debut}–{a.fin} ({a.site}) chevauche « {b.libelle} » {b.debut}–{b.fin} ({b.site}).
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="planning">
        <TabsList className="w-full justify-start overflow-x-auto sm:w-auto">
          <TabsTrigger value="planning">Planning</TabsTrigger>
          <TabsTrigger value="pointage">Pointage</TabsTrigger>
          <TabsTrigger value="missions">Missions</TabsTrigger>
        </TabsList>
        <TabsContent value="planning" className="mt-4">
          <Planning conflictIds={new Set(conflicts.flat().map((s) => s.id))} />
        </TabsContent>
        <TabsContent value="pointage" className="mt-4">
          <Pointage />
        </TabsContent>
        <TabsContent value="missions" className="mt-4">
          <Missions />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Planning({ conflictIds }: { conflictIds: Set<string> }) {
  const { shifts, role, agents, today } = useDemoWithRole();
  const pct = (hhmm: string) => ((toMinutes(hhmm) - DAY_START) / (DAY_END - DAY_START)) * 100;

  return (
    <div className="grid gap-4 xl:grid-cols-3">
      <Card className="shadow-card xl:col-span-2">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <CalendarClock className="size-4" /> Planning du jour
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <div className="min-w-[620px]">
            <div className="relative ml-36 h-6 text-[11px] text-muted-foreground">
              {HOURS.map((h) => (
                <span key={h} className="absolute -translate-x-1/2 font-mono" style={{ left: `${((h * 60 - DAY_START) / (DAY_END - DAY_START)) * 100}%` }}>
                  {String(h).padStart(2, "0")}h
                </span>
              ))}
            </div>
            <div className="divide-y rounded-md border">
              {agents.map((a) => (
                <div key={a.id} className="flex items-stretch">
                  <div className="w-36 shrink-0 border-r px-3 py-2.5">
                    <p className="text-sm font-medium">{a.nom}</p>
                    <p className="text-[11px] text-muted-foreground">{a.fonction}</p>
                  </div>
                  <div className="relative flex-1 bg-muted/30">
                    {HOURS.map((h) => (
                      <span key={h} className="absolute inset-y-0 border-l border-dashed border-border" style={{ left: `${((h * 60 - DAY_START) / (DAY_END - DAY_START)) * 100}%` }} />
                    ))}
                    {shifts
                      .filter((s) => s.agentId === a.id && s.date === today)
                      .map((s, idx) => {
                        const conflict = conflictIds.has(s.id);
                        return (
                          <div
                            key={s.id}
                            title={`${s.libelle} · ${s.debut}–${s.fin} · ${s.site}`}
                            className={cn(
                              "absolute overflow-hidden rounded border px-1.5 py-0.5 text-[11px] leading-tight",
                              conflict
                                ? "border-danger bg-danger-soft text-danger"
                                : "border-primary/30 bg-primary-soft text-primary",
                              idx % 2 === 0 ? "top-1.5" : "top-[26px]",
                            )}
                            style={{ left: `${pct(s.debut)}%`, width: `${pct(s.fin) - pct(s.debut)}%` }}
                          >
                            <span className="font-medium">{s.debut}–{s.fin}</span> <span className="opacity-80">{s.libelle}</span>
                          </div>
                        );
                      })}
                    <div className="h-[52px]" />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="size-3 rounded-sm border border-primary/30 bg-primary-soft" /> Créneau</span>
              <span className="flex items-center gap-1.5"><span className="size-3 rounded-sm border border-danger bg-danger-soft" /> Conflit d'horaire</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {canPlanShifts(role) ? (
        <AddShiftForm />
      ) : (
        <Card className="h-fit shadow-card">
          <CardContent className="p-5 text-sm text-muted-foreground">
            La planification des créneaux est réservée aux rôles Gestionnaire, Responsable sécurité et Administrateur.
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function AddShiftForm() {
  const { addShift, agentName, agents, sites, today } = useDemoWithRole();
  const [agentId, setAgentId] = useState("");
  const [site, setSite] = useState("");
  const [debut, setDebut] = useState("16:00");
  const [fin, setFin] = useState("20:00");
  const [libelle, setLibelle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [conflicts, setConflicts] = useState<Shift[]>([]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setConflicts([]);
    if (!agentId || !site || !libelle.trim()) return setError("Renseignez l'agent, le site et l'intitulé du créneau.");
    if (!isValidRange(debut, fin)) return setError("L'heure de fin doit être postérieure à l'heure de début.");
    if (toMinutes(debut) < DAY_START) return setError("Le planning commence à 06:00.");
    setError(null);
    const found = await addShift({ agentId, site, debut, fin, libelle: libelle.trim(), date: today });
    if (found.length > 0) {
      setConflicts(found);
      return;
    }
    toast.success("Créneau ajouté au planning");
    setLibelle("");
  }

  return (
    <Card className="h-fit shadow-card">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Ajouter un créneau</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-3" noValidate>
          {error && (
            <Alert variant="destructive">
              <CircleAlert className="size-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {conflicts.length > 0 && (
            <Alert variant="destructive">
              <TriangleAlert className="size-4" />
              <AlertTitle>Conflit d'horaire — créneau non ajouté</AlertTitle>
              <AlertDescription>
                {agentName(agentId)} est déjà planifié :{" "}
                {conflicts.map((c) => `« ${c.libelle} » ${c.debut}–${c.fin}`).join(", ")}.
              </AlertDescription>
            </Alert>
          )}
          <div className="space-y-1.5">
            <Label>Agent</Label>
            <Select value={agentId} onValueChange={setAgentId}>
              <SelectTrigger aria-label="Agent">
                <SelectValue placeholder="Choisir…" />
              </SelectTrigger>
              <SelectContent>
                {agents.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.nom} — {a.fonction}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Site</Label>
            <Select value={site} onValueChange={setSite}>
              <SelectTrigger aria-label="Site">
                <SelectValue placeholder="Choisir…" />
              </SelectTrigger>
              <SelectContent>
                {sites.map((s) => (
                  <SelectItem key={s.code} value={s.name}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="debut">Début</Label>
              <Input id="debut" type="time" value={debut} onChange={(e) => setDebut(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="fin">Fin</Label>
              <Input id="fin" type="time" value={fin} onChange={(e) => setFin(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="libelle">Intitulé</Label>
            <Input id="libelle" value={libelle} onChange={(e) => setLibelle(e.target.value)} placeholder="ex. Ronde du soir" />
          </div>
          <Button type="submit" className="w-full">
            Vérifier et ajouter
          </Button>
          <SimulatedNote />
        </form>
      </CardContent>
    </Card>
  );
}

function Pointage() {
  const { pointages, punch, agents, agentName, myAgentId } = useDemoWithRole();
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {agents.map((a) => {
          const last = pointages.find((p) => p.agentId === a.id);
          const present = last?.type === "Entrée";
          return (
            <Card key={a.id} className="shadow-card">
              <CardContent className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium">{a.nom}</p>
                    <p className="text-xs text-muted-foreground">{a.fonction}</p>
                  </div>
                  <StatusBadge value={present ? "Présent" : "Absent"} />
                </div>
                <p className="text-xs text-muted-foreground">
                  {last ? `Dernier pointage : ${last.type.toLowerCase()} à ${fmtTime(last.date)}` : "Aucun pointage aujourd'hui"}
                </p>
                <Button
                  size="sm"
                  variant={present ? "outline" : "default"}
                  className="w-full"
                  disabled={myAgentId !== a.id}
                  onClick={() => {
                    void punch(a.id)
                      .then((p) => toast.success(`${p.type} enregistrée pour ${a.nom}`))
                      .catch((error: unknown) =>
                        toast.error(error instanceof Error ? error.message : "Pointage refusé"),
                      );
                  }}
                >
                  {present ? <LogOut /> : <LogIn />}
                  {present ? "Pointer la sortie" : "Pointer l'entrée"}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
      <SimulatedNote>Pointage : le QR code fixe du site est signé côté serveur, aucun badge ni géolocalisation n'est utilisé.</SimulatedNote>
      <Card className="overflow-hidden shadow-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/60 hover:bg-muted/60">
              <TableHead>Date et heure</TableHead>
              <TableHead>Agent</TableHead>
              <TableHead>Type</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pointages.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-mono text-xs">{fmtDateTime(p.date)}</TableCell>
                <TableCell>{agentName(p.agentId)}</TableCell>
                <TableCell>{p.type}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

function Missions() {
  const { missions, setMissionStatus, role, agentName } = useDemoWithRole();
  const editable = role !== "resident";
  return (
    <Card className="overflow-hidden shadow-card">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/60 hover:bg-muted/60">
            <TableHead>Mission</TableHead>
            <TableHead>Agent</TableHead>
            <TableHead>Site</TableHead>
            <TableHead>Créneau</TableHead>
            <TableHead>Statut</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {missions.map((m) => (
            <TableRow key={m.id}>
              <TableCell>
                <span className="block font-mono text-xs text-muted-foreground">{m.id}</span>
                <span className="font-medium">{m.titre}</span>
              </TableCell>
              <TableCell className="whitespace-nowrap">{agentName(m.agentId)}</TableCell>
              <TableCell className="whitespace-nowrap">{m.site}</TableCell>
              <TableCell className="whitespace-nowrap font-mono text-xs">{m.creneau}</TableCell>
              <TableCell>
                {editable ? (
                  <Select
                    value={m.statut}
                    onValueChange={(v) => {
                      setMissionStatus(m.id, v as MissionStatus);
                      toast.success(`${m.id} : ${v} (simulation)`);
                    }}
                  >
                    <SelectTrigger className="h-8 w-36" aria-label={`Statut de ${m.id}`}>
                      <StatusBadge value={m.statut} />
                    </SelectTrigger>
                    <SelectContent>
                      {MISSION_STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <StatusBadge value={m.statut} />
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
