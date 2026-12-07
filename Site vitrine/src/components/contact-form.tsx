import { ArrowUpRight, CheckCircle2, LoaderCircle, Mail, Send } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { emptyContactValues, validateContact, type ContactErrors, type ContactValues } from "@/lib/contact";
import { siteConfig } from "@/lib/site-config";

export function ContactForm() {
  const [values, setValues] = useState<ContactValues>(emptyContactValues);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [preparing, setPreparing] = useState(false);
  const [prepared, setPrepared] = useState(false);

  const mailto = `mailto:${siteConfig.contactEmail}?subject=${encodeURIComponent(`Contact 3ESSAS — ${values.profile}`)}&body=${encodeURIComponent(`Nom : ${values.name}\nE-mail : ${values.email}\nProfil : ${values.profile}\n\n${values.message}`)}`;

  function update(field: keyof ContactValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setPrepared(false);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors = validateContact(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setPreparing(true);
    window.setTimeout(() => {
      setPreparing(false);
      setPrepared(true);
    }, 500);
  }

  if (prepared) {
    return (
      <div className="flex min-h-[32rem] flex-col items-center justify-center rounded-2xl border border-teal/25 bg-teal-soft/50 p-8 text-center">
        <span className="grid size-14 place-items-center rounded-full bg-teal-soft text-teal-strong">
          <CheckCircle2 className="size-7" />
        </span>
        <h2 className="mt-6 text-2xl font-semibold tracking-tight text-primary">Votre message est prêt</h2>
        <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
          Aucun message n’a été envoyé. Ouvrez votre messagerie pour vérifier puis expédier vous-même votre demande à {siteConfig.contactEmail}.
        </p>
        <Button asChild className="mt-7 rounded-full px-6">
          <a href={mailto}>
            <Mail />
            Ouvrir ma messagerie
            <ArrowUpRight />
          </a>
        </Button>
        <Button variant="ghost" className="mt-2" onClick={() => setPrepared(false)}>Modifier le message</Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="rounded-2xl border border-border bg-card p-5 shadow-card sm:p-7" aria-label="Formulaire de contact">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Nom" error={errors.name} htmlFor="contact-name">
          <Input id="contact-name" autoComplete="name" value={values.name} onChange={(event) => update("name", event.target.value)} aria-invalid={Boolean(errors.name)} placeholder="Votre nom" />
        </Field>
        <Field label="Adresse e-mail" error={errors.email} htmlFor="contact-email">
          <Input id="contact-email" type="email" autoComplete="email" value={values.email} onChange={(event) => update("email", event.target.value)} aria-invalid={Boolean(errors.email)} placeholder="vous@exemple.fr" />
        </Field>
      </div>
      <div className="mt-5">
        <Field label="Votre profil" error={errors.profile} htmlFor="contact-profile">
          <select
            id="contact-profile"
            value={values.profile}
            onChange={(event) => update("profile", event.target.value)}
            aria-invalid={Boolean(errors.profile)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <option value="">Sélectionnez votre profil</option>
            <option value="Gestionnaire de parking">Gestionnaire de parking</option>
            <option value="Partenaire potentiel">Partenaire potentiel</option>
            <option value="Encadrant académique">Encadrant académique</option>
            <option value="Autre">Autre</option>
          </select>
        </Field>
      </div>
      <div className="mt-5">
        <Field label="Votre message" error={errors.message} htmlFor="contact-message">
          <Textarea
            id="contact-message"
            rows={6}
            value={values.message}
            onChange={(event) => update("message", event.target.value)}
            aria-invalid={Boolean(errors.message)}
            placeholder="Présentez votre parking, votre question ou la collaboration envisagée…"
            className="resize-none"
          />
        </Field>
      </div>
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xs text-xs leading-5 text-muted-foreground">Ce formulaire prépare un e-mail dans votre messagerie. Il ne stocke ni ne transmet vos données.</p>
        <Button type="submit" disabled={preparing} className="shrink-0 rounded-full px-5">
          {preparing ? <LoaderCircle className="animate-spin" /> : <Send />}
          {preparing ? "Préparation…" : "Préparer le message"}
        </Button>
      </div>
    </form>
  );
}

function Field({ label, error, htmlFor, children }: { label: string; error?: string | undefined; htmlFor: string; children: React.ReactNode }) {
  return (
    <div>
      <Label htmlFor={htmlFor}>{label}</Label>
      <div className="mt-2">{children}</div>
      {error && <p className="mt-1.5 text-xs text-destructive" role="alert">{error}</p>}
    </div>
  );
}
