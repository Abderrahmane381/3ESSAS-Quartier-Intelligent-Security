import { createFileRoute } from "@tanstack/react-router";
import {
  Building2,
  Check,
  Crosshair,
  Eye,
  Handshake,
  MapPinCheck,
  UserRound,
  Users,
} from "lucide-react";

import { CtaSection } from "@/components/cta-section";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { teamName, teamSlots } from "@/lib/site-content";
import { siteConfig } from "@/lib/site-config";

export const Route = createFileRoute("/projet")({
  head: () => ({
    meta: [
      { title: "Le projet et l’équipe — 3ESSAS" },
      { name: "description", content: "Découvrez la vision, le périmètre pilote et l’équipe du projet académique et entrepreneurial 3ESSAS." },
      { property: "og:title", content: "La vision du projet 3ESSAS" },
      { property: "og:description", content: "Une plateforme numérique centralisée, évolutive et adaptée aux besoins des gestionnaires et des gardiens." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProjectPage,
});

function ProjectPage() {
  return (
    <main>
      <PageHero eyebrow="À propos du projet" title="Faire du parking un espace plus simple à piloter." description={siteConfig.subtitle}>
        <div className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-medium text-primary"><Building2 className="size-4 text-teal-strong" />Projet académique & entrepreneurial</div>
      </PageHero>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:items-center">
          <Reveal>
            <SectionHeading eyebrow="Notre vision" title="Centraliser pour mieux comprendre, coordonner et agir." description="3ESSAS vise à améliorer l’organisation et la supervision des parkings résidentiels grâce à une plateforme numérique centralisée, évolutive et adaptée aux besoins des gestionnaires et des gardiens." />
            <p className="mt-6 text-sm leading-7 text-muted-foreground">Le projet privilégie une montée en puissance maîtrisée : consolider les usages essentiels, confronter le MVP au terrain, puis étudier les évolutions réellement utiles.</p>
          </Reveal>
          <Reveal delay={100}>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { icon: Crosshair, title: "Un périmètre ciblé", text: "Un parking résidentiel pilote pour apprendre sans disperser les priorités." },
                { icon: Users, title: "Deux rôles au centre", text: "Le gestionnaire et les gardiens, avec des responsabilités distinctes." },
                { icon: Eye, title: "Une supervision lisible", text: "Des informations réunies et un historique pour suivre les opérations." },
                { icon: MapPinCheck, title: "Une approche terrain", text: "Une future expérimentation pour évaluer les usages avant de les étendre." },
              ].map((item) => (
                <article key={item.title} className="rounded-2xl border border-border bg-card p-5">
                  <item.icon className="size-5 text-teal-strong" strokeWidth={1.7} />
                  <h3 className="mt-4 font-semibold text-primary">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.text}</p>
                </article>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-border bg-primary-soft/35">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:px-10">
          <Reveal><SectionHeading eyebrow="Les bénéficiaires" title="Un impact indirect pour les résidents et visiteurs." description="Ils ne sont pas des utilisateurs principaux du MVP. Une organisation plus claire du parking peut néanmoins contribuer à améliorer leur expérience du site." /></Reveal>
          <Reveal delay={100}>
            <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-teal-strong">Ce que le projet cherche à favoriser</p>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                {["Des consignes mieux transmises", "Des incidents mieux suivis", "Des places plus lisibles", "Des opérations mieux tracées"].map((item) => <li key={item} className="flex items-center gap-3 text-sm text-primary"><span className="grid size-6 place-items-center rounded-full bg-teal-soft text-teal-strong"><Check className="size-3.5" /></span>{item}</li>)}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
        <Reveal><SectionHeading eyebrow="L’équipe projet" title={teamName} description="Une équipe réunie autour de la conception de 3ESSAS. Les fonctions individuelles seront précisées par les membres du projet." align="center" /></Reveal>
        <div className="mx-auto mt-12 grid max-w-4xl gap-5 sm:grid-cols-3">
          {teamSlots.map((member, index) => (
            <Reveal key={`${member.name}-${index}`} delay={index * 80}>
              <article className="rounded-2xl border border-dashed border-input bg-card p-6 text-center">
                <span className="mx-auto grid size-16 place-items-center rounded-full bg-primary-soft text-primary"><UserRound className="size-7" strokeWidth={1.4} /></span>
                <h3 className="mt-5 text-sm font-semibold text-primary">{member.name}</h3>
                <p className="mt-2 text-xs text-muted-foreground">{member.role}</p>
              </article>
            </Reveal>
          ))}
        </div>
        <Reveal className="mx-auto mt-10 max-w-4xl">
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-primary-soft/60 p-6 text-center sm:flex-row sm:text-left">
            <Handshake className="size-6 shrink-0 text-teal-strong" />
            <p className="text-sm leading-6 text-muted-foreground">Le projet reste ouvert aux échanges avec des gestionnaires de parkings, des encadrants et des partenaires potentiels.</p>
          </div>
        </Reveal>
      </section>
      <CtaSection />
    </main>
  );
}
