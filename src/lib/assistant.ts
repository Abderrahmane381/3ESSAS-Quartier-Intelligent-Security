export type Source = {
  id: string;
  titre: string;
  reference: string;
  extrait: string;
  motsCles: string[];
};

/** Small fictitious corpus. Nothing here is a real regulation. */
export const SOURCES: Source[] = [
  {
    id: "S1",
    titre: "Règlement de stationnement — Résidence Les Orangers (document fictif)",
    reference: "REG-PARK-01, art. 4",
    extrait:
      "Le stationnement est limité aux places attribuées. Les places visiteurs sont utilisables 4 heures au maximum. Tout véhicule gênant fait l'objet d'un signalement à l'agent parking.",
    motsCles: ["stationnement", "stationner", "parking", "place", "visiteur", "vehicule", "voiture", "garer", "genant"],
  },
  {
    id: "S2",
    titre: "Procédure de déclaration d'incident (document fictif)",
    reference: "PROC-INC-02, §2",
    extrait:
      "Tout incident est déclaré avec une catégorie, une zone et une description. Il est ensuite qualifié par le gestionnaire puis affecté à un agent. Le statut évolue jusqu'à la vérification et la clôture.",
    motsCles: ["incident", "declarer", "declaration", "signaler", "signalement", "statut", "qualification", "cloture", "probleme"],
  },
  {
    id: "S3",
    titre: "Charte des rondes de gardiennage (document fictif)",
    reference: "CHA-GARD-01, §3",
    extrait:
      "Les rondes ont lieu toutes les deux heures entre 22 h et 6 h. Le gardien pointe son entrée et sa sortie à chaque prise de poste.",
    motsCles: ["ronde", "gardien", "gardiennage", "nuit", "pointage", "pointer", "poste", "horaire", "surveillance"],
  },
  {
    id: "S4",
    titre: "Note d'information — cartes résidents (document fictif)",
    reference: "NOTE-CARTE-03",
    extrait:
      "En cas de perte, la carte d'accès peut être bloquée sur demande auprès du gestionnaire. Une nouvelle carte est remise après vérification. Aucun paiement n'est géré par la plateforme.",
    motsCles: ["carte", "badge", "perte", "perdu", "bloquer", "blocage", "acces", "renouvellement", "renouveler"],
  },
  {
    id: "S5",
    titre: "Consignes en cas d'urgence (document fictif)",
    reference: "CONS-URG-01",
    extrait:
      "En cas de danger immédiat, contactez d'abord les services d'urgence officiels. La plateforme ne remplace en aucun cas les secours.",
    motsCles: ["urgence", "danger", "secours", "police", "pompier", "pompiers", "accident", "incendie", "feu"],
  },
];

const STOPWORDS = new Set([
  "les", "des", "une", "est", "que", "qui", "quoi", "pour", "dans", "par", "sur", "avec", "pas",
  "mon", "ma", "mes", "son", "sa", "ses", "nos", "vos", "leur", "comment", "quel", "quelle",
  "quels", "quelles", "combien", "faut", "faire", "peut", "peux", "puis", "estce", "cette", "ces",
  "aux", "elle", "ils", "nous", "vous", "suis", "etre", "avoir", "dois", "doit", "quand", "ou",
]);

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ");
}

export function tokenize(text: string): string[] {
  return normalize(text)
    .split(/\s+/)
    .filter((t) => t.length >= 3 && !STOPWORDS.has(t));
}

function matches(token: string, keyword: string): boolean {
  if (token === keyword) return true;
  const n = Math.min(6, token.length, keyword.length);
  return n >= 5 && token.slice(0, n) === keyword.slice(0, n);
}

export function scoreSource(question: string, source: Source): number {
  const tokens = tokenize(question);
  return tokens.filter((t) => source.motsCles.some((k) => matches(t, k))).length;
}

export type AssistantAnswer =
  | { status: "answered"; reponse: string; sources: Source[] }
  | { status: "refused"; message: string };

export const REFUSAL_MESSAGE =
  "Je ne peux pas répondre : aucune source du corpus documentaire (fictif) ne couvre cette question. Reformulez votre question ou contactez le gestionnaire du site.";

export function answerQuestion(question: string): AssistantAnswer {
  const ranked = SOURCES.map((s) => ({ s, score: scoreSource(question, s) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((r) => r.s);

  if (ranked.length === 0) return { status: "refused", message: REFUSAL_MESSAGE };

  const reponse = ranked.map((s, i) => `${s.extrait} [${i + 1}]`).join(" ");
  return { status: "answered", reponse: `D'après les documents consultés : ${reponse}`, sources: ranked };
}
