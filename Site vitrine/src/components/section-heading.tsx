import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  inverse = false,
  className,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  inverse?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      <p className={cn("mb-4 font-mono text-xs font-medium uppercase tracking-[0.18em]", inverse ? "text-teal" : "text-teal-strong")}>
        {eyebrow}
      </p>
      <h2 className={cn("text-balance text-3xl font-semibold leading-[1.12] tracking-[-0.035em] sm:text-4xl lg:text-[2.75rem]", inverse ? "text-hero-foreground" : "text-primary")}>
        {title}
      </h2>
      {description && (
        <p className={cn("mt-5 text-pretty text-base leading-7 sm:text-lg", inverse ? "text-hero-muted" : "text-muted-foreground")}>
          {description}
        </p>
      )}
    </div>
  );
}
