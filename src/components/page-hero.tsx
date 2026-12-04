import type { ReactNode } from "react";

export function PageHero({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden border-b border-border bg-primary-soft/45">
      <div className="hero-grid absolute inset-0 opacity-50" aria-hidden />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1fr_auto] lg:items-end lg:px-10 lg:py-24">
        <div className="max-w-3xl">
          <p className="mb-5 font-mono text-xs font-medium uppercase tracking-[0.18em] text-teal-strong">{eyebrow}</p>
          <h1 className="text-balance text-4xl font-semibold leading-[1.06] tracking-[-0.045em] text-primary sm:text-5xl lg:text-6xl">{title}</h1>
          <p className="mt-6 max-w-2xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">{description}</p>
        </div>
        {children}
      </div>
    </section>
  );
}
