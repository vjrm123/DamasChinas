defmodule DamasChinas.Estado do
  @enforce_keys [:codigo, :host_id]
  defstruct [
    :codigo,
    :host_id,
    jugadores: [],
    modo: :clasico,
    fase: :esperando,
    turno_idx: 0,
    tablero: %{},
    ganador_id: nil
  ]

  def pasar_turno(%__MODULE__{jugadores: []} = estado), do: estado

  def pasar_turno(%__MODULE__{} = estado) do
    %{estado | turno_idx: rem(estado.turno_idx + 1, length(estado.jugadores))}
  end
end
