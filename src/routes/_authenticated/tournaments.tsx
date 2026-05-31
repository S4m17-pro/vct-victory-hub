import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  api,
  crearTorneoApi,
  modificarTorneoApi,
  eliminarTorneoApi,
  type Tournament,
} from "@/lib/api";
import { CrudView } from "@/components/vct/CrudView";

export const Route = createFileRoute("/_authenticated/tournaments")({
  component: TournamentsPage,
});

function TournamentsPage() {
  const queryClient = useQueryClient();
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
        {
          key: "nombre",
          label: "Nombre",
          render: (r) => <span className="font-semibold">{r.nombre}</span>,
        },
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
          nombre_torneo: vals.nombre as string,
          region: vals.region as string,
          fecha_inicio: `${vals.anio || new Date().getFullYear()}-01-01`,
          fecha_fin: `${vals.anio || new Date().getFullYear()}-12-31`,
          ubicacion: "Desconocida",
          premio_total: 0,
        };

        if (isEditing) {
          const id = vals.id_torneo as string;
          await modificarTorneoApi(id, payload);
          toast.success("Torneo modificado correctamente");
        } else {
          await crearTorneoApi(payload);
          toast.success("Torneo creado correctamente");
        }
        await queryClient.invalidateQueries({ queryKey: ["tournaments"] });
      }}
      onDelete={async (row) => {
        await eliminarTorneoApi(row.id_torneo);
        toast.success("Torneo eliminado correctamente");
        await queryClient.invalidateQueries({ queryKey: ["tournaments"] });
      }}
    />
  );
}
