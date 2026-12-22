/** Guia de medidas da camiseta oversized O Magista (medidas da roupa, em cm). */

export type Medida = "peitoral" | "cintura" | "comprimento" | "manga"

export const MEDIDAS: { id: Medida; nome: string }[] = [
  { id: "peitoral", nome: "Peitoral" },
  { id: "cintura", nome: "Cintura" },
  { id: "comprimento", nome: "Comprimento" },
  { id: "manga", nome: "Manga" },
]

/** Tabela de medidas da camiseta oversized, em cm (medidas da roupa, não do corpo). */
export const TAMANHOS: { id: string; habitual: string; m: Record<Medida, number> }[] = [
  { id: "P", habitual: "M/L", m: { peitoral: 59, cintura: 58, comprimento: 75, manga: 24 } },
  { id: "M", habitual: "G", m: { peitoral: 61.5, cintura: 60, comprimento: 76, manga: 25 } },
  { id: "G", habitual: "GG", m: { peitoral: 63.5, cintura: 62, comprimento: 78, manga: 26.5 } },
  { id: "GG", habitual: "XG", m: { peitoral: 67, cintura: 65, comprimento: 79, manga: 27 } },
  { id: "G1", habitual: "XGG", m: { peitoral: 69, cintura: 67, comprimento: 83, manga: 29 } },
  { id: "G2", habitual: "XGGG", m: { peitoral: 72, cintura: 69, comprimento: 84, manga: 29 } },
  { id: "G3", habitual: "G4", m: { peitoral: 73, cintura: 71, comprimento: 87, manga: 29 } },
]

export const NOTA_MEDIDAS = "As medidas correspondem à roupa, não ao corpo. Compare com uma camiseta sua. Pode haver variação de 1 a 2 cm."

export const cm = (n: number) => n.toLocaleString("pt-BR")

/** Desenho da camiseta com onde cada medida é tirada. */
export function DiagramaMedidas({ m }: { m: Record<Medida, number> | null }) {
  const v = (k: Medida, nome: string) => (m ? `${nome} ${cm(m[k])}` : nome)
  return (
    <svg viewBox="0 0 320 270" className="w-full" role="img" aria-label="Onde medir: peitoral, cintura, comprimento e manga">
      <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" className="text-osso/80">
        <path d="M118 42 Q160 62 202 42 L262 58 L304 136 L264 156 L248 124 L248 252 L72 252 L72 124 L56 156 L16 136 L58 58 Z" />
        <path d="M118 42 Q160 76 202 42" />
      </g>
      <g stroke="#c8342e" strokeWidth="1.4" strokeDasharray="4 4" fill="none">
        <path d="M76 118 H244" />
        <path d="M76 222 H244" />
        <path d="M40 46 V252" />
        <path d="M270 50 L313 129" />
      </g>
      <g fill="currentColor" className="text-osso" fontSize="11" fontFamily="Geist, sans-serif" letterSpacing=".08em">
        <text x="160" y="110" textAnchor="middle">{v("peitoral", "PEITORAL")}</text>
        <text x="160" y="214" textAnchor="middle">{v("cintura", "CINTURA")}</text>
        <text x="30" y="200" transform="rotate(-90 30 200)" textAnchor="middle">{v("comprimento", "COMPRIMENTO")}</text>
        <text x="300" y="80" textAnchor="end" transform="rotate(61 300 80)">{v("manga", "MANGA")}</text>
      </g>
    </svg>
  )
}

export function TabelaMedidas({ ativo, onEscolher }: { ativo: string | null; onEscolher: (t: string) => void }) {
  const cel = "border border-osso/15 px-2 py-2 text-center"
  return (
    <div className="space-y-6">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] border-collapse text-sm">
          <caption className="sr-only">Tabela de medidas da camiseta oversized, em centímetros</caption>
          <thead>
            <tr className="text-xs uppercase tracking-[.1em] text-osso/60">
              <th scope="col" className={cel + " font-normal"}>Tamanho</th>
              {MEDIDAS.map((md) => (
                <th key={md.id} scope="col" className={cel + " font-normal"}>
                  {md.nome}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TAMANHOS.map((t) => {
              const sel = t.id === ativo
              return (
                <tr key={t.id} onClick={() => onEscolher(t.id)} className={"cursor-pointer transition " + (sel ? "bg-osso text-breu" : "hover:bg-osso/5")}>
                  <th scope="row" className={cel + " font-medium"}>
                    <button type="button" onClick={() => onEscolher(t.id)} className="w-full" aria-label={`Escolher tamanho ${t.id}`}>
                      {t.id}
                    </button>
                  </th>
                  {MEDIDAS.map((md) => (
                    <td key={md.id} className={cel + " tabular-nums " + (sel ? "font-medium" : "text-osso/80")}>
                      {cm(t.m[md.id])}
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
        <p className="mt-2 text-center text-xs text-osso/50">Medidas em centímetros (cm)</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] border-collapse text-sm">
          <caption className="sr-only">Equivalência entre o tamanho habitual e o tamanho O Magista</caption>
          <tbody>
            <tr>
              <th scope="row" className={cel + " text-left font-normal text-osso/60"}>Tamanho habitual</th>
              {TAMANHOS.map((t) => (
                <td key={t.id} className={cel + (t.id === ativo ? " bg-osso/10 font-medium" : " text-osso/80")}>
                  {t.habitual}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row" className={cel + " text-left font-normal text-osso/60"}>O Magista</th>
              {TAMANHOS.map((t) => (
                <td key={t.id} className={cel + " font-medium" + (t.id === ativo ? " bg-osso text-breu" : "")}>
                  {t.id}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
