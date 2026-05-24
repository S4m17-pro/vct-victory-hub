import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Crosshair } from "lucide-react";

export function PlayerWeapons() {
  const { data: players } = useQuery({ queryKey: ["players"], queryFn: api.players });
  const [pid, setPid] = useState<string>("J01");
  const { data: weapons, isLoading } = useQuery({
    queryKey: ["weapons", pid],
    queryFn: () => api.playerWeapons(pid),
    enabled: !!pid,
  });

  const maxDmg = Math.max(1, ...(weapons?.map((w) => w.damage) ?? [1]));
  const player = players?.find((p) => p.id_player === pid);

  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-bold">Arsenal del Jugador</h2>
          <p className="text-xs text-muted-foreground">
            {player ? <>Perfil de <span className="text-accent">{player.nickname}</span></> : "Selecciona un jugador"}
          </p>
        </div>
        <select
          value={pid}
          onChange={(e) => setPid(e.target.value)}
          className="rounded-md border border-border bg-input/40 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        >
          {players?.map((p) => (
            <option key={p.id_player} value={p.id_player}>{p.nickname} ({p.nombre})</option>
          ))}
        </select>
      </div>

      <div className="p-5 space-y-3">
        {isLoading ? (
          <div className="p-6 text-center text-sm text-muted-foreground">Cargando…</div>
        ) : weapons?.map((w, i) => {
          const pct = (w.damage / maxDmg) * 100;
          return (
            <div key={w.weapon} className="rounded-lg border border-border bg-secondary/20 p-3">
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded bg-primary/10 ring-1 ring-primary/30">
                    <Crosshair className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <div className="font-display text-base font-bold">{w.weapon}</div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{w.type}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-stat text-sm font-bold">{w.kills} <span className="text-xs text-muted-foreground">kills</span></div>
                  <div className="font-stat text-[11px] text-muted-foreground">{w.damage.toLocaleString()} dmg</div>
                </div>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-background">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${pct}%`,
                    background: i === 0
                      ? "linear-gradient(90deg, var(--primary), #ff7a85)"
                      : "linear-gradient(90deg, var(--accent), #4dd9c2)",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
