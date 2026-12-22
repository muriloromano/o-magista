"use client";

// Carrossel de Momentos na Rolagem: Foto em tela cheia que vira uma fileira onde a imagem da vez se abre.
// A cena roda inteira dentro de um quadro isolado (index.html), com os módulos originais da página. Copie a pasta
// public/carrossel-de-momentos-na-rolagem/ (index.html, style.css, os .js e as mídias) para o seu projeto, ou aponte "src" para onde hospedar.
//
// Adaptado (O Magista): com "rolagem", o quadro fica preso na tela dentro de um bloco alto e é a rolagem da
// própria página que conduz a cena (momentos.js lê o bloco [data-momentos]). Assim a roda do mouse nunca fica
// presa dentro do quadro com a cena cortada pela metade.

export type CarrosselDeMomentosNaRolagemProps = {
  /** Endereço da cena. */
  src?: string;
  /** Altura do quadro. */
  altura?: string;
  /** Quanto a página rola enquanto o quadro fica preso (ex.: "420svh"). Sem isso, a cena rola dentro do quadro. */
  rolagem?: string;
  className?: string;
  /** Adaptado (O Magista): peças vindas da API. Sem isso, a cena usa as que estão escritas no index.html. */
  pecas?: { palavra: string; titulo: string; tag: string; imagem: string }[];
};

export default function CarrosselDeMomentosNaRolagem({
  src = "/carrossel-de-momentos-na-rolagem/index.html",
  altura = "min(100svh, 800px)",
  rolagem,
  className = "",
  pecas,
}: CarrosselDeMomentosNaRolagemProps) {
  const quadro = (
    <iframe
      src={src}
      title="Carrossel de Momentos na Rolagem"
      loading="lazy"
      allow="fullscreen"
      // No toque, o dedo sempre rola a página: alguns navegadores prendem o gesto dentro do iframe.
      className={"absolute inset-0 block size-full border-0" + (rolagem ? " pointer-coarse:pointer-events-none" : "")}
    />
  );

  if (rolagem) {
    return (
      <div data-momentos data-pecas={pecas && JSON.stringify(pecas)} className={`relative w-full ${className}`} style={{ height: rolagem }}>
        <div className="sticky top-0 isolate w-full overflow-hidden" style={{ height: altura, minHeight: "420px" }}>
          {quadro}
        </div>
      </div>
    );
  }

  return (
    <div className={`relative isolate w-full overflow-hidden ${className}`} style={{ height: altura, minHeight: "420px" }}>
      {quadro}
    </div>
  );
}
