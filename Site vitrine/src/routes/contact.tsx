import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Building2, Handshake, Mail, MessagesSquare, Share2 } from "lucide-react";

import { ContactForm } from "@/components/contact-form";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { siteConfig } from "@/lib/site-config";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact et collaboration — 3ESSAS" },
      { name: "description", content: "Échangez avec l’équipe 3ESSAS sur le projet, un parking pilote ou une collaboration académique ou professionnelle." },
      { property: "og:title", content: "Échanger avec l’équipe 3ESSAS" },
      { property: "og:description", content: "Gestionnaires de parkings, partenaires potentiels et encadrants : présentez votre besoin ou votre question à l’équipe." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <main>
      <PageHero eyebrow="Contact" title="Parlons de vos besoins sur le terrain." description="Vous gérez un parking résidentiel, souhaitez suivre le projet ou envisagez une collaboration ? Votre retour peut contribuer à préciser la suite de 3ESSAS." />

      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[0.78fr_1.22fr] lg:px-10 lg:py-24">
        <Reveal>
          <div className="lg:sticky lg:top-36">
            <h2 className="text-2xl font-semibold tracking-tight text-primary">Un échange ouvert, sans engagement.</h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">Le projet est en phase de conception et de présentation. Aucun déploiement commercial ou service opérationnel n’est annoncé.</p>
            <div className="mt-8 space-y-4">
              <div className="rounded-2xl border border-border bg-card p-5">
                <span className="grid size-10 place-items-center rounded-xl bg-teal-soft text-teal-strong"><Mail className="size-5" /></span>
                <h3 className="mt-4 text-sm font-semibold text-primary">Adresse e-mail</h3>
                {siteConfig.contactEmail ? <a href={`mailto:${siteConfig.contactEmail}`} className="mt-2 inline-flex items-start gap-1.5 break-all text-sm leading-6 text-muted-foreground hover:text-primary">{siteConfig.contactEmail}<ArrowUpRight className="mt-1 size-3.5 shrink-0" /></a> : <p className="mt-2 text-sm text-muted-foreground">Adresse à configurer</p>}
              </div>
              <div className="rounded-2xl border border-border bg-card p-5">
                <span className="grid size-10 place-items-center rounded-xl bg-primary-soft text-primary"><Share2 className="size-5" /></span>
                <h3 className="mt-4 text-sm font-semibold text-primary">Réseaux sociaux</h3>
                <p className="mt-2 text-sm text-muted-foreground">Liens à configurer</p>
              </div>
            </div>
          </div>
        </Reveal>
        <Reveal delay={100}><ContactForm /></Reveal>
      </section>

      <section className="border-t border-border bg-primary-soft/35">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
          <h2 className="text-center text-2xl font-semibold tracking-tight text-primary">À qui ce contact s’adresse-t-il ?</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              { icon: Building2, title: "Gestionnaires de parkings", text: "Partagez vos pratiques, vos contraintes et les besoins d’un éventuel site pilote." },
              { icon: Handshake, title: "Partenaires potentiels", text: "Proposez un accompagnement ou une collaboration en lien avec le périmètre du projet." },
              { icon: MessagesSquare, title: "Encadrants & observateurs", text: "Posez vos questions sur la démarche, la modélisation ou les perspectives étudiées." },
            ].map((item, index) => (
              <Reveal key={item.title} delay={index * 80}>
                <article className="h-full rounded-2xl border border-border bg-card p-6"><item.icon className="size-5 text-teal-strong" /><h3 className="mt-4 font-semibold text-primary">{item.title}</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{item.text}</p></article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
