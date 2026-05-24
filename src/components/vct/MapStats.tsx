import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Map as MapIcon } from "lucide-react";

function Ring({ value }: { value: number }) {
  const radius = 28;
  const c = 2 * Math.PI * radius;
  const offset = c - (value / 100) * c;
  const good = value >= 50;
  return (
    <svg width={72} height={72} className="-rotate-90">
      <circle cx={36} cy={36} r={radius} stroke="var(--border)" strokeWidth={6} fill="none" />
      <circle
        cx={36}
        cy={36}
        r={radius}
        stroke={good ? "var(--success)" : "var(--primary)"}
        strokeWidth={6}
        strokeLinecap="round"
        fill="none"
        strokeDasharray={c}
        strokeDashoffset={offset}
        style={{ transition: "stroke-dashoffset .6s ease" }}
      />
    </svg>
  );
}

export function MapStats() {
  const { data: teams } = useQuery({ queryKey: ["teams"], queryFn: api.teams });
  const [teamId, setTeamId] = useState<string>("E01");
  const { data: stats, isLoading } = useQuery({
    queryKey: ["mapStats", teamId],
    queryFn: () => api.mapStats(teamId),
    enabled: !!teamId,
  });

  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-bold">Winrate de Mapas por Equipo</h2>
          <p className="text-xs text-muted-foreground">Selecciona un equipo para ver su rendimiento por mapa</p>
        </div>
        <select
          value={teamId}
          onChange={(e) => setTeamId(e.target.value)}
          className="rounded-md border border-border bg-input/40 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        >
          {teams?.map((t) => (
            <option key={t.id_equipo} value={t.id_equipo}>{t.nombre}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          <div className="col-span-full p-8 text-center text-sm text-muted-foreground">Cargando…</div>
        ) : stats?.map((s) => {
          const good = s.winrate >= 50;
          return (
            <div
              key={s.map}
              className="group relative overflow-hidden rounded-lg border border-border bg-gradient-to-br from-secondary/40 to-card p-4 transition-all hover:border-primary/50 hover:shadow-[0_0_24px_-8px_var(--primary)]"
            >
              <MapIcon className="absolute right-3 top-3 h-16 w-16 text-foreground/5 transition-transform group-hover:scale-110" />
              <div className="relative flex items-start justify-between">
                <div>
                  <div className="font-display text-2xl font-bold tracking-wide">{s.map}</div>
                  <div className="mt-3 space-y-0.5 text-xs text-muted-foreground">
                    <div>Jugadas: <span className="font-stat text-foreground">{s.played}</span></div>
                    <div>Victorias: <span className="font-stat text-success">{s.wins}</span></div>
                  </div>
                </div>
                <div className="relative">
                  <Ring value={s.winrate} />
                  <div className={`absolute inset-0 flex items-center justify-center font-stat text-sm font-bold ${good ? "text-success" : "text-primary"}`}>
                    {s.winrate}%
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
