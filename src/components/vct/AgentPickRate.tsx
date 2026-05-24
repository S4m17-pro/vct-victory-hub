import { useQuery } from "@tanstack/react-query";
import { api, ROLE_COLORS, type AgentPick } from "@/lib/api";
import { Sparkles } from "lucide-react";

export function AgentPickRate() {
  const { data, isLoading } = useQuery({ queryKey: ["agents"], queryFn: api.agentPickRate });

  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div>
          <h2 className="font-display text-lg font-bold">Meta: Tasa de Selección de Agentes</h2>
          <p className="text-xs text-muted-foreground">Pick rate global del torneo</p>
        </div>
        <Sparkles className="h-5 w-5 text-accent" />
      </div>

      <div className="space-y-2.5 p-5">
        {isLoading ? (
          <div className="p-6 text-center text-sm text-muted-foreground">Cargando…</div>
        ) : data?.map((a: AgentPick) => (
          <div key={a.agent} className="flex items-center gap-3">
            <div className="w-32 shrink-0">
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-bold">{a.agent}</span>
              </div>
              <span
                className="mt-0.5 inline-block rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider"
                style={{
                  color: ROLE_COLORS[a.role],
                  background: `${ROLE_COLORS[a.role]}1f`,
                  boxShadow: `inset 0 0 0 1px ${ROLE_COLORS[a.role]}40`,
                }}
              >
                {a.role}
              </span>
            </div>
            <div className="relative h-7 flex-1 overflow-hidden rounded-md bg-background">
              <div
                className="absolute inset-y-0 left-0 rounded-md transition-all"
                style={{
                  width: `${a.pickRate}%`,
                  background: `linear-gradient(90deg, ${ROLE_COLORS[a.role]}, ${ROLE_COLORS[a.role]}80)`,
                }}
              />
              <span className="absolute inset-y-0 right-2 flex items-center font-stat text-xs font-bold">
                {a.pickRate}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
