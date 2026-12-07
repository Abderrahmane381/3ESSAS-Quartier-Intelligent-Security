import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";

import { ApiError, api } from "./api/client";
import type {
  AgentDto,
  AskDto,
  IncidentDto,
  MeDto,
  MissionDto,
  PlaceChangeDto,
  PlaceDto,
  PointageDto,
  ResidentDto,
  ShiftDto,
  SiteDto,
  SourceDto,
  ZoneDto,
} from "./api/types";
import type { AssistantAnswer, Source } from "./assistant";
import type { Incident, IncidentStatus, Priority } from "./incidents";
import type { Shift } from "./planning";
import { isRoleId, roleLabel, type RoleId } from "./roles";
import type {
  Agent,
  CardStatus,
  Mission,
  MissionStatus,
  ParkingZone,
  Place,
  PlaceChange,
  PlaceState,
  Pointage,
  RequestStatus,
  Resident,
} from "./mock-data";

export type NewIncident = {
  categorie: string;
  priorite: Priority;
  site: string;
  zone: string;
  description: string;
};

type DemoState = {
  hydrated: boolean;
  loading: boolean;
  role: RoleId | null;
  actor: string;
  setRole: (role: RoleId) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;

  incidents: Incident[];
  addIncident: (input: NewIncident) => Promise<string>;
  changeIncidentStatus: (
    ref: string,
    statut: IncidentStatus,
    opts?: { agentId?: string | undefined; commentaire?: string | undefined },
  ) => Promise<boolean>;

  shifts: Shift[];
  addShift: (shift: Omit<Shift, "id">) => Promise<Shift[]>;
  missions: Mission[];
  setMissionStatus: (id: string, statut: MissionStatus) => Promise<void>;
  pointages: Pointage[];
  punch: (agentId: string) => Promise<Pointage>;

  places: Place[];
  placeHistory: PlaceChange[];
  setPlaceState: (placeId: string, etat: PlaceState, motif?: string) => Promise<void>;

  residents: Resident[];
  toggleCard: (residentId: string) => Promise<void>;
  addRequest: (residentId: string, type: string, commentaire?: string) => Promise<void>;
  decideRequest: (
    residentId: string,
    requestId: string,
    statut: RequestStatus,
    commentaire?: string,
  ) => Promise<void>;

  agents: Agent[];
  zones: ParkingZone[];
  sites: SiteDto[];
  myAgentId: string | null;
  agentName: (id: string | null) => string;
  assistantSources: Source[];
  askAssistant: (question: string) => Promise<AssistantAnswer>;
  today: string;
  now: string;
};

const DemoContext = createContext<DemoState | null>(null);

/** Demo accounts of the seeded API: pick a role, get that account's session. */
const ROLE_ACCOUNTS: Record<RoleId, string> = {
  resident: "resident@3essas.test",
  agent_parking: "parking@3essas.test",
  gardien: "gardien@3essas.test",
  gestionnaire: "gestionnaire@3essas.test",
  responsable_securite: "securite@3essas.test",
  admin: "admin@3essas.test",
};
const DEMO_PASSWORD = "demo1234";

const toLocalInput = (iso: string) => format(parseISO(iso), "yyyy-MM-dd'T'HH:mm");
const hhmm = (value: string) => value.slice(0, 5);
const timeOf = (iso: string) => format(parseISO(iso), "HH:mm");

function errorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : "Erreur de communication avec l'API";
}

/**
 * API-backed store. Same interface as the former in-memory mockup store, but every
 * read and write goes through the FastAPI backend (see maquette/backend).
 */
export function DemoProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [me, setMe] = useState<MeDto | null>(null);

  const [sites, setSites] = useState<SiteDto[]>([]);
  const [agentsRaw, setAgentsRaw] = useState<AgentDto[]>([]);
  const [incidentsRaw, setIncidentsRaw] = useState<IncidentDto[]>([]);
  const [shiftsRaw, setShiftsRaw] = useState<ShiftDto[]>([]);
  const [missionsRaw, setMissionsRaw] = useState<MissionDto[]>([]);
  const [pointagesRaw, setPointagesRaw] = useState<PointageDto[]>([]);
  const [zonesRaw, setZonesRaw] = useState<ZoneDto[]>([]);
  const [placesRaw, setPlacesRaw] = useState<PlaceDto[]>([]);
  const [historyRaw, setHistoryRaw] = useState<PlaceChangeDto[]>([]);
  const [residentsRaw, setResidentsRaw] = useState<ResidentDto[]>([]);
  const [sourcesRaw, setSourcesRaw] = useState<SourceDto[]>([]);

  const [nowDate] = useState(() => new Date());

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [
        siteList,
        agentList,
        incidentList,
        shiftList,
        missionList,
        pointageList,
        zoneList,
        placeList,
        changeList,
        residentList,
        sourceList,
      ] = await Promise.all([
        api<SiteDto[]>("/sites"),
        api<AgentDto[]>("/agents"),
        api<IncidentDto[]>("/incidents?limit=500"),
        api<ShiftDto[]>("/shifts"),
        api<MissionDto[]>("/missions"),
        api<PointageDto[]>("/pointage?limit=200"),
        api<ZoneDto[]>("/parking/zones"),
        api<PlaceDto[]>("/parking/places"),
        api<PlaceChangeDto[]>("/parking/history?limit=200"),
        api<ResidentDto[]>("/residents"),
        api<SourceDto[]>("/assistant/sources"),
      ]);
      setSites(siteList);
      setAgentsRaw(agentList);
      setIncidentsRaw(incidentList);
      setShiftsRaw(shiftList);
      setMissionsRaw(missionList);
      setPointagesRaw(pointageList);
      setZonesRaw(zoneList);
      setPlacesRaw(placeList);
      setHistoryRaw(changeList);
      setResidentsRaw(residentList);
      setSourcesRaw(sourceList);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setSites([]);
    setAgentsRaw([]);
    setIncidentsRaw([]);
    setShiftsRaw([]);
    setMissionsRaw([]);
    setPointagesRaw([]);
    setZonesRaw([]);
    setPlacesRaw([]);
    setHistoryRaw([]);
    setResidentsRaw([]);
    setSourcesRaw([]);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const session = await api<MeDto>("/me");
        if (cancelled) return;
        setMe(session);
        await loadAll();
      } catch {
        // Not logged in yet: the login page will create the session.
      } finally {
        if (!cancelled) setHydrated(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadAll]);

  const role = me && isRoleId(me.user.role) ? me.user.role : null;
  const siteName = useMemo(() => new Map(sites.map((site) => [site.code, site.name])), [sites]);
  const siteCodeByName = useMemo(
    () => new Map(sites.map((site) => [site.name, site.code])),
    [sites],
  );
  const agentByCode = useMemo(
    () => new Map(agentsRaw.map((agent) => [agent.code, agent])),
    [agentsRaw],
  );

  const agentName = useCallback(
    (id: string | null) => {
      if (!id) return "Non affecté";
      const agent = agentByCode.get(id);
      return agent ? `${agent.fullName} (${agent.code})` : id;
    },
    [agentByCode],
  );

  const assistantSources = useMemo<Source[]>(
    () =>
      sourcesRaw.map((source) => ({
        id: source.reference,
        titre: source.title,
        reference: source.reference,
        extrait: source.excerpt,
        motsCles: [],
      })),
    [sourcesRaw],
  );

  const askAssistant = useCallback(async (question: string): Promise<AssistantAnswer> => {
    try {
      const answer = await api<AskDto>("/assistant/ask", { method: "POST", json: { question } });
      if (answer.status === "refused") {
        return {
          status: "refused",
          message: answer.message ?? "Aucune source ne couvre cette question.",
        };
      }
      return {
        status: "answered",
        reponse: answer.reponse ?? "",
        sources: answer.sources.map((source) => ({
          id: source.reference,
          titre: source.title,
          reference: source.reference,
          extrait: source.excerpt,
          motsCles: [],
        })),
      };
    } catch (error) {
      return { status: "refused", message: errorMessage(error) };
    }
  }, []);

  const setRole = useCallback(
    async (nextRole: RoleId) => {
      const session = await api<MeDto>("/auth/login", {
        method: "POST",
        json: { email: ROLE_ACCOUNTS[nextRole], password: DEMO_PASSWORD },
      });
      setMe(session);
      await loadAll();
    },
    [loadAll],
  );

  const logout = useCallback(async () => {
    try {
      await api("/auth/logout", { method: "POST" });
    } catch {
      // Session already gone.
    }
    setMe(null);
    reset();
  }, [reset]);

  // ---- projections: API DTOs -> UI types --------------------------------------
  const incidents = useMemo<Incident[]>(
    () =>
      incidentsRaw.map((item) => ({
        ref: item.ref,
        categorie: item.category,
        priorite: item.priority as Priority,
        statut: item.status as IncidentStatus,
        site: siteName.get(item.site) ?? item.site,
        zone: item.zone,
        date: toLocalInput(item.declaredAt),
        agentId: item.agentCode,
        description: item.description,
        declarant: item.declarant,
        historique: item.events.map((event) => ({
          statut: event.status as IncidentStatus,
          date: toLocalInput(event.at),
          auteur: event.author,
          commentaire: event.comment ?? undefined,
        })),
      })),
    [incidentsRaw, siteName],
  );

  const agents = useMemo<Agent[]>(
    () =>
      agentsRaw.map((agent) => ({
        id: agent.code,
        nom: agent.fullName,
        fonction: agent.fonction as Agent["fonction"],
      })),
    [agentsRaw],
  );

  const zones = useMemo<ParkingZone[]>(
    () =>
      zonesRaw.map((zone) => ({
        id: zone.code,
        nom: zone.name,
        site: siteName.get(zone.site) ?? zone.site,
      })),
    [zonesRaw, siteName],
  );

  const shifts = useMemo<Shift[]>(
    () =>
      shiftsRaw.map((shift) => ({
        id: shift.id,
        agentId: shift.agentCode,
        date: shift.date,
        debut: hhmm(shift.start),
        fin: hhmm(shift.end),
        site: siteName.get(shift.site) ?? shift.site,
        libelle: shift.label,
      })),
    [shiftsRaw, siteName],
  );

  const missions = useMemo<Mission[]>(
    () =>
      missionsRaw.map((mission) => ({
        id: mission.code,
        titre: mission.title,
        agentId: mission.agentCode,
        site: siteName.get(mission.site) ?? mission.site,
        creneau: `${timeOf(mission.startsAt)} – ${timeOf(mission.endsAt)}`,
        statut: mission.status as MissionStatus,
      })),
    [missionsRaw, siteName],
  );

  const pointages = useMemo<Pointage[]>(
    () =>
      pointagesRaw.map((pointage) => ({
        id: pointage.id,
        agentId: pointage.agentCode,
        type: pointage.type as Pointage["type"],
        date: toLocalInput(pointage.at),
      })),
    [pointagesRaw],
  );

  const places = useMemo<Place[]>(
    () =>
      placesRaw.map((place) => ({
        id: place.code,
        zoneId: place.zone,
        etat: place.state as PlaceState,
      })),
    [placesRaw],
  );

  const placeHistory = useMemo<PlaceChange[]>(
    () =>
      historyRaw.map((change) => ({
        id: change.id,
        placeId: change.placeCode,
        ancien: change.fromState as PlaceState,
        nouveau: change.toState as PlaceState,
        auteur: change.author,
        date: toLocalInput(change.at),
        motif: change.reason ?? undefined,
      })),
    [historyRaw],
  );

  const residents = useMemo<Resident[]>(
    () =>
      residentsRaw.map((resident) => ({
        id: resident.code,
        nom: resident.fullName,
        logement: resident.unit,
        site: siteName.get(resident.site) ?? resident.site,
        carte: { numero: resident.card.number, statut: resident.card.status as CardStatus },
        demandes: resident.requests.map((request) => ({
          id: request.id,
          type: request.type,
          date: toLocalInput(request.createdAt),
          statut: request.status as RequestStatus,
          commentaire: request.comment ?? undefined,
        })),
      })),
    [residentsRaw, siteName],
  );

  // ---- mutations --------------------------------------------------------------
  const refreshIncidents = useCallback(async () => {
    setIncidentsRaw(await api<IncidentDto[]>("/incidents?limit=500"));
  }, []);

  const addIncident = useCallback(
    async (input: NewIncident) => {
      const siteCode = siteCodeByName.get(input.site);
      if (!siteCode) throw new Error(`Site inconnu : ${input.site}`);
      const created = await api<IncidentDto>("/incidents", {
        method: "POST",
        json: {
          category: input.categorie,
          priority: input.priorite,
          siteCode,
          zone: input.zone,
          description: input.description,
        },
      });
      await refreshIncidents();
      return created.ref;
    },
    [refreshIncidents, siteCodeByName],
  );

  const changeIncidentStatus = useCallback(
    async (
      ref: string,
      statut: IncidentStatus,
      opts?: { agentId?: string | undefined; commentaire?: string | undefined },
    ) => {
      try {
        await api(`/incidents/${ref}/transitions`, {
          method: "POST",
          json: {
            to: statut,
            agentCode: opts?.agentId ?? null,
            comment: opts?.commentaire ?? null,
          },
        });
        await refreshIncidents();
        return true;
      } catch (error) {
        toast.error(errorMessage(error));
        return false;
      }
    },
    [refreshIncidents],
  );

  const addShift = useCallback(
    async (shift: Omit<Shift, "id">) => {
      const siteCode = siteCodeByName.get(shift.site);
      if (!siteCode) throw new Error(`Site inconnu : ${shift.site}`);
      try {
        await api("/shifts", {
          method: "POST",
          json: {
            agentCode: shift.agentId,
            siteCode,
            date: shift.date,
            start: `${shift.debut}:00`,
            end: `${shift.fin}:00`,
            label: shift.libelle,
          },
        });
        setShiftsRaw(await api<ShiftDto[]>("/shifts"));
        return [];
      } catch (error) {
        if (error instanceof ApiError && error.code === "SHIFT_CONFLICT") {
          const ids = (error.details["conflicts"] as string[] | undefined) ?? [];
          return shifts.filter((item) => ids.includes(item.id));
        }
        toast.error(errorMessage(error));
        return [];
      }
    },
    [shifts, siteCodeByName],
  );

  const setMissionStatus = useCallback(
    async (id: string, statut: MissionStatus) => {
      const mission = missionsRaw.find((item) => item.code === id);
      if (!mission) return;
      try {
        await api(`/missions/${mission.id}/status`, { method: "POST", json: { status: statut } });
        setMissionsRaw(await api<MissionDto[]>("/missions"));
      } catch (error) {
        toast.error(errorMessage(error));
      }
    },
    [missionsRaw],
  );

  const punch = useCallback(
    async (agentId: string) => {
      const agent = agentByCode.get(agentId);
      if (!agent) throw new Error("Agent inconnu");
      if (me?.user.agentCode !== agentId) {
        throw new Error("Le pointage n'est possible que pour votre propre compte");
      }
      const qr = await api<{ site: string; token: string }>(`/pointage/qr?site=${agent.site}`);
      const created = await api<PointageDto>("/pointage/punch", {
        method: "POST",
        json: { token: qr.token },
      });
      setPointagesRaw(await api<PointageDto[]>("/pointage?limit=200"));
      return {
        id: created.id,
        agentId: created.agentCode,
        type: created.type as Pointage["type"],
        date: toLocalInput(created.at),
      };
    },
    [agentByCode, me],
  );

  const refreshParking = useCallback(async () => {
    const [placeList, changeList] = await Promise.all([
      api<PlaceDto[]>("/parking/places"),
      api<PlaceChangeDto[]>("/parking/history?limit=200"),
    ]);
    setPlacesRaw(placeList);
    setHistoryRaw(changeList);
  }, []);

  const setPlaceState = useCallback(
    async (placeId: string, etat: PlaceState, motif?: string) => {
      const place = placesRaw.find((item) => item.code === placeId);
      if (!place) return;
      try {
        await api(`/parking/places/${place.id}`, {
          method: "PATCH",
          json: { state: etat, reason: motif ?? null },
        });
        await refreshParking();
      } catch (error) {
        toast.error(errorMessage(error));
      }
    },
    [placesRaw, refreshParking],
  );

  const refreshResidents = useCallback(async () => {
    setResidentsRaw(await api<ResidentDto[]>("/residents"));
  }, []);

  const toggleCard = useCallback(
    async (residentId: string) => {
      const resident = residentsRaw.find((item) => item.code === residentId);
      if (!resident) return;
      const status = resident.card.status === "Active" ? "Bloquée" : "Active";
      try {
        await api(`/residents/${resident.code}/card`, { method: "PATCH", json: { status } });
        await refreshResidents();
      } catch (error) {
        toast.error(errorMessage(error));
      }
    },
    [refreshResidents, residentsRaw],
  );

  const addRequest = useCallback(
    async (residentId: string, type: string, commentaire?: string) => {
      try {
        await api(`/residents/${residentId}/requests`, {
          method: "POST",
          json: { type, comment: commentaire ?? null },
        });
        await refreshResidents();
      } catch (error) {
        toast.error(errorMessage(error));
      }
    },
    [refreshResidents],
  );

  const decideRequest = useCallback(
    async (residentId: string, requestId: string, statut: RequestStatus, commentaire?: string) => {
      try {
        await api(`/requests/${requestId}/decision`, {
          method: "POST",
          json: {
            status: statut,
            comment: commentaire ?? (statut === "Refusée" ? "Refusée par le gestionnaire" : null),
          },
        });
        await refreshResidents();
      } catch (error) {
        toast.error(errorMessage(error));
      }
    },
    [refreshResidents],
  );

  const value: DemoState = {
    hydrated,
    loading,
    role,
    actor: role ? roleLabel(role) : "Inconnu",
    setRole,
    logout,
    refresh: loadAll,
    incidents,
    addIncident,
    changeIncidentStatus,
    shifts,
    addShift,
    missions,
    setMissionStatus,
    pointages,
    punch,
    places,
    placeHistory,
    setPlaceState,
    residents,
    toggleCard,
    addRequest,
    decideRequest,
    agents,
    zones,
    sites,
    myAgentId: me?.user.agentCode ?? null,
    agentName,
    assistantSources,
    askAssistant,
    today: format(nowDate, "yyyy-MM-dd"),
    now: toLocalInput(nowDate.toISOString()),
  };

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo(): DemoState {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used inside DemoProvider");
  return ctx;
}

/** Same as useDemo but asserts a role is selected (pages under the signed-in layout). */
export function useDemoWithRole(): DemoState & { role: RoleId } {
  const ctx = useDemo();
  if (!ctx.role) throw new Error("No role selected");
  return ctx as DemoState & { role: RoleId };
}
