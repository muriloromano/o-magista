import { useEffect, useRef } from "react"

/** Comportamento comum das janelas: Esc fecha só a de cima, foco preso dentro e página parada atrás. */
export function useJanela(onFechar: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  const fechar = useRef(onFechar)
  fechar.current = onFechar
  useEffect(() => {
    const antes = document.activeElement as HTMLElement | null
    const rolagem = document.body.style.overflow
    document.body.style.overflow = "hidden"
    ref.current?.focus({ preventScroll: true })
    const tecla = (ev: KeyboardEvent) => {
      const janelas = document.querySelectorAll('[role="dialog"]')
      if (janelas[janelas.length - 1] !== ref.current) return
      if (ev.key === "Escape") {
        ev.stopImmediatePropagation()
        fechar.current()
      }
      if (ev.key !== "Tab") return
      const focos = [...ref.current!.querySelectorAll<HTMLElement>("a[href],button:not(:disabled),input,[tabindex='0']")].filter((e) => e.offsetParent)
      const alvo = ev.shiftKey ? focos[0] : focos[focos.length - 1]
      if (document.activeElement === alvo || (ev.shiftKey && document.activeElement === ref.current)) {
        ev.preventDefault()
        ;(ev.shiftKey ? focos[focos.length - 1] : focos[0])?.focus()
      }
    }
    document.addEventListener("keydown", tecla)
    return () => {
      document.removeEventListener("keydown", tecla)
      document.body.style.overflow = rolagem
      antes?.focus?.({ preventScroll: true })
    }
  }, [])
  return ref
}
