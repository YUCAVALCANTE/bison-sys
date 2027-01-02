// Bison.sys: peças de tela.
import { t, tx, L } from './i18n.js';
import { ordemNaTela } from './ordem.js';

// Estilos pelo CSSOM: a CSP (style-src 'self') bloqueia o atributo style escrito como texto.
function estilo(el, txt) {
  String(txt).split(';').forEach(par => { const i = par.indexOf(':'); if (i > 0) el.style.setProperty(par.slice(0, i).trim(), par.slice(i + 1).trim()); });
}

export function h(tag, attrs = {}, ...filhos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k === 'style') estilo(el, v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const f of filhos.flat(Infinity)) if (f != null && f !== false) el.append(f instanceof Node ? f : document.createTextNode(String(f)));
  return el;
}

// Elementos SVG (h() cria HTML)
const NS = 'http://www.w3.org/2000/svg';
export function s(tag, attrs = {}, ...filhos) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'style') estilo(el, v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const f of filhos.flat(Infinity)) if (f != null && f !== false) el.append(f instanceof Node ? f : document.createTextNode(String(f)));
  return el;
}

let vivo;
export function anunciar(msg) {
  vivo = vivo || document.getElementById('anuncio');
  if (!vivo) return;
  vivo.textContent = '';
  setTimeout(() => { vivo.textContent = msg; }, 50);
}

// Ação sem volta: o primeiro clique só pergunta e quem confirma é outro clique, separado.
// Duplo clique, toque duplo e tecla segurada contam como um clique só.
export function cliqueSeparado() {
  let ultimo = -1e9;
  return e => { const colado = e.detail > 1 || e.timeStamp - ultimo < 600; ultimo = e.timeStamp; return !colado; };
}

// Esvazia o elemento e devolve um append que ignora null/false (o append nativo escreveria "null")
export const limpar = el => {
  el.replaceChildren();
  return { append: (...k) => { el.append(...k.flat(Infinity).filter(x => x != null && x !== false)); return el; } };
};

export function svgUso(simbolo, viewBox, classe) {
  return s('svg', { viewBox, 'aria-hidden': 'true', class: classe }, s('use', { href: `#${simbolo}` }));
}

// Retratos em pixel art: Bison (cabeça do bisão), Faísca (centelha) e Quartzo (cristal), de img/pixel.svg.
// O GDD não define a espécie da aprendiz e do mentor; como no Finch.stat, eles aparecem como emblemas.
const SPRITE = { bison: 'cabeca', faisca: 'faisca', quartzo: 'quartzo' };
export function retrato(quem, classe = '') {
  // o Bison é o mesmo da cena de entrada: a cabeça recortada de img/bisao.png
  if (quem === 'bison') return s('svg', { viewBox: '78 8 44 44', 'aria-hidden': 'true', class: `retrato retrato-bison ${classe}` }, s('image', { href: 'img/bisao.png', width: 124, height: 92 }));
  return s('svg', { viewBox: '0 0 16 16', 'aria-hidden': 'true', class: `retrato retrato-${quem} ${classe}`, 'shape-rendering': 'crispEdges' }, s('use', { href: `img/pixel.svg#${SPRITE[quem] || 'cabeca'}` }));
}
const QUEM = { bison: 'quemBison', faisca: 'quemFaisca', quartzo: 'quemQuartzo' };
export const nomeQuem = q => t(QUEM[q] || 'quemBison');

export function fala(quem, ...conteudo) {
  return h('div', { class: `fala fala-${quem}` }, retrato(quem), h('div', { class: 'fala-balao' }, h('p', { class: 'fala-quem' }, nomeQuem(quem)), ...conteudo));
}

// Texto do conteúdo com **destaque** (só negrito; nada de HTML vindo do JSON)
export function rico(o, tag = 'p', attrs = {}) {
  const el = h(tag, attrs);
  String(tx(o)).split(/(\*\*[^*]+\*\*)/).forEach(p => {
    if (/^\*\*[^*]+\*\*$/.test(p)) el.append(h('strong', {}, p.slice(2, -2)));
    else if (p) el.append(p);
  });
  return el;
}

export function retorno(tipo, titulo, ...texto) {
  return h('div', { class: `retorno retorno-${tipo}`, role: tipo === 'nao' ? 'alert' : 'status' },
    h('p', { class: 'retorno-titulo' }, titulo), ...texto.filter(Boolean).map(x => typeof x === 'string' || (x && !(x instanceof Node)) ? rico(x) : x));
}

// Escolha acessível: um grupo de botões; cada um mostra o retorno da alternativa.
export function escolha(opcoes, aoEscolher, rotulo) {
  const grupo = h('div', { class: 'opcoes', role: 'group', 'aria-label': rotulo || null });
  ordemNaTela(opcoes).forEach((i, pos) => {
    const o = opcoes[i];
    const b = h('button', { class: 'opcao', type: 'button', 'data-op': i, onclick: () => aoEscolher(o, i, b) }, h('span', { class: 'opcao-letra', 'aria-hidden': 'true' }, 'ABCDE'[pos]), rico(o.texto, 'span'));
    grupo.append(b);
  });
  return grupo;
}

// Tabela simples de dados (fichas de campo). Valor null aparece como "sem registro".
export function tabelaDados({ colunas, linhas, legenda }) {
  return h('div', { class: 'tab-rolagem', tabindex: '0', role: 'region', 'aria-label': tx(legenda) || L('Tabela de dados', 'Data table') },
    h('table', { class: 'tab-dados' },
      legenda ? h('caption', {}, tx(legenda)) : null,
      h('thead', {}, h('tr', {}, colunas.map(c => h('th', { scope: 'col' }, tx(c))))),
      h('tbody', {}, linhas.map(l => h('tr', {}, l.map(v => v == null
        ? h('td', { class: 'nulo' }, h('span', { 'aria-hidden': 'true' }, '—'), h('span', { class: 'visualmente-oculto' }, L('sem registro', 'no record')))
        : h('td', { class: typeof v === 'number' ? 'num' : null }, typeof v === 'number' ? String(v).replace('.', L(',', '.')) : tx(v))))))));
}
export { L };
