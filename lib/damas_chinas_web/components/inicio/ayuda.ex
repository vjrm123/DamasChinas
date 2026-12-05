defmodule DamasChinasWeb.Inicio.Ayuda do
  @moduledoc """
  reglas del juego
  """
  use DamasChinasWeb, :html

  @reglas [
    "Cada jugador empieza con sus 10 fichas en una punta de la estrella.",
    "En tu turno mueves una sola ficha a una casilla vecina que esté libre.",
    "También puedes saltar sobre una ficha (tuya o de otro) si la casilla de atrás está libre.",
    "Puedes encadenar varios saltos seguidos en el mismo turno.",
    "Gana quien primero llene la punta opuesta con todas sus fichas."
  ]

  def ayuda(assigns) do
    assigns = assign(assigns, :reglas, Enum.with_index(@reglas, 1))

    ~H"""
    <div
      id="inicio-ayuda"
      class="fixed inset-0 z-50 grid animate-[emerger_300ms_ease-out_both] place-items-center bg-black/55 p-4 backdrop-blur-sm"
      phx-window-keydown="cerrar_ayuda"
      phx-key="Escape"
    >
      <div
        class={[
          vidrio(false),
          "max-h-[92vh] w-full max-w-lg animate-emerger overflow-y-auto rounded-3xl p-6"
        ]}
        role="dialog"
        aria-modal="true"
        aria-labelledby="inicio-ayuda-titulo"
        phx-click-away="cerrar_ayuda"
      >
        <div class="mb-4 flex items-center justify-between gap-4">
          <h2 id="inicio-ayuda-titulo" class="font-display text-2xl font-extrabold">Cómo jugar</h2>

          <button type="button" phx-click="cerrar_ayuda" aria-label="Cerrar" class={boton_icono()}>
            <.icon name="hero-x-mark" class="size-5" />
          </button>
        </div>

        <ol class="space-y-3 text-sm leading-relaxed text-white/85">
          <li
            :for={{texto, n} <- @reglas}
            class="flex animate-deslizar gap-3"
            style={"animation-delay: #{100 + n * 70}ms"}
          >
            <span class="grid size-6 shrink-0 place-items-center rounded-full bg-limon-500 text-xs font-extrabold">
              {n}
            </span>
             <span>{texto}</span>
          </li>
        </ol>
      </div>
    </div>
    """
  end
end
