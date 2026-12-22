/**
 * De onde vêm as peças do site.
 *
 * A fonte principal é a YouDraw: assim que houver um produto publicado no painel, o site inteiro
 * (carrossel, loja, carrinho e checkout) passa a usar o catálogo de lá.
 *
 * Enquanto a loja na YouDraw está vazia ou não responde, a reserva mostra o cadastro local
 * (src/data/produtos.ts) com os links da Loppi. Desligada desde que a loja na YouDraw entrou no ar:
 * nesse caso o site mostra só um aviso. Para religar, troque RESERVA_LOPPI para true.
 */
import { useEffect, useState } from "react"
import { PRODUTOS, type Produto } from "@/data/produtos"
import { apresentacao, fotosDaCor, posicao } from "@/data/apresentacao"
import { buscarLoja, buscarProduto, listarColecoes, listarProdutos, type Colecao, type DadosDaLoja, type ProdutoCard } from "@/lib/youdraw"

const RESERVA_LOPPI: boolean = false

export type Catalogo =
  | { fonte: "carregando" }
  | { fonte: "youdraw"; produtos: ProdutoCard[]; colecoes: Colecao[]; loja: DadosDaLoja | null }
  | { fonte: "loppi"; produtos: Produto[] }
  | { fonte: "indisponivel"; mensagem: string }

const reserva = (mensagem: string): Catalogo =>
  RESERVA_LOPPI ? { fonte: "loppi", produtos: PRODUTOS.filter((p) => p.ativo) } : { fonte: "indisponivel", mensagem }

/** Aplica a ordem e a foto de capa escolhidas em src/data/apresentacao.ts. */
async function apresentar(p: ProdutoCard): Promise<ProdutoCard> {
  const a = apresentacao(p.slug)
  if (a?.cor) {
    const [capa, outra] = await buscarProduto(p.id)
      .then((d) => (d.variantes.some((v) => v.cor === a.cor && v.disponivel) ? fotosDaCor(d, a.cor!) : []))
      .catch(() => [])
    return capa ? { ...p, imagem_url: capa, imagem_hover_url: outra ?? null } : p
  }
  return a?.costasPrimeiro && p.imagem_hover_url ? { ...p, imagem_url: p.imagem_hover_url, imagem_hover_url: p.imagem_url } : p
}

async function carregar(): Promise<Catalogo> {
  try {
    const [produtos, colecoes, loja] = await Promise.all([
      listarProdutos().then((lista) => Promise.all(lista.sort((a, b) => posicao(a.slug) - posicao(b.slug)).map(apresentar))),
      listarColecoes().catch(() => []),
      buscarLoja().catch(() => null),
    ])
    return produtos.length ? { fonte: "youdraw", produtos, colecoes, loja } : reserva("As peças chegam em breve.")
  } catch {
    return reserva("A loja está fora do ar por um instante. Tente de novo daqui a pouco.")
  }
}

export function useCatalogo(): Catalogo {
  const [catalogo, setCatalogo] = useState<Catalogo>({ fonte: "carregando" })
  useEffect(() => {
    let vivo = true
    carregar().then((c) => vivo && setCatalogo(c))
    return () => {
      vivo = false
    }
  }, [])
  return catalogo
}
