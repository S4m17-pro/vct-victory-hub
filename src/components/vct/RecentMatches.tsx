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
              className="h-32 animate-pulse rounded-xl border border-border bg-card/40"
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
  const e1Win = m.score_equipo_1 > m.score_equipo_2;
  const e2Win = m.score_equipo_2 > m.score_equipo_1;
  return (
    <article className="group relative overflow-hidden rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/50">
      <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
        <span className="inline-flex items-center gap-1 truncate">
          <Trophy className="h-3 w-3 text-primary" />
          <span className="truncate">{m.torneo}</span>
        </span>
        <span className="rounded bg-secondary/60 px-1.5 py-0.5 text-[10px] text-foreground">
          Fase {m.fase}
        </span>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <div
          className={[
            "flex-1 rounded-lg border px-3 py-2 text-center font-stat text-2xl font-bold tabular-nums",
            e1Win
              ? "border-primary/50 bg-primary/10 text-primary"
              : "border-border bg-secondary/30 text-muted-foreground",
          ].join(" ")}
        >
          {m.score_equipo_1}
        </div>
        <span className="text-xs font-bold text-muted-foreground">VS</span>
        <div
          className={[
            "flex-1 rounded-lg border px-3 py-2 text-center font-stat text-2xl font-bold tabular-nums",
            e2Win
              ? "border-primary/50 bg-primary/10 text-primary"
              : "border-border bg-secondary/30 text-muted-foreground",
          ].join(" ")}
        >
          {m.score_equipo_2}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <MapIcon className="h-3 w-3" /> {m.mapa}
        </span>
        <span className="inline-flex items-center gap-1">
          <Calendar className="h-3 w-3" /> {m.fecha}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3 w-3" /> {m.duracion}
        </span>
      </div>
    </article>
  );
}
