import { createFileRoute } from "@tanstack/react-router";
import { Ban, Check, CreditCard, Info, Unlock, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { PageHeader, SimulatedNote } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useDemoWithRole } from "@/lib/demo-store";
import { fmtDateTime } from "@/lib/format";
import { DEMO_RESIDENT_ID, REQUEST_TYPES, type Resident } from "@/lib/mock-data";
import { canManageCards } from "@/lib/roles";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_espace/residents")({
  head: () => ({
    meta: [
      { title: "Résidents et cartes (conditionnel) — 3ESSAS (maquette)" },
      { name: "description", content: "Module conditionnel : fiches résidents fictives, état des cartes d'accès et demandes. Aucune transaction." },
      { property: "og:title", content: "Résidents et cartes (conditionnel) — 3ESSAS (maquette)" },
      { property: "og:description", content: "Module conditionnel : fiches résidents fictives, état des cartes d'accès et demandes. Aucune transaction." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResidentsPage,
});

function ResidentsPage() {
  const { residents, role } = useDemoWithRole();
  const isResident = role === "resident";
  const visible = isResident ? residents.filter((r) => r.id === DEMO_RESIDENT_ID) : residents;
  const [selectedId, setSelectedId] = useState(visible[0]?.id);
  const selected = visible.find((r) => r.id === selectedId) ?? visible[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Résidents et cartes"
        tag="Conditionnel"
        description={
          isResident
            ? "Votre fiche résident (fictive), l'état de votre carte d'accès et vos demandes."
            : "Fiches minimales des résidents fictifs, état des cartes d'accès et traitement des demandes."
        }
      />

      <Alert variant="info">
        <Info className="size-4" />
        <AlertTitle>Module conditionnel</AlertTitle>
        <AlertDescription>
          Sa mise en œuvre dépendrait d'une validation préalable (protection des données, accord des copropriétés).
          Aucune transaction ni aucun paiement n'est géré. Les fiches sont réduites au strict minimum et entièrement fictives.
        </AlertDescription>
      </Alert>

      <div className={cn("grid gap-4", !isResident && "lg:grid-cols-[280px_1fr]")}>
        {!isResident && (
          <Card className="h-fit shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Résidents ({residents.length})</CardTitle>
            </CardHeader>
            <CardContent className="p-2">
              <ul className="space-y-1">
                {residents.map((r) => (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(r.id)}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors hover:bg-muted",
                        selected?.id === r.id && "bg-primary-soft text-primary",
                      )}
                    >
                      <span>
                        <span className="block font-medium">{r.nom}</span>
                        <span className="block text-xs text-muted-foreground">{r.site}</span>
                      </span>
                      <StatusBadge value={r.carte.statut} />
                    </button>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
        {selected && <ResidentFile resident={selected} />}
      </div>
    </div>
  );
}

function ResidentFile({ resident }: { resident: Resident }) {
  const { role, toggleCard, addRequest, decideRequest } = useDemoWithRole();
  const manager = canManageCards(role);
  const blocked = resident.carte.statut === "Bloquée";

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Card className="shadow-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Fiche minimale</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs uppercase tracking-wider text-muted-foreground">Identifiant</dt>
              <dd className="mt-1 font-mono">{resident.id}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-muted-foreground">Nom (fictif)</dt>
              <dd className="mt-1">{resident.nom}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-muted-foreground">Logement</dt>
              <dd className="mt-1">{resident.logement}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-muted-foreground">Site</dt>
              <dd className="mt-1">{resident.site}</dd>
            </div>
          </dl>

          <div className={cn("rounded-lg border-2 p-4", blocked ? "border-danger/40 bg-danger-soft" : "border-primary/20 bg-primary-soft")}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className={cn("size-5", blocked ? "text-danger" : "text-primary")} />
                <span className="font-mono text-sm font-medium">{resident.carte.numero}</span>
              </div>
              <StatusBadge value={resident.carte.statut} />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Carte d'accès fictive — aucun lecteur ni contrôle d'accès réel n'est relié.</p>
            {manager && (
              <Button
                size="sm"
                variant={blocked ? "default" : "destructive"}
                className="mt-3"
                onClick={() => {
                  toggleCard(resident.id);
                  toast.success(`Carte ${resident.carte.numero} ${blocked ? "réactivée" : "bloquée"} (simulation)`);
                }}
              >
                {blocked ? <Unlock /> : <Ban />}
                {blocked ? "Réactiver la carte" : "Bloquer la carte"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Demandes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {resident.demandes.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucune demande.</p>
          ) : (
            <ul className="divide-y rounded-md border">
              {resident.demandes.map((d) => (
                <li key={d.id} className="space-y-2 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium">{d.type}</p>
                      <p className="font-mono text-xs text-muted-foreground">
                        {d.id} · {fmtDateTime(d.date)}
                      </p>
                      {d.commentaire && <p className="mt-1 text-xs text-muted-foreground">{d.commentaire}</p>}
                    </div>
                    <StatusBadge value={d.statut} />
                  </div>
                  {manager && d.statut === "En attente" && (
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => { decideRequest(resident.id, d.id, "Acceptée"); toast.success(`${d.id} acceptée (simulation)`); }}>
                        <Check /> Accepter
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => { decideRequest(resident.id, d.id, "Refusée"); toast.success(`${d.id} refusée (simulation)`); }}>
                        <X /> Refuser
                      </Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
          {role === "resident" && <NewRequestForm onSubmit={(type, c) => addRequest(resident.id, type, c)} />}
        </CardContent>
      </Card>
    </div>
  );
}

function NewRequestForm({ onSubmit }: { onSubmit: (type: string, commentaire?: string) => void }) {
  const [type, setType] = useState("");
  const [commentaire, setCommentaire] = useState("");
  const [error, setError] = useState(false);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!type) return setError(true);
    onSubmit(type, commentaire.trim() || undefined);
    toast.success("Demande envoyée (simulation)", { description: "Aucun gestionnaire réel ne la recevra." });
    setType("");
    setCommentaire("");
    setError(false);
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-md border border-dashed p-3">
      <p className="text-sm font-medium">Nouvelle demande</p>
      <div className="space-y-1.5">
        <Label>Type de demande</Label>
        <Select value={type} onValueChange={(v) => { setType(v); setError(false); }}>
          <SelectTrigger aria-label="Type de demande" aria-invalid={error}>
            <SelectValue placeholder="Choisir…" />
          </SelectTrigger>
          <SelectContent>
            {REQUEST_TYPES.map((t) => (
              <SelectItem key={t} value={t}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {error && <p className="text-xs text-danger">Choisissez un type de demande.</p>}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="dem-commentaire">Précision (facultatif)</Label>
        <Textarea id="dem-commentaire" rows={2} value={commentaire} onChange={(e) => setCommentaire(e.target.value)} />
      </div>
      <Button type="submit" size="sm">Envoyer (simulation)</Button>
      <SimulatedNote />
    </form>
  );
}
