/**
 * Como as peças da YouDraw são apresentadas no site. Nomes, preços, fotos e estoque vêm sempre da API;
 * aqui fica só a ordem na vitrine e qual foto abre cada peça. Peça fora desta lista aparece no fim, como veio.
 * A chave é o slug (fim do endereço /produto/<slug>).
 */
interface Apresentacao {
  slug: string
  /** Cor mostrada primeiro. */
  cor?: string
  /** A arte grande está nas costas: a foto das costas vira a capa. */
  costasPrimeiro?: boolean
}

const PECAS: Apresentacao[] = [
  { slug: "oversized-gato", cor: "Off-White" },
  { slug: "oversized-baphomet-premium", costasPrimeiro: true },
  { slug: "oversized-bruxa-premium", costasPrimeiro: true },
  { slug: "oversized-baphomet", costasPrimeiro: true },
  { slug: "bruxa" },
  { slug: "quadro-gato-preto" },
]

export const apresentacao = (slug: string): Apresentacao | undefined => PECAS.find((p) => p.slug === slug)

export function posicao(slug: string) {
  const i = PECAS.findIndex((p) => p.slug === slug)
  return i < 0 ? PECAS.length : i
}

/** Fotos de uma cor, na ordem em que o site as mostra. */
export function fotosDaCor(produto: { slug: string; fotos: { url: string | null; cor: string | null }[] }, cor: string | null): string[] {
  const todas = produto.fotos.filter((f) => f.url)
  const daCor = todas.filter((f) => !f.cor || f.cor === cor)
  const urls = [...new Set((daCor.length ? daCor : todas).map((f) => f.url!))]
  if (apresentacao(produto.slug)?.costasPrimeiro && urls.length > 1) [urls[0], urls[1]] = [urls[1], urls[0]]
  return urls
}
