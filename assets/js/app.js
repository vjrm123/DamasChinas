import "phoenix_html"
import {Socket} from "phoenix"
import {LiveSocket} from "phoenix_live_view"
import topbar from "../vendor/topbar"

const csrfToken = document.querySelector("meta[name='csrf-token']").getAttribute("content")


let Hooks = {}

Hooks.JugadorSession = {
  mounted() {
    this.handleEvent("set_jugador", ({token, codigo}) => {
      sessionStorage.setItem(`damas_jugador_${codigo}`, token)
    })
    this.restaurarJugador()
  },
  reconnected() {
    this.restaurarJugador()
  },
  restaurarJugador() {
    const codigo = this.el.dataset.codigo
    const token = codigo && sessionStorage.getItem(`damas_jugador_${codigo}`)
    if (token) this.pushEvent("restore_jugador", {token})
  }
}


Hooks.EscalarLienzo = {
  mounted() {
    this.ajustar = () => {
      const w = this.el.offsetWidth
      const h = this.el.offsetHeight
      if (!w || !h) return
      const vw = window.innerWidth
      const vh = window.innerHeight
      const s = Math.min(vw / w, vh / h)
      document.documentElement.style.setProperty("--inicio-s", s.toFixed(4))
    }
    this.onResize = () => requestAnimationFrame(this.ajustar)
    window.addEventListener("resize", this.onResize)
    this.ajustar()
  },
  updated() { this.ajustar() },
  destroyed() {
    window.removeEventListener("resize", this.onResize)
    document.documentElement.style.removeProperty("--inicio-s")
  }
}

const menosMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches


Hooks.TableroAnimado = {
  mounted() {
    this.foto = this.tomarFoto()
    this.observador = new MutationObserver(() => {
      if (this.pendiente) return
      this.pendiente = requestAnimationFrame(() => {
        this.pendiente = null
        this.revisar()
      })
    })
    this.observador.observe(this.el, {subtree: true, attributes: true, attributeFilter: ["data-ficha"]})
  },
  destroyed() {
    this.observador?.disconnect()
    if (this.pendiente) cancelAnimationFrame(this.pendiente)
  },
  tomarFoto() {
    const foto = new Map()
    this.el.querySelectorAll(".tablero-casilla").forEach(c => foto.set(c.id, c.dataset.ficha || ""))
    return foto
  },
  revisar() {
    const nueva = this.tomarFoto()
    const salieron = []
    const llegaron = []
    nueva.forEach((ficha, id) => {
      const antes = this.foto.get(id) || ""
      if (antes && !ficha) salieron.push({id, ficha: antes})
      if (ficha && !antes) llegaron.push({id, ficha})
    })
    this.foto = nueva

    if (salieron.length === 1 && llegaron.length === 1 && salieron[0].ficha === llegaron[0].ficha) {
      this.animar(document.getElementById(salieron[0].id), document.getElementById(llegaron[0].id))
    }
  },
  animar(origen, destino) {
    if (!origen || !destino || menosMovimiento()) return

    const a = origen.getBoundingClientRect()
    const b = destino.getBoundingClientRect()
    const dx = b.left - a.left
    const dy = b.top - a.top
    const distancia = Math.hypot(dx, dy)
    const altura = Math.min(90, 24 + distancia * 0.3)
    const duracion = Math.min(720, 280 + distancia * 1.3)

    const viajera = document.createElement("div")
    viajera.className = "ficha-viajera tablero-ficha"
    viajera.style.setProperty("--casilla-color", destino.style.getPropertyValue("--casilla-color"))
    Object.assign(viajera.style, {
      position: "fixed",
      left: `${a.left}px`,
      top: `${a.top}px`,
      width: `${a.width}px`,
      height: `${a.height}px`
    })
    document.body.appendChild(viajera)
    destino.style.opacity = "0"

    const terminar = () => {
      viajera.remove()
      destino.style.opacity = ""
      destino.animate(
        [{scale: "1.35"}, {scale: "0.88"}, {scale: "1"}],
        {duration: 420, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)"}
      )
    }

    const vuelo = viajera.animate([
      {transform: "translate(0, 0) scale(1)"},
      {transform: `translate(${dx / 2}px, ${dy / 2 - altura}px) scale(1.35)`, offset: 0.5},
      {transform: `translate(${dx}px, ${dy}px) scale(1)`}
    ], {duration: duracion, easing: "cubic-bezier(0.45, 0, 0.25, 1)"})

    vuelo.onfinish = terminar
    vuelo.oncancel = terminar
  }
}

Hooks.CopiarCodigo = {
  mounted() {
    this.el.addEventListener("click", async () => {
      const codigo = this.el.dataset.codigo
      try {
        await navigator.clipboard.writeText(codigo)
      } catch (_e) {
        
        const campo = document.createElement("textarea")
        campo.value = codigo
        campo.style.position = "fixed"
        campo.style.opacity = "0"
        document.body.appendChild(campo)
        campo.select()
        document.execCommand("copy")
        campo.remove()
      }
      this.el.setAttribute("data-copiado", "")
      clearTimeout(this.temporizador)
      this.temporizador = setTimeout(() => this.el.removeAttribute("data-copiado"), 1600)
    })
  },
  destroyed() { clearTimeout(this.temporizador) }
}

let liveSocket = new LiveSocket("/live", Socket, {
  longPollFallbackMs: 2500,
  params: {_csrf_token: csrfToken},
  hooks: Hooks
})

topbar.config({barColors: {0: "#a78bfa", 0.5: "#67e8f9", 1: "#b6f18e"}, shadowColor: "rgba(0, 0, 0, .3)"})

window.addEventListener("phx:page-loading-start", info => {
  topbar.show(300)
  if (info.detail?.kind === "redirect") {
    document.querySelectorAll(".page-emerge").forEach(el => {
      el.style.animation = "page-retreat 0.35s cubic-bezier(0.64,0,0.78,0) forwards"
    })
  }
})
window.addEventListener("phx:page-loading-stop", _info => topbar.hide())

document.addEventListener("click", e => {
  const btn = e.target.closest("#inicio-modo-crear, #inicio-modo-unirse, #inicio-volver")
  if (btn) {
    document.querySelectorAll(".page-emerge").forEach(el => {
      el.style.animation = "page-retreat 0.28s cubic-bezier(0.64,0,0.78,0) forwards"
    })
  }
})

liveSocket.connect()
window.liveSocket = liveSocket
