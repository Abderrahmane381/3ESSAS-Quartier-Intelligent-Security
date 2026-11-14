import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, CircleAlert } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { SimulatedNote } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useDemoWithRole } from "@/lib/demo-store";
import { fmtDateTime, fmtDuration } from "@/lib/format";
import { INCIDENT_STATUSES, nextStatuses, takeChargeMinutes, type IncidentStatus } from "@/lib/incidents";
import { AGENTS, agentName } from "@/lib/mock-data";
import { canManageIncidents, canWorkIncidents } from "@/lib/roles";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_espace/incidents/$ref")({
  head: ({ params }) => ({
    meta: [
      { title: `Incident ${params.ref} — 3ESSAS (maquette)` },
      { name: "description", content: `Fiche détail fictive de l'incident ${params.ref} et historique de ses statuts.` },
      { property: "og:title", content: `Incident ${params.ref} — 3ESSAS (maquette)` },
      { property: "og:description", content: `Fiche détail fictive de l'incident ${params.ref} et historique de ses statuts.` },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: IncidentDetailPage,
});

/** Which statuses a role may set itself. Field roles only move work forward. */
function allowedFor(role: Parameters<typeof canManageIncidents>[0], options: IncidentStatus[]) {
  if (canManageIncidents(role)) return options;
  if (canWorkIncidents(role)) return options.filter((s) => s === "En cours" || s === "Vérifié");
  return [];
}

function IncidentDetailPage() {
  const { ref } = Route.useParams();
  const { incidents, role, changeIncidentStatus } = useDemoWithRole();
  const incident = incidents.find((i) => i.ref === ref);

  const [next, setNext] = useState<string>("");
  const [agentId, setAgentId] = useState<string>("");
  const [commentaire, setCommentaire] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!incident) {
    return (
      <div className="mx-auto mt-16 max-w-md text-center">
        <h1 className="text-lg font-semibold">Incident introuvable</h1>
        <p className="mt-2 text-sm text-muted-foreground">La référence {ref} n'existe pas dans les données fictives.</p>
        <Button asChild variant="outline" className="mt-6">
          <Link to="/incidents">Retour aux incidents</Link>
        </Button>
      </div>
    );
  }

  const options = allowedFor(role, nextStatuses(incident.statut));
  const reachedIndex = INCIDENT_STATUSES.indexOf(incident.statut);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!next) return setError("Choisissez le nouveau statut.");
    if (next === "Affecté" && !agentId) return setError("Choisissez l'agent à affecter.");
    if (next === "Rejeté" && commentaire.trim() === "") return setError("Indiquez le motif du rejet.");
    const ok = changeIncidentStatus(incident!.ref, next as IncidentStatus, {
      agentId: agentId || undefined,
      commentaire: commentaire.trim() || undefined,
    });
    if (!ok) return setError("Ce changement de statut n'est pas autorisé.");
    toast.success(`Statut passé à « ${next} » (simulation)`);
    setNext("");
    setAgentId("");
    setCommentaire("");
    setError(null);
  }

  return (
    <div className="space-y-6">
      <Link to="/incidents" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Tous les incidents
      </Link>

      <div className="flex flex-col gap-3 border-b pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-sm text-muted-foreground">{incident.ref}</p>
          <h1 className="text-2xl font-semibold tracking-tight">{incident.categorie}</h1>
        </div>
        <div className="flex gap-2">
          <StatusBadge value={incident.priorite} />
          <StatusBadge value={incident.statut} />
        </div>
      </div>

      {/* Lifecycle stepper */}
      <ol className="flex flex-wrap gap-1.5">
        {INCIDENT_STATUSES.filter((s) => s !== "Rejeté").map((s, i) => (
          <li
            key={s}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium",
              incident.statut === "Rejeté"
                ? "text-muted-foreground"
                : i < reachedIndex
                  ? "border-primary/30 bg-primary-soft text-primary"
                  : i === reachedIndex
                    ? "border-primary bg-primary text-primary-foreground"
                    : "text-muted-foreground",
            )}
          >
            {s}
          </li>
        ))}
        {incident.statut === "Rejeté" && <StatusBadge value="Rejeté" className="rounded-full px-3 py-1" />}
      </ol>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card className="shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Informations</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                <Info label="Site" value={incident.site} />
                <Info label="Zone" value={incident.zone} />
                <Info label="Déclaré le" value={fmtDateTime(incident.date)} />
                <Info label="Déclarant" value={incident.declarant} />
                <Info label="Agent affecté" value={agentName(incident.agentId)} />
                <Info label="Délai de prise en charge" value={fmtDuration(takeChargeMinutes(incident))} />
                <div className="sm:col-span-2">
                  <Info label="Description" value={incident.description} />
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Historique des statuts</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="relative space-y-5 border-l pl-5">
                {[...incident.historique].reverse().map((e, k) => (
                  <li key={k} className="relative">
                    <span className="absolute -left-[26px] top-1 size-2.5 rounded-full border-2 border-background bg-primary ring-1 ring-primary/30" />
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge value={e.statut} />
                      <span className="font-mono text-xs text-muted-foreground">{fmtDateTime(e.date)}</span>
                    </div>
                    <p className="mt-1 text-sm">{e.auteur}</p>
                    {e.commentaire && <p className="text-sm text-muted-foreground">{e.commentaire}</p>}
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Faire évoluer le statut</CardTitle>
          </CardHeader>
          <CardContent>
            {nextStatuses(incident.statut).length === 0 ? (
              <p className="text-sm text-muted-foreground">Cet incident est {incident.statut.toLowerCase()} : aucune évolution possible.</p>
            ) : options.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Votre rôle simulé peut consulter cet incident mais pas modifier son statut à cette étape.
              </p>
            ) : (
              <form onSubmit={onSubmit} className="space-y-4">
                {error && (
                  <Alert variant="destructive">
                    <CircleAlert className="size-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                <div className="space-y-1.5">
                  <Label>Nouveau statut</Label>
                  <Select value={next} onValueChange={setNext}>
                    <SelectTrigger aria-label="Nouveau statut">
                      <SelectValue placeholder="Choisir…" />
                    </SelectTrigger>
                    <SelectContent>
                      {options.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {next === "Affecté" && (
                  <div className="space-y-1.5">
                    <Label>Agent à affecter</Label>
                    <Select value={agentId} onValueChange={setAgentId}>
                      <SelectTrigger aria-label="Agent à affecter">
                        <SelectValue placeholder="Choisir un agent fictif…" />
                      </SelectTrigger>
                      <SelectContent>
                        {AGENTS.map((a) => (
                          <SelectItem key={a.id} value={a.id}>
                            {a.nom} — {a.fonction}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div className="space-y-1.5">
                  <Label htmlFor="commentaire">Commentaire {next === "Rejeté" ? "(obligatoire)" : "(facultatif)"}</Label>
                  <Textarea id="commentaire" rows={3} value={commentaire} onChange={(e) => setCommentaire(e.target.value)} />
                </div>
                <Button type="submit" className="w-full">
                  Appliquer (simulation)
                </Button>
                <SimulatedNote />
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm">{value}</dd>
    </div>
  );
}
