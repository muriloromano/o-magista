import { useEffect, useRef, useState } from "react"
import { apresentacao, fotosDaCor } from "@/data/apresentacao"
import { formatarPreco } from "@/data/produtos"
import { fecharProduto } from "@/lib/rota"
import { ErroDaApi, MAX_ITENS, adicionarAoCarrinho, buscarProduto, parcelas, type DadosDaLoja, type ProdutoCompleto } from "@/lib/youdraw"
import { useJanela } from "./janela"

const OPCAO = "inline-flex h-11 min-w-12 items-center justify-center gap-2 whitespace-nowrap rounded-full border px-4 text-sm transition disabled:cursor-not-allowed disabled:line-through disabled:opacity-35 "
const opcao = (ativa: boolean) => OPCAO + (ativa ? "border-transparent fundo-osso" : "border-osso/25 hover:border-osso/60")

export function ProdutoYoudraw({ slug, loja, onAdicionado }: { slug: string; loja: DadosDaLoja | null; onAdicionado: () => void }) {
  const [produto, setProduto] = useState<ProdutoCompleto | null>(null)
  const [erro, setErro] = useState("")
  const ref = useJanela(fecharProduto)

  useEffect(() => {
    let vivo = true
    buscarProduto(slug)
      .then((p) => vivo && setProduto(p))
      .catch((e) => vivo && setErro(e instanceof ErroDaApi && e.status === 404 ? "Esta peça não está mais na loja." : "Não conseguimos abrir esta peça agora. Tente de novo daqui a pouco."))
    return () => {
      vivo = false
    }
  }, [slug])

  useEffect(() => {
    if (!produto) return
    const antes = document.title
    document.title = `${produto.titulo} | O Magista`
    return () => {
      document.title = antes
    }
  }, [produto])

  return (
    <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={produto?.titulo ?? "Produto"} className="menu-entra fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-breu outline-none">
      <div className="sticky top-0 z-20 border-b border-osso/10 bg-breu/90 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 pl-5 pr-2 md:px-10">
          <p className="truncate text-[15px] font-medium">{produto?.titulo ?? "O Magista"}</p>
          <button type="button" onClick={fecharProduto} aria-label="Fechar" className="grid h-13 w-12 shrink-0 place-items-center text-3xl font-light leading-none">
            ×
          </button>
        </div>
      </div>
      {produto ? (
        <Conteudo produto={produto} loja={loja} onAdicionado={onAdicionado} />
      ) : (
        <div className="grid min-h-[60vh] place-items-center px-5 text-center text-lg text-osso/70" role="status">
          <div>
            <p>{erro || "Abrindo a peça…"}</p>
            {erro && (
              <button type="button" onClick={fecharProduto} className="mt-6 h-12 rounded-full border border-osso/25 px-6 text-[15px] text-osso">
                Voltar para a loja
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

/** A descrição do painel vem em HTML. Só o texto é aproveitado: uma linha por bloco, itens de lista com "* ". */
function textoDoHtml(html: string): string {
  const doc = new DOMParser().parseFromString(html.replace(/<br\s*\/?>|<\/(p|div|li|h[1-6])>/gi, "\n$&").replace(/<li[^>]*>/gi, "$&* "), "text/html")
  return doc.body.textContent ?? ""
}

function Descricao({ texto }: { texto: string }) {
  const blocos: (string | string[])[] = []
  for (const linha of texto.split(/\n+/).map((t) => t.trim()).filter(Boolean)) {
    const ultimo = blocos[blocos.length - 1]
    if (!linha.startsWith("* ")) blocos.push(linha)
    else if (Array.isArray(ultimo)) ultimo.push(linha.slice(2))
    else blocos.push([linha.slice(2)])
  }
  return (
    <div className="mt-8 space-y-4 border-t border-osso/10 pt-8 text-[15px] leading-relaxed text-osso/75">
      {blocos.map((b, i) =>
        Array.isArray(b) ? (
          <ul key={i} className="space-y-1.5">
            {b.map((t) => (
              <li key={t} className="flex gap-3">
                <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-sangue" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
        ) : (
          <p key={i} className={Array.isArray(blocos[i + 1]) ? "font-medium text-osso" : undefined}>
            {b}
          </p>
        ),
      )}
    </div>
  )
}

/** Do menor para o maior: a ordem da tabela de medidas ou, sem ela, a de costume. */
function emOrdem(tamanhos: string[], produto: ProdutoCompleto): string[] {
  const ordem = [...Object.keys(produto.medidas?.linhas ?? {}), "PP", "P", "M", "G", "GG", "XG", "G1", "G2", "G3", "G4", "G5"]
  const pos = (t: string) => (ordem.includes(t) ? ordem.indexOf(t) : ordem.length)
  return [...tamanhos].sort((a, b) => pos(a) - pos(b))
}

const unicos = (v: (string | null)[]) => [...new Set(v.filter((x): x is string => !!x))]

function Conteudo({ produto, loja, onAdicionado }: { produto: ProdutoCompleto; loja: DadosDaLoja | null; onAdicionado: () => void }) {
  const vs = produto.variantes
  const cores = unicos(vs.map((v) => v.cor))
  const [cor, setCor] = useState<string | null>(() => {
    const primeira = apresentacao(produto.slug)?.cor
    return (vs.find((v) => v.disponivel && v.cor === primeira) ?? vs.find((v) => v.disponivel) ?? vs[0])?.cor ?? null
  })
  const daCor = vs.filter((v) => v.cor === cor)
  const tamanhos = emOrdem(unicos(vs.map((v) => v.tamanho)), produto)
  const [tam, setTam] = useState<string | null>(tamanhos.length === 1 ? tamanhos[0] : null)
  const [aviso, setAviso] = useState("")
  const variante = daCor.find((v) => v.tamanho === tam)
  const faltaTamanho = tamanhos.length > 0 && !tam

  const [fi, setFi] = useState(0)
  const galeria = useRef<HTMLDivElement>(null)
  const irFoto = (i: number) => galeria.current?.scrollTo({ left: galeria.current.clientWidth * i, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })
  const urls = fotosDaCor(produto, cor)
  if (!urls.length && produto.imagem_url) urls.push(produto.imagem_url)
  const foto = Math.min(fi, urls.length - 1)

  const precos = daCor.map((v) => v.preco_centavos)
  const menor = precos.length ? Math.min(...precos) : produto.preco_min_centavos
  const preco = variante?.preco_centavos ?? menor
  const comparado = variante ? variante.preco_comparado_centavos : (daCor.find((v) => v.preco_centavos === menor)?.preco_comparado_centavos ?? null)
  const aPartir = !variante && Math.max(...precos) > menor
  const parc = parcelas(preco, loja)
  const descricao = apresentacao(produto.slug)?.descricao ?? (produto.descricao && textoDoHtml(produto.descricao))

  const esgotado = !produto.disponivel || (!!variante && !variante.disponivel)
  const adicionar = () => {
    if (faltaTamanho) {
      setAviso("Escolha um tamanho para continuar.")
      document.getElementById("escolha-tamanho")?.scrollIntoView({ block: "center" })
      return
    }
    if (!variante) return setAviso("Esta combinação não está à venda.")
    if (!adicionarAoCarrinho(produto.id, variante.id)) return setAviso(`O carrinho aceita até ${MAX_ITENS} peças diferentes por compra.`)
    setAviso("")
    onAdicionado()
  }
  const botao = (classe: string) =>
    esgotado ? (
      <span className={"inline-flex h-12 items-center justify-center rounded-full border border-osso/20 px-6 text-[15px] text-osso/60 " + classe}>Esgotado</span>
    ) : (
      <button type="button" onClick={adicionar} className={"fundo-osso inline-flex h-12 items-center justify-center whitespace-nowrap rounded-full px-6 text-[15px] font-medium transition hover:-translate-y-px " + classe}>
        Adicionar ao carrinho
      </button>
    )
  const valor = (
    <>
      {aPartir && <span className="mr-2 text-base font-normal text-osso/60">a partir de</span>}
      {comparado && <s className="mr-2 text-base font-normal text-osso/50">{formatarPreco(comparado)}</s>}
      {formatarPreco(preco)}
    </>
  )

  return (
    <>
      <div className="mx-auto grid max-w-7xl gap-8 px-5 pb-12 md:px-10 lg:grid-cols-[1.2fr_1fr] lg:gap-14 lg:pt-10">
        <div className="min-w-0 self-start lg:sticky lg:top-24">
          <div className="relative max-md:-mx-5">
            <div
              ref={galeria}
              onScroll={(ev) => setFi(Math.round(ev.currentTarget.scrollLeft / ev.currentTarget.clientWidth))}
              tabIndex={0}
              role="group"
              aria-label={`Fotos de ${produto.titulo}`}
              className="sem-barra flex aspect-square snap-x snap-mandatory overflow-x-auto overscroll-x-contain bg-[#e6e3dc] lg:max-h-[calc(100vh-14rem)] lg:w-full md:rounded-sm"
            >
              {urls.map((u, i) => (
                <img key={u} src={u} alt={`${produto.titulo}${cor ? `, ${cor}` : ""}, foto ${i + 1}`} className="h-full w-full shrink-0 snap-center object-contain" />
              ))}
            </div>
            {urls.length > 1 && (
              <span className="pointer-events-none absolute bottom-3 left-5 rounded-full bg-breu/85 px-3 py-1 text-[11px] tabular-nums tracking-[.1em] text-osso md:left-3">
                {foto + 1}/{urls.length}
              </span>
            )}
          </div>
          {urls.length > 1 && (
            <div className="sem-barra mt-1 flex gap-3 overflow-x-auto p-1.5 max-md:-mx-1.5" role="group" aria-label="Miniaturas">
              {urls.map((u, i) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => irFoto(i)}
                  aria-pressed={i === foto}
                  aria-label={`Ver foto ${i + 1}`}
                  className={"relative aspect-square w-18 shrink-0 overflow-hidden rounded-sm bg-[#e6e3dc] ring-offset-2 ring-offset-breu transition " + (i === foto ? "ring-2 ring-osso" : "opacity-60 hover:opacity-100")}
                >
                  <img src={u} alt="" className="absolute inset-0 h-full w-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="min-w-0">
          <h2 className="text-4xl font-medium leading-none tracking-[-.03em] md:text-5xl">{produto.titulo}</h2>
          <p className="mt-6 text-3xl font-medium tabular-nums">{valor}</p>
          {parc && (
            <p className="mt-1 text-sm text-osso/60">
              ou {parc.vezes}x de {formatarPreco(parc.valor)} sem juros
            </p>
          )}

          {cores.length > 0 && (
            <div className="mt-8">
              <p className="text-xs uppercase tracking-[.14em] text-osso/60">Cor{cores.length === 1 ? `: ${cores[0]}` : ""}</p>
              {cores.length > 1 && (
                <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Cor">
                  {cores.map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={c === cor}
                      disabled={!vs.some((v) => v.cor === c && v.disponivel)}
                      onClick={() => {
                        setCor(c)
                        setFi(0)
                        galeria.current?.scrollTo({ left: 0 })
                        if (tam && tamanhos.length > 1 && !vs.some((v) => v.cor === c && v.tamanho === tam && v.disponivel)) setTam(null)
                      }}
                      className={opcao(c === cor)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {tamanhos.length > 0 && (
            <div className="mt-7" id="escolha-tamanho">
              <p className="text-xs uppercase tracking-[.14em] text-osso/60">Tamanho{tamanhos.length === 1 ? `: ${tamanhos[0]}` : ""}</p>
              {tamanhos.length > 1 && (
                <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Tamanho">
                  {tamanhos.map((t) => (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={t === tam}
                      disabled={!daCor.some((v) => v.tamanho === t && v.disponivel)}
                      onClick={() => {
                        setTam(t)
                        setAviso("")
                      }}
                      className={opcao(t === tam)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <p className="mt-4 min-h-5 text-sm text-[#ff8a80]" role="alert">
            {aviso}
          </p>
          <div className="max-lg:hidden">{botao("mt-2 min-w-64")}</div>
          <p className="mt-4 text-sm leading-relaxed text-osso/60">Pix ou cartão. O frete é calculado no checkout.</p>

          {descricao && <Descricao texto={descricao} />}

          {produto.medidas && Object.keys(produto.medidas.linhas).length > 0 && (
            <div className="mt-8">
              <p className="text-xs uppercase tracking-[.14em] text-osso/60">Tabela de medidas</p>
              <div className="mt-3 overflow-x-auto rounded-sm border border-osso/10">
                <table className="w-full text-center text-sm tabular-nums">
                  <thead className="bg-carvao text-osso/60">
                    <tr>
                      <th className="p-3 font-normal">Tamanho</th>
                      {produto.medidas.colunas.map((c) => (
                        <th key={c} className="p-3 font-normal">{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(produto.medidas.linhas).map(([t, valores]) => (
                      <tr key={t} className={"border-t border-osso/10 " + (t === tam ? "bg-osso/10" : "")}>
                        <th className="p-3 font-medium">{t}</th>
                        {valores.map((v, i) => (
                          <td key={i} className="p-3">{v}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="sticky bottom-0 z-20 flex items-center justify-between gap-4 border-t border-osso/10 bg-breu/95 px-5 pb-[calc(env(safe-area-inset-bottom)+.75rem)] pt-3 backdrop-blur-md lg:hidden">
        <p className="whitespace-nowrap text-lg font-medium leading-tight tabular-nums">
          {aPartir && <span className="block text-xs font-normal text-osso/60">a partir de</span>}
          {formatarPreco(preco)}
        </p>
        {botao("max-w-64 flex-1 max-sm:px-4")}
      </div>
    </>
  )
}
