import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { api, type Team } from "@/lib/api";
import { CrudView } from "@/components/vct/CrudView";

export const Route = createFileRoute("/_authenticated/teams")({
  component: TeamsPage,
});

function TeamsPage() {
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
        { key: "nombre", label: "Nombre", render: (r) => <span className="font-semibold">{r.nombre}</span> },
        { key: "region", label: "Región" },
        { key: "coach", label: "Coach" },
      ]}
      formFields={[
        { name: "nombre", label: "Nombre", placeholder: "Sentinels" },
        { name: "region", label: "Región", placeholder: "Americas" },
        { name: "coach", label: "Coach" },
      ]}
    />
  );
}
