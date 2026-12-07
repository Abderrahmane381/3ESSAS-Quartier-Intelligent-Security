import { Link, Outlet, createFileRoute, useNavigate, useRouterState } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { useEffect } from "react";

import { AppSidebar } from "@/components/app-sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { useDemo } from "@/lib/demo-store";
import { MODULES, canAccess, homePathForRole, moduleForPath, roleLabel } from "@/lib/roles";

export const Route = createFileRoute("/_espace")({
  component: EspaceLayout,
});

function EspaceLayout() {
  const { hydrated, role } = useDemo();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (hydrated && !role) navigate({ to: "/" });
  }, [hydrated, role, navigate]);

  if (!hydrated || !role) {
    return (
      <div className="flex min-h-[calc(100svh-var(--banner-h))] items-center justify-center text-sm text-muted-foreground">
        Chargement de la maquette…
      </div>
    );
  }

  const mod = moduleForPath(pathname);
  const allowed = !mod || canAccess(role, mod);

  return (
    <SidebarProvider className="min-h-[calc(100svh-var(--banner-h))]">
      <AppSidebar />
      <SidebarInset>
        <header className="sticky top-(--banner-h) z-20 flex h-12 items-center gap-3 border-b bg-background/90 px-3 backdrop-blur sm:px-5">
          <SidebarTrigger aria-label="Afficher ou masquer le menu" />
          <span className="text-sm font-medium text-muted-foreground">
            {mod ? MODULES[mod].label : "3ESSAS"}
          </span>
          <Badge variant="outline" className="ml-auto font-medium">
            Rôle : {roleLabel(role)}
          </Badge>
        </header>
        <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {allowed ? (
            <Outlet />
          ) : (
            <div className="mx-auto mt-16 max-w-md rounded-lg border bg-card p-8 text-center shadow-card">
              <Lock className="mx-auto size-8 text-muted-foreground" />
              <h1 className="mt-4 text-lg font-semibold">Module non accessible pour ce rôle</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Le rôle simulé « {roleLabel(role)} » n'a pas accès au module « {MODULES[mod!].label}{" "}
                ».
              </p>
              <Button asChild className="mt-6">
                <Link to={homePathForRole(role)}>Aller à mon premier module</Link>
              </Button>
            </div>
          )}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
