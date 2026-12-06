import { FlaskConical } from "lucide-react";

export function DemoBanner() {
  return (
    <>
      <div
        role="note"
        className="fixed inset-x-0 top-0 z-[60] flex h-(--banner-h) items-center justify-center gap-2 border-b border-warning/30 bg-banner px-3 text-xs font-semibold tracking-wide text-banner-foreground"
      >
        <FlaskConical className="size-3.5 shrink-0" aria-hidden />
        <span>Maquette académique — données fictives</span>
      </div>
      <div className="h-(--banner-h)" aria-hidden />
    </>
  );
}
