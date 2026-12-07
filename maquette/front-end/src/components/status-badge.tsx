import { Badge } from "@/components/ui/badge";
import { toneFor } from "@/lib/tones";
import { cn } from "@/lib/utils";

export function StatusBadge({ value, className }: { value: string; className?: string }) {
  return (
    <Badge variant={toneFor(value)} className={cn("whitespace-nowrap font-medium", className)}>
      {value}
    </Badge>
  );
}

export function ModuleTagBadge({
  tag,
  className,
}: {
  tag: "Conditionnel" | "Expérimental";
  className?: string;
}) {
  return (
    <Badge
      variant={tag === "Conditionnel" ? "conditional" : "experimental"}
      className={cn("font-medium", className)}
    >
      {tag}
    </Badge>
  );
}
