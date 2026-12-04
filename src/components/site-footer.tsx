import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Mail } from "lucide-react";

import { Brand } from "@/components/brand";
import { navigation, siteConfig } from "@/lib/site-config";

export function SiteFooter() {
  return (
    <footer className="bg-hero text-hero-foreground">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10 lg:py-16">
        <div className="grid gap-12 border-b border-hero-line pb-12 md:grid-cols-[1.5fr_1fr_1fr]">
          <div className="max-w-sm">
            <Brand inverse />
            <p className="mt-6 text-sm leading-6 text-hero-muted">{siteConfig.subtitle}</p>
            <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.16em] text-teal">Projet académique · Version 2</p>
          </div>
          <div>
            <h2 className="text-sm font-semibold">Explorer</h2>
            <ul className="mt-5 space-y-3">
              {[...navigation, { label: "Contact", to: "/contact" } as const].map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-sm text-hero-muted transition-colors hover:text-hero-foreground">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-sm font-semibold">Échanger sur le projet</h2>
            {siteConfig.contactEmail ? (
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className="mt-5 inline-flex max-w-full items-start gap-2 break-all text-sm leading-6 text-hero-muted transition-colors hover:text-hero-foreground"
              >
                <Mail className="mt-1 size-4 shrink-0" />
                {siteConfig.contactEmail}
              </a>
            ) : (
              <p className="mt-5 text-sm text-hero-muted">Adresse e-mail à configurer</p>
            )}
            <Link to="/contact" className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-teal hover:underline">
              Proposer une collaboration
              <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </div>
        <div className="flex flex-col gap-3 pt-6 text-xs text-hero-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© 3ESSAS — Support de présentation du projet.</p>
          <p>Concept en développement · Aucun service opérationnel présenté.</p>
        </div>
      </div>
    </footer>
  );
}
