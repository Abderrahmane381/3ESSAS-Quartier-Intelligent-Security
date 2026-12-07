import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { CircleAlert, Plus, Search } from "lucide-react";
import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";

import { PageHeader, SimulatedNote } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useDemo } from "@/lib/demo-store";
import { fmtDateTime } from "@/lib/format";
import { CATEGORIES, INCIDENT_STATUSES, PRIORITIES, ZONES, type Priority } from "@/lib/incidents";

export const Route = createFileRoute("/_espace/incidents/")({
  head: () => ({
    meta: [
      { title: "Incidents — 3ESSAS (maquette)" },
      { name: "description", content: "Liste et déclaration d'incidents fictifs, avec statuts et agents affectés." },
      { property: "og:title", content: "Incidents — 3ESSAS (maquette)" },
      { property: "og:description", content: "Liste et déclaration d'incidents fictifs, avec statuts et agents affectés." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: IncidentsPage,
});

function IncidentsPage() {
  const { incidents, agentName } = useDemo();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [statut, setStatut] = useState("all");
  const [priorite, setPriorite] = useState("all");
  const [open, setOpen] = useState(false);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return incidents.filter(
      (i) =>
        (statut === "all" || i.statut === statut) &&
        (priorite === "all" || i.priorite === priorite) &&
        (!needle || [i.ref, i.categorie, i.zone, i.site].some((v) => v.toLowerCase().includes(needle))),
    );
  }, [incidents, q, statut, priorite]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Incidents"
        description="Suivi des incidents fictifs du quartier. Cliquez sur une ligne pour ouvrir la fiche détail."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus /> Déclarer un incident
          </Button>
        }
      />

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher (référence, catégorie, zone…)" className="pl-9" />
        </div>
        <Select value={statut} onValueChange={setStatut}>
          <SelectTrigger className="sm:w-44" aria-label="Filtrer par statut">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts</SelectItem>
            {INCIDENT_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={priorite} onValueChange={setPriorite}>
          <SelectTrigger className="sm:w-44" aria-label="Filtrer par priorité">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes priorités</SelectItem>
            {PRIORITIES.map((p) => (
              <SelectItem key={p} value={p}>
                {p}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card className="overflow-hidden shadow-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/60 hover:bg-muted/60">
              <TableHead>Référence</TableHead>
              <TableHead>Catégorie</TableHead>
              <TableHead>Priorité</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead>Zone</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Agent affecté</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((i) => (
              <TableRow
                key={i.ref}
                className="cursor-pointer"
                onClick={() => navigate({ to: "/incidents/$ref", params: { ref: i.ref } })}
              >
                <TableCell className="font-mono text-xs font-medium">
                  <Link to="/incidents/$ref" params={{ ref: i.ref }} className="text-primary hover:underline" onClick={(e) => e.stopPropagation()}>
                    {i.ref}
                  </Link>
                </TableCell>
                <TableCell className="whitespace-nowrap">{i.categorie}</TableCell>
                <TableCell>
                  <StatusBadge value={i.priorite} />
                </TableCell>
                <TableCell>
                  <StatusBadge value={i.statut} />
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  {i.zone}
                  <span className="block text-xs text-muted-foreground">{i.site}</span>
                </TableCell>
                <TableCell className="whitespace-nowrap font-mono text-xs">{fmtDateTime(i.date)}</TableCell>
                <TableCell className="whitespace-nowrap text-sm">{agentName(i.agentId)}</TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                  Aucun incident ne correspond à ces filtres.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      <DeclareDialog open={open} onOpenChange={setOpen} />
    </div>
  );
}

function DeclareDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { addIncident, sites } = useDemo();
  const navigate = useNavigate();
  const [categorie, setCategorie] = useState("");
  const [priorite, setPriorite] = useState<Priority>("Moyenne");
  const [site, setSite] = useState("");
  const [zone, setZone] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);

  function reset() {
    setCategorie("");
    setPriorite("Moyenne");
    setSite("");
    setZone("");
    setDescription("");
    setError(null);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!categorie || !site || !zone || description.trim().length < 10) {
      setError("Renseignez la catégorie, le site, la zone et une description d'au moins 10 caractères.");
      return;
    }
    try {
      const ref = await addIncident({ categorie, priorite, site, zone, description: description.trim() });
      toast.success(`Incident ${ref} déclaré`);
      reset();
      onOpenChange(false);
      navigate({ to: "/incidents/$ref", params: { ref } });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Déclaration refusée");
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) reset();
        onOpenChange(o);
      }}
    >
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Déclarer un incident</DialogTitle>
          <DialogDescription>
            Formulaire simulé. N'indiquez aucune donnée personnelle réelle. En cas d'urgence, contactez les secours officiels.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          {error && (
            <Alert variant="destructive">
              <CircleAlert className="size-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Catégorie">
              <Select value={categorie} onValueChange={setCategorie}>
                <SelectTrigger aria-label="Catégorie">
                  <SelectValue placeholder="Choisir…" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Priorité">
              <Select value={priorite} onValueChange={(v) => setPriorite(v as Priority)}>
                <SelectTrigger aria-label="Priorité">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITIES.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Site">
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
            </Field>
            <Field label="Zone">
              <Select value={zone} onValueChange={setZone}>
                <SelectTrigger aria-label="Zone">
                  <SelectValue placeholder="Choisir…" />
                </SelectTrigger>
                <SelectContent>
                  {ZONES.map((z) => (
                    <SelectItem key={z} value={z}>
                      {z}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>
          <Field label="Description">
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="Décrivez la situation (exemple fictif)…"
              aria-label="Description"
            />
          </Field>
          <SimulatedNote />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Annuler
            </Button>
            <Button type="submit">Enregistrer (simulation)</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
