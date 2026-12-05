defmodule DamasChinas.Reglas do

  alias DamasChinas.Board

  @pasos [{-2, 0}, {2, 0}, {-1, -1}, {1, -1}, {-1, 1}, {1, 1}]
  @saltos [{-4, 0}, {4, 0}, {-2, -2}, {2, -2}, {-2, 2}, {2, 2}]

  def destinos(tablero, origen) do
    ocupadas = Map.delete(tablero, origen)

    pasos =
      for direccion <- @pasos,
          posicion = sumar(origen, direccion),
          libre?(tablero, posicion),
          do: posicion

    saltos =
      explorar([origen], ocupadas, MapSet.new([origen]))

    MapSet.union(MapSet.new(pasos), MapSet.delete(saltos, origen))
  end

  def gano?(tablero, jugador) do
    Enum.all?(Board.destino(jugador.color), fn posicion ->
      match?(%{id: id} when id == jugador.id, Map.get(tablero, posicion))
    end)
  end

  defp explorar([], _tablero, visitadas), do: visitadas

  defp explorar([posicion | pendientes], tablero, visitadas) do
    siguientes =
      for direccion <- @saltos,
          intermedia = sumar(posicion, dividir_salto(direccion)),
          destino = sumar(posicion, direccion),
          Map.has_key?(tablero, intermedia),
          libre?(tablero, destino),
          not MapSet.member?(visitadas, destino),
          do: destino

    explorar(siguientes ++ pendientes, tablero, Enum.into(siguientes, visitadas))
  end

  defp libre?(tablero, posicion),
    do: Board.casilla?(posicion) and not Map.has_key?(tablero, posicion)

  defp sumar({x, y}, {dx, dy}), do: {x + dx, y + dy}
  defp dividir_salto({dx, dy}), do: {div(dx, 2), div(dy, 2)}
end
