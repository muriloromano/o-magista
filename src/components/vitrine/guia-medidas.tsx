/** Medidas das peças, iguais às da "Tabela de medidas" de cada produto na Loppi (em cm). */
import { formatarPreco, type Produto, type TabelaId } from "@/data/produtos"

export interface Linha {
  id: string
  altura: number
  largura: number
}

export const TABELAS: Record<TabelaId, { nome: string; camiseta: boolean; nota: string; linhas: Linha[] }> = {
  suedine: {
    nome: "Camiseta Oversized Suedine 220g",
    camiseta: true,
    nota: "As medidas correspondem à roupa, não ao corpo. Compare com uma camiseta sua. Pode haver variação de 1 a 2 cm.",
    linhas: [
      { id: "PP", altura: 65, largura: 48 },
      { id: "P", altura: 67, largura: 50 },
      { id: "M", altura: 69, largura: 52 },
      { id: "G", altura: 71, largura: 56 },
      { id: "GG", altura: 73, largura: 60 },
      { id: "G1", altura: 75, largura: 62 },
      { id: "G2", altura: 78, largura: 64 },
      { id: "G3", altura: 79, largura: 66 },
    ],
  },
  texture: {
    nome: "Camiseta Oversized Texture",
    camiseta: true,
    nota: "As medidas correspondem à roupa, não ao corpo. Compare com uma camiseta sua. Pode haver variação de 1 a 2 cm.",
    linhas: [
      { id: "P", altura: 74, largura: 60 },
      { id: "M", altura: 76.5, largura: 63 },
      { id: "G", altura: 79, largura: 66 },
      { id: "GG", altura: 81.5, largura: 69 },
      { id: "G2", altura: 86.5, largura: 75 },
      { id: "G3", altura: 89, largura: 78 },
    ],
  },
  placa: {
    nome: "Placa decorativa",
    camiseta: false,
    nota: "O preço muda com o tamanho. A escolha é feita na Loppi.",
    linhas: [
      { id: "15 × 20", altura: 20, largura: 15 },
      { id: "20 × 30", altura: 30, largura: 20 },
      { id: "30 × 40", altura: 40, largura: 30 },
      { id: "40 × 60", altura: 60, largura: 40 },
      { id: "60 × 90", altura: 90, largura: 60 },
    ],
  },
}

export const cm = (n: number) => n.toLocaleString("pt-BR")

/** Desenho da camiseta com onde cada medida é tirada. */
export function DiagramaMedidas({ linha }: { linha: Linha | null }) {
  return (
    <svg viewBox="0 0 320 270" className="w-full" role="img" aria-label="Onde medir: altura, do ombro à barra; largura, de uma lateral à outra">
      <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" className="text-osso/80">
        <path d="M118 42 Q160 62 202 42 L262 58 L304 136 L264 156 L248 124 L248 252 L72 252 L72 124 L56 156 L16 136 L58 58 Z" />
        <path d="M118 42 Q160 76 202 42" />
      </g>
      <g stroke="#c8342e" strokeWidth="1.4" strokeDasharray="4 4" fill="none">
        <path d="M76 160 H244" />
        <path d="M108 48 V248" />
      </g>
      <g fill="currentColor" className="text-osso" fontSize="11" fontFamily="Geist, sans-serif" letterSpacing=".08em">
        <text x="178" y="152" textAnchor="middle">{linha ? `LARGURA ${cm(linha.largura)}` : "LARGURA"}</text>
        <text x="100" y="206" transform="rotate(-90 100 206)" textAnchor="middle">{linha ? `ALTURA ${cm(linha.altura)}` : "ALTURA"}</text>
      </g>
    </svg>
  )
}

export function TabelaMedidas({ produto, linhas, ativo, onEscolher }: { produto: Produto; linhas: Linha[]; ativo: string | null; onEscolher: (t: string) => void }) {
  const cel = "border border-osso/15 px-1 py-2 text-center sm:px-2"
  const precos = produto.precoPorTamanho
  return (
    <div>
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">Tabela de medidas de {produto.nome}, em centímetros</caption>
        <thead>
          <tr className="text-[11px] uppercase tracking-[.04em] text-osso/60 sm:text-xs sm:tracking-[.1em]">
            {["Tamanho", "Altura", "Largura", ...(precos ? ["Preço"] : [])].map((t) => (
              <th key={t} scope="col" className={cel + " font-normal"}>
                {t}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {linhas.map((t) => {
            const sel = t.id === ativo
            const val = cel + " tabular-nums " + (sel ? "font-medium" : "text-osso/80")
            return (
              <tr key={t.id} onClick={() => onEscolher(t.id)} className={"cursor-pointer transition " + (sel ? "bg-osso text-breu" : "hover:bg-osso/5")}>
                <th scope="row" className={cel + " whitespace-nowrap font-medium"}>
                  <button type="button" onClick={() => onEscolher(t.id)} className="w-full" aria-label={`Ver medidas do tamanho ${t.id}`}>
                    {t.id}
                  </button>
                </th>
                <td className={val}>{cm(t.altura)}</td>
                <td className={val}>{cm(t.largura)}</td>
                {precos && <td className={val + " whitespace-nowrap"}>{formatarPreco(precos[t.id])}</td>}
              </tr>
            )
          })}
        </tbody>
      </table>
      <p className="mt-2 text-center text-xs text-osso/50">Medidas em centímetros (cm)</p>
    </div>
  )
}
