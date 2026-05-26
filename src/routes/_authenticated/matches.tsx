import { useMemo, useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, X, Lock, Trophy } from "lucide-react";
import { toast } from "sonner";
import {
  crearPartida,
  getRecuentoPartidas,
  getTournaments,
  getTeams, // 👈 Añadido
  type PartidaCreate,
  ApiError,
} from "@/lib/api";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/matches")({
  component: MatchesPage,
});

function MatchesPage() {
  const { isAdmin } = useAuth();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [faseFilter, setFaseFilter] = useState<string>("");
  const [modalOpen, setModalOpen] = useState(false);

  const { data: partidas, isLoading } = useQuery({
    queryKey: ["partidas", "recuento"],
    queryFn: () => getRecuentoPartidas(),
  });

  const { data: tournaments } = useQuery({
    queryKey: ["tournaments"],
    queryFn: getTournaments,
  });

  // Cargar los equipos para pasárselos al modal de inserción
  const { data: teams } = useQuery({
    queryKey: ["teams"],
    queryFn: getTeams,
  });

  const filtered = useMemo(() => {
    const list = partidas ?? [];
    return list.filter((p) => {
      const matchSearch =
        !search || p.torneo.toLowerCase().includes(search.toLowerCase());
      const matchFase = !faseFilter || String(p.fase) === faseFilter;
      return matchSearch && matchFase;
    });
  }, [partidas, search, faseFilter]);

  const fases = useMemo(
    () =>
      Array.from(new Set((partidas ?? []).map((p) => p.fase))).sort(
        (a, b) => a - b,
      ),
    [partidas],
  );

  const mutation = useMutation({
    mutationFn: (p: PartidaCreate) => crearPartida(p),
    onSuccess: () => {
      toast.success("Partida registrada correctamente en las tablas físicas");
      qc.invalidateQueries({ queryKey: ["partidas"] });
      setModalOpen(false);
    },
    onError: (err) => {
      if (err instanceof ApiError && err.status === 403) return;
      toast.error("No se pudo registrar la partida");
    },
  });

  return (
    <div className="space-y-8">
      <header className="flex items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-widest text-primary">
            Gestión Relacional
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold">Partidas</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Historial completo extraído de la vista oficial del VCT cruzando partido_equipo.
          </p>
        </div>

        {isAdmin ? (
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold uppercase tracking-wider text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-[0_0_20px_-4px_var(--primary)]"
          >
            <Plus className="h-4 w-4" />
            Añadir Partida
          </button>
        ) : (
          <button
            disabled
            className="inline-flex cursor-not-allowed items-center gap-2 rounded-md border border-border bg-muted/40 px-4 py-2.5 text-sm font-semibold uppercase tracking-wider text-muted-foreground opacity-60"
          >
            <Lock className="h-4 w-4" /> Solo lectura
          </button>
        )}
      </header>

      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por torneo…"
            className="w-full rounded-md border border-border bg-input/40 py-2 pl-9 pr-3 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <select
          value={faseFilter}
          onChange={(e) => setFaseFilter(e.target.value)}
          className="rounded-md border border-border bg-input/40 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">Todas las fases</option>
          {fases.map((f) => (
            <option key={f} value={f}>
              Fase {f}
            </option>
          ))}
        </select>
      </div>

      {/* Tabla */}
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/40">
              <tr className="text-left text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Torneo</th>
                <th className="px-4 py-3">Fase</th>
                <th className="px-4 py-3">Mapa</th>
                <th className="px-4 py-3 text-center">Enfrentamiento (Ganador)</th>
                <th className="px-4 py-3 text-center">Score</th>
                <th className="px-4 py-3">Duración</th>
                <th className="px-4 py-3">Fecha</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-muted-foreground">
                    Cargando partidas…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-muted-foreground">
                    Sin resultados.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr
                    key={p.id_partida}
                    className="border-t border-border/60 transition-colors hover:bg-secondary/30"
                  >
                    <td className="px-4 py-3 font-stat text-xs text-muted-foreground">
                      {p.id_partida}
                    </td>
                    <td className="px-4 py-3 font-semibold">{p.torneo}</td>
                    <td className="px-4 py-3 font-stat">Fase {p.fase}</td>
                    <td className="px-4 py-3 text-destructive font-medium">{p.mapa}</td>

                    {/* ENFRENTAMIENTO DINÁMICO */}
                    <td className="px-4 py-3 text-center">
                      <div className="inline-flex items-center gap-2 bg-background/60 px-3 py-1 rounded-full border border-border">
                        <span className={p.equipo_1 === p.ganador ? "text-green-400 font-bold" : "text-muted-foreground"}>
                          {p.equipo_1} {p.equipo_1 === p.ganador && "👑"}
                        </span>
                        <span className="text-xs text-muted-foreground/40">vs</span>
                        <span className={p.equipo_2 === p.ganador ? "text-green-400 font-bold" : "text-muted-foreground"}>
                          {p.equipo_2} {p.equipo_2 === p.ganador && "👑"}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-3 text-center font-stat tabular-nums">
                      <span className={p.equipo_1 === p.ganador ? "font-bold text-green-400" : "text-muted-foreground"}>
                        {p.score_equipo_1}
                      </span>
                      <span className="mx-1 text-muted-foreground/40">:</span>
                      <span className={p.equipo_2 === p.ganador ? "font-bold text-green-400" : "text-muted-foreground"}>
                        {p.score_equipo_2}
                      </span>
                    </td>

                    <td className="px-4 py-3 font-stat text-muted-foreground">{p.duracion}</td>
                    <td className="px-4 py-3 text-muted-foreground">{p.fecha}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <CreatePartidaModal
          tournaments={tournaments ?? []}
          teams={teams ?? []} // 👈 Pasamos los equipos cargados
          submitting={mutation.isPending}
          onClose={() => setModalOpen(false)}
          onSubmit={(p) => mutation.mutate(p)}
        />
      )}
    </div>
  );
}

function CreatePartidaModal({
  tournaments,
  teams,
  submitting,
  onClose,
  onSubmit,
}: {
  tournaments: { id_torneo: string; nombre: string }[];
  teams: { id_equipo: string; nombre: string }[];
  submitting: boolean;
  onClose: () => void;
  onSubmit: (p: PartidaCreate) => void;
}) {
  const [form, setForm] = useState<PartidaCreate>({
    id_partida: "",
    fecha: "",
    fase: 1,
    id_torneofk: tournaments[0]?.id_torneo ?? "",
    id_equipo1: teams[0]?.id_equipo ?? "",   // 👈 Campo Inicializado
    id_equipo2: teams[1]?.id_equipo ?? "",   // 👈 Campo Inicializado
    id_equipo_ganador: teams[0]?.id_equipo ?? "", // 👈 Campo Inicializado
  });

  // Sincronizar el dropdown del ganador si el usuario cambia los equipos locales o visitantes
  useEffect(() => {
    setForm(prev => ({ ...prev, id_equipo_ganador: prev.id_equipo1 }));
  }, [form.id_equipo1, form.id_equipo2]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl border border-border bg-card shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h3 className="font-display text-lg font-bold flex items-center gap-2">
            <Trophy className="h-5 w-5 text-primary" /> Registrar encuentro completo
          </h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!form.id_torneofk) {
              toast.error("Selecciona un torneo");
              return;
            }
            if (form.id_equipo1 === form.id_equipo2) {
              toast.error("¡Eche! Un equipo no puede jugar contra sí mismo");
              return;
            }
            onSubmit(form);
          }}
          className="space-y-4 p-5"
        >
          <Field label="ID de Partida">
            <input
              required
              value={form.id_partida}
              onChange={(e) => setForm({ ...form, id_partida: e.target.value })}
              placeholder="P001"
              className="w-full rounded-md border border-border bg-input/40 px-3 py-2 text-sm focus:border-primary focus:outline-none"
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Fecha">
              <input
                required
                type="date"
                value={form.fecha}
                onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                className="w-full rounded-md border border-border bg-input/40 px-3 py-2 text-sm focus:border-primary focus:outline-none"
              />
            </Field>

            <Field label="Fase">
              <input
                required
                type="number"
                min={1}
                value={form.fase}
                onChange={(e) => setForm({ ...form, fase: Number(e.target.value) })}
                className="w-full rounded-md border border-border bg-input/40 px-3 py-2 text-sm focus:border-primary focus:outline-none"
              />
            </Field>
          </div>

          <Field label="Torneo">
            <select
              required
              value={form.id_torneofk}
              onChange={(e) => setForm({ ...form, id_torneofk: e.target.value })}
              className="w-full rounded-md border border-border bg-input/40 px-3 py-2 text-sm focus:border-primary focus:outline-none"
            >
              <option value="" disabled>Selecciona un torneo…</option>
              {tournaments.map((t) => (
                <option key={t.id_torneo} value={t.id_torneo}>
                  {t.id_torneo} — {t.nombre}
                </option>
              ))}
            </select>
          </Field>

          {/* CRUCE RELACIONAL DE EQUIPOS */}
          <div className="grid grid-cols-2 gap-3 border-t border-border pt-3">
            <Field label="Equipo Local (E1)">
              <select
                required
                value={form.id_equipo1}
                onChange={(e) => setForm({ ...form, id_equipo1: e.target.value })}
                className="w-full rounded-md border border-border bg-input/40 px-3 py-2 text-sm focus:border-primary focus:outline-none"
              >
                {teams.map((t) => (
                  <option key={t.id_equipo} value={t.id_equipo}>{t.nombre}</option>
                ))}
              </select>
            </Field>

            <Field label="Equipo Visitante (E2)">
              <select
                required
                value={form.id_equipo2}
                onChange={(e) => setForm({ ...form, id_equipo2: e.target.value })}
                className="w-full rounded-md border border-border bg-input/40 px-3 py-2 text-sm focus:border-primary focus:outline-none"
              >
                {teams.map((t) => (
                  <option key={t.id_equipo} value={t.id_equipo}>{t.nombre}</option>
                ))}
              </select>
            </Field>
          </div>

          {/* SELECTOR DEL INDICADOR_VICTORIA */}
          <div className="bg-secondary/40 p-3 rounded-lg border border-border">
            <Field label="👑 Indicador de Victoria (Ganador)">
              <select
                required
                value={form.id_equipo_ganador}
                onChange={(e) => setForm({ ...form, id_equipo_ganador: e.target.value })}
                className="w-full rounded-md border border-primary bg-background px-3 py-2 text-sm text-green-400 font-bold focus:outline-none"
              >
                <option value={form.id_equipo1}>
                  {teams.find(t => t.id_equipo === form.id_equipo1)?.nombre || "Equipo Local"}
                </option>
                <option value={form.id_equipo2}>
                  {teams.find(t => t.id_equipo === form.id_equipo2)?.nombre || "Equipo Visitante"}
                </option>
              </select>
            </Field>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-border px-4 py-2 text-sm hover:bg-secondary"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-primary px-4 py-2 text-sm font-semibold uppercase tracking-wider text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
            >
              {submitting ? "Guardando…" : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
        {label}
      </label>
      {children}
    </div>
  );
}