/** Response shapes of the FastAPI backend (camelCase, see maquette/backend). */

export type SiteDto = { code: string; name: string };

export type AgentDto = {
  id: string;
  code: string;
  fullName: string;
  fonction: string;
  phone: string | null;
  site: string;
};

export type IncidentEventDto = {
  status: string;
  at: string;
  author: string;
  comment: string | null;
};

export type IncidentDto = {
  ref: string;
  category: string;
  priority: string;
  status: string;
  site: string;
  zone: string;
  declaredAt: string;
  agentCode: string | null;
  agentName: string | null;
  description: string;
  declarant: string;
  events: IncidentEventDto[];
};

export type ShiftDto = {
  id: string;
  agentCode: string;
  agentName: string;
  site: string;
  date: string;
  start: string;
  end: string;
  label: string;
};

export type MissionDto = {
  id: string;
  code: string;
  title: string;
  agentCode: string;
  site: string;
  startsAt: string;
  endsAt: string;
  status: string;
  source: string;
};

export type PointageDto = {
  id: string;
  agentCode: string;
  type: string;
  at: string;
  source: string;
};

export type ZoneDto = {
  id: string;
  code: string;
  name: string;
  site: string;
  counts: { libre: number; occupee: number; indisponible: number; total: number };
};

export type PlaceDto = {
  id: string;
  code: string;
  zone: string;
  site: string;
  state: string;
  updatedAt: string;
};

export type PlaceChangeDto = {
  id: string;
  placeCode: string;
  zone: string;
  fromState: string;
  toState: string;
  author: string;
  at: string;
  reason: string | null;
};

export type ResidentRequestDto = {
  id: string;
  type: string;
  status: string;
  createdAt: string;
  decidedAt: string | null;
  decidedBy: string | null;
  comment: string | null;
};

export type ResidentDto = {
  id: string;
  code: string;
  fullName: string;
  site: string;
  unit: string;
  card: { number: string; status: string };
  requests: ResidentRequestDto[];
};

export type MeDto = {
  user: {
    id: string;
    email: string;
    fullName: string;
    role: string;
    sites: string[];
    agentCode: string | null;
    residentCode: string | null;
  };
  modules: string[];
  homePath: string;
};

export type SourceDto = {
  reference: string;
  title: string;
  excerpt: string;
};

export type AskDto = {
  status: string;
  reponse: string | null;
  message: string | null;
  sources: SourceDto[];
};
