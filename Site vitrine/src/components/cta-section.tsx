import { Link } from "@tanstack/react-router";
import { ArrowRight, Handshake } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/reveal";

export function CtaSection({
  title = "Construisons une gestion de parking plus lisible.",
  description = "Gestionnaire de parking, partenaire académique ou professionnel du secteur : échangeons sur les besoins du projet pilote.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <section className="px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
      <Reveal className="mx-auto max-w-7xl">
        <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-10 text-primary-foreground sm:px-10 sm:py-12 lg:flex lg:items-center lg:justify-between lg:gap-12 lg:px-14">
          <div className="hero-grid absolute inset-0 opacity-60" aria-hidden />
          <div className="relative max-w-2xl">
            <Handshake className="mb-6 size-7 text-teal" strokeWidth={1.6} />
            <h2 className="text-balance text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">{title}</h2>
            <p className="mt-4 text-sm leading-6 text-primary-foreground/70 sm:text-base sm:leading-7">{description}</p>
          </div>
          <Button asChild size="lg" className="relative mt-8 shrink-0 rounded-full bg-teal px-6 text-primary hover:bg-teal/90 lg:mt-0">
            <Link to="/contact">
              Échanger avec l’équipe
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </Reveal>
    </section>
  );
}
