import { createFileRoute } from "@tanstack/react-router";
import {
  CircleParking,
  ClipboardCheck,
  Hand,
  LayoutDashboard,
  MapPinned,
  QrCode,
  ShieldCheck,
  TriangleAlert,
  UserRoundCheck,
  Users,
} from "lucide-react";

import { CtaSection } from "@/components/cta-section";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { features } from "@/lib/site-content";

export const Route = createFileRoute("/fonctionnalites")({
  head: () => ({
    meta: [
      { title: "Fonctionnalités — 3ESSAS" },
      { name: "description", content: "Places, pointage QR, gardiens, missions hybrides, incidents et tableau de bord : découvrez le périmètre fonctionnel envisagé pour 3ESSAS." },
      { property: "og:title", content: "Les fonctionnalités du projet 3ESSAS" },
      { property: "og:description", content: "Sept fonctions pensées pour centraliser les opérations d’un parking résidentiel pilote." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FeaturesPage,
});

const icons = [MapPinned, CircleParking, QrCode, Users, ClipboardCheck, TriangleAlert, LayoutDashboard];

function FeaturesPage() {
  return (
    <main>
      <PageHero
        eyebrow="Fonctionnalités · Périmètre du MVP"
        title="Toutes les opérations, un même fil."
        description="Sept fonctions complémentaires pour structurer le parking, accompagner le travail des gardiens et donner au gestionnaire une vision claire des opérations."
      >
        <div className="inline-flex items-center gap-3 rounded-2xl border border-border bg-card px-5 py-4 shadow-card">
          <span className="grid size-10 place-items-center rounded-xl bg-teal-soft text-teal-strong"><ShieldCheck className="size-5" /></span>
          <div><p className="text-sm font-semibold text-primary">Un parking résidentiel pilote</p><p className="mt-1 text-xs text-muted-foreground">Un périmètre volontairement resserré</p></div>
        </div>
      </PageHero>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = icons[index] ?? CircleParking;
            const featured = index === 0;
            return (
              <Reveal key={feature.id} delay={(index % 3) * 70} className={featured ? "md:col-span-2" : ""}>
                <article className={`group flex h-full flex-col rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-card sm:p-7 ${featured ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}>
                  <div className="flex items-start justify-between">
                    <span className={`grid size-11 place-items-center rounded-xl ${featured ? "bg-teal text-primary" : "bg-primary-soft text-primary group-hover:bg-teal-soft group-hover:text-teal-strong"}`}><Icon className="size-5" strokeWidth={1.7} /></span>
                    <span className={`font-mono text-xs ${featured ? "text-primary-foreground/50" : "text-muted-foreground/60"}`}>0{index + 1}</span>
                  </div>
                  <h2 className={`mt-7 text-xl font-semibold tracking-tight ${featured ? "text-primary-foreground" : "text-primary"}`}>{feature.title}</h2>
                  <p className={`mt-3 flex-1 text-sm leading-6 ${featured ? "max-w-xl text-primary-foreground/70" : "text-muted-foreground"}`}>{feature.description}</p>
                  <p className={`mt-6 border-t pt-4 font-mono text-[10px] uppercase tracking-[0.12em] ${featured ? "border-hero-line text-teal" : "border-border text-teal-strong"}`}>{feature.detail}</p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="border-y border-border bg-primary-soft/35">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
          <Reveal><SectionHeading eyebrow="Des choix assumés" title="La technologie au service d’actions compréhensibles." description="Le MVP privilégie des règles simples et une responsabilité humaine identifiable à chaque étape." align="center" /></Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              { icon: Hand, title: "Mise à jour manuelle", text: "L’état d’une place est renseigné par un utilisateur. Aucun capteur ni reconnaissance automatique n’est prévu dans le MVP." },
              { icon: QrCode, title: "Un QR code fixe", text: "Le pointage s’appuie sur un QR installé dans le parking et nécessite l’authentification préalable du gardien." },
              { icon: UserRoundCheck, title: "Une validation humaine", text: "Les demandes de mission des gardiens sont soumises au gestionnaire avant leur prise en compte." },
            ].map((item, index) => (
              <Reveal key={item.title} delay={index * 80}>
                <article className="h-full rounded-2xl border border-border bg-card p-7 text-center">
                  <span className="mx-auto grid size-12 place-items-center rounded-full bg-teal-soft text-teal-strong"><item.icon className="size-5" /></span>
                  <h3 className="mt-5 text-lg font-semibold text-primary">{item.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{item.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <CtaSection title="Un besoin concret dans votre parking ?" description="Présentez-nous votre organisation et les difficultés rencontrées. Votre retour peut aider à préciser les priorités du projet pilote." />
    </main>
  );
}
