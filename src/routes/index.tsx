import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  CircleParking,
  ClipboardCheck,
  FileClock,
  LayoutDashboard,
  ScanLine,
  Split,
  TriangleAlert,
  UserRoundCog,
  Users,
} from "lucide-react";

import { CtaSection } from "@/components/cta-section";
import { DashboardPreview } from "@/components/dashboard-preview";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";
import { problems, roles, steps } from "@/lib/site-content";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "3ESSAS — Un parking mieux organisé, des gardiens mieux coordonnés" },
      { name: "description", content: "Découvrez 3ESSAS, le projet de plateforme SaaS pour suivre les places, coordonner les gardiens et superviser les parkings résidentiels." },
      { property: "og:title", content: "3ESSAS — Gestion intelligente des parkings résidentiels" },
      { property: "og:description", content: "Une plateforme centralisée pour les places, les gardiens, les missions et les incidents d’un parking résidentiel." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

const problemIcons = [CircleParkingIcon, Split, Users, FileClock, ClipboardCheck, LayoutDashboard];

function HomePage() {
  return (
    <main>
      <section className="relative overflow-hidden bg-hero text-hero-foreground">
        <div className="hero-grid absolute inset-0" aria-hidden />
        <div className="absolute -right-24 -top-32 size-[32rem] rounded-full border border-hero-line" aria-hidden />
        <div className="absolute -right-10 -top-20 size-[22rem] rounded-full border border-hero-line" aria-hidden />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-24 pt-16 sm:px-8 sm:pt-20 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12 lg:px-10 lg:pb-28 lg:pt-24">
          <div className="hero-enter max-w-2xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-hero-line bg-hero-foreground/5 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-teal">
              <span className="size-1.5 rounded-full bg-teal" />
              SaaS · Parkings résidentiels
            </div>
            <h1 className="text-balance text-[2.65rem] font-semibold leading-[1.05] tracking-[-0.05em] sm:text-6xl lg:text-[4.2rem]">
              Un parking mieux organisé, des gardiens <span className="text-teal">mieux coordonnés.</span>
            </h1>
            <p className="mt-7 max-w-xl text-pretty text-base leading-7 text-hero-muted sm:text-lg sm:leading-8">
              3ESSAS accompagne les gestionnaires de parkings résidentiels dans le suivi des places, la coordination des gardiens et la supervision des opérations quotidiennes à travers une plateforme centralisée.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="rounded-full bg-teal px-6 text-primary hover:bg-teal/90">
                <a href="#solution">Découvrir la solution <ArrowDown /></a>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full border-hero-line bg-transparent px-6 text-hero-foreground hover:bg-hero-foreground/10 hover:text-hero-foreground">
                <Link to="/fonctionnalites">Explorer les fonctionnalités <ArrowUpRight /></Link>
              </Button>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-xs text-hero-muted">
              {["Un parking pilote", "Deux rôles principaux", "Une vision centralisée"].map((item) => (
                <span key={item} className="inline-flex items-center gap-2"><Check className="size-3.5 text-teal" />{item}</span>
              ))}
            </div>
          </div>
          <DashboardPreview />
        </div>
      </section>

      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-5 px-5 py-6 sm:grid-cols-3 sm:px-8 lg:px-10">
          {[
            { icon: Building2, title: "Pensé pour le résidentiel", text: "Un périmètre initial resserré autour d’un site pilote." },
            { icon: ScanLine, title: "Des actions terrain simples", text: "Pointage QR, places et incidents dans un même espace." },
            { icon: LayoutDashboard, title: "Une supervision unifiée", text: "Les informations utiles réunies pour le gestionnaire." },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-3.5">
              <item.icon className="mt-0.5 size-5 shrink-0 text-teal-strong" strokeWidth={1.7} />
              <div><p className="text-sm font-semibold text-primary">{item.title}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{item.text}</p></div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10 lg:py-28">
        <Reveal>
          <SectionHeading
            eyebrow="Le constat de départ"
            title="Quand le quotidien se disperse, la supervision se complique."
            description="3ESSAS part de difficultés possibles de la gestion résidentielle. Elles constituent des hypothèses à étudier avec les gestionnaires, et non un constat généralisé à tous les parkings."
          />
        </Reveal>
        <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {problems.map((problem, index) => {
            const Icon = problemIcons[index] ?? Split;
            return (
              <Reveal key={problem.title} delay={(index % 3) * 70} className="h-full">
                <article className="group h-full bg-card p-6 transition-colors hover:bg-primary-soft/35 sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="grid size-10 place-items-center rounded-xl bg-primary-soft text-primary transition-colors group-hover:bg-teal-soft group-hover:text-teal-strong"><Icon className="size-5" strokeWidth={1.7} /></span>
                    <span className="font-mono text-xs text-muted-foreground/60">0{index + 1}</span>
                  </div>
                  <h3 className="mt-6 text-lg font-semibold tracking-tight text-primary">{problem.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{problem.description}</p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section id="solution" className="border-y border-border bg-primary-soft/35">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:px-10 lg:py-28">
          <Reveal>
            <SectionHeading
              eyebrow="Notre solution"
              title="Une plateforme. Les opérations au même endroit."
              description="3ESSAS envisage un espace centralisé où le gestionnaire organise le site et où les gardiens disposent des outils utiles à leur service."
            />
            <Button asChild variant="link" className="mt-7 h-auto p-0 text-teal-strong">
              <Link to="/fonctionnalites">Voir les sept fonctionnalités <ArrowRight /></Link>
            </Button>
          </Reveal>
          <Reveal delay={100}>
            <div className="relative rounded-2xl border border-border bg-card p-5 shadow-card sm:p-7">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: CircleParkingIcon, label: "Places & zones" },
                  { icon: ScanLine, label: "Pointage QR" },
                  { icon: Users, label: "Gardiens" },
                  { icon: ClipboardCheck, label: "Missions" },
                  { icon: TriangleAlert, label: "Incidents" },
                  { icon: LayoutDashboard, label: "Supervision" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-4">
                    <item.icon className="size-4 shrink-0 text-teal-strong" />
                    <span className="text-xs font-medium text-primary sm:text-sm">{item.label}</span>
                  </div>
                ))}
              </div>
              <div className="my-5 flex items-center gap-3"><span className="h-px flex-1 bg-border" /><span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Historique commun</span><span className="h-px flex-1 bg-border" /></div>
              <div className="flex items-center justify-center gap-3 rounded-xl bg-primary px-5 py-4 text-primary-foreground">
                <UserRoundCog className="size-5 text-teal" />
                <p className="text-sm font-medium">Une coordination lisible entre gestionnaire et gardiens</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10 lg:py-28">
        <Reveal><SectionHeading eyebrow="Comment fonctionne 3ESSAS ?" title="Du site configuré aux opérations supervisées." description="Un parcours en quatre étapes, du référentiel du parking aux actions quotidiennes des gardiens." align="center" /></Reveal>
        <div className="relative mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="absolute left-[12.5%] right-[12.5%] top-7 hidden h-px bg-border lg:block" aria-hidden />
          {steps.map((step, index) => (
            <Reveal key={step.title} delay={index * 80}>
              <article className="relative h-full rounded-2xl border border-border bg-card p-6">
                <div className="relative z-10 flex items-center justify-between">
                  <span className="grid size-14 place-items-center rounded-full border-8 border-background bg-primary font-mono text-sm font-medium text-primary-foreground">0{index + 1}</span>
                  <span className="rounded-full bg-teal-soft px-2.5 py-1 text-[10px] font-medium text-teal-strong">{step.audience}</span>
                </div>
                <h3 className="mt-6 text-xl font-semibold tracking-tight text-primary">{step.title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{step.description}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-hero py-20 text-hero-foreground sm:py-24 lg:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <Reveal><SectionHeading eyebrow="Les utilisateurs" title="Deux espaces, des responsabilités claires." description="Le MVP se concentre sur le gestionnaire et les gardiens. Résidents et visiteurs bénéficient indirectement d’une meilleure organisation, sans être des utilisateurs principaux." inverse /></Reveal>
          <div className="mt-12 grid gap-5 lg:grid-cols-2">
            {roles.map((role, index) => (
              <Reveal key={role.name} delay={index * 100}>
                <article className="h-full rounded-2xl border border-hero-line bg-hero-foreground/[0.035] p-6 sm:p-8">
                  <div className="flex items-center gap-4">
                    <span className="grid size-12 place-items-center rounded-xl bg-teal text-primary">{index === 0 ? <UserRoundCog className="size-6" /> : <Users className="size-6" />}</span>
                    <div><h3 className="text-xl font-semibold">{role.name}</h3><p className="mt-1 text-sm text-hero-muted">{role.intro}</p></div>
                  </div>
                  <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                    {role.abilities.map((ability) => <li key={ability} className="flex items-start gap-2.5 text-sm leading-5 text-hero-muted"><Check className="mt-0.5 size-4 shrink-0 text-teal" />{ability}</li>)}
                  </ul>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaSection />
    </main>
  );
}

function CircleParkingIcon(props: React.ComponentProps<typeof CircleParking>) {
  return <CircleParking {...props} />;
}
