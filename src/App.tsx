import { useCallback, useEffect, useState } from "react"
import HeroEsculturaLiquida from "@/components/integra/hero-escultura-liquida"
import CarrosselDeMomentosNaRolagem from "@/components/integra/carrossel-de-momentos-na-rolagem"
import { BotaoComprar, DetalheProduto, SeloLoja, Vitrine } from "@/components/vitrine/vitrine"
import { MenuCelular } from "@/components/menu-celular"
import { COLECOES, LOJA, formatarPreco, type Produto } from "@/data/produtos"
import { useCatalogo } from "@/lib/catalogo"
import { irPara, useRota } from "@/lib/rota"
import { BotaoCarrinho, Carrinho } from "@/components/loja/carrinho"
import { ProdutoYoudraw } from "@/components/loja/produto-youdraw"
import { VitrineYoudraw } from "@/components/loja/vitrine-youdraw"
import type { ProdutoCard } from "@/lib/youdraw"

/* Troque pelo link real do Instagram da marca. */
const INSTAGRAM_URL = "#"

/* ── peças ─────────────────────────────────────────────────────────── */

/** Logo branco. No tema claro do hero, a navegação inteira é invertida e ele sai preto. */
function Logo({ className = "" }: { className?: string }) {
  return <img src="/img/logo-light.png" alt="O Magista" draggable={false} className={"inline-block object-contain align-middle " + className} style={{ aspectRatio: "900 / 327" }} />
}

function Estrela({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 10 16" className={className} aria-hidden="true">
      <path d="M5 0C5.6 5 6.6 7 10 8 6.6 9 5.6 11 5 16 4.4 11 3.4 9 0 8 3.4 7 4.4 5 5 0Z" fill="currentColor" />
    </svg>
  )
}

function Faixa() {
  const itens = ["Vista o que você conjura", "Chapéu de fascista é marreta na cabeça", "Lobo em pele de cordeiro", "Solve et coagula", "Faça do seu estilo um ritual"]
  const linha = (
    <div className="flex shrink-0 items-center gap-10 pr-10">
      {itens.map((t) => (
        <span key={t} className="flex items-center gap-10 whitespace-nowrap">
          {t}
          <Estrela className="h-4 w-3 text-sangue" />
        </span>
      ))}
    </div>
  )
  return (
    <div className="overflow-hidden border-y border-osso/10 py-5 font-serif text-2xl italic text-osso/80 md:text-3xl" aria-hidden="true">
      <div className="faixa flex w-max">
        {linha}
        {linha}
      </div>
    </div>
  )
}

/** Peças da API no formato do carrossel. A palavra grande é a mais marcante do título ("Oversized Gato" vira "Gato"). */
function paraCarrossel(produtos: ProdutoCard[]) {
  return produtos
    .filter((p) => p.imagem_url && p.disponivel)
    .slice(0, 6)
    .map((p) => ({
      palavra: p.titulo.split(/\s+/).find((t) => t.length > 2 && !/^(camisetas?|camisas?|oversized|premium)$/i.test(t)) ?? p.titulo,
      titulo: p.titulo,
      tag: (p.preco_max_centavos > p.preco_min_centavos ? "a partir de " : "") + formatarPreco(p.preco_min_centavos),
      imagem: p.imagem_url!,
    }))
}

const POLITICAS = { trocas: "Trocas", envio: "Envio", privacidade: "Privacidade", termos: "Termos" } as const

export default function App() {
  const catalogo = useCatalogo()
  const rota = useRota()
  const [carrinho, setCarrinho] = useState(false)
  const yd = catalogo.fonte === "youdraw" ? catalogo : null
  const loppi = catalogo.fonte === "loppi"
  const produtos = catalogo.fonte === "loppi" ? catalogo.produtos : []
  const pecas = yd ? paraCarrossel(yd.produtos) : undefined
  const parcelamento = yd?.loja?.parcelamento
  /* Fechar um produto aberto a partir de uma coleção não pode perder o filtro. */
  const [filtro, setFiltro] = useState(rota.tipo === "colecao" ? rota.slug : "")
  if (rota.tipo === "colecao" && filtro !== rota.slug) setFiltro(rota.slug)
  if (rota.tipo === "inicio" && filtro) setFiltro("")
  const pronto = catalogo.fonte !== "carregando"
  const [chegouPorColecao] = useState(rota.tipo === "colecao")
  useEffect(() => {
    if (pronto && chegouPorColecao) document.getElementById("primeira-edicao")?.scrollIntoView({ behavior: "instant" })
  }, [pronto, chegouPorColecao])
  const [aberto, setAberto] = useState<Produto | null>(null)
  const fechar = useCallback(() => setAberto(null), [])
  const colecao = COLECOES[0]
  const daColecao = produtos.filter((p) => p.colecao === colecao.id)
  const gato = produtos.find((p) => p.id === "oversized-gato")
  const gatoYd = yd?.produtos.find((p) => p.disponivel && /gato/i.test(p.titulo) && !/quadro|placa|ecobag|p[oô]ster/i.test(p.titulo))
  const total = yd ? yd.produtos.length : daColecao.length

  return (
    <div className="bg-breu font-sans text-osso">
      <MenuCelular logo={<Logo className="h-8" />} loja={loppi ? LOJA : undefined} />
      <HeroEsculturaLiquida
        className="hero-principal"
        src="/img/mago-light.png"
        darkSrc="/img/mago-dark.png"
        mobileSrc="/img/mago-light.png"
        mobileDarkSrc="/img/mago-dark.png"
        imageAlt="Gravura de um mago de capuz e barba longa, fumando; a fumaça sobe em espirais"
        theme="dark"
        background="#ECEAE5"
        darkBackground="#111110"
        accentColor="#C8342E"
        brand={<Logo className="h-9 md:h-10" />}
        navLinks={[
          { label: "Loja", href: "#primeira-edicao" },
          { label: "Gato Preto", href: "#gato" },
          { label: "Manifesto", href: "#manifesto" },
          { label: "Contato", href: "#contato" },
        ]}
        navCta={{ label: "Comprar", href: "#primeira-edicao" }}
        eyebrow="Vestuário ocultista · oversized"
        headline={"Vista o que\nvocê conjura."}
        headlineAccent="você conjura."
        body="O Magista nasce do encontro entre magia, ocultismo e cultura urbana. Camisetas oversized e ecobags que transformam gravuras de antigos grimórios em estilo, identidade e resistência antifascista. Uma forma de trazer a magia para o cotidiano e vestir aquilo em que acreditamos."
        primaryCta={{ label: "Ver a Primeira Edição", href: "#primeira-edicao" }}
        secondaryCta={{ label: "Manifesto", href: "#manifesto" }}
        hint="Passe o mouse pelo mago"
        hintTouch="Toque no mago"
        backdropText="magista"
        showCredit={false}
        sculptureScale={1.25}
        strength={1.1}
        turbulence={1.2}
      />

      <Faixa />

      {/* As peças da Primeira Edição, uma a uma, guiadas pela rolagem */}
      <section aria-label="As peças da Primeira Edição" className="bg-breu">
        {pronto ? (
          (loppi || (pecas && pecas.length > 1)) && <CarrosselDeMomentosNaRolagem altura="100svh" rolagem="var(--rolagem-carrossel)" pecas={pecas} />
        ) : (
          <div style={{ height: "var(--rolagem-carrossel)" }} />
        )}
      </section>

      {/* O Magista — Primeira Edição (loja) */}
      <section id="primeira-edicao" className="mx-auto max-w-7xl scroll-mt-6 px-5 py-20 md:px-12 md:py-32" aria-labelledby="titulo-edicao">
        <div className="flex flex-wrap items-end justify-between gap-8 max-md:gap-6">
          <div>
            <p className="flex items-center gap-3 text-xs uppercase tracking-[.14em] text-osso/60">
              <span className="h-px w-7 bg-current" /> Loja oficial{total > 0 && ` · ${total} ${total === 1 ? "peça" : "peças"}`}
            </p>
            <h2 id="titulo-edicao" className="mt-5 text-[clamp(2.75rem,14vw,4rem)] font-medium leading-[.95] tracking-[-.04em] md:text-7xl">
              O Magista —
              <br />
              <span className="font-serif font-normal italic text-sangue">Primeira Edição.</span>
            </h2>
            <p className="mt-6 max-w-lg text-lg text-osso/70 max-md:mt-4 max-md:text-base">{colecao.chamada}</p>
          </div>
          {loppi && (
          <div className="max-w-xs rounded-sm border border-osso/10 p-5 max-md:w-full max-md:max-w-none max-md:p-4">
            <SeloLoja className="text-osso" />
            <p className="mt-3 text-sm leading-relaxed text-osso/60">
              Pagamento, tamanho, cor, frete e entrega são feitos na {LOJA.nome}, a plataforma que produz e envia as peças.
            </p>
            <a href={LOJA.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4">
              Ver a loja na {LOJA.nome}
            </a>
          </div>
          )}
          {yd && (
            <div className="max-w-xs rounded-sm border border-osso/10 p-5 max-md:w-full max-md:max-w-none max-md:p-4">
              <p className="text-xs uppercase tracking-[.12em]">Pix ou cartão</p>
              <p className="mt-3 text-sm leading-relaxed text-osso/60">
                {parcelamento && parcelamento.sem_juros > 1 ? `Em até ${parcelamento.sem_juros}x sem juros. ` : ""}O frete é calculado no checkout, antes de pagar.
              </p>
            </div>
          )}
        </div>

        {loppi && <Vitrine produtos={daColecao} onAbrir={setAberto} />}
        {yd && <VitrineYoudraw produtos={yd.produtos} colecoes={yd.colecoes} atual={filtro} />}
        {!loppi && !yd && (
          <p className="mt-16 text-lg text-osso/70" role="status">
            {catalogo.fonte === "indisponivel" ? catalogo.mensagem : "Carregando as peças…"}
          </p>
        )}
      </section>

      {/* Gato Preto */}
      <section id="gato" className="scroll-mt-6 max-md:scroll-mt-15 fundo-osso">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 md:grid-cols-[1.1fr_1fr] md:px-12 md:py-32 max-md:gap-8">
          <img src="/img/loppi/gato-branca-1.jpg" alt="Camiseta oversized off-white com um gato preto eriçado e uma faca na ponta do rabo" loading="lazy" className="aspect-square w-full rounded-sm object-cover invert max-md:-mx-5 max-md:w-[calc(100%+2.5rem)] max-md:max-w-none max-md:rounded-none" />
          <div>
            <p className="flex items-center gap-3 text-xs uppercase tracking-[.14em] text-osso/60">
              <span className="h-px w-7 bg-current" /> Estampa no peito
            </p>
            <h2 className="mt-5 text-5xl font-medium leading-[.95] tracking-[-.04em] md:text-6xl">
              Gato preto dá azar. <span className="max-md:block font-serif font-normal italic text-[#85ede9]">Para quem merece.</span>
            </h2>
            <p className="surge mt-8 max-w-md text-lg leading-relaxed text-osso/75 max-md:mt-6 max-md:text-[17px]">
              Pelo eriçado, dentes à mostra e uma faca na ponta do rabo. O gato preto, historicamente associado ao azar e à superstição, carrega nesta estampa um símbolo de proteção, independência e resistência. Não é mau agouro, é instinto de defesa.
            </p>
            {gato && (
              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
                <BotaoComprar produto={gato} claro={false} className="invert" />
                <button type="button" onClick={() => setAberto(gato)} className="text-[15px] font-medium underline underline-offset-4">
                  Detalhes e medidas
                </button>
                <span className="w-full text-sm text-osso/60">
                  {gato.nome} · {formatarPreco(gato.precoCentavos)} · {LOJA.selo}
                </span>
              </div>
            )}
            {gatoYd && (
              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
                <button type="button" onClick={() => irPara("produto", gatoYd.slug)} className="inline-flex h-12 items-center rounded-full bg-breu px-6 text-[15px] font-medium text-osso invert transition hover:-translate-y-px">
                  Comprar
                </button>
                <span className="text-sm text-osso/60">
                  {gatoYd.titulo} · {formatarPreco(gatoYd.preco_min_centavos)}
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Manifesto */}
      <section id="manifesto" className="mx-auto max-w-7xl scroll-mt-6 px-5 py-20 md:px-12 md:py-36">
        <div className="grid gap-12 max-md:gap-8 md:grid-cols-[1fr_1.4fr]">
          <div className="md:sticky md:top-12 md:self-start">
            <p className="flex items-center gap-3 text-xs uppercase tracking-[.14em] text-osso/60">
              <span className="h-px w-7 bg-current" /> Manifesto
            </p>
            <Estrela className="mt-10 h-16 w-10 text-sangue max-md:hidden" />
            <div className="mt-10 max-md:-mx-5 max-md:mt-4">
              <HeroEsculturaLiquida
                src="/img/mago-manifesto.png"
                darkSrc="/img/mago-manifesto.png"
                mobileSrc="/img/mago-manifesto.png"
                mobileDarkSrc="/img/mago-manifesto.png"
                imageAlt="Gravura de um mago de capuz olhando para o alto, fumando; a fumaça sobe em espirais"
                theme="dark"
                darkBackground="#111110"
                showNav={false}
                themeToggle={false}
                eyebrow=""
                headline=""
                body=""
                primaryCta={{ label: "", href: "#" }}
                secondaryCta={{ label: "", href: "#" }}
                hint="Passe o mouse pelo mago"
                hintTouch="Toque no mago"
                backdropText=""
                showCredit={false}
                height="min(640px, 118vw)"
                mobileSculptureScale={1}
                dotSize={0.6}
                particleDensity={1.4}
                strength={1.1}
                turbulence={1.2}
              />
            </div>
          </div>
          <div>
            <p className="surge text-[2rem] font-medium leading-[1.1] tracking-[-.03em] md:text-5xl">
              A magia não está distante de nós. Ela habita o cotidiano, os símbolos que carregamos, nossas escolhas e a maneira como{" "}
              <span className="font-serif font-normal italic text-sangue">expressamos quem somos.</span>
            </p>
            <div className="mt-14 grid gap-x-12 gap-y-8 text-lg leading-relaxed text-osso/75 max-md:mt-8 max-md:gap-y-5 max-md:text-[17px] md:grid-cols-2">
              <p>
                O Magista nasce da vontade de aproximar o universo mágico da vida contemporânea, rompendo a distância entre o místico e o urbano. Através da moda,
                transformamos referências do ocultismo, da espiritualidade e do simbolismo em peças que carregam significado, autenticidade e estilo.
              </p>
              <p>
                Acreditamos que vestir também é um ato de manifestação. Cada estampa representa uma ideia, provoca questionamentos e convida a explorar aquilo que
                existe além do óbvio.
              </p>
              <p>
                Não queremos ditar crenças, impor caminhos ou limitar interpretações. Queremos incentivar a liberdade de pensamento, a curiosidade e a expressão
                individual.
              </p>
              <p>
                Nossa proposta é tornar a magia presente no cotidiano, sem abrir mão da estética, da personalidade e da atitude que fazem parte da cultura streetwear.
              </p>
            </div>
            <p className="surge mt-14 max-w-2xl text-2xl max-md:mt-10 max-md:border-l-2 max-md:border-sangue max-md:pl-5 leading-snug tracking-tight md:text-3xl">
              Porque vestir-se é mais do que escolher uma roupa. É manifestar quem somos e aquilo que desejamos transmitir ao mundo.
            </p>
            <p className="surge mt-12 border-t border-osso/10 pt-10 text-[2rem] leading-tight md:leading-normal font-medium tracking-[-.03em] md:text-5xl">
              O Magista. <span className="font-serif font-normal italic text-sangue">Faça do seu estilo um ritual.</span>
            </p>
          </div>
        </div>

        <dl className="mt-24 max-md:mt-14 grid gap-px overflow-hidden rounded-sm border border-osso/10 bg-osso/10 sm:grid-cols-3">
          {[
            ["Modelagem", "Oversized, ombro caído e gola canelada."],
            ["Bases", "Suedine 220g ou malhão Texture 300 g/m², em preto, off-white e bege."],
            ["Assinatura", "Logo O Magista no peito ou na nuca de toda camiseta."],
          ].map(([t, d]) => (
            <div key={t} className="bg-breu p-8 max-md:p-5">
              <dt className="text-xs uppercase tracking-[.14em] text-osso/50">{t}</dt>
              <dd className="mt-3 text-lg leading-snug">{d}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Contato */}
      <footer id="contato" className="scroll-mt-6 border-t border-osso/10">
        <div className="mx-auto max-w-7xl px-5 pb-[calc(env(safe-area-inset-bottom)+2.5rem)] pt-20 md:px-12 md:pt-32">
          <p className="max-w-2xl text-4xl font-medium leading-[1] tracking-[-.04em] md:text-6xl">
            {loppi ? "Loja oficial na " : "Faça do seu estilo "}
            <span className="font-serif font-normal italic text-sangue">{loppi ? `${LOJA.nome}.` : "um ritual."}</span>
          </p>
          <p className="mt-6 max-w-lg text-lg text-osso/70">
            {loppi ? "Escolha a peça aqui e finalize a compra na Loppi: pagamento, frete, produção e entrega ficam por conta da plataforma." : "Escolha a peça, coloque no carrinho e pague com Pix ou cartão."}
          </p>
          <div className="mt-10 flex flex-wrap gap-4 max-md:mt-8 max-md:gap-3 max-md:[&>a]:h-13 max-md:[&>a]:flex-auto max-md:[&>a]:justify-center">
            {loppi ? (
              <a href={LOJA.url} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center rounded-full fundo-osso px-6 text-[15px] font-medium transition hover:-translate-y-px">
                Visitar a loja na {LOJA.nome}
              </a>
            ) : (
              <a href="#primeira-edicao" className="inline-flex h-12 items-center rounded-full fundo-osso px-6 text-[15px] font-medium transition hover:-translate-y-px">
                Ver as peças
              </a>
            )}
            <a href={INSTAGRAM_URL} className="inline-flex h-12 items-center rounded-full border border-osso/25 px-6 text-[15px] transition hover:bg-osso hover:text-breu">
              Instagram
            </a>
          </div>
          {loppi && <SeloLoja className="mt-6 text-osso/50" />}
          {yd?.loja?.politicas && (
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-osso/60">
              {(Object.keys(POLITICAS) as (keyof typeof POLITICAS)[]).map((k) => {
                const url = yd.loja?.politicas?.[k]
                return (
                  url && (
                    <li key={k}>
                      <a href={url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-osso">
                        {POLITICAS[k]}
                      </a>
                    </li>
                  )
                )
              })}
            </ul>
          )}
          <Logo className="mt-24 max-md:mt-16 w-full opacity-90" />
          <div className="mt-8 flex flex-wrap justify-between gap-4 text-xs uppercase tracking-[.14em] text-osso/40">
            <span>© {new Date().getFullYear()} O Magista</span>
            <span>Vista o que você conjura</span>
          </div>
        </div>
      </footer>

      <DetalheProduto produto={aberto} onFechar={fechar} />
      {yd && rota.tipo === "produto" && <ProdutoYoudraw key={rota.slug} slug={rota.slug} loja={yd.loja} onAdicionado={() => setCarrinho(true)} />}
      {yd && !carrinho && rota.tipo !== "produto" && <BotaoCarrinho onAbrir={() => setCarrinho(true)} />}
      {yd && carrinho && <Carrinho onFechar={() => setCarrinho(false)} />}
    </div>
  )
}
