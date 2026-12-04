import { Link } from "@tanstack/react-router";
import { ParkingSquare } from "lucide-react";

import { cn } from "@/lib/utils";

export function Brand({ inverse = false, className }: { inverse?: boolean; className?: string }) {
  return (
    <Link to="/" className={cn("group inline-flex items-center gap-3", className)} aria-label="3ESSAS — Accueil">
      <span
        className={cn(
          "relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl transition-transform duration-300 group-hover:-rotate-3",
          inverse ? "bg-teal text-primary" : "bg-primary text-primary-foreground",
        )}
      >
        <ParkingSquare className="size-5" strokeWidth={1.8} />
        <span className={cn("absolute right-1 top-1 size-1.5 rounded-full", inverse ? "bg-primary" : "bg-teal")} />
      </span>
      <span className="leading-none">
        <span className={cn("block text-lg font-bold tracking-[0.12em]", inverse ? "text-hero-foreground" : "text-primary")}>
          3ESSAS
        </span>
        <span className={cn("mt-1.5 block text-[10px] font-medium uppercase tracking-[0.16em]", inverse ? "text-hero-muted" : "text-muted-foreground")}>
          Parkings résidentiels
        </span>
      </span>
    </Link>
  );
}
