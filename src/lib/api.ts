/**
 * VCT API client — wraps FastAPI endpoints.
 * Swap MOCK to false once the backend is reachable.
 */
export const API_BASE_URL = "http://localhost:8000";
const MOCK = true;

// ---------- Types ----------
export interface LeaderboardRow {
  id_player: string;
  player: string;
  team: string;
  kills: number;
  deaths: number;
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

// ---------- Mock data ----------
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

const mockLeaderboard: LeaderboardRow[] = mockPlayers.map((p, i) => {
  const kills = 280 - i * 18 + (i % 2 ? 12 : 0);
  const deaths = 190 + i * 8;
  return {
    id_player: p.id_player,
    player: p.nickname,
    team: mockTeams.find((t) => t.id_equipo === p.id_equipo)?.nombre ?? "—",
    kills,
    deaths,
    kdr: Math.round((kills / deaths) * 100) / 100,
  };
}).sort((a, b) => b.kdr - a.kdr);

const mockMapStatsByTeam: Record<string, MapStat[]> = Object.fromEntries(
  mockTeams.map((t, ti) => [
    t.id_equipo,
    ["Ascent", "Bind", "Sunset", "Abyss", "Haven", "Lotus"].map((map, i) => {
      const played = 12 + ((ti + i) % 6);
      const wins = Math.max(0, Math.min(played, Math.round(played * (0.35 + ((ti * 7 + i * 13) % 50) / 100))));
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

const mockAgents: AgentPick[] = ([
  { agent: "Jett", role: "Duelista", pickRate: 78 },
  { agent: "Raze", role: "Duelista", pickRate: 54 },
  { agent: "Omen", role: "Controlador", pickRate: 66 },
  { agent: "Viper", role: "Controlador", pickRate: 71 },
  { agent: "Sova", role: "Iniciador", pickRate: 49 },
  { agent: "Skye", role: "Iniciador", pickRate: 58 },
  { agent: "Killjoy", role: "Centinela", pickRate: 44 },
  { agent: "Cypher", role: "Centinela", pickRate: 39 },
] as AgentPick[]).sort((a, b) => b.pickRate - a.pickRate);

// ---------- helpers ----------
async function get<T>(path: string, mockValue: T): Promise<T> {
  if (MOCK) {
    await new Promise((r) => setTimeout(r, 250));
    return mockValue;
  }
  const res = await fetch(`${API_BASE_URL}${path}`);
  if (!res.ok) throw new Error(`GET ${path} → ${res.status}`);
  return res.json();
}

// ---------- API ----------
export const api = {
  leaderboard: () => get<LeaderboardRow[]>("/analytics/leaderboard", mockLeaderboard),
  mapStats: (idEquipo: string) =>
    get<MapStat[]>(`/analytics/equipos/${idEquipo}/map-stats`, mockMapStatsByTeam[idEquipo] ?? []),
  playerWeapons: (idPlayer: string) =>
    get<WeaponStat[]>(`/analytics/jugadores/${idPlayer}/armas`, mockWeaponsByPlayer[idPlayer] ?? []),
  agentPickRate: () => get<AgentPick[]>("/analytics/meta/agentes", mockAgents),

  players: () => get<Player[]>("/jugadores", mockPlayers),
  teams: () => get<Team[]>("/equipos", mockTeams),
  tournaments: () => get<Tournament[]>("/torneos", mockTournaments),
};

export const ROLE_COLORS: Record<AgentPick["role"], string> = {
  Duelista: "#ff4655",
  Controlador: "#a78bfa",
  Iniciador: "#fbbf24",
  Centinela: "#00f5d4",
};
