import { useEffect, useState } from "react"
import { CATEGORIAS, LOJA, formatarPreco, precoDe, type CategoriaId, type Produto, type TabelaId } from "@/data/produtos"
import { DiagramaMedidas, TABELAS, TabelaMedidas, cm } from "./guia-medidas"

/* ── peças pequenas ────────────────────────────────────────────────── */

function Cadeado({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden="true">
      <rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  )
}

function Seta({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 14 14" className={className} fill="none" aria-hidden="true">
      <path d="M4 10 10 4M5 4h5v5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function SeloLoja({ className = "" }: { className?: string }) {
  return (
    <span className={"inline-flex items-center gap-2 text-xs uppercase tracking-[.12em] " + className}>
      <Cadeado className="h-3.5 w-3.5" />
      {LOJA.selo}
    </span>
  )
}

/** Leva à página do produto na Loppi, em outra aba. */
export function BotaoComprar({ produto, className = "", claro = true }: { produto: Produto; className?: string; claro?: boolean }) {
  return (
    <a
      href={produto.urlCompra}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Comprar agora: ${produto.nome}, ${precoDe(produto)}, na ${LOJA.nome} (abre em nova aba)`}
      className={
        "inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 text-[15px] font-medium transition hover:-translate-y-px " +
        (claro ? "bg-osso text-breu" : "bg-breu text-osso") +
        " " +
        className
      }
    >
      Comprar agora
      <Seta className="h-3.5 w-3.5" />
    </a>
  )
}

/* ── card ──────────────────────────────────────────────────────────── */

function CartaoProduto({ produto, onAbrir }: { produto: Produto; onAbrir: (p: Produto) => void }) {
  const [capa, verso] = produto.fotos
  return (
    <article className="group flex flex-col">
      <button
        type="button"
        onClick={() => onAbrir(produto)}
        className="relative block aspect-square w-full cursor-zoom-in overflow-hidden rounded-sm bg-[#e6e3dc] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sangue"
        aria-label={`Ver detalhes de ${produto.nome}`}
      >
        <img src={capa.src} alt={capa.alt} loading="lazy" className={"absolute inset-0 h-full w-full object-contain transition-opacity duration-500 " + (verso ? "group-hover:opacity-0" : "")} />
        {verso && (
          <img src={verso.src} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-contain opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        )}
        <span className="absolute left-3 top-3 rounded-full bg-breu/85 px-3 py-1 text-[11px] uppercase tracking-[.14em] text-osso">{capa.rotulo}</span>
        {verso && (
          <span className="absolute bottom-3 right-3 rounded-full bg-breu/85 px-3 py-1 text-[11px] uppercase tracking-[.14em] text-osso opacity-0 transition-opacity group-hover:opacity-100">
            {verso.rotulo}
          </span>
        )}
      </button>

      <div className="mt-5 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h4 className="text-xl font-medium tracking-tight">{produto.nome}</h4>
          <p className="mt-1 text-sm text-osso/55">{produto.modelo}</p>
        </div>
        <p className="shrink-0 pt-0.5 text-right text-xl font-medium tabular-nums">
          {produto.precoPorTamanho && <span className="block text-xs font-normal text-osso/55">a partir de</span>}
          {formatarPreco(produto.precoCentavos)}
        </p>
      </div>
      <p className="mt-3 text-[15px] leading-relaxed text-osso/70">{produto.descricao}</p>

      <div className="mt-auto pt-6">
        <div className="grid gap-3 min-[420px]:flex min-[420px]:flex-wrap min-[420px]:items-center">
          <BotaoComprar produto={produto} />
          <button
            type="button"
            onClick={() => onAbrir(produto)}
            className="inline-flex h-12 items-center justify-center whitespace-nowrap rounded-full border border-osso/25 px-5 text-sm transition hover:bg-osso hover:text-breu"
          >
            {produto.medidas ? "Detalhes e medidas" : "Detalhes"}
          </button>
        </div>
        <SeloLoja className="mt-4 text-osso/50" />
      </div>
    </article>
  )
}

/* ── janela do produto ─────────────────────────────────────────────── */

function GuiaDeTamanho({ produto, tabelaId }: { produto: Produto; tabelaId: TabelaId }) {
  const guia = TABELAS[tabelaId]
  const linhas = guia.linhas.filter((x) => produto.tamanhos.includes(x.id))
  const [tam, setTam] = useState<string | null>(null)
  const [tabela, setTabela] = useState(false)
  const t = linhas.find((x) => x.id === tam) ?? null
  const preco = t && produto.precoPorTamanho?.[t.id]
  return (
    <div className="mt-8">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-xs uppercase tracking-[.14em] text-osso/60">{guia.camiseta ? "Descubra seu tamanho" : "Compare os tamanhos"}</p>
        <button type="button" onClick={() => setTabela((v) => !v)} aria-expanded={tabela} className="text-sm text-osso/80 underline underline-offset-4 hover:text-osso">
          {tabela ? "Esconder tabela" : "Tabela de medidas"}
        </button>
      </div>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Ver medidas por tamanho">
        {linhas.map((x) => (
          <button
            key={x.id}
            type="button"
            onClick={() => setTam(x.id)}
            aria-pressed={x.id === tam}
            className={
              "inline-flex h-11 min-w-12 items-center justify-center whitespace-nowrap rounded-full border px-4 text-sm transition " +
              (x.id === tam ? "border-osso bg-osso text-breu" : "border-osso/25 hover:border-osso/60")
            }
          >
            {x.id}
          </button>
        ))}
      </div>
      <div className="mt-5 rounded-sm border border-osso/10 bg-carvao p-5" aria-live="polite">
        {t ? (
          <dl className={"grid gap-3 text-center " + (preco ? "grid-cols-3" : "grid-cols-2")}>
            {[
              ["Altura", t.altura],
              ["Largura", t.largura],
            ].map(([nome, v]) => (
              <div key={nome}>
                <dt className="text-[11px] uppercase tracking-[.1em] text-osso/50">{nome}</dt>
                <dd className="mt-1 text-xl font-medium tabular-nums sm:text-2xl">
                  {cm(Number(v))}
                  <span className="ml-0.5 text-xs text-osso/50">cm</span>
                </dd>
              </div>
            ))}
            {preco && (
              <div>
                <dt className="text-[11px] uppercase tracking-[.1em] text-osso/50">Preço</dt>
                <dd className="mt-1 whitespace-nowrap text-base font-medium leading-8 tabular-nums sm:text-xl">{formatarPreco(preco)}</dd>
              </div>
            )}
          </dl>
        ) : (
          <p className="text-sm text-osso/60">Toque num tamanho para ver as medidas da peça.</p>
        )}
        <p className="mt-4 border-t border-osso/10 pt-4 text-[13px] leading-relaxed text-osso/55">{guia.nota}</p>
      </div>
      {tabela && (
        <div className="mt-5 space-y-6 rounded-sm border border-osso/10 p-4 sm:p-5">
          <p className="text-xs uppercase tracking-[.14em] text-osso/60">Tabela de medidas · {guia.nome}</p>
          {guia.camiseta && (
            <div className="mx-auto max-w-xs">
              <DiagramaMedidas linha={t} />
            </div>
          )}
          <TabelaMedidas produto={produto} linhas={linhas} ativo={tam} onEscolher={setTam} />
        </div>
      )}
    </div>
  )
}

export function DetalheProduto({ produto, onFechar }: { produto: Produto | null; onFechar: () => void }) {
  useEffect(() => {
    if (!produto) return
    const k = (ev: KeyboardEvent) => ev.key === "Escape" && onFechar()
    document.addEventListener("keydown", k)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", k)
      document.body.style.overflow = ""
    }
  }, [produto, onFechar])
  if (!produto) return null
  return <PainelProduto key={produto.id} produto={produto} onFechar={onFechar} />
}

function PainelProduto({ produto, onFechar }: { produto: Produto; onFechar: () => void }) {
  const [fi, setFi] = useState(0)
  const foto = produto.fotos[fi]
  return (
    <div role="dialog" aria-modal="true" aria-label={produto.nome} className="fixed inset-0 z-50 overflow-y-auto bg-breu/95 backdrop-blur-sm" onClick={onFechar}>
      <div className="mx-auto flex min-h-full max-w-7xl items-center p-4 md:p-10">
        <div className="relative grid w-full gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-14" onClick={(ev) => ev.stopPropagation()}>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar"
            className="absolute -top-1 right-0 z-10 grid h-10 w-10 place-items-center rounded-full border border-osso/25 bg-breu text-lg transition hover:bg-osso hover:text-breu lg:-right-2 lg:-top-2"
          >
            ×
          </button>

          <div className="mt-12 self-start lg:sticky lg:top-10 lg:mt-0">
            <div className="relative aspect-square overflow-hidden rounded-sm bg-[#e6e3dc]">
              <img src={foto.src} alt={foto.alt} className="absolute inset-0 h-full w-full object-contain" />
            </div>
            {produto.fotos.length > 1 && (
              <div className="mt-3 flex gap-3" role="group" aria-label="Fotos">
                {produto.fotos.map((f, i) => (
                  <button
                    key={f.src}
                    type="button"
                    onClick={() => setFi(i)}
                    aria-pressed={i === fi}
                    aria-label={`Ver foto: ${f.rotulo}`}
                    className={"relative aspect-square w-20 overflow-hidden rounded-sm bg-[#e6e3dc] ring-offset-2 ring-offset-breu transition " + (i === fi ? "ring-2 ring-osso" : "opacity-60 hover:opacity-100")}
                  >
                    <img src={f.src} alt="" className="absolute inset-0 h-full w-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <p className="text-xs uppercase tracking-[.14em] text-osso/50">{CATEGORIAS.find((c) => c.id === produto.categoria)?.nome}</p>
            <h2 className="mt-3 text-4xl font-medium leading-none tracking-[-.03em] md:text-5xl">{produto.nome}</h2>
            <p className="mt-2 text-osso/60">{produto.modelo}</p>
            <p className="mt-6 text-3xl font-medium tabular-nums">
              {produto.precoPorTamanho && <span className="mr-2 text-base font-normal text-osso/60">a partir de</span>}
              {formatarPreco(produto.precoCentavos)}
            </p>
            <p className="mt-5 text-[15px] leading-relaxed text-osso/75">{produto.descricao}</p>

            <ul className="mt-6 space-y-1.5 text-sm text-osso/70">
              {produto.detalhes.map((d) => (
                <li key={d} className="flex gap-3">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-sangue" />
                  {d}
                </li>
              ))}
            </ul>

            <dl className="mt-8 grid gap-4 border-y border-osso/10 py-5 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs uppercase tracking-[.12em] text-osso/50">Cor</dt>
                <dd className="mt-1">{produto.cores.join(", ")}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[.12em] text-osso/50">Tamanhos à venda</dt>
                <dd className="mt-1">{produto.tamanhos.join(" · ")}</dd>
              </div>
            </dl>

            <div className="mt-8">
              <BotaoComprar produto={produto} className="w-full sm:w-auto" />
              <p className="mt-4 text-sm leading-relaxed text-osso/60">
                Você escolhe cor e tamanho, calcula o frete e paga na {LOJA.nome}, que também produz e envia a peça.
              </p>
              <SeloLoja className="mt-3 text-osso/70" />
            </div>

            {produto.medidas && <GuiaDeTamanho produto={produto} tabelaId={produto.medidas} />}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── seção da coleção ──────────────────────────────────────────────── */

export function Vitrine({ produtos, onAbrir }: { produtos: Produto[]; onAbrir: (p: Produto) => void }) {
  const [cat, setCat] = useState<CategoriaId | "todas">("todas")
  const grupos = CATEGORIAS.filter((c) => cat === "todas" || c.id === cat)
    .map((c) => ({ ...c, itens: produtos.filter((p) => p.categoria === c.id) }))
    .filter((g) => g.itens.length > 0)

  return (
    <>
      <div className="mt-12 flex flex-wrap gap-2" role="group" aria-label="Filtrar por categoria">
        {[{ id: "todas" as const, nome: "Tudo" }, ...CATEGORIAS].map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCat(c.id)}
            aria-pressed={cat === c.id}
            className={"h-10 rounded-full border px-5 text-sm transition " + (cat === c.id ? "border-osso bg-osso text-breu" : "border-osso/25 hover:border-osso/60")}
          >
            {c.nome}
            <span className="ml-2 tabular-nums opacity-60">
              {c.id === "todas" ? produtos.length : produtos.filter((p) => p.categoria === c.id).length}
            </span>
          </button>
        ))}
      </div>

      {grupos.map((g) => (
        <div key={g.id} id={g.id} className="mt-16 scroll-mt-8">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-osso/10 pb-4">
            <h3 className="text-2xl font-medium tracking-tight md:text-3xl">{g.nome}</h3>
            <p className="text-sm text-osso/55">{g.descricao}</p>
          </div>
          <div className="mt-10 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
            {g.itens.map((p) => (
              <CartaoProduto key={p.id} produto={p} onAbrir={onAbrir} />
            ))}
          </div>
        </div>
      ))}
    </>
  )
}
