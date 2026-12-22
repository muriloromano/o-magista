/**
 * Conexão com a YouDraw (catálogo e checkout), conforme o guia da API v1.
 * Pagamento, frete e pedidos acontecem no checkout deles; aqui só há leitura e o POST do carrinho.
 */
const LOJA_ID = "6a04a3ee-eb5d-4e7e-8afc-3262541565d6"
/* A API só aceita os domínios cadastrados no painel; em desenvolvimento o Vite repassa a chamada (vite.config.ts). */
const API_BASE = `${import.meta.env.DEV ? "/youdraw" : "https://api.youdraw.com.br"}/api/storefront/v1/lojas/${LOJA_ID}`

export type Centavos = number

export interface ProdutoCard {
  id: number
  slug: string
  titulo: string
  preco_min_centavos: Centavos
  preco_min_comparado_centavos: Centavos | null
  preco_max_centavos: Centavos
  imagem_url: string | null
  imagem_hover_url: string | null
  cores: { nome: string; hex: string | null }[]
  colecoes: string[]
  disponivel: boolean
}

export interface Variante {
  id: number
  cor: string | null
  cor_hex: string | null
  tamanho: string | null
  preco_centavos: Centavos
  preco_comparado_centavos: Centavos | null
  disponivel: boolean
}

export interface ProdutoCompleto extends ProdutoCard {
  descricao: string | null
  fotos: { url: string | null; cor: string | null }[]
  variantes: Variante[]
  medidas: { colunas: string[]; linhas: Record<string, string[]> } | null
}

export interface Colecao {
  slug: string
  nome: string
  descricao: string | null
}

export interface DadosDaLoja {
  parcelamento: { sem_juros: number; parcela_minima_centavos: Centavos } | null
  politicas: Partial<Record<"privacidade" | "termos" | "trocas" | "envio", string | null>> | null
}

interface CorpoDeErro {
  message?: string
  motivo?: string
  errors?: Record<string, string[]>
}

export class ErroDaApi extends Error {
  status: number
  corpo: CorpoDeErro
  constructor(status: number, corpo: CorpoDeErro) {
    super(Object.values(corpo.errors ?? {})[0]?.[0] ?? corpo.message ?? `Erro ${status}`)
    this.status = status
    this.corpo = corpo
  }
}

async function chamar<T>(caminho: string, init?: RequestInit): Promise<T> {
  const resposta = await fetch(`${API_BASE}/${caminho}`, {
    ...init,
    signal: AbortSignal.timeout(12000),
    headers: { Accept: "application/json", ...(init?.body ? { "Content-Type": "application/json" } : {}) },
  })
  if (!resposta.ok) throw new ErroDaApi(resposta.status, await resposta.json().catch(() => ({})))
  return resposta.json() as Promise<T>
}

export async function listarProdutos(): Promise<ProdutoCard[]> {
  const todos: ProdutoCard[] = []
  for (let pagina = 1, total = 1; pagina <= total; pagina++) {
    const r = await chamar<{ data: ProdutoCard[]; meta: { total_paginas: number } }>(`produtos?por_pagina=48&pagina=${pagina}`)
    todos.push(...r.data)
    total = r.meta.total_paginas
  }
  return todos
}

export const listarColecoes = async () => (await chamar<{ data: Colecao[] }>("colecoes")).data
export const buscarLoja = async () => (await chamar<{ data: DadosDaLoja }>("loja")).data
export const buscarProduto = async (slugOuId: string | number) => (await chamar<{ data: ProdutoCompleto }>(`produtos/${encodeURIComponent(slugOuId)}`)).data

/** "até 3x de R$ 50,00 sem juros", ou null quando não há parcelamento para o valor. */
export function parcelas(centavos: Centavos, loja: DadosDaLoja | null): { vezes: number; valor: Centavos } | null {
  const p = loja?.parcelamento
  if (!p) return null
  const vezes = Math.min(p.sem_juros, Math.floor(centavos / Math.max(1, p.parcela_minima_centavos)))
  return vezes > 1 ? { vezes, valor: Math.ceil(centavos / vezes) } : null
}

/* ── origem da primeira visita ─────────────────────────────────────── */

const CHAVE_ORIGEM = `origem:${LOJA_ID}`
const CAMPOS_DE_ORIGEM = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid"]

/** Chamada uma vez, quando o site abre. Só grava na primeira visita. */
export function guardarOrigemDaPrimeiraVisita() {
  try {
    if (localStorage.getItem(CHAVE_ORIGEM)) return
    const url = new URL(window.location.href)
    const origem: Record<string, string> = { landing_path: url.pathname }
    for (const campo of CAMPOS_DE_ORIGEM) {
      const valor = url.searchParams.get(campo)
      if (valor) origem[campo] = valor
    }
    if (document.referrer) origem.referrer = document.referrer
    localStorage.setItem(CHAVE_ORIGEM, JSON.stringify(origem))
  } catch {
    /* sem armazenamento: a venda segue, só perde a origem */
  }
}

function lerOrigem(): Record<string, string> | undefined {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_ORIGEM) ?? "null") ?? undefined
  } catch {
    return undefined
  }
}

/* ── carrinho no navegador: só ids e quantidade, nunca preço ───────── */

const CHAVE_CARRINHO = `carrinho:${LOJA_ID}`
export const MAX_POR_ITEM = 20
export const MAX_ITENS = 10

export interface ItemDoCarrinho {
  produto: number
  variante: number
  quantidade: number
}

let itens: ItemDoCarrinho[] = lerGravado()
const ouvintes = new Set<() => void>()

function lerGravado(): ItemDoCarrinho[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(CHAVE_CARRINHO) ?? "[]")
    if (!Array.isArray(v)) return []
    return v.filter((i) => [i?.produto, i?.variante, i?.quantidade].every((n) => Number.isInteger(n) && n > 0))
  } catch {
    return []
  }
}

function gravar(novos: ItemDoCarrinho[]) {
  itens = novos
  try {
    localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(novos))
  } catch {
    /* navegador sem armazenamento: o carrinho vale só nesta página */
  }
  ouvintes.forEach((f) => f())
}

window.addEventListener("storage", (ev) => {
  if (ev.key !== CHAVE_CARRINHO) return
  itens = lerGravado()
  ouvintes.forEach((f) => f())
})

export const lerCarrinho = () => itens
export function ouvirCarrinho(f: () => void) {
  ouvintes.add(f)
  return () => void ouvintes.delete(f)
}

/** Devolve false quando o carrinho já tem o máximo de peças diferentes. */
export function adicionarAoCarrinho(produto: number, variante: number): boolean {
  const atual = itens.find((i) => i.variante === variante && i.produto === produto)
  if (atual) {
    mudarQuantidade(atual, atual.quantidade + 1)
    return true
  }
  if (itens.length >= MAX_ITENS) return false
  gravar([...itens, { produto, variante, quantidade: 1 }])
  return true
}

/** Quantidade zero remove a linha. */
export function mudarQuantidade(item: ItemDoCarrinho, quantidade: number) {
  const q = Math.min(MAX_POR_ITEM, quantidade)
  const mesma = (i: ItemDoCarrinho) => i.produto === item.produto && i.variante === item.variante
  gravar(q < 1 ? itens.filter((i) => !mesma(i)) : itens.map((i) => (mesma(i) ? { ...i, quantidade: q } : i)))
}

/** Cria o carrinho na YouDraw e leva o comprador ao checkout. */
export async function finalizarCompra(cupom: string) {
  const r = await chamar<{ data: { checkout_url: string } }>("carrinhos", {
    method: "POST",
    body: JSON.stringify({ itens, cupom: cupom || undefined, origem: lerOrigem() }),
  })
  window.location.assign(r.data.checkout_url)
}
