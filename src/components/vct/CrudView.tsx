import { useState } from "react";
import { Pencil, Plus, Trash2, Lock } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { EntityModal, type FieldDef } from "./EntityModal";
import { toast } from "sonner";

interface Column<T> {
  key: keyof T;
  label: string;
  className?: string;
  render?: (row: T) => React.ReactNode;
}

interface Props<T> {
  title: string;
  subtitle: string;
  data: T[] | undefined;
  isLoading: boolean;
  idKey: keyof T;
  columns: Column<T>[];
  formFields: FieldDef[];
  entityLabel: string;
  // 🚀 Nuevas props para inyectar las peticiones transaccionales reales desde la vista
  onSave?: (vals: Record<string, any>, isEditing: boolean) => Promise<void>;
  onDelete?: (row: T) => Promise<void>;
}

export function CrudView<T>({
  title, subtitle, data, isLoading, idKey, columns, formFields, entityLabel, onSave, onDelete,
}: Props<T>) {
  const { isAdmin } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<T | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const openCreate = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (row: T) => { setEditing(row); setModalOpen(true); };

  const handleSubmit = async (vals: Record<string, any>) => {
    // Si la vista inyectó la función de guardado real (FastAPI)
    if (onSave) {
      try {
        setSubmitting(true);
        if (editing) {
          vals[idKey as string] = editing[idKey];
        }
        await onSave(vals, !!editing);
        setModalOpen(false);
      } catch (error: any) {
        console.error("❌ Error en operación:", error);
        toast.error(error.message || "Error al sincronizar con el backend");
      } finally {
        setSubmitting(false);
      }
    } else {
      // Residuo de contingencia por si una vista no ha sido mapeada aún
      toast.warning(`${entityLabel} guardado sin persistencia real (Falta prop onSave)`);
      setModalOpen(false);
    }
  };

  const handleDelete = async (row: T) => {
    if (onDelete) {
      try {
        if (confirm(`¿Estás seguro de eliminar este registro de ${entityLabel}?`)) {
          await onDelete(row);
        }
      } catch (error: any) {
        toast.error(error.message || "No se pudo eliminar el registro");
      }
    } else {
      toast.info(`${entityLabel} eliminado (mock preliminar)`, { description: String(row[idKey]) });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-widest text-primary">Gestión</div>
          <h1 className="mt-1 font-display text-3xl font-bold">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        </div>

        {isAdmin ? (
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold uppercase tracking-wider text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-[0_0_20px_-4px_var(--primary)]"
          >
            <Plus className="h-4 w-4" />
            Añadir {entityLabel}
          </button>
        ) : (
          <button
            disabled
            className="inline-flex cursor-not-allowed items-center gap-2 rounded-md border border-border bg-muted/40 px-4 py-2.5 text-sm font-semibold uppercase tracking-wider text-muted-foreground opacity-60"
            title="Requiere rol Admin"
          >
            <Lock className="h-4 w-4" />
            Solo lectura
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-secondary/40">
              <tr>
                {columns.map((c) => (
                  <th key={String(c.key)} className={`px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-muted-foreground ${c.className ?? ""}`}>
                    {c.label}
                  </th>
                ))}
                {isAdmin && <th className="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={columns.length + (isAdmin ? 1 : 0)} className="p-8 text-center text-sm text-muted-foreground">Cargando…</td></tr>
              ) : data?.length === 0 ? (
                <tr><td colSpan={columns.length + (isAdmin ? 1 : 0)} className="p-8 text-center text-sm text-muted-foreground">No hay registros cargados.</td></tr>
              ) : (
                data?.map((row) => (
                  <tr key={String(row[idKey])} className="border-t border-border/60 transition-colors hover:bg-secondary/30">
                    {columns.map((c) => (
                      <td key={String(c.key)} className={`px-4 py-3 text-sm ${c.className ?? ""}`}>
                        {c.render ? c.render(row) : String(row[c.key] ?? "")}
                      </td>
                    ))}
                    {isAdmin && (
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1">
                          <button
                            onClick={() => openEdit(row)}
                            className="rounded p-1.5 text-muted-foreground hover:bg-accent/15 hover:text-accent"
                            title="Editar"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(row)}
                            className="rounded p-1.5 text-muted-foreground hover:bg-primary/15 hover:text-primary"
                            title="Eliminar"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <EntityModal
        open={modalOpen}
        title={editing ? `Editar ${entityLabel}` : `Nuevo ${entityLabel}`}
        fields={formFields}
        initial={editing ?? undefined}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
      />
    </div>
  );
}