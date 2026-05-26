import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api, type LeaderboardRow } from "@/lib/api";
import { ArrowUpDown, Trophy } from "lucide-react";

type SortKey = keyof Pick<LeaderboardRow, "total_kills" | "total_deaths" | "kdr" | "jugador" | "equipo">;

export function Leaderboard() {
  const { data, isLoading } = useQuery({ queryKey: ["leaderboard"], queryFn: api.leaderboard });
  const [sortKey, setSortKey] = useState<SortKey>("kdr");
  const [asc, setAsc] = useState(false);

  const rows = useMemo(() => {
    const r = [...(data ?? [])];
    r.sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === "number" && typeof bv === "number") return asc ? av - bv : bv - av;
      return asc ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
    });
    return r;
  }, [data, sortKey, asc]);

  const toggle = (k: SortKey) => {
    if (k === sortKey) setAsc((v) => !v);
    else {
      setSortKey(k);
      setAsc(false);
    }
  };

  const Th = ({ k, children, className = "" }: { k: SortKey; children: React.ReactNode; className?: string }) => (
    <th
      onClick={() => toggle(k)}
      className={`cursor-pointer select-none px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground ${className}`}
    >
      <span className="inline-flex items-center gap-1">
        {children}
        <ArrowUpDown className={`h-3 w-3 ${sortKey === k ? "text-primary" : "opacity-40"}`} />
      </span>
    </th>
  );

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div>
          <h2 className="font-display text-lg font-bold">Leaderboard de Jugadores</h2>
          <p className="text-xs text-muted-foreground">Top performers del torneo · ordena por columna</p>
        </div>
        <Trophy className="h-5 w-5 text-primary" />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-secondary/40">
            <tr>
              <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-muted-foreground">#</th>
              <Th k="jugador">Jugador</Th>
              <Th k="equipo">Equipo</Th>
              <Th k="total_kills" className="text-right">Kills</Th>
              <Th k="total_deaths" className="text-right">Deaths</Th>
              <Th k="kdr" className="text-right">KDR</Th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={6} className="p-8 text-center text-sm text-muted-foreground">Cargando…</td></tr>
            ) : rows.map((row, i) => {
              const mvp = row.kdr >= 1.2;
              return (
                <tr key={row.id_player} className="border-t border-border/60 transition-colors hover:bg-secondary/30">
                  <td className="px-4 py-3 font-stat text-sm text-muted-foreground">{i + 1}</td>
                  <td className="px-4 py-3 text-sm font-semibold">{row.jugador}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{row.equipo}</td>
                  <td className="px-4 py-3 text-right font-stat text-sm">{row.total_kills}</td>
                  <td className="px-4 py-3 text-right font-stat text-sm">{row.total_deaths}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <span className={`font-stat text-sm font-bold ${mvp ? "text-success" : "text-foreground"}`}>
                        {row.kdr.toFixed(2)}
                      </span>
                      {mvp && (
                        <span className="rounded bg-success/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-success ring-1 ring-success/40">
                          MVP
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
