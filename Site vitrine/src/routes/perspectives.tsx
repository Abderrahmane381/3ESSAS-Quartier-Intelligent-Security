import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDown,
  Bot,
  BrainCircuit,
  ChartNoAxesCombined,
  Compass,
  FlaskConical,
  Lightbulb,
  MessagesSquare,
  Network,
  Route as RouteIcon,
  Sparkles,
  Wrench,
} from "lucide-react";

import { CtaSection } from "@/components/cta-section";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { aiFamilies, roadmap } from "@/lib/site-content";

export const Route = createFileRoute("/perspectives")({
  head: () => ({
    meta: [
      { title: "Perspectives et roadmap — 3ESSAS" },
      { name: "description", content: "Explorez les pistes d’étude en intelligence artificielle et les cinq phases envisagées pour faire évoluer le projet 3ESSAS." },
      { property: "og:title", content: "3ESSAS — Perspectives d’IA et roadmap" },
      { property: "og:description", content: "Sept familles d’IA à étudier et une progression en cinq phases, sans fonctionnalités prédictives présentées comme opérationnelles." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PerspectivesPage,
});

const aiIcons = [Network, MessagesSquare, Bot, Wrench, ChartNoAxesCombined, Compass, Lightbulb];

function PerspectivesPage() {
  return (
    <main>
      <PageHero
        eyebrow="Perspectives · Recherche et évolutions"
        title="Imaginer la suite, sans confondre pistes et acquis."
        description="Le projet étudie plusieurs familles d’intelligence artificielle pour préparer son évolution. Elles ne sont ni intégrées ni opérationnelles dans le MVP présenté."
      >
        <a href="#roadmap" className="inline-flex items-center gap-2 text-sm font-medium text-teal-strong hover:underline">Voir la roadmap <ArrowDown className="size-4" /></a>
      </PageHero>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
        <Reveal><SectionHeading eyebrow="Sept familles étudiées" title="Des chantiers d’exploration, pas des promesses produit." description="Chaque piste devra être évaluée selon son utilité, les données disponibles, sa faisabilité et la place laissée à la décision humaine." /></Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {aiFamilies.map((family, index) => {
            const Icon = aiIcons[index] ?? Sparkles;
            return (
              <Reveal key={family.name} delay={(index % 3) * 60} className={index === 6 ? "md:col-span-2 lg:col-span-1" : ""}>
                <article className="h-full rounded-2xl border border-border bg-card p-6 transition-colors hover:border-teal/45 sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="grid size-11 place-items-center rounded-xl bg-primary-soft text-primary"><Icon className="size-5" strokeWidth={1.6} /></span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-warning-soft px-2.5 py-1 text-[10px] font-medium text-warning"><FlaskConical className="size-3" />Piste d’étude</span>
                  </div>
                  <h2 className="mt-6 text-lg font-semibold text-primary">{family.name}</h2>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{family.description}</p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section id="roadmap" className="bg-hero py-20 text-hero-foreground sm:py-24 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <Reveal><SectionHeading eyebrow="Roadmap du projet" title="Une progression en cinq phases." description="La roadmap décrit une méthode d’avancement. Elle n’annonce ni calendrier, ni expérimentation déjà réalisée, ni résultats acquis." inverse /></Reveal>
          <div className="mt-14 grid gap-4 lg:grid-cols-5">
            {roadmap.map((item, index) => (
              <Reveal key={item.phase} delay={index * 70}>
                <article className="relative h-full rounded-2xl border border-hero-line bg-hero-foreground/[0.035] p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-medium text-teal">0{index + 1}</span>
                    {index < roadmap.length - 1 && <RouteIcon className="size-4 text-hero-muted/50" />}
                  </div>
                  <p className="mt-7 font-mono text-[10px] uppercase tracking-[0.16em] text-hero-muted">{item.phase}</p>
                  <h3 className="mt-2 text-lg font-semibold leading-6">{item.title}</h3>
                  <p className="mt-4 text-sm leading-6 text-hero-muted">{item.description}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
        <Reveal>
          <div className="grid gap-8 rounded-2xl border border-border bg-card p-7 shadow-card sm:p-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
            <div>
              <span className="grid size-11 place-items-center rounded-xl bg-teal-soft text-teal-strong"><BrainCircuit className="size-5" /></span>
              <h2 className="mt-6 text-2xl font-semibold tracking-tight text-primary">Un socle technique encore à confirmer</h2>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">Spring Boot et Laravel sont deux options envisagées pour un futur backend. Aucun choix définitif n’est arrêté à ce stade du projet.</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {["Spring Boot", "Laravel"].map((name) => <div key={name} className="rounded-xl border border-dashed border-input bg-background p-5 text-center"><p className="font-semibold text-primary">{name}</p><p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Option à évaluer</p></div>)}
            </div>
          </div>
        </Reveal>
      </section>
      <CtaSection title="Contribuer à la réflexion ?" description="Votre expérience du terrain ou votre regard technique peut nourrir l’évaluation des prochaines étapes du projet." />
    </main>
  );
}
