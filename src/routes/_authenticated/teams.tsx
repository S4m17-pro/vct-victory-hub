import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, crearEquipoApi, modificarEquipoApi, type Team } from "@/lib/api";
import { CrudView } from "@/components/vct/CrudView";

export const Route = createFileRoute("/_authenticated/teams")({
  component: TeamsPage,
});

function TeamsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["teams"], queryFn: api.teams });

  return (
    <CrudView<Team>
      title="Equipos"
      subtitle="Organizaciones registradas en el circuito"
      data={data}
      isLoading={isLoading}
      idKey="id_equipo"
      entityLabel="Equipo"
      columns={[
        { key: "id_equipo", label: "ID", className: "font-stat text-muted-foreground" },
        {
          key: "nombre",
          label: "Nombre",
          render: (r) => <span className="font-semibold">{r.nombre}</span>,
        },
        { key: "region", label: "Región" },
        { key: "coach", label: "Coach" },
      ]}
      formFields={[
        { name: "nombre", label: "Nombre", placeholder: "Sentinels" },
        { name: "region", label: "Región", placeholder: "Americas" },
        { name: "coach", label: "Coach" },
      ]}
      onSave={async (vals, isEditing) => {
        if (isEditing) {
          const id = vals.id_equipo as string;
          await modificarEquipoApi(id, {
            nombre_equipo: vals.nombre as string,
            region: vals.region as string,
            coach: vals.coach as string,
          });
          toast.success("Equipo modificado correctamente");
        } else {
          await crearEquipoApi({
            nombre_equipo: vals.nombre as string,
            region: vals.region as string,
            coach: vals.coach as string,
          });
          toast.success("Equipo creado correctamente");
        }
        await queryClient.invalidateQueries({ queryKey: ["teams"] });
      }}
    />
  );
}
