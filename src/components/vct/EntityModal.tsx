import { useEffect, useState } from "react";
import { X } from "lucide-react";

export interface FieldDef {
  name: string;
  label: string;
  type?: "text" | "number" | "select";
  placeholder?: string;
  options?: { value: string | number; label: string }[];
}

interface Props<T> {
  open: boolean;
  title: string;
  fields: FieldDef[];
  initial?: Partial<T>;
  onClose: () => void;
  onSubmit: (values: Record<string, string | number>) => void;
}

export function EntityModal<T>({ open, title, fields, initial, onClose, onSubmit }: Props<T>) {
  const [values, setValues] = useState<Record<string, string | number>>({});

  useEffect(() => {
    if (open) {
      const v: Record<string, string | number> = {};
      fields.forEach((f) => {
        v[f.name] = (initial as Record<string, string | number> | undefined)?.[f.name] ?? "";
      });
      setValues(v);
    }
  }, [open, initial, fields]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl border border-border bg-card shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h3 className="font-display text-lg font-bold">{title}</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit(values);
          }}
          className="space-y-4 p-5"
        >
          {fields.map((f) => (
            <div key={f.name}>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {f.label}
              </label>
              {f.type === "select" ? (
                <select
                  value={values[f.name] ?? ""}
                  onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
                  required
                  className="w-full rounded-md border border-border bg-input/40 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="" disabled>Selecciona…</option>
                  {f.options?.map((o) => (
                    <option key={String(o.value)} value={o.value}>{o.label}</option>
                  ))}
                </select>
              ) : (
                <input
                  type={f.type ?? "text"}
                  value={values[f.name] ?? ""}
                  placeholder={f.placeholder}
                  onChange={(e) =>
                    setValues((v) => ({
                      ...v,
                      [f.name]: f.type === "number" ? Number(e.target.value) : e.target.value,
                    }))
                  }
                  required
                  className="w-full rounded-md border border-border bg-input/40 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              )}
            </div>
          ))}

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
              className="rounded-md bg-primary px-4 py-2 text-sm font-semibold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
            >
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
