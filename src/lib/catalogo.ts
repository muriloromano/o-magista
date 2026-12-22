/**
 * De onde vêm as peças do site.
 *
 * A fonte principal é a YouDraw: assim que houver um produto publicado no painel, o site inteiro
 * (carrossel, loja, carrinho e checkout) passa a usar o catálogo de lá.
 *
 * Enquanto a loja na YouDraw está vazia ou não responde, a reserva mostra o cadastro local
 * (src/data/produtos.ts) com os links da Loppi, para o site nunca ficar sem nada à venda.
 * Quando a mudança para a YouDraw terminar, troque RESERVA_LOPPI para false.
 */
import { useEffect, useState } from "react"
import { PRODUTOS, type Produto } from "@/data/produtos"
import { buscarLoja, listarColecoes, listarProdutos, type Colecao, type DadosDaLoja, type ProdutoCard } from "@/lib/youdraw"

const RESERVA_LOPPI = true

export type Catalogo =
  | { fonte: "carregando" }
  | { fonte: "youdraw"; produtos: ProdutoCard[]; colecoes: Colecao[]; loja: DadosDaLoja | null }
  | { fonte: "loppi"; produtos: Produto[] }
  | { fonte: "indisponivel"; mensagem: string }

const reserva = (mensagem: string): Catalogo =>
  RESERVA_LOPPI ? { fonte: "loppi", produtos: PRODUTOS.filter((p) => p.ativo) } : { fonte: "indisponivel", mensagem }

async function carregar(): Promise<Catalogo> {
  try {
    const [produtos, colecoes, loja] = await Promise.all([listarProdutos(), listarColecoes().catch(() => []), buscarLoja().catch(() => null)])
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
