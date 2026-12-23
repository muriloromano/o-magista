/**
 * Como as peças da YouDraw são apresentadas no site. Nomes, preços, fotos e estoque vêm sempre da API;
 * aqui fica só a ordem na vitrine, qual foto abre cada peça e, se houver, um texto próprio do site. Peça fora desta lista aparece no fim, como veio.
 * A chave é o slug (fim do endereço /produto/<slug>).
 */
interface Apresentacao {
  slug: string
  /** Cor mostrada primeiro. */
  cor?: string
  /** A arte grande está nas costas: a foto das costas vira a capa. */
  costasPrimeiro?: boolean
  /** Substitui a descrição do painel. Um parágrafo por linha; linhas com "* " viram lista. Apague para voltar a usar a do painel. */
  descricao?: string
}

const PECAS: Apresentacao[] = [
  {
    slug: "oversized-gato",
    cor: "Off-White",
    descricao: `Gato preto dá azar. Para quem merece.
Perseguido por superstições e cercado de mistérios, o gato preto carrega consigo o simbolismo da magia, da proteção e da independência.
Nesta peça, ele não é vítima da própria fama. Com pelos eriçados, dentes à mostra e uma faca na ponta do rabo, mostra que sabe se defender. Uma estampa que transforma o mau agouro em símbolo de resistência, personalidade e liberdade.
Confeccionada em malha Suedine de 220 g/m², a camiseta combina conforto, toque macio e caimento estruturado. Sua modelagem oversized traz a estética urbana para o universo da magia.
Detalhes da peça:
* Modelagem oversized.
* Malha Suedine de 220 g/m².
* Composição: 52% algodão e 48% poliéster.
* Toque macio e confortável.
* Mangas amplas e caimento despojado.
* Estampa frontal de grande formato.
* Assinatura da O Magista nas costas.
* Impressão em DTF.
* Disponível em preto e off-white.
O Magista — Arte antiga para vestir no presente.`,
  },
  {
    slug: "oversized-baphomet-premium",
    costasPrimeiro: true,
    descricao: `Vista aquilo que não precisa de explicação.
Símbolo da dualidade, do equilíbrio e da união dos opostos, Baphomet ganha uma nova expressão através do encontro entre a arte ocultista e o streetwear.
Confeccionada em malhão Texture 100% algodão, com gramatura de 300 g/m², a peça possui um tecido encorpado, caimento estruturado e modelagem oversized. Uma assinatura discreta no peito e uma estampa imponente nas costas traduzem a identidade da O Magista.
Detalhes da peça:
* 100% algodão.
* Gramatura de 300 g/m².
* Modelagem oversized com mangas amplas.
* Gola em ribana de 4 cm.
* Bainha de 4 cm.
* Estampas em DTF na frente e nas costas.
* Acabamento premium.
Arte antiga para vestir no presente.`,
  },
  {
    slug: "oversized-bruxa-premium",
    costasPrimeiro: true,
    descricao: `A magia nunca pediu permissão.
Inspirada nas antigas gravuras de bruxaria, a Oversized Bruxa Premium carrega o simbolismo da liberdade, do conhecimento e da insubmissão. Uma homenagem àqueles que desafiam dogmas, questionam imposições e escolhem escrever a própria história.
A estética dos antigos grimórios encontra o streetwear contemporâneo em uma peça de personalidade marcante, com a assinatura discreta da O Magista no peito e uma ilustração imponente nas costas.
Confeccionada em malhão Texture 100% algodão, com gramatura de 300 g/m², proporciona um caimento encorpado, modelagem ampla e acabamento premium.
Detalhes da peça:
* Malhão Texture 100% algodão.
* Gramatura premium de 300 g/m².
* Modelagem oversized.
* Gola em ribana de 4 cm.
* Bainha de 4 cm.
* Mangas amplas e caimento estruturado.
* Estampa de grande formato nas costas.
* Assinatura da O Magista no peito.
* Impressão em DTF.
O Magista — Arte antiga para vestir no presente.`,
  },
  {
    slug: "oversized-baphomet",
    costasPrimeiro: true,
    descricao: `Entre a luz e a sombra, existe o equilíbrio.
Inspirada na iconografia ocultista, a Oversized Baphomet representa a união dos opostos, a liberdade de pensamento e a busca pelo conhecimento. Uma peça que transforma o simbolismo esotérico em expressão urbana.
Confeccionada em malha Suedine de 220 g/m², combina toque macio, resistência e conforto para o dia a dia. Sua modelagem oversized proporciona um caimento amplo e despojado, com a assinatura da O Magista no peito e uma estampa marcante nas costas.
Detalhes da peça:
* Modelagem oversized.
* Malha Suedine de 220 g/m².
* Composição: 52% algodão e 48% poliéster.
* Toque macio e confortável.
* Mangas amplas e caimento despojado.
* Estampas em DTF na frente e nas costas.
* Ideal para composições streetwear.
O Magista — Arte antiga para vestir no presente.`,
  },
  {
    slug: "bruxa",
    descricao: `Carregue sua própria magia.
Inspirada nas antigas gravuras de bruxaria e nos mistérios do ocultismo, a Ecobag Bruxa celebra a liberdade, a rebeldia e o poder de quem nunca se deixou aprisionar pelas convenções.
Sua ilustração remete ao imaginário dos rituais e sabás, trazendo a estética dos antigos grimórios para o cotidiano.
Produzida em tecido 100% algodão, é uma alternativa reutilizável às sacolas plásticas, unindo praticidade, consciência e personalidade. Ideal para carregar livros, compras e, quem sabe, alguns instrumentos mágicos.
Detalhes do produto:
* Composição: 100% algodão.
* Modelagem Classic.
* Leve, prática e reutilizável.
* Alças longas para carregar no ombro.
* Estampa na frente e nas costas.
* Impressão digital DTG.
* Cor natural.
O Magista — Arte antiga para carregar no presente.`,
  },
  {
    slug: "quadro-gato-preto",
    descricao: `Gato preto dá azar. Para quem merece.
Durante séculos, o gato preto foi cercado de superstições e associado ao sobrenatural. Aqui, ele assume o controle da própria narrativa: pelos eriçados, dentes à mostra e uma faca na ponta do rabo. Um símbolo de independência, proteção e resistência.
Com uma estética sombria e irreverente, inspirada nas antigas gravuras ocultistas, esta peça transforma qualquer ambiente em uma extensão da sua personalidade.
Produzida em MDF com impressão de alta qualidade em vinil adesivo premium, a placa decorativa acompanha adesivos dupla face para uma instalação prática, sem precisar furar a parede.
Detalhes do produto:
* Placa de madeira MDF de 2 mm.
* Impressão em vinil adesivo premium.
* Ilustração em preto e branco.
* Fixação com adesivos dupla face inclusos.
* Instalação sem necessidade de furos.
* Disponível em diferentes tamanhos.
* Ideal para quartos, estúdios, escritórios e espaços criativos.
O Magista — Transforme seu espaço em um templo da sua própria essência.`,
  },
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
