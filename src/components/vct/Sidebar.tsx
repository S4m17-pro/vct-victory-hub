import { Link, useRouterState } from "@tanstack/react-router";
import { BarChart3, Users, Shield, Trophy, LogOut, Crosshair, Swords } from "lucide-react";
import { useAuth } from "@/lib/auth";

const NAV = [
  { to: "/dashboard", label: "Analytics", icon: BarChart3 },
  { to: "/players", label: "Jugadores", icon: Users },
  { to: "/teams", label: "Equipos", icon: Shield },
  { to: "/tournaments", label: "Torneos", icon: Trophy },
  { to: "/matches", label: "Partidas", icon: Swords },
] as const;

export function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <aside className="flex h-screen w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar">
      <div className="flex items-center gap-2 px-5 py-5 border-b border-sidebar-border">
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/15 ring-1 ring-primary/40">
          <Crosshair className="h-5 w-5 text-primary" />
        </div>
        <div className="leading-tight">
          <div className="font-display text-base font-bold text-gradient-primary">VCT</div>
          <div className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Tracker</div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV.map(({ to, label, icon: Icon }) => {
          const active = pathname === to || pathname.startsWith(to + "/");
          return (
            <Link
              key={to}
              to={to}
              className={[
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-primary/15 text-primary border-l-2 border-primary"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-border/40 hover:text-sidebar-foreground",
              ].join(" ")}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-sm font-bold uppercase text-foreground">
            {user?.username?.[0] ?? "?"}
          </div>
          <div className="min-w-0 flex-1 leading-tight">
            <div className="truncate text-sm font-semibold">{user?.username}</div>
            <div className="flex items-center gap-1">
              <span
                className={[
                  "rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide",
                  user?.privilegios === "Admin"
                    ? "bg-primary/20 text-primary"
                    : "bg-accent/15 text-accent",
                ].join(" ")}
              >
                {user?.privilegios}
              </span>
            </div>
          </div>
        </div>
        <button
          onClick={logout}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-md border border-border px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:border-primary hover:text-primary"
        >
          <LogOut className="h-3.5 w-3.5" />
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
