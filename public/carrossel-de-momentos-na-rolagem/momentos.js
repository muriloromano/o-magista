// Carrossel guiado pela rolagem: a primeira foto ocupa a tela, encolhe para a fileira e, a cada trecho rolado,
// a foto da vez se alarga. A faixa inclina conforme a velocidade.
const $ = (s, raiz = document) => raiz.querySelector(s);
const limitar = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const entre = (x, a, b) => limitar((x - a) / (b - a));
const suave = (x) => x * x * (3 - 2 * x);
const misturar = (a, b, t) => a + (b - a) * t;

const secao = $('.momentos'), fotos = [...document.querySelectorAll('.card')], paginas = [...document.querySelectorAll('.pager button')];
const pager = $('.pager'), leitura = $('#mRead'), numero = $('#mNum'), rotulo = $('#mLab'), legenda = $('.m-cap'), titulo = $('#mTitle'), descricao = $('#mDesc');
const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Adaptado (O Magista): dentro do site, a cena não rola sozinha. Quem rola é a página, e o quadro fica preso
// na tela dentro de um bloco alto ([data-momentos]); o progresso dessa rolagem vira a "rolagem" da cena.
const moldura = (() => { try { return window.frameElement?.closest('[data-momentos]') ?? null; } catch { return null; } })();
if (moldura) document.documentElement.classList.add('embutido');
const rolagem = () => {
  if (!moldura) return scrollY;
  const r = moldura.getBoundingClientRect(), curso = moldura.offsetHeight - parent.innerHeight;
  return secao.offsetTop + limitar(-r.top / Math.max(1, curso)) * (secao.offsetHeight - innerHeight);
};

let ativo = -1, mostrado = rolagem(), velocidade = 0, antes = performance.now();

function escrever(i) {
  if (i === ativo) return;
  ativo = i;
  const d = fotos[i].dataset;
  leitura.classList.add('swap');
  numero.replaceChildren(Object.assign(document.createElement('span'), { textContent: d.palavra }));
  rotulo.textContent = d.tag;
  titulo.textContent = d.titulo;
  descricao.textContent = d.texto;
  requestAnimationFrame(() => requestAnimationFrame(() => leitura.classList.remove('swap')));
  paginas.forEach((b, n) => b.classList.toggle('on', n === i));
}

paginas.forEach((b, i) => b.addEventListener('click', () => {
  const alvo = misturar(.3, .96, i / (fotos.length - 1));
  if (moldura) {
    parent.scrollTo({ top: moldura.getBoundingClientRect().top + parent.scrollY + (moldura.offsetHeight - parent.innerHeight) * alvo, behavior: reduzido ? 'auto' : 'smooth' });
    return;
  }
  const total = secao.offsetHeight - innerHeight;
  scrollTo({ top: secao.offsetTop + total * alvo, behavior: reduzido ? 'auto' : 'smooth' });
}));

function quadro(agora) {
  const dt = Math.min(.05, (agora - antes) / 1000) || .016;
  antes = agora;
  const anterior = mostrado;
  mostrado += (rolagem() - mostrado) * (reduzido ? 1 : 1 - Math.exp(-dt * 7));
  const L = secao.clientWidth, A = innerHeight;
  velocidade += ((mostrado - anterior) / dt / A - velocidade) * (1 - Math.exp(-dt * 6));
  const e = entre(mostrado - secao.offsetTop, 0, secao.offsetHeight - A);
  const celular = L < 760, n = fotos.length;
  const c = entre(e, .3, .96) * (n - 1), atual = Math.round(c);
  const margem = celular ? 16 : Math.max(16, Math.min(44, L * .029));
  const util = L - margem * 2, vao = celular ? 10 : 14, topo = A * (celular ? .17 : .29), alto = A * (celular ? .56 : .5), ganho = celular ? 1.9 : 2.2; // seis peças: a da vez abre mais
  const pesos = fotos.map((_, i) => 1 + ganho * Math.max(0, 1 - Math.abs(i - c)));
  const unidade = celular ? util * .8 / (1 + ganho) : (util - vao * (n - 1)) / pesos.reduce((s, p) => s + p, 0);
  const inicios = [];
  let x = 0;
  for (let i = 0; i < n; i++) { inicios.push(x); x += pesos[i] * unidade + vao; }
  let origem = margem;
  if (x - vao > util + 1) {
    const i = Math.floor(c), f = c - i, k = Math.min(i + 1, n - 1);
    origem = L / 2 - misturar(inicios[i] + pesos[i] * unidade / 2, inicios[k] + pesos[k] * unidade / 2, f);
  }
  const encolher = suave(entre(e, .06, .24));
  const inclinar = reduzido ? 0 : limitar(velocidade * 3, -4, 4) * suave(entre(e, .24, .32));

  fotos.forEach((foto, i) => {
    let esq = origem + inicios[i], cima = topo, larg = pesos[i] * unidade, alt = alto, opacidade = 1, desloc = '';
    if (i === 0) {
      esq = misturar(0, esq, encolher); cima = misturar(0, cima, encolher); larg = misturar(L, larg, encolher); alt = misturar(A, alt, encolher);
    } else {
      opacidade = suave(entre(e, .12 + i * .012, .26 + i * .012));
      desloc = `translate(${(1 - opacidade) * 60}px,${(1 - opacidade) * 30}px)`;
    }
    Object.assign(foto.style, { left: `${esq}px`, top: `${cima}px`, width: `${larg}px`, height: `${alt}px`, opacity: opacidade, visibility: opacidade < .002 ? 'hidden' : '', transform: `${desloc} skewX(${-inclinar}deg)` });
    $('img', foto).style.transform = `translateX(${(i - c) * -3}%) scale(${1 + (i === 0 ? (1 - encolher) * .08 : 0) + Math.min(.08, Math.abs(velocidade) * .04)})`;
    // No celular a foto mantém o tamanho da peça aberta, para a camiseta aparecer inteira na tela em pé.
    const larga = celular ? Math.max(larg, unidade * (1 + ganho)) * 1.24 : 0;
    $('img', foto).style.width = celular ? `${larga}px` : '';
    $('img', foto).style.left = celular ? `${(larg - larga) / 2}px` : '';
    $('.tag', foto).style.opacity = encolher;
  });

  escrever(e < .24 ? 0 : limitar(atual, 0, n - 1));
  const foco = fotos[ativo].style;
  leitura.style.opacity = suave(entre(e, .2, .28));
  leitura.style.transform = `translate(${parseFloat(foco.left) + (celular ? 14 : 18)}px,${parseFloat(foco.top) + parseFloat(foco.height) - (celular ? 72 : 84)}px)`;
  pager.style.opacity = legenda.style.opacity = encolher;
  paginas.forEach((b, i) => b.style.setProperty('--k', limitar(1 - Math.abs(i - c))));
  requestAnimationFrame(quadro);
}
requestAnimationFrame(quadro);
