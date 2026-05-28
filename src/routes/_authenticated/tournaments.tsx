import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { api, type Tournament } from "@/lib/api";
import { CrudView } from "@/components/vct/CrudView";

export const Route = createFileRoute("/_authenticated/tournaments")({
  component: TournamentsPage,
});

function TournamentsPage() {
  const { data, isLoading } = useQuery({ queryKey: ["tournaments"], queryFn: api.tournaments });

  return (
    <CrudView<Tournament>
      title="Torneos"
      subtitle="Calendario oficial del VCT"
      data={data}
      isLoading={isLoading}
      idKey="id_torneo"
      entityLabel="Torneo"
      columns={[
        { key: "id_torneo", label: "ID", className: "font-stat text-muted-foreground" },
        { key: "nombre", label: "Nombre", render: (r) => <span className="font-semibold">{r.nombre}</span> },
        { key: "anio", label: "Año", className: "font-stat" },
        { key: "region", label: "Región" },
      ]}
      formFields={[
        { name: "nombre", label: "Nombre", placeholder: "VCT Champions" },
        { name: "anio", label: "Año", type: "number", placeholder: "2025" },
        { name: "region", label: "Región", placeholder: "Global" },
      ]}
      onSave={async (vals, isEditing) => {
        const payload = {
          nombre_torneo: vals.nombre,
          region: vals.region,
          fecha_inicio: `${vals.anio || new Date().getFullYear()}-01-01`,
          fecha_fin: `${vals.anio || new Date().getFullYear()}-12-31`,
          ubicacion: "Desconocida",
          premio_total: 0
        };
        
        if (isEditing) {
          const id = vals.id_torneo || vals.id;
          const response = await fetch(`http://localhost:8000/torneos/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          if (!response.ok) throw new Error("Error al modificar torneo");
          toast.success("Torneo modificado correctamente");
        } else {
          const response = await fetch("http://localhost:8000/torneos", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          if (!response.ok) throw new Error("Error al crear torneo");
          toast.success("Torneo creado correctamente");
        }
        await queryClient.invalidateQueries({ queryKey: ["tournaments"] });
      }}
      onDelete={async (row) => {
        const id = row.id_torneo || row.id;
        const response = await fetch(`http://localhost:8000/torneos/${id}`, {
          method: "DELETE",
        });
        if (!response.ok) throw new Error("Error al eliminar torneo");
        toast.success("Torneo eliminado correctamente");
        await queryClient.invalidateQueries({ queryKey: ["tournaments"] });
      }}
    />
  );
}
