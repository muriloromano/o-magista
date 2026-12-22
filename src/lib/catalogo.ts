/**
 * Camada entre o site e a origem dos produtos.
 *
 * Hoje os produtos vêm do cadastro local (src/data/produtos.ts). A Loppi não oferece uma API
 * pública de catálogo, então o site não simula carrinho nem checkout: cada produto leva ao
 * link oficial da Loppi.
 *
 * Integração futura: quando houver uma API (ou um feed/planilha exportada pela Loppi), crie
 * uma nova `FonteCatalogo` que busque os dados e devolva `Produto[]`, e troque `fonteAtiva`
 * abaixo. Os componentes da vitrine não precisam mudar. O campo `loppiHandle` de cada produto
 * é a chave para casar o cadastro local com os dados remotos (preço, estoque, fotos).
 */
import { useEffect, useState } from "react"
import { PRODUTOS, type Produto } from "@/data/produtos"

export interface FonteCatalogo {
  nome: string
  listarProdutos(): Promise<Produto[]>
}

/** Cadastro manual, mantido em src/data/produtos.ts. */
export const fonteLocal: FonteCatalogo = {
  nome: "cadastro local",
  async listarProdutos() {
    return PRODUTOS.filter((p) => p.ativo)
  },
}

/*
 * Exemplo de fonte remota, para quando existir um endpoint oficial:
 *
 * export const fonteLoppi: FonteCatalogo = {
 *   nome: "Loppi",
 *   async listarProdutos() {
 *     const remotos = await fetch(URL_DA_API).then((r) => r.json())
 *     // casar por loppiHandle e sobrescrever preço/estoque do cadastro local
 *     return PRODUTOS.filter((p) => p.ativo).map((p) => ({ ...p, ...mapear(remotos[p.loppiHandle]) }))
 *   },
 * }
 */

const fonteAtiva: FonteCatalogo = fonteLocal

/** Produtos ativos. Começa com o cadastro local, para a vitrine nunca aparecer vazia. */
export function useProdutos() {
  const [produtos, setProdutos] = useState<Produto[]>(() => PRODUTOS.filter((p) => p.ativo))
  useEffect(() => {
    let vivo = true
    fonteAtiva
      .listarProdutos()
      .then((lista) => vivo && setProdutos(lista))
      .catch(() => {
        /* mantém o cadastro local se a fonte remota falhar */
      })
    return () => {
      vivo = false
    }
  }, [])
  return produtos
}
