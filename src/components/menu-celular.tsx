import { useEffect, useRef, useState, type ReactNode } from "react"

const LINKS = [
  { nome: "Loja", href: "#primeira-edicao" },
  { nome: "Gato Preto", href: "#gato" },
  { nome: "Manifesto", href: "#manifesto" },
  { nome: "Contato", href: "#contato" },
]

/** Navegação do celular: barra que aparece depois do hero e menu em tela cheia. No computador não aparece. */
export function MenuCelular({ logo, loja }: { logo: ReactNode; loja?: { nome: string; url: string } }) {
  const [aberto, setAberto] = useState(false)
  const [passouHero, setPassouHero] = useState(false)
  const botao = useRef<HTMLButtonElement>(null)
  const painel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ver = () => setPassouHero(window.scrollY > window.innerHeight * 0.75)
    ver()
    window.addEventListener("scroll", ver, { passive: true })
    return () => window.removeEventListener("scroll", ver)
  }, [])

  useEffect(() => {
    if (!aberto) return
    const gatilho = botao.current
    const largo = window.matchMedia("(min-width: 768px)")
    const fecharSeLargo = () => largo.matches && setAberto(false)
    const tecla = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") return setAberto(false)
      if (ev.key !== "Tab" || !painel.current) return
      const focos = [...painel.current.querySelectorAll<HTMLElement>("a,button")]
      const alvo = ev.shiftKey ? focos[0] : focos[focos.length - 1]
      if (document.activeElement === alvo) {
        ev.preventDefault()
        ;(ev.shiftKey ? focos[focos.length - 1] : focos[0]).focus()
      }
    }
    document.body.style.overflow = "hidden"
    painel.current?.querySelector<HTMLElement>("button")?.focus()
    document.addEventListener("keydown", tecla)
    largo.addEventListener("change", fecharSeLargo)
    return () => {
      document.body.style.overflow = ""
      document.removeEventListener("keydown", tecla)
      largo.removeEventListener("change", fecharSeLargo)
      gatilho?.focus({ preventScroll: true })
    }
  }, [aberto])

  return (
    <div className="md:hidden">
      <div
        className={
          "fixed inset-x-0 top-0 z-30 border-b border-osso/10 bg-breu/90 pt-[env(safe-area-inset-top)] backdrop-blur-md transition duration-300 " +
          (passouHero ? "" : "invisible -translate-y-full")
        }
      >
        <a href="#" aria-label="O Magista, voltar ao início" className="flex h-15 w-fit items-center px-5">
          {logo}
        </a>
      </div>

      {/* mix-blend-difference mantém o botão visível nos dois temas do hero */}
      <button
        ref={botao}
        type="button"
        onClick={() => setAberto(true)}
        aria-label="Abrir menu"
        aria-haspopup="dialog"
        aria-expanded={aberto}
        className="fixed right-3 top-[calc(env(safe-area-inset-top)+.5rem)] z-40 grid h-11 w-11 place-items-center text-white mix-blend-difference"
      >
        <span className="grid gap-[7px] text-black invert" aria-hidden="true">
          <span className="block h-[1.5px] w-6 bg-current" />
          <span className="ml-auto block h-[1.5px] w-4 bg-current" />
        </span>
      </button>

      {aberto && (
        <div
          ref={painel}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="menu-entra fixed inset-0 z-50 flex flex-col overflow-y-auto overscroll-contain bg-breu px-5 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] pt-[env(safe-area-inset-top)]"
        >
          <div className="flex h-15 shrink-0 items-center justify-between">
            {logo}
            <button type="button" onClick={() => setAberto(false)} aria-label="Fechar menu" className="-mr-2 grid h-11 w-11 place-items-center text-3xl font-light leading-none">
              ×
            </button>
          </div>
          <nav aria-label="Menu" className="my-auto py-8">
            <ul>
              {LINKS.map((l, i) => (
                <li key={l.href} className="menu-item border-b border-osso/10" style={{ animationDelay: `${80 + i * 55}ms` }}>
                  <a href={l.href} onClick={() => setAberto(false)} className="block py-4 font-serif text-[clamp(2.5rem,13vw,3.75rem)] italic leading-none active:text-sangue">
                    {l.nome}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          {loja ? (
            <a href={loja.url} target="_blank" rel="noopener noreferrer" className="flex h-14 shrink-0 items-center justify-center rounded-full fundo-osso text-base font-medium">
              Visitar a loja na {loja.nome}
            </a>
          ) : (
            <a href="#primeira-edicao" onClick={() => setAberto(false)} className="flex h-14 shrink-0 items-center justify-center rounded-full fundo-osso text-base font-medium">
              Ver as peças
            </a>
          )}
        </div>
      )}
    </div>
  )
}
