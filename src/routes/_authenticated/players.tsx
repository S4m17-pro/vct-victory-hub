import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { api, type Player } from "@/lib/api";
import { CrudView } from "@/components/vct/CrudView";

export const Route = createFileRoute("/_authenticated/players")({
  component: PlayersPage,
});

function PlayersPage() {
  const { data, isLoading } = useQuery({ queryKey: ["players"], queryFn: api.players });
  const { data: teams } = useQuery({ queryKey: ["teams"], queryFn: api.teams });

  return (
    <CrudView<Player>
      title="Jugadores"
      subtitle="Roster global del VCT"
      data={data}
      isLoading={isLoading}
      idKey="id_player"
      entityLabel="Jugador"
      columns={[
        { key: "id_player", label: "ID", className: "font-stat text-muted-foreground" },
        { key: "nickname", label: "Nickname", render: (r) => <span className="font-semibold">{r.nickname}</span> },
        { key: "nombre", label: "Nombre" },
        { key: "pais", label: "País" },
        {
          key: "id_equipo",
          label: "Equipo",
          render: (r) => teams?.find((t) => t.id_equipo === r.id_equipo)?.nombre ?? r.id_equipo,
        },
      ]}
      formFields={[
        { name: "nickname", label: "Nickname", placeholder: "TenZ" },
        { name: "nombre", label: "Nombre completo" },
        { name: "pais", label: "País (ISO)", placeholder: "CA" },
        { name: "id_equipo", label: "ID Equipo", placeholder: "E01" },
      ]}
    />
  );
}
