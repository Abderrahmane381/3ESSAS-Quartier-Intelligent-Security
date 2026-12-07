export type Source = {
  id: string;
  titre: string;
  reference: string;
  extrait: string;
  motsCles: string[];
};

export type AssistantAnswer =
  | { status: "answered"; reponse: string; sources: Source[] }
  | { status: "refused"; message: string };

