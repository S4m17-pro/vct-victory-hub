import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, type Player } from "@/lib/api";
import { CrudView } from "@/components/vct/CrudView";

export const Route = createFileRoute("/_authenticated/players")({
  component: PlayersPage,
});

function PlayersPage() {
  const queryClient = useQueryClient();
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
        { name: "agente", label: "Agente principal", placeholder: "Jett" },
        {
          name: "id_equipo",
          label: "Equipo",
          type: "select",
          options: teams?.map((t) => ({ value: t.id_equipo, label: `${t.nombre} (${t.id_equipo})` })) ?? [],
        },
      ]}
      onSave={async (vals, isEditing) => {
        if (isEditing) {
          const id = vals.id_player || vals.Id_Player || vals.id;
          const response = await fetch(`http://localhost:8000/jugadores/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              Id_Player: vals.nickname || vals.id_player || vals.Id_Player || vals.id,
              Nombre: vals.nombre || vals.Nombre,
              Pais: vals.pais || vals.Pais,
              Agente: vals.agente || vals.Agente,
              Id_Equipo: vals.id_equipo || vals.Id_Equipo,
            }),
          });
          if (!response.ok) throw new Error("Error al modificar jugador");
          toast.success("Jugador modificado correctamente");
        } else {
          const response = await fetch("http://localhost:8000/jugadores", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              Id_Player: vals.nickname || vals.id_player || vals.Id_Player || vals.id,
              Nombre: vals.nombre || vals.Nombre,
              Pais: vals.pais || vals.Pais,
              Agente: vals.agente || vals.Agente,
              Id_Equipo: vals.id_equipo || vals.Id_Equipo,
            }),
          });
          if (!response.ok) throw new Error("Error al insertar jugador en PostgreSQL");
          toast.success("Jugador creado en PostgreSQL");
        }
        await queryClient.invalidateQueries({ queryKey: ["players"] });
      }}
      onDelete={async (row) => {
        const id = row.id_player || row.Id_Player || row.id;
        const response = await fetch(`http://localhost:8000/jugadores/${id}`, {
          method: "DELETE",
        });
        if (!response.ok) throw new Error("Error al eliminar jugador");
        toast.success("Jugador eliminado correctamente");
        await queryClient.invalidateQueries({ queryKey: ["players"] });
      }}
    />
  );
}
