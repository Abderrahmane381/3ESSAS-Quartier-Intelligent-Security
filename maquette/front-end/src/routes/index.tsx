import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { CircleAlert, Lock, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDemo } from "@/lib/demo-store";
import { MODULES, ROLES, homePathForRole, isRoleId, modulesForRole, type RoleId } from "@/lib/roles";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Connexion — 3ESSAS (maquette académique)" },
      {
        name: "description",
        content: "Écran de connexion simulé de la maquette 3ESSAS. Aucune authentification réelle.",
      },
      { property: "og:title", content: "Connexion — 3ESSAS (maquette académique)" },
      {
        property: "og:description",
        content: "Écran de connexion simulé de la maquette 3ESSAS. Aucune authentification réelle.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { setRole } = useDemo();
  const navigate = useNavigate();
  const [identifiant, setIdentifiant] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [role, setRoleChoice] = useState<RoleId>("gestionnaire");
  const [submitted, setSubmitted] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const idMissing = identifiant.trim() === "";
  const pwdMissing = motDePasse.trim() === "";
  const showError = submitted && (idMissing || pwdMissing);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    if (idMissing || pwdMissing) return;
    setAuthError(null);
    try {
      await setRole(role);
      navigate({ to: homePathForRole(role) });
    } catch {
      setAuthError("Connexion impossible : vérifiez que l'API est démarrée et que la base est initialisée.");
    }
  }

  return (
    <main className="grid min-h-[calc(100svh-var(--banner-h))] lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden overflow-hidden bg-sidebar text-sidebar-foreground lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="grid-lines absolute inset-0" aria-hidden />
        <div className="relative flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
            <ShieldCheck className="size-5" />
          </div>
          <div>
            <p className="text-lg font-semibold tracking-wide text-sidebar-primary">3ESSAS</p>
            <p className="text-xs text-sidebar-foreground/70">Sécurité intelligente de quartier</p>
          </div>
        </div>
        <div className="relative max-w-md space-y-5">
          <h1 className="text-3xl font-semibold leading-tight text-sidebar-primary">
            Coordonner les services de proximité d'un quartier, en un seul endroit.
          </h1>
          <p className="text-sm leading-relaxed text-sidebar-foreground/80">
            Cette maquette illustre l'organisation envisagée : signalement d'incidents, suivi des agents,
            parking, cartes résidents et assistant documentaire. Aucune fonction n'est opérationnelle.
          </p>
          <ul className="grid grid-cols-2 gap-2 text-xs text-sidebar-foreground/80">
            {Object.values(MODULES).map((m) => (
              <li key={m.path} className="rounded-md border border-sidebar-border px-3 py-2">
                {m.label}
                {m.tag && <span className="block text-[10px] uppercase tracking-wider text-sidebar-foreground/50">{m.tag}</span>}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-sidebar-foreground/50">Projet académique — prototype non déployé.</p>
      </section>

      <section className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex size-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <ShieldCheck className="size-5" />
            </div>
            <div>
              <p className="font-semibold tracking-wide text-primary">3ESSAS</p>
              <p className="text-xs text-muted-foreground">Sécurité intelligente de quartier</p>
            </div>
          </div>

          <h2 className="text-2xl font-semibold tracking-tight">Connexion</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Connexion de démonstration : le rôle choisi ouvre le compte de test correspondant.
          </p>

          <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
            {showError && (
              <Alert variant="destructive">
                <CircleAlert className="size-4" />
                <AlertTitle>Champs obligatoires</AlertTitle>
                <AlertDescription>
                  Veuillez renseigner{" "}
                  {idMissing && pwdMissing ? "l'identifiant et le mot de passe" : idMissing ? "l'identifiant" : "le mot de passe"}.
                </AlertDescription>
              </Alert>
            )}
            {authError && (
              <Alert variant="destructive">
                <CircleAlert className="size-4" />
                <AlertTitle>API indisponible</AlertTitle>
                <AlertDescription>{authError}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="identifiant">Identifiant</Label>
              <Input
                id="identifiant"
                autoComplete="off"
                value={identifiant}
                onChange={(e) => setIdentifiant(e.target.value)}
                aria-invalid={submitted && idMissing}
                className="aria-invalid:border-danger"
                placeholder="ex. demo"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mdp">Mot de passe</Label>
              <Input
                id="mdp"
                type="password"
                autoComplete="off"
                value={motDePasse}
                onChange={(e) => setMotDePasse(e.target.value)}
                aria-invalid={submitted && pwdMissing}
                className="aria-invalid:border-danger"
                placeholder="••••••"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="role">Rôle (fictif)</Label>
              <Select value={role} onValueChange={(v) => isRoleId(v) && setRoleChoice(v)}>
                <SelectTrigger id="role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Menus visibles : {modulesForRole(role).map((m) => MODULES[m].label).join(", ")}.
              </p>
            </div>

            <Button type="submit" className="w-full">
              Se connecter
            </Button>
          </form>

          <div className="mt-6 flex gap-2.5 rounded-md border bg-muted/60 p-3 text-xs leading-relaxed text-muted-foreground">
            <Lock className="mt-0.5 size-3.5 shrink-0" />
            <p>
              <span className="font-semibold text-foreground">Confidentialité :</span> cette démonstration
              utilise des comptes de test (mot de passe <code className="font-mono">demo1234</code>). N'utilisez
              pas d'identifiants réels. Les personnes et les lieux affichés sont générés.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
