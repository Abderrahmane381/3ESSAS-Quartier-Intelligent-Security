import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { PageHeader, SimulatedNote } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDemoWithRole } from "@/lib/demo-store";
import { fmtDateTime } from "@/lib/format";
import { PLACE_STATES, type Place, type PlaceState } from "@/lib/mock-data";
import { canEditParking } from "@/lib/roles";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_espace/parking")({
  head: () => ({
    meta: [
      { title: "Parking — 3ESSAS (maquette)" },
      { name: "description", content: "Plan simplifié et fictif des places de parking par zone, avec historique des changements d'état." },
      { property: "og:title", content: "Parking — 3ESSAS (maquette)" },
      { property: "og:description", content: "Plan simplifié et fictif des places de parking par zone, avec historique des changements d'état." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ParkingPage,
});

const CELL: Record<PlaceState, string> = {
  Libre: "border-success/40 bg-success-soft text-success hover:border-success",
  Occupée: "border-danger/40 bg-danger-soft text-danger hover:border-danger",
  Indisponible: "hatch border-border text-muted-foreground hover:border-muted-foreground",
};

function ParkingPage() {
  const { places, placeHistory, role, zones } = useDemoWithRole();
  const [zoneFilter, setZoneFilter] = useState("all");
  const [selected, setSelected] = useState<Place | null>(null);
  const editable = canEditParking(role);
  const visibleZones = zones.filter((z) => zoneFilter === "all" || z.id === zoneFilter);

  const count = (s: PlaceState) => places.filter((p) => p.etat === s).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Parking"
        description={
          editable
            ? "Plan simplifié (fictif). Cliquez sur une place pour mettre à jour son état manuellement."
            : "Plan simplifié (fictif), en consultation seule pour votre rôle."
        }
        actions={
          <Select value={zoneFilter} onValueChange={setZoneFilter}>
            <SelectTrigger className="w-full sm:w-60" aria-label="Filtrer par zone">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes les zones</SelectItem>
              {zones.map((z) => (
                <SelectItem key={z.id} value={z.id}>
                  {z.nom}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      <div className="flex flex-wrap gap-3">
        {PLACE_STATES.map((s) => (
          <div key={s} className="flex items-center gap-2 rounded-md border bg-card px-3 py-2 text-sm shadow-card">
            <span className={cn("size-3.5 rounded-sm border", CELL[s])} />
            {s} <span className="font-mono font-semibold">{count(s)}</span>
          </div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {visibleZones.map((z) => {
          const zp = places.filter((p) => p.zoneId === z.id);
          return (
            <Card key={z.id} className="shadow-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">{z.nom}</CardTitle>
                <p className="text-xs text-muted-foreground">
                  {z.site} · {zp.filter((p) => p.etat === "Libre").length} libre(s) sur {zp.length}
                </p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                  {zp.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      disabled={!editable}
                      onClick={() => setSelected(p)}
                      aria-label={`Place ${p.id} : ${p.etat}`}
                      className={cn(
                        "flex aspect-[3/4] flex-col items-center justify-center rounded-md border-2 text-xs font-semibold transition-colors disabled:cursor-default",
                        CELL[p.etat],
                      )}
                    >
                      <span className="font-mono">{p.id}</span>
                      <span className="mt-0.5 text-[9px] font-medium uppercase tracking-wide opacity-80">
                        {p.etat === "Indisponible" ? "Indispo." : p.etat}
                      </span>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="overflow-hidden shadow-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Historique des changements</CardTitle>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/60 hover:bg-muted/60">
              <TableHead>Date</TableHead>
              <TableHead>Place</TableHead>
              <TableHead>Changement</TableHead>
              <TableHead>Par</TableHead>
              <TableHead>Motif</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {placeHistory.map((h) => (
              <TableRow key={h.id}>
                <TableCell className="whitespace-nowrap font-mono text-xs">{fmtDateTime(h.date)}</TableCell>
                <TableCell className="font-mono text-xs font-medium">{h.placeId}</TableCell>
                <TableCell className="whitespace-nowrap">
                  <StatusBadge value={h.ancien} /> <span className="mx-1 text-muted-foreground">→</span> <StatusBadge value={h.nouveau} />
                </TableCell>
                <TableCell className="whitespace-nowrap">{h.auteur}</TableCell>
                <TableCell className="text-muted-foreground">{h.motif ?? "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <PlaceDialog place={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

function PlaceDialog({ place, onClose }: { place: Place | null; onClose: () => void }) {
  const { setPlaceState } = useDemoWithRole();
  const [etat, setEtat] = useState<PlaceState | "">("");
  const [motif, setMotif] = useState("");

  function close() {
    setEtat("");
    setMotif("");
    onClose();
  }

  return (
    <Dialog open={!!place} onOpenChange={(o) => !o && close()}>
      <DialogContent className="sm:max-w-md">
        {place && (
          <>
            <DialogHeader>
              <DialogTitle>Place {place.id}</DialogTitle>
              <DialogDescription>Mise à jour manuelle de l'état de la place.</DialogDescription>
            </DialogHeader>
            <div className="flex items-center gap-2 text-sm">
              État actuel : <StatusBadge value={place.etat} />
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Nouvel état</Label>
                <RadioGroup value={etat} onValueChange={(v) => setEtat(v as PlaceState)} className="grid grid-cols-3 gap-2">
                  {PLACE_STATES.map((s) => (
                    <Label
                      key={s}
                      htmlFor={`etat-${s}`}
                      className={cn(
                        "flex cursor-pointer items-center gap-2 rounded-md border p-2.5 text-sm font-normal",
                        s === place.etat && "opacity-50",
                        etat === s && "border-primary ring-1 ring-primary",
                      )}
                    >
                      <RadioGroupItem id={`etat-${s}`} value={s} disabled={s === place.etat} />
                      {s}
                    </Label>
                  ))}
                </RadioGroup>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="motif">Motif (facultatif)</Label>
                <Input id="motif" value={motif} onChange={(e) => setMotif(e.target.value)} placeholder="ex. travaux, véhicule parti…" />
              </div>
              <SimulatedNote>Mise à jour manuelle : aucun capteur n'est connecté, chaque changement est historisé.</SimulatedNote>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={close}>
                Annuler
              </Button>
              <Button
                disabled={!etat}
                onClick={() => {
                  if (!etat) return;
                  void setPlaceState(place.id, etat, motif.trim() || undefined).then(() => {
                    toast.success(`Place ${place.id} : ${place.etat} → ${etat}`);
                    close();
                  });
                }}
              >
                Enregistrer
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
