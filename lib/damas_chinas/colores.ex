defmodule DamasChinas.Colores do


  @lista [:rojo, :azul, :verde, :amarillo, :morado, :naranja]
  @hex %{
    rojo: "#ef4444",
    azul: "#3b82f6",
    verde: "#60c431",
    amarillo: "#f59e0b",
    morado: "#9333ea",
    naranja: "#f97316"
  }

  def lista, do: @lista
  def hex(color), do: Map.get(@hex, color)
  def mapa_hex, do: @hex
end
