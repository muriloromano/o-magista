/**
 * Catálogo de reserva, com venda na Loppi. Só aparece enquanto a loja na YouDraw está vazia
 * ou fora do ar (ver src/lib/catalogo.ts). Os produtos da YouDraw são cadastrados no painel deles.
 *
 * Para cadastrar uma peça nova, alterar um preço ou trocar um link, edite só este arquivo.
 * A venda (variações, frete, pagamento e entrega) acontece na Loppi: o site é a vitrine.
 *
 * Imagens: coloque os arquivos em /public/img/loppi/ e aponte para eles aqui.
 */

/** Plataforma onde a compra é finalizada. */
export const LOJA = {
  nome: "Loppi",
  url: "https://loppi.com.br/o-magista",
  selo: "Compra segura via Loppi",
} as const

export type CategoriaId = "camisetas-oversized" | "ecobags" | "quadros"

/** Tabela de medidas usada pela peça (ver src/components/vitrine/guia-medidas.tsx). */
export type TabelaId = "suedine" | "texture" | "placa"

export const CATEGORIAS: { id: CategoriaId; nome: string; descricao: string }[] = [
  { id: "camisetas-oversized", nome: "Camisetas Oversized", descricao: "Modelagem ampla, ombro caído e estampa de grimório." },
  { id: "ecobags", nome: "Ecobags", descricao: "Algodão e a mesma arte das camisetas, para o dia a dia." },
  { id: "quadros", nome: "Quadros", descricao: "A gravura na parede: placa decorativa em cinco tamanhos." },
]

export type ColecaoId = "primeira-edicao"

export const COLECOES: { id: ColecaoId; nome: string; chamada: string }[] = [
  { id: "primeira-edicao", nome: "O Magista — Primeira Edição", chamada: "As primeiras peças da marca, à venda na loja oficial." },
]

export interface FotoProduto {
  src: string
  alt: string
  /** Rótulo curto mostrado sobre a foto: "Frente", "Costas", "Na pessoa"… */
  rotulo: string
}

export interface Produto {
  /** Identificador estável no site (não muda quando o nome muda). */
  id: string
  nome: string
  /** Linha de apoio: modelo, tecido. */
  modelo: string
  categoria: CategoriaId
  colecao: ColecaoId
  /** Preço em centavos, para não ter erro de arredondamento. 15000 = R$ 150,00 */
  precoCentavos: number
  /** Só quando o preço muda com o tamanho; precoCentavos é então o menor ("a partir de"). */
  precoPorTamanho?: Record<string, number>
  /** Link do produto na Loppi: o botão "Comprar agora" leva para cá. */
  urlCompra: string
  /** Handle do produto na Loppi (fim da URL). Chave para uma futura sincronização automática. */
  loppiHandle: string
  descricao: string
  /** Ficha técnica curta, como aparece na Loppi. */
  detalhes: string[]
  /** Cores à venda (a escolha é feita na Loppi). */
  cores: string[]
  /** Tamanhos à venda (a escolha é feita na Loppi). */
  tamanhos: string[]
  /** Tabela de medidas da peça na Loppi; null quando não há (tamanho único). */
  medidas: TabelaId | null
  /** A primeira foto é a capa do card; a segunda aparece ao passar o mouse. */
  fotos: FotoProduto[]
  /** false esconde a peça do site sem apagar o cadastro. */
  ativo: boolean
}

export const PRODUTOS: Produto[] = [
  {
    id: "oversized-gato",
    nome: "Oversized Gato",
    modelo: "Camiseta Oversized Suedine 220g",
    categoria: "camisetas-oversized",
    colecao: "primeira-edicao",
    precoCentavos: 15000,
    urlCompra: "https://loppi.com.br/products/gato-camiseta-oversized-suedine-220g",
    loppiHandle: "gato-camiseta-oversized-suedine-220g",
    descricao:
      "Pelo eriçado, dentes à mostra e uma faca na ponta do rabo. O gato preto, historicamente associado ao azar e à superstição, carrega nesta estampa um símbolo de proteção, independência e resistência.",
    detalhes: ["Suedine premium 220g", "52% algodão / 48% poliéster", "Estampa no peito, logo na nuca", "À venda na Loppi na cor preta, com estampa vermelha"],
    cores: ["Preto"],
    tamanhos: ["PP", "P", "M", "G", "GG", "G1", "G2", "G3"],
    medidas: "suedine",
    fotos: [
      { src: "/img/loppi/gato-branca-1.jpg", alt: "Camiseta oversized off-white com gato preto eriçado e faca no rabo, frente", rotulo: "Off-White" },
      { src: "/img/loppi/gato-1.jpg", alt: "Camiseta oversized preta com gato eriçado em vermelho e faca no rabo, frente", rotulo: "Preto" },
      { src: "/img/loppi/gato-2.jpg", alt: "Costas da camiseta preta com o logo O Magista em vermelho na nuca", rotulo: "Costas" },
    ],
    ativo: true,
  },
  {
    id: "oversized-baphomet-premium",
    nome: "Oversized Baphomet Premium",
    modelo: "Camiseta Oversized Texture",
    categoria: "camisetas-oversized",
    colecao: "primeira-edicao",
    precoCentavos: 20797,
    urlCompra: "https://loppi.com.br/products/oversized-baphomet-premium-camiseta-oversized-texture",
    loppiHandle: "oversized-baphomet-premium-camiseta-oversized-texture",
    descricao: "O bode sabático na moldura barroca, agora em bege e em malha texturizada encorpada. Gravura grande nas costas, logo no peito.",
    detalhes: ["Malhão Texture 100% algodão, 300 g/m²", "Gola ribana de 4 cm deslocada", "Bainha de 4 cm"],
    cores: ["Bege Costeiro"],
    tamanhos: ["P", "M", "G", "GG", "G2", "G3"],
    medidas: "texture",
    fotos: [
      { src: "/img/loppi/baphomet-premium-2.jpg", alt: "Costas da camiseta bege com o Baphomet na moldura barroca", rotulo: "Costas" },
      { src: "/img/loppi/baphomet-premium-1.jpg", alt: "Frente da camiseta bege com o logo O Magista no peito", rotulo: "Frente" },
    ],
    ativo: true,
  },
  {
    id: "oversized-bruxa-premium",
    nome: "Oversized Bruxa Premium",
    modelo: "Camiseta Oversized Texture",
    categoria: "camisetas-oversized",
    colecao: "primeira-edicao",
    precoCentavos: 20799,
    urlCompra: "https://loppi.com.br/products/bruxa-camiseta-oversized-texture",
    loppiHandle: "bruxa-camiseta-oversized-texture",
    descricao: "A bruxa de cabelo em chamas e o bode de pé, dançando juntos. Gravura nas costas, assinatura no peito, em malha texturizada encorpada.",
    detalhes: ["Malhão Texture 100% algodão, 300 g/m²", "Gola ribana de 4 cm deslocada", "Bainha de 4 cm"],
    cores: ["Off White"],
    tamanhos: ["P", "M", "G", "GG", "G2", "G3"],
    medidas: "texture",
    fotos: [
      { src: "/img/loppi/bruxa-2.jpg", alt: "Costas da camiseta off-white com a bruxa dançando com o bode", rotulo: "Costas" },
      { src: "/img/loppi/bruxa-1.jpg", alt: "Frente da camiseta off-white com o logo O Magista no peito", rotulo: "Frente" },
    ],
    ativo: true,
  },
  {
    id: "oversized-baphomet",
    nome: "Oversized Baphomet",
    modelo: "Camiseta Oversized Suedine 220g",
    categoria: "camisetas-oversized",
    colecao: "primeira-edicao",
    precoCentavos: 15000,
    urlCompra: "https://loppi.com.br/products/baphomet-camiseta-oversized-suedine-220g",
    loppiHandle: "baphomet-camiseta-oversized-suedine-220g",
    descricao: "O bode sabático na moldura barroca, como num grimório do século XIX. Gravura grande nas costas, logo no peito.",
    detalhes: ["Suedine premium 220g", "52% algodão / 48% poliéster", "Gravura nas costas, logo no peito"],
    cores: ["Off-White"],
    tamanhos: ["PP", "P", "M", "G", "GG", "G1", "G2", "G3"],
    medidas: "suedine",
    fotos: [
      { src: "/img/loppi/baphomet-2.jpg", alt: "Costas da camiseta off-white com o Baphomet na moldura barroca", rotulo: "Costas" },
      { src: "/img/loppi/baphomet-1.jpg", alt: "Frente da camiseta off-white com o logo O Magista no peito", rotulo: "Frente" },
    ],
    ativo: true,
  },
  {
    id: "ecobag-bruxa",
    nome: "Ecobag Bruxa",
    modelo: "Ecobag Classic",
    categoria: "ecobags",
    colecao: "primeira-edicao",
    precoCentavos: 5999,
    urlCompra: "https://loppi.com.br/products/bruxa-ecobag-1",
    loppiHandle: "bruxa-ecobag-1",
    descricao: "A dança da bruxa com o bode de um lado, o logo O Magista do outro. Para carregar a magia no dia a dia.",
    detalhes: ["100% algodão", "Reutilizável", "Estampa dos dois lados"],
    cores: ["Bege"],
    tamanhos: ["Único"],
    medidas: null,
    fotos: [
      { src: "/img/loppi/ecobag-1.jpg", alt: "Ecobag bege com a bruxa dançando com o bode", rotulo: "Frente" },
      { src: "/img/loppi/ecobag-2.jpg", alt: "Verso da ecobag bege com o logo O Magista", rotulo: "Verso" },
    ],
    ativo: true,
  },
  {
    id: "quadro-gato-preto",
    nome: "Quadro Gato Preto",
    modelo: "Placa decorativa",
    categoria: "quadros",
    colecao: "primeira-edicao",
    precoCentavos: 7691,
    precoPorTamanho: { "15 × 20": 7691, "20 × 30": 10547, "30 × 40": 16257, "40 × 60": 43401, "60 × 90": 111647 },
    urlCompra: "https://loppi.com.br/products/quadro-gato-preto-placa-decorativa",
    loppiHandle: "quadro-gato-preto-placa-decorativa",
    descricao: "O gato eriçado, com a faca na ponta do rabo e o aviso ao lado: gato preto dá azar, para quem merece. Pronto para a parede.",
    detalhes: ["Pôster em vinil adesivo sobre MDF de 2 mm", "Adesivos dupla face no verso, sem furar a parede", "Cinco tamanhos, de 15 × 20 a 60 × 90 cm"],
    cores: ["Natural"],
    tamanhos: ["15 × 20", "20 × 30", "30 × 40", "40 × 60", "60 × 90"],
    medidas: "placa",
    fotos: [{ src: "/img/loppi/quadro-gato-1.jpg", alt: "Placa decorativa branca com o gato preto e a frase Gato preto dá azar, para quem merece", rotulo: "Quadro" }],
    ativo: true,
  },
]

const reais = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })

export function formatarPreco(centavos: number) {
  return reais.format(centavos / 100)
}

/** Preço para exibição: "a partir de" quando varia com o tamanho. */
export function precoDe(p: Produto) {
  return (p.precoPorTamanho ? "a partir de " : "") + formatarPreco(p.precoCentavos)
}
