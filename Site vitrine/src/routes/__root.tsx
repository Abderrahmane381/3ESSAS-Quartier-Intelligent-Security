import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { DemoBanner } from "@/components/demo-banner";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

function NotFoundComponent() {
  return (
    <main className="flex min-h-[65svh] items-center justify-center bg-background px-5 py-20">
      <div className="max-w-md text-center">
        <p className="font-mono text-sm uppercase tracking-[0.2em] text-teal-strong">Erreur 404</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-primary">Page introuvable</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">Cette adresse ne correspond à aucune page du site 3ESSAS.</p>
        <Link to="/" className="mt-7 inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          Retour à l’accueil
        </Link>
      </div>
    </main>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <main className="flex min-h-[65svh] items-center justify-center bg-background px-5 py-20">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-primary">Cette page n’a pas pu s’afficher</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">Une erreur est survenue. Vous pouvez réessayer ou revenir à l’accueil.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button onClick={() => { router.invalidate(); reset(); }} className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">Réessayer</button>
          <Link to="/" className="rounded-full border border-input bg-background px-5 py-2.5 text-sm font-medium text-primary hover:bg-accent">Accueil</Link>
        </div>
      </div>
    </main>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "3ESSAS — Gestion des parkings résidentiels" },
      { name: "description", content: "Projet de plateforme SaaS pour la gestion des parkings résidentiels et la coordination des gardiens." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600;700&display=swap" },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <head><HeadContent /></head>
      <body>{children}<Scripts /></body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <DemoBanner />
      <SiteHeader />
      <Outlet />
      <SiteFooter />
    </QueryClientProvider>
  );
}
