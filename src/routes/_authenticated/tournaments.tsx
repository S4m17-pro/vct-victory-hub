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
    />
  );
}
