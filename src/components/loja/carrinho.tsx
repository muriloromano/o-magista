import { useEffect, useState, useSyncExternalStore } from "react"
import { formatarPreco } from "@/data/produtos"
import { ErroDaApi, MAX_POR_ITEM, buscarProduto, finalizarCompra, lerCarrinho, mudarQuantidade, ouvirCarrinho, type ProdutoCompleto } from "@/lib/youdraw"
import { useJanela } from "./janela"

const useItens = () => useSyncExternalStore(ouvirCarrinho, lerCarrinho)

/** Botão flutuante: só aparece quando há algo no carrinho. */
export function BotaoCarrinho({ onAbrir }: { onAbrir: () => void }) {
  const total = useItens().reduce((s, i) => s + i.quantidade, 0)
  if (!total) return null
  return (
    <button
      type="button"
      onClick={onAbrir}
      className="fundo-osso fixed bottom-[calc(env(safe-area-inset-bottom)+1.25rem)] right-5 z-40 inline-flex h-13 items-center gap-3 rounded-full pl-6 pr-3 text-[15px] font-medium"
      aria-label={`Abrir carrinho, ${total} ${total === 1 ? "item" : "itens"}`}
    >
      Carrinho
      <span className="grid h-8 min-w-8 place-items-center rounded-full bg-[#37cbd1] px-2 text-sm tabular-nums text-black">{total}</span>
    </button>
  )
}

export function Carrinho({ onFechar }: { onFechar: () => void }) {
  const itens = useItens()
  const [produtos, setProdutos] = useState<Record<number, ProdutoCompleto | "sumiu" | "falhou">>({})
  const [cupom, setCupom] = useState("")
  const [erro, setErro] = useState("")
  const [indo, setIndo] = useState(false)
  const ref = useJanela(onFechar)

  /* Preço, foto e título vêm sempre da API, a cada vez que o carrinho abre. */
  const ids = [...new Set(itens.map((i) => i.produto))].sort().join(",")
  useEffect(() => {
    let vivo = true
    for (const id of ids ? ids.split(",").map(Number) : []) {
      buscarProduto(id)
        .catch((e): "sumiu" | "falhou" => (e instanceof ErroDaApi && e.status === 404 ? "sumiu" : "falhou"))
        .then((p) => vivo && setProdutos((m) => ({ ...m, [id]: p })))
    }
    return () => {
      vivo = false
    }
  }, [ids])

  /* Quem volta do checkout pelo botão do navegador encontra o carrinho pronto para usar de novo. */
  useEffect(() => {
    const f = () => setIndo(false)
    window.addEventListener("pageshow", f)
    return () => window.removeEventListener("pageshow", f)
  }, [])

  const linhas = itens.map((item) => {
    const p = produtos[item.produto]
    const produto = typeof p === "object" ? p : null
    const variante = produto?.variantes.find((v) => v.id === item.variante) ?? null
    return { item, produto, variante, falhou: p === "falhou", fora: p === "sumiu" || (!!produto && !variante?.disponivel) }
  })
  const pronto = linhas.every((l) => l.variante)
  const temFora = linhas.some((l) => l.fora)
  const subtotal = linhas.reduce((s, l) => s + (l.variante && !l.fora ? l.variante.preco_centavos * l.item.quantidade : 0), 0)

  const finalizar = async () => {
    const c = cupom.trim()
    if (c && (c.length < 3 || c.length > 32)) return setErro("O cupom tem de 3 a 32 caracteres.")
    setErro("")
    setIndo(true)
    try {
      await finalizarCompra(c)
    } catch (e) {
      setIndo(false)
      setErro(e instanceof ErroDaApi && e.status === 422 ? e.message : "Não conseguimos abrir o checkout agora. Espere um minuto e tente de novo.")
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex justify-end bg-black/60" onClick={onFechar}>
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Carrinho"
        onClick={(ev) => ev.stopPropagation()}
        className="menu-entra flex h-full w-full max-w-md flex-col bg-breu pt-[env(safe-area-inset-top)] outline-none sm:border-l sm:border-osso/10"
      >
        <div className="flex h-15 shrink-0 items-center justify-between border-b border-osso/10 pl-5 pr-2">
          <h2 className="text-xl font-medium tracking-tight">Carrinho</h2>
          <button type="button" onClick={onFechar} aria-label="Fechar carrinho" className="grid h-12 w-12 place-items-center text-3xl font-light leading-none">
            ×
          </button>
        </div>

        {itens.length === 0 ? (
          <div className="grid flex-1 place-items-center px-5 text-center">
            <div>
              <p className="font-serif text-3xl italic">Nada conjurado ainda.</p>
              <button type="button" onClick={onFechar} className="mt-6 h-12 rounded-full border border-osso/25 px-6 text-[15px]">
                Continuar comprando
              </button>
            </div>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto overscroll-contain px-5">
              {linhas.map(({ item, produto, variante, falhou, fora }) => {
                const nome = produto?.titulo ?? (fora ? "Peça fora da loja" : falhou ? "Não deu para carregar esta peça" : "Carregando…")
                const foto = produto?.fotos.find((f) => f.url && f.cor === variante?.cor)?.url ?? produto?.fotos.find((f) => f.url && !f.cor)?.url ?? produto?.imagem_url
                return (
                  <li key={`${item.produto}-${item.variante}`} className="flex gap-4 border-b border-osso/10 py-5">
                    <div className="h-24 w-24 shrink-0 overflow-hidden rounded-sm bg-[#e6e3dc]">{foto && <img src={foto} alt="" className="h-full w-full object-contain" />}</div>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex justify-between gap-3">
                        <p className="font-medium leading-tight">{nome}</p>
                        {variante && !fora && <p className="shrink-0 tabular-nums">{formatarPreco(variante.preco_centavos * item.quantidade)}</p>}
                      </div>
                      <p className="mt-1 text-sm text-osso/55">{[variante?.cor, variante?.tamanho].filter(Boolean).join(" · ")}</p>
                      {fora && <p className="mt-1 text-sm text-[#ff8a80]">Esgotada. Remova para continuar.</p>}
                      <div className="mt-auto flex items-center justify-between pt-2">
                        <div className={"flex items-center rounded-full border border-osso/20 " + (fora ? "invisible" : "")}>
                          <button type="button" disabled={item.quantidade <= 1} onClick={() => mudarQuantidade(item, item.quantidade - 1)} aria-label={`Diminuir ${nome}`} className="h-10 w-10 text-lg disabled:opacity-30">
                            −
                          </button>
                          <span className="min-w-6 text-center text-sm tabular-nums" aria-live="polite">{item.quantidade}</span>
                          <button type="button" disabled={item.quantidade >= MAX_POR_ITEM} onClick={() => mudarQuantidade(item, item.quantidade + 1)} aria-label={`Aumentar ${nome}`} className="h-10 w-10 text-lg disabled:opacity-30">
                            +
                          </button>
                        </div>
                        <button type="button" onClick={() => mudarQuantidade(item, 0)} aria-label={`Remover ${nome}`} className="h-10 text-sm text-osso/60 underline underline-offset-4">
                          Remover
                        </button>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>

            <div className="shrink-0 border-t border-osso/10 px-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] pt-4">
              <label className="flex items-center gap-3 text-sm text-osso/60">
                Cupom
                <input
                  value={cupom}
                  onChange={(ev) => setCupom(ev.target.value)}
                  maxLength={32}
                  autoComplete="off"
                  autoCapitalize="characters"
                  placeholder="se tiver"
                  className="h-11 min-w-0 flex-1 rounded-full border border-osso/20 bg-transparent px-4 text-base text-osso placeholder:text-osso/35"
                />
              </label>
              <div className="mt-4 flex items-baseline justify-between">
                <span>Subtotal</span>
                <span className="text-2xl font-medium tabular-nums">{pronto || subtotal ? formatarPreco(subtotal) : "…"}</span>
              </div>
              <p className="mt-1 text-sm text-osso/55">Frete e desconto aparecem no checkout.</p>
              {erro && (
                <p className="mt-3 text-sm text-[#ff8a80]" role="alert">
                  {erro}
                </p>
              )}
              <button
                type="button"
                onClick={finalizar}
                disabled={indo || temFora || !pronto}
                className="fundo-osso mt-4 h-14 w-full rounded-full text-base font-medium transition disabled:opacity-40"
              >
                {indo ? "Abrindo o checkout…" : "Finalizar compra"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
