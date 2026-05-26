import { createFileRoute } from "@tanstack/react-router";
import { Leaderboard } from "@/components/vct/Leaderboard";
import { MapStats } from "@/components/vct/MapStats";
import { PlayerWeapons } from "@/components/vct/PlayerWeapons";
import { AgentPickRate } from "@/components/vct/AgentPickRate";
import { RecentMatches } from "@/components/vct/RecentMatches";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: DashboardPage,
});

function DashboardPage() {
  return (
    <div className="space-y-8">
      <header>
        <div className="text-xs font-semibold uppercase tracking-widest text-primary">Analytics</div>
        <h1 className="mt-1 font-display text-3xl font-bold">Valorant Tracker Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Estadísticas en tiempo real del Valorant Champions Tour.
        </p>
      </header>

      <Leaderboard />

      <RecentMatches />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <MapStats />
        <PlayerWeapons />
      </div>

      <AgentPickRate />
    </div>
  );
}
