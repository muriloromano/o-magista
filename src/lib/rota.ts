import { useEffect, useState } from "react"

/** Endereços do site: "/", "/produto/<slug>" e "/colecao/<slug>". Todos abrem sobre a mesma página. */
export interface Rota {
  tipo: "inicio" | "produto" | "colecao"
  slug: string
}

function ler(): Rota {
  const m = window.location.pathname.match(/^\/(produto|colecao)\/([^/]+)\/?$/)
  if (!m) return { tipo: "inicio", slug: "" }
  try {
    return { tipo: m[1] as Rota["tipo"], slug: decodeURIComponent(m[2]) }
  } catch {
    return { tipo: "inicio", slug: "" }
  }
}

const MUDOU = "rota-mudou"

export function irPara(tipo: Rota["tipo"], slug = "") {
  window.history.pushState({ interno: true }, "", tipo === "inicio" ? "/" : `/${tipo}/${encodeURIComponent(slug)}`)
  window.dispatchEvent(new Event(MUDOU))
}

/** Fecha o produto: volta para onde a pessoa estava, ou ao início se ela chegou direto por um link. */
export function fecharProduto() {
  if (window.history.state?.interno) window.history.back()
  else irPara("inicio")
}

export function useRota(): Rota {
  const [rota, setRota] = useState(ler)
  useEffect(() => {
    const f = () => setRota((antes) => {
      const nova = ler()
      return nova.tipo === antes.tipo && nova.slug === antes.slug ? antes : nova
    })
    window.addEventListener("popstate", f)
    window.addEventListener(MUDOU, f)
    return () => {
      window.removeEventListener("popstate", f)
      window.removeEventListener(MUDOU, f)
    }
  }, [])
  return rota
}
