import { createFileRoute } from "@tanstack/react-router";
import { Bot, FileText, FlaskConical, SearchX, Send } from "lucide-react";
import { useState, type FormEvent } from "react";

import { PageHeader } from "@/components/page-header";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useDemoWithRole } from "@/lib/demo-store";
import type { AssistantAnswer } from "@/lib/assistant";

export const Route = createFileRoute("/_espace/assistant")({
  head: () => ({
    meta: [
      { title: "Assistant IA (expérimental) — 3ESSAS (maquette)" },
      {
        name: "description",
        content:
          "Assistant documentaire simulé : réponses citant leurs sources fictives, refus en l'absence de source.",
      },
      { property: "og:title", content: "Assistant IA (expérimental) — 3ESSAS (maquette)" },
      {
        property: "og:description",
        content:
          "Assistant documentaire simulé : réponses citant leurs sources fictives, refus en l'absence de source.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AssistantPage,
});

const SUGGESTIONS = [
  "Combien de temps puis-je utiliser une place visiteur ?",
  "Comment déclarer un incident ?",
  "J'ai perdu ma carte d'accès, que faire ?",
  "Quel temps fera-t-il demain ?",
];

type Exchange = { id: number; question: string; answer: AssistantAnswer | null };

function AssistantPage() {
  const { askAssistant, assistantSources } = useDemoWithRole();
  const [question, setQuestion] = useState("");
  const [history, setHistory] = useState<Exchange[]>([]);
  const [error, setError] = useState(false);

  async function ask(q: string) {
    const text = q.trim();
    if (!text) return setError(true);
    setError(false);
    const id = Date.now();
    setHistory((h) => [{ id, question: text, answer: null }, ...h]);
    setQuestion("");
    const answer = await askAssistant(text);
    setHistory((h) => h.map((x) => (x.id === id ? { ...x, answer } : x)));
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void ask(question);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assistant IA"
        tag="Expérimental"
        description="Posez une question sur le fonctionnement du quartier. L'assistant ne répond qu'à partir des documents du corpus et cite ses sources."
      />

      <Alert variant="warning">
        <FlaskConical className="size-4" />
        <AlertTitle>Fonction expérimentale simulée</AlertTitle>
        <AlertDescription>
          Aucune intelligence artificielle n'est connectée : les réponses sont produites par une
          recherche par mots-clés côté API, sur les documents du corpus. Ne l'utilisez pas en cas d'urgence.
        </AlertDescription>
      </Alert>

      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          <Card className="shadow-card">
            <CardContent className="p-4">
              <form onSubmit={onSubmit} className="space-y-3">
                <Textarea
                  value={question}
                  onChange={(e) => {
                    setQuestion(e.target.value);
                    setError(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void ask(question);
                    }
                  }}
                  rows={3}
                  placeholder="Votre question…"
                  aria-label="Votre question"
                  aria-invalid={error}
                />
                {error && <p className="text-xs text-danger">Saisissez une question.</p>}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => void ask(s)}
                        className="rounded-full border bg-muted/50 px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  <Button type="submit">
                    <Send /> Envoyer
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {history.length === 0 && (
            <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
              <Bot className="mx-auto mb-2 size-6" />
              Les réponses apparaîtront ici, avec leurs sources.
            </div>
          )}

          {history.map((x) => (
            <div key={x.id} className="space-y-2">
              <div className="ml-auto w-fit max-w-[85%] rounded-lg rounded-br-sm bg-primary px-4 py-2.5 text-sm text-primary-foreground">
                {x.question}
              </div>
              {x.answer === null ? (
                <div className="w-fit rounded-lg border bg-card px-4 py-2.5 text-sm text-muted-foreground">
                  Recherche dans les sources…
                </div>
              ) : x.answer.status === "refused" ? (
                <div className="max-w-[85%] rounded-lg rounded-bl-sm border border-warning/40 bg-warning-soft px-4 py-3 text-sm text-warning">
                  <p className="flex items-center gap-2 font-semibold">
                    <SearchX className="size-4" /> Réponse refusée
                  </p>
                  <p className="mt-1">{x.answer.message}</p>
                </div>
              ) : (
                <div className="max-w-[85%] rounded-lg rounded-bl-sm border bg-card px-4 py-3 text-sm shadow-card">
                  <p className="leading-relaxed">{x.answer.reponse}</p>
                  <div className="mt-3 border-t pt-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Sources citées
                    </p>
                    <ol className="mt-1 space-y-1">
                      {x.answer.sources.map((s, i) => (
                        <li key={s.id} className="flex gap-2 text-xs">
                          <span className="font-mono text-primary">[{i + 1}]</span>
                          <span>
                            {s.titre} — <span className="font-mono">{s.reference}</span>
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <Card className="h-fit shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Corpus documentaire (fictif)</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {assistantSources.map((s) => (
                <li key={s.id} className="flex gap-2.5">
                  <FileText className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="text-sm leading-snug">{s.titre}</p>
                    <p className="font-mono text-xs text-muted-foreground">{s.reference}</p>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
