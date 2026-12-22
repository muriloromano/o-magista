import { Trilho } from "@/components/vitrine/vitrine"
import { formatarPreco } from "@/data/produtos"
import { irPara } from "@/lib/rota"
import type { Colecao, ProdutoCard } from "@/lib/youdraw"

const ETIQUETA = "rounded-full bg-breu/85 px-3 py-1 text-[11px] uppercase tracking-[.14em] text-osso"

function Cartao({ produto: p, noTrilho }: { produto: ProdutoCard; noTrilho: boolean }) {
  const abrir = () => irPara("produto", p.slug)
  return (
    <article className={"group flex flex-col " + (noTrilho ? "max-sm:w-[82%] max-sm:shrink-0 max-sm:snap-start" : "")}>
      <button
        type="button"
        onClick={abrir}
        className="relative block aspect-square w-full overflow-hidden rounded-sm bg-[#e6e3dc] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sangue"
        aria-label={`Ver ${p.titulo}`}
      >
        {p.imagem_url && (
          <img src={p.imagem_url} alt={p.titulo} loading="lazy" className={"absolute inset-0 h-full w-full object-contain transition-opacity duration-500 " + (p.imagem_hover_url ? "group-hover:opacity-0" : "")} />
        )}
        {p.imagem_hover_url && (
          <img src={p.imagem_hover_url} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-contain opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        )}
        {!p.disponivel && <span className={"absolute left-3 top-3 " + ETIQUETA}>Esgotado</span>}
      </button>

      <div className="mt-5 flex items-start justify-between gap-4 max-sm:mt-4 max-sm:gap-3">
        <div className="min-w-0">
          <h4 className="text-xl font-medium leading-tight tracking-tight sm:leading-7">{p.titulo}</h4>
          {p.cores.length > 0 && <p className="mt-1 text-sm text-osso/55">{p.cores.map((c) => c.nome).join(", ")}</p>}
        </div>
        <p className="shrink-0 pt-0.5 text-right text-xl font-medium tabular-nums">
          {p.preco_max_centavos > p.preco_min_centavos && <span className="block text-xs font-normal text-osso/55">a partir de</span>}
          {p.preco_min_comparado_centavos && <s className="block text-sm font-normal text-osso/50">{formatarPreco(p.preco_min_comparado_centavos)}</s>}
          {formatarPreco(p.preco_min_centavos)}
        </p>
      </div>

      <div className="mt-auto pt-6 max-sm:pt-4">
        <button
          type="button"
          onClick={abrir}
          aria-label={`${p.disponivel ? "Comprar" : "Ver detalhes de"} ${p.titulo}`}
          className={
            "inline-flex h-12 items-center justify-center whitespace-nowrap rounded-full px-6 text-[15px] font-medium transition hover:-translate-y-px max-sm:w-full " +
            (p.disponivel ? "fundo-osso" : "border border-osso/25")
          }
        >
          {p.disponivel ? "Comprar" : "Ver detalhes"}
        </button>
      </div>
    </article>
  )
}

export function VitrineYoudraw({ produtos, colecoes, atual }: { produtos: ProdutoCard[]; colecoes: Colecao[]; atual: string }) {
  const comPecas = colecoes.filter((c) => produtos.some((p) => p.colecoes.includes(c.slug)))
  const colecao = colecoes.find((c) => c.slug === atual)
  const itens = atual ? produtos.filter((p) => p.colecoes.includes(atual)) : produtos
  const opcoes = [{ slug: "", nome: "Tudo" }, ...comPecas]
  return (
    <>
      {comPecas.length > 0 && (
        <div className="sem-barra mt-12 flex gap-2 max-sm:-mx-5 max-sm:mt-8 max-sm:overflow-x-auto max-sm:px-5 sm:flex-wrap" role="group" aria-label="Filtrar por coleção">
          {opcoes.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => (c.slug ? irPara("colecao", c.slug) : irPara("inicio"))}
              aria-pressed={atual === c.slug}
              className={"h-10 shrink-0 whitespace-nowrap rounded-full border px-5 text-sm transition max-sm:h-11 " + (atual === c.slug ? "border-transparent fundo-osso" : "border-osso/25 hover:border-osso/60")}
            >
              {c.nome}
            </button>
          ))}
        </div>
      )}
      {colecao?.descricao && <p className="mt-6 max-w-lg text-osso/70">{colecao.descricao}</p>}
      {itens.length ? (
        <Trilho key={atual} itens={itens} desenhar={(p, noTrilho) => <Cartao key={p.id} produto={p} noTrilho={noTrilho} />} />
      ) : (
        <p className="mt-12 text-lg text-osso/70">
          Não encontramos peças nesta coleção.{" "}
          <button type="button" onClick={() => irPara("inicio")} className="underline underline-offset-4">
            Ver todas
          </button>
        </p>
      )}
    </>
  )
}
