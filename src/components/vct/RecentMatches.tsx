import { useQuery } from "@tanstack/react-query";
import { Calendar, Clock, Map as MapIcon, Trophy } from "lucide-react";
import { getRecuentoPartidas, type PartidaRecuento } from "@/lib/api";

export function RecentMatches() {
  const { data, isLoading } = useQuery({
    queryKey: ["partidas", "recuento"],
    queryFn: () => getRecuentoPartidas(),
  });

  const matches = (data ?? []).slice(0, 6);

  return (
    <section>
      <div className="mb-4 flex items-end justify-between">
        <div>
          <div className="text-xs font-semibold uppercase tracking-widest text-primary">
            Historial Reciente
          </div>
          <h2 className="mt-1 font-display text-xl font-bold">Partidas recientes</h2>
        </div>
        <span className="text-xs text-muted-foreground">
          {isLoading ? "Cargando…" : `${matches.length} mostrados`}
        </span>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-xl border border-border bg-card/40"
            />
          ))}
        </div>
      ) : matches.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          No hay partidas registradas todavía.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {matches.map((m) => (
            <MatchCard key={m.id_partida} m={m} />
          ))}
        </div>
      )}
    </section>
  );
}

function MatchCard({ m }: { m: PartidaRecuento }) {
  // Evaluamos el ganador usando el nombre real mapeado por la vista
  const e1Win = m.equipo_1 === m.ganador;
  const e2Win = m.equipo_2 === m.ganador;

  return (
    <article className="group relative overflow-hidden rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/50">
      {/* Encabezado: Torneo y Fase */}
      <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
        <span className="inline-flex items-center gap-1 truncate">
          <Trophy className="h-3 w-3 text-primary" />
          <span className="truncate">{m.torneo}</span>
        </span>
        <span className="rounded bg-secondary/60 px-1.5 py-0.5 text-[10px] text-foreground">
          Fase {m.fase}
        </span>
      </div>

      {/* Bloque de enfrentamiento con nombres y puntajes */}
      <div className="mt-4 flex items-center gap-2">
        {/* Bloque Equipo 1 */}
        <div className="flex flex-1 flex-col items-center gap-1 overflow-hidden">
          <span
            className={[
              "w-full truncate text-center text-xs font-bold transition-colors",
              e1Win ? "text-green-400" : "text-muted-foreground"
            ].join(" ")}
          >
            {m.equipo_1} {e1Win && "👑"}
          </span>
          <div
            className={[
              "w-full rounded-lg border px-3 py-2 text-center font-stat text-2xl font-bold tabular-nums",
              e1Win
                ? "border-green-500/30 bg-green-500/5 text-green-400"
                : "border-border bg-secondary/30 text-muted-foreground",
            ].join(" ")}
          >
            {m.score_equipo_1}
          </div>
        </div>

        <span className="mt-5 text-xs font-black text-muted-foreground/40 font-stat">VS</span>

        {/* Bloque Equipo 2 */}
        <div className="flex flex-1 flex-col items-center gap-1 overflow-hidden">
          <span
            className={[
              "w-full truncate text-center text-xs font-bold transition-colors",
              e2Win ? "text-green-400" : "text-muted-foreground"
            ].join(" ")}
          >
            {m.equipo_2} {e2Win && "👑"}
          </span>
          <div
            className={[
              "w-full rounded-lg border px-3 py-2 text-center font-stat text-2xl font-bold tabular-nums",
              e2Win
                ? "border-green-500/30 bg-green-500/5 text-green-400"
                : "border-border bg-secondary/30 text-muted-foreground",
            ].join(" ")}
          >
            {m.score_equipo_2}
          </div>
        </div>
      </div>

      {/* Footer: Mapa, Fecha y Duración */}
      <div className="mt-4 flex flex-wrap items-center justify-between border-t border-border/40 pt-2 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1 font-medium text-destructive">
          <MapIcon className="h-3 w-3 text-destructive/80" /> {m.mapa}
        </span>
        <div className="flex gap-3">
          <span className="inline-flex items-center gap-1 font-stat text-xs">
            {m.duracion}
          </span>
          <span className="inline-flex items-center gap-1">
            {m.fecha}
          </span>
        </div>
      </div>
    </article>
  );
}