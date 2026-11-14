import type { ReactNode } from "react";
import { ModuleTagBadge } from "./status-badge";

export function PageHeader({
  title,
  description,
  tag,
  actions,
}: {
  title: string;
  description?: string;
  tag?: "Conditionnel" | "Expérimental";
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
          {tag && <ModuleTagBadge tag={tag} />}
        </div>
        {description && <p className="max-w-2xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/** Small reminder that an action is simulated and not operational. */
export function SimulatedNote({ children }: { children?: ReactNode }) {
  return (
    <p className="text-xs text-muted-foreground">
      {children ?? "Action simulée : aucune donnée réelle n'est créée, modifiée ou transmise."}
    </p>
  );
}
