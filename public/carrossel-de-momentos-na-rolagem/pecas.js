// O Magista: troca as peças escritas no index.html pelas que o site recebeu da API da loja.
let pecas = null;
try { pecas = JSON.parse(window.frameElement?.closest('[data-momentos]')?.dataset.pecas ?? 'null'); } catch { /* fica com as do index.html */ }

if (pecas?.length) {
  const criar = (tag, props = {}, ...filhos) => { const e = Object.assign(document.createElement(tag), props); e.append(...filhos); return e; };
  document.querySelector('.moments').replaceChildren(...pecas.map((p) => {
    const figura = criar('figure', { className: 'card' },
      criar('div', { className: 'ph' }, criar('img', { src: p.imagem, alt: p.titulo })),
      criar('figcaption', {}, criar('span', { className: 'tag', textContent: p.titulo })));
    Object.assign(figura.dataset, { palavra: p.palavra, titulo: p.titulo, tag: p.tag, texto: '' });
    return figura;
  }));
  document.querySelector('.pager').replaceChildren(...pecas.map((_, i) => criar('li', {}, criar('button', { type: 'button', textContent: i + 1 }))));
}
