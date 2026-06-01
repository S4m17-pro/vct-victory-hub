/**
 * VCT API client — centraliza la comunicación con FastAPI.
 * Endpoints reales documentados; con MOCK=true se devuelven datos locales
 * para desarrollar sin backend. Cambia MOCK a false al conectar la API.
 */
import { toast } from "sonner";

export const API_BASE_URL =
  (typeof import.meta !== "undefined" && (import.meta as any).env?.VITE_API_BASE_URL) ||
  "http://localhost:8000";

export const MOCK = false;

// ---------- 1. Tipos e Interfaces ----------
export type Role = "Admin" | "Auditor";

export interface LoginResponse {
  username: string;
  privilegios: Role;
  token?: string;
}

export interface LeaderboardRow {
  id_player: string;
  jugador: string;
  equipo: string;
  total_kills: number;
  total_deaths: number;
  kdr: number;
}

export interface MapStat {
  map: string;
  played: number;
  wins: number;
  winrate: number;
}

export interface WeaponStat {
  weapon: string;
  type: string;
  kills: number;
  damage: number;
}

export interface AgentPick {
  agent: string;
  role: "Duelista" | "Controlador" | "Iniciador" | "Centinela";
  pickRate: number;
}

export interface Player {
  id_player: string;
  nombre: string;
  nickname: string;
  pais: string;
  id_equipo: string;
}

export interface Team {
  id_equipo: string;
  nombre: string;
  region: string;
  coach: string;
}

export interface Tournament {
  id_torneo: string;
  nombre: string;
  anio: number;
  region: string;
}

export interface PartidaRecuento {
  id_partida: string;
  torneo: string;
  fase: number;
  mapa: string;
  equipo_1: string;
  equipo_2: string;
  ganador: string;
  score_equipo_1: number;
  score_equipo_2: number;
  duracion: string;
  fecha: string;
}

export interface PartidaCreate {
  id_partida: string;
  fecha: string; // YYYY-MM-DD
  fase: number;
  id_torneofk: string;
  id_equipo1: string;
  id_equipo2: string;
  id_equipo_ganador: string;
}

// ---------- 2. Mock Data (Contingencia/Desarrollo local) ----------
const mockTeams: Team[] = [
  { id_equipo: "E01", nombre: "Sentinels", region: "Americas", coach: "kaplan" },
  { id_equipo: "E02", nombre: "Fnatic", region: "EMEA", coach: "mini" },
  { id_equipo: "E03", nombre: "Paper Rex", region: "Pacific", coach: "alecks" },
  { id_equipo: "E04", nombre: "LOUD", region: "Americas", coach: "frz" },
  { id_equipo: "E05", nombre: "DRX", region: "Pacific", coach: "termi" },
];

const mockPlayers: Player[] = [
  { id_player: "J01", nombre: "Tyson Ngo", nickname: "TenZ", pais: "CA", id_equipo: "E01" },
  { id_player: "J02", nombre: "Jake Howlett", nickname: "Boaster", pais: "UK", id_equipo: "E02" },
  { id_player: "J03", nombre: "Wang Jie", nickname: "Jinggg", pais: "SG", id_equipo: "E03" },
  { id_player: "J04", nombre: "Erick Santos", nickname: "aspas", pais: "BR", id_equipo: "E04" },
  { id_player: "J05", nombre: "Kim Goeun", nickname: "stax", pais: "KR", id_equipo: "E05" },
  { id_player: "J06", nombre: "Nikita Sirmitev", nickname: "Derke", pais: "FI", id_equipo: "E02" },
  { id_player: "J07", nombre: "Ilya Petrov", nickname: "something", pais: "RU", id_equipo: "E03" },
];

const mockTournaments: Tournament[] = [
  { id_torneo: "T01", nombre: "VCT Champions", anio: 2024, region: "Global" },
  { id_torneo: "T02", nombre: "Masters Madrid", anio: 2024, region: "Global" },
  { id_torneo: "T03", nombre: "Pacific League", anio: 2024, region: "Pacific" },
];

const mockLeaderboard: LeaderboardRow[] = mockPlayers
  .map((p, i) => {
    const total_kills = 280 - i * 18 + (i % 2 ? 12 : 0);
    const total_deaths = 190 + i * 8;
    return {
      id_player: p.id_player,
      jugador: p.nickname,
      equipo: mockTeams.find((t) => t.id_equipo === p.id_equipo)?.nombre ?? "—",
      total_kills,
      total_deaths,
      kdr: Math.round((total_kills / total_deaths) * 100) / 100,
    };
  })
  .sort((a, b) => b.kdr - a.kdr);

const mockMapStatsByTeam: Record<string, MapStat[]> = Object.fromEntries(
  mockTeams.map((t, ti) => [
    t.id_equipo,
    ["Ascent", "Bind", "Sunset", "Abyss", "Haven", "Lotus"].map((map, i) => {
      const played = 12 + ((ti + i) % 6);
      const wins = Math.max(
        0,
        Math.min(played, Math.round(played * (0.35 + ((ti * 7 + i * 13) % 50) / 100))),
      );
      return { map, played, wins, winrate: Math.round((wins / played) * 100) };
    }),
  ]),
);

const mockWeaponsByPlayer: Record<string, WeaponStat[]> = Object.fromEntries(
  mockPlayers.map((p, pi) => [
    p.id_player,
    [
      { weapon: "Vandal", type: "Rifle", kills: 180 - pi * 9, damage: 32000 - pi * 1100 },
      { weapon: "Phantom", type: "Rifle", kills: 95 + pi * 4, damage: 18000 + pi * 500 },
      { weapon: "Operator", type: "Sniper", kills: 60 - pi * 3, damage: 12000 - pi * 400 },
      { weapon: "Sheriff", type: "Pistol", kills: 30 + pi, damage: 6500 + pi * 100 },
      { weapon: "Spectre", type: "SMG", kills: 22 + pi, damage: 4200 + pi * 80 },
    ],
  ]),
);

const mockAgents: AgentPick[] = (
  [
    { agent: "Jett", role: "Duelista", pickRate: 78 },
    { agent: "Raze", role: "Duelista", pickRate: 54 },
    { agent: "Omen", role: "Controlador", pickRate: 66 },
    { agent: "Viper", role: "Controlador", pickRate: 71 },
    { agent: "Sova", role: "Iniciador", pickRate: 49 },
    { agent: "Skye", role: "Iniciador", pickRate: 58 },
    { agent: "Killjoy", role: "Centinela", pickRate: 44 },
    { agent: "Cypher", role: "Centinela", pickRate: 39 },
  ] as AgentPick[]
).sort((a, b) => b.pickRate - a.pickRate);

const mockPartidasRecuento: PartidaRecuento[] = [
  {
    id_partida: "P01",
    torneo: "VCT Americas Stage 1",
    fase: 1,
    mapa: "Ascent",
    equipo_1: "KRU Esports",
    equipo_2: "Leviatán",
    ganador: "KRU Esports",
    score_equipo_1: 13,
    score_equipo_2: 10,
    duracion: "00:46:15",
    fecha: "2026-05-24",
  },
  {
    id_partida: "P02",
    torneo: "VCT Americas Stage 1",
    fase: 1,
    mapa: "Bind",
    equipo_1: "Sentinels",
    equipo_2: "LOUD",
    ganador: "Sentinels",
    score_equipo_1: 13,
    score_equipo_2: 7,
    duracion: "00:41:02",
    fecha: "2026-05-25",
  },
];

// ---------- 3. Núcleo de Peticiones HTTP ----------
export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function getAuthToken(): string | null {
  if (typeof sessionStorage === "undefined") return null;
  try {
    const raw = sessionStorage.getItem("vct.auth.user");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { token?: string };
    return parsed?.token ?? null;
  } catch {
    return null;
  }
}

async function request<T>(path: string, init: RequestInit = {}, mockValue?: T): Promise<T> {
  if (MOCK && mockValue !== undefined) {
    await new Promise((r) => setTimeout(r, 200));
    return mockValue;
  }
  try {
    const token = getAuthToken();
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init.headers || {}),
      },
    });
    if (res.status === 403) {
      toast.error("Acción rechazada: Tu usuario no posee permisos de modificación");
      throw new ApiError(403, "Forbidden");
    }
    if (res.status === 401) {
      sessionStorage.removeItem("vct.auth.user");
      window.location.href = "/login";
      throw new ApiError(401, "Token expirado o inválido");
    }
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new ApiError(res.status, text || `${init.method ?? "GET"} ${path} → ${res.status}`);
    }
    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    toast.error("Error de red: no se pudo contactar al servidor");
    throw err;
  }
}

const qs = (params: Record<string, string | number | undefined>) => {
  const usp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") usp.set(k, String(v));
  });
  const s = usp.toString();
  return s ? `?${s}` : "";
};

// ---------- 4. Endpoints del Sistema ----------

// --- Autenticación ---
export async function loginUser(username: string, password_hash: string): Promise<LoginResponse> {
  if (MOCK) {
    await new Promise((r) => setTimeout(r, 350));
    if (!username || !password_hash) throw new ApiError(401, "Credenciales inválidas");
    const privilegios: Role = username.toLowerCase().includes("admin") ? "Admin" : "Auditor";
    return { username, privilegios, token: "mock-token" };
  }
  return request<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password_hash }),
  });
}

// --- Consultas Analíticas (Dashboard) ---
export const getLeaderboard = () =>
  request<LeaderboardRow[]>("/analytics/leaderboard", { method: "GET" }, mockLeaderboard);

export const getTeamMapStats = (id_equipo: string) =>
  request<any[]>(
    `/analytics/equipos/${id_equipo}/map-stats`,
    { method: "GET" },
    mockMapStatsByTeam[id_equipo] ?? [],
  ).then((rows) =>
    rows.map((r) => ({
      map: r.mapa,
      played: r.jugadas,
      wins: r.victorias,
      winrate: r.winrate,
    })),
  );

export const getWeaponStats = (id_player: string) =>
  request<WeaponStat[]>(
    `/analytics/jugadores/${id_player}/armas`,
    { method: "GET" },
    mockWeaponsByPlayer[id_player] ?? [],
  );

export const getAgentPickRates = () =>
  request<AgentPick[]>("/analytics/meta/agentes", { method: "GET" }, mockAgents);

// --- Catálogos Auxiliares (CRUDs Básicos) ---
export const getPlayers = () =>
  request<Player[]>("/jugadores", { method: "GET" }, mockPlayers).then((players) =>
    players.map((p) => ({
      ...p,
      nickname: p.nickname || p.nombre,
    })),
  );

export const getTeams = () => request<Team[]>("/equipos", { method: "GET" }, mockTeams);

export const getTournaments = () =>
  request<Tournament[]>("/torneos", { method: "GET" }, mockTournaments);

// --- Operaciones de Escritura ---

// --- Jugadores CRUD ---
export const crearJugadorApi = (jugador: {
  nombre: string;
  pais?: string;
  agente?: string;
  id_equipo?: string;
}) =>
  request<{ id_player: string; nombre: string; pais: string; agente: string; id_equipo: string }>(
    "/jugadores",
    { method: "POST", body: JSON.stringify(jugador) },
  );

export const modificarJugadorApi = (
  id_player: string,
  datos: { nombre?: string; pais?: string; agente?: string; id_equipo?: string },
) =>
  request<{ message: string; jugador: unknown }>(`/jugadores/${id_player}`, {
    method: "PUT",
    body: JSON.stringify(datos),
  });

export const eliminarJugadorApi = (id_player: string) =>
  request<{ message: string }>(`/jugadores/${id_player}`, { method: "DELETE" });

// --- Equipos CRUD ---
export const crearEquipoApi = (datos: { nombre_equipo: string; region?: string; coach?: string }) =>
  request<{ status: string; message: string }>("/equipos", {
    method: "POST",
    body: JSON.stringify(datos),
  });

export const modificarEquipoApi = (
  id_equipo: string,
  datos: { nombre_equipo?: string; region?: string; coach?: string },
) =>
  request<{ status: string; message: string }>(`/equipos/${id_equipo}`, {
    method: "PUT",
    body: JSON.stringify(datos),
  });

// --- Torneos CRUD ---
export const crearTorneoApi = (datos: {
  nombre_torneo: string;
  region?: string;
  fecha_inicio?: string;
  fecha_fin?: string;
  ubicacion?: string;
  premio_total?: number;
}) =>
  request<{ message: string; id_torneo: string }>("/torneos", {
    method: "POST",
    body: JSON.stringify(datos),
  });

export const modificarTorneoApi = (
  id_torneo: string,
  datos: {
    nombre_torneo?: string;
    region?: string;
    fecha_inicio?: string;
    fecha_fin?: string;
    ubicacion?: string;
    premio_total?: number;
  },
) =>
  request<{ message: string; torneo: unknown }>(`/torneos/${id_torneo}`, {
    method: "PUT",
    body: JSON.stringify(datos),
  });

export const eliminarTorneoApi = (id_torneo: string) =>
  request<{ message: string }>(`/torneos/${id_torneo}`, { method: "DELETE" });

// --- Transacciones Especiales de Partidas ---
export const getRecuentoPartidas = (torneo?: string, fase?: number) =>
  request<PartidaRecuento[]>(
    `/analytics/partidas/recuento${qs({ torneo, fase })}`,
    { method: "GET" },
    mockPartidasRecuento,
  );

export const crearPartida = (partida: PartidaCreate) =>
  request<unknown>("/partidas", {
    method: "POST",
    body: JSON.stringify(partida),
  });

// ---------- 5. Objetos de Compatibilidad y UI ----------
export const api = {
  leaderboard: getLeaderboard,
  mapStats: getTeamMapStats,
  playerWeapons: getWeaponStats,
  agentPickRate: getAgentPickRates,
  players: getPlayers,
  teams: getTeams,
  tournaments: getTournaments,
};

export const ROLE_COLORS: Record<AgentPick["role"], string> = {
  Duelista: "#ff4655",
  Controlador: "#a78bfa",
  Iniciador: "#fbbf24",
  Centinela: "#00f5d4",
};
