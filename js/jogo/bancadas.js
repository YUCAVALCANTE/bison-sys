// Bison.sys: as bancadas da Oficina Sílex. Cada bancada é um experimento com meta, não um formulário.
//   tabela      tabela de dados para ler (ex.: tabela de códigos)
//   classificar cada item recebe uma categoria
//   bits        lâmpadas com pesos (8, 4, 2, 1): acender até formar o número pedido
//   porta       uma porta lógica com interruptores: testar todas as combinações e preencher a tabela verdade
//   circuito    encaixar portas nos espaços e testar o circuito contra a tabela de casos
//   somador     somar em binário coluna a coluna, marcando a soma e o vai-um
//   memoria     latch SR, flip-flop D com relógio e registrador de 4 bits
// Toda bancada devolve { el, pronta() } e avisa ctx.aoMeta() quando a meta é cumprida e ctx.aoErro(detalhe) num erro.
import { t, tx, L } from './i18n.js';
import { h, s, limpar, rico, anunciar, tabelaDados } from './ui.js';
import * as M from './logica.js';
import { som } from './som.js';
import { alu, maquina, cache, entrada, pipeline, nucleos } from './bancadas-maq.js';

let serial = 0;
const NOME_PORTA = {
  AND: () => L('E (AND)', 'AND'), OR: () => L('OU (OR)', 'OR'), NOT: () => L('NÃO (NOT)', 'NOT'),
  NAND: () => L('NÃO-E (NAND)', 'NAND'), NOR: () => L('NÃO-OU (NOR)', 'NOR'), XOR: () => L('OU exclusivo (XOR)', 'XOR'), XNOR: () => L('XNOR', 'XNOR'),
};
export const nomePorta = p => (NOME_PORTA[p] || (() => p))();
const nomeDe = (def, nome) => (def.nomes && def.nomes[nome] ? tx(def.nomes[nome]) : nome);
const ligadoTxt = v => (v ? L('ligado (1)', 'on (1)') : L('desligado (0)', 'off (0)'));

// Painel de metas: lista de objetivos com marca de feito
// pintar(n) marca as n primeiras; pintar(Set) marca as metas do conjunto, em qualquer ordem
export function painelMetas(metas) {
  const lista = h('ol', { class: 'metas-lista' });
  const pintar = f => {
    const feito = i => (f instanceof Set ? f.has(i) : i < f);
    const atual = metas.findIndex((_, i) => !feito(i));
    limpar(lista).append(metas.map((m, i) => h('li', { class: feito(i) ? 'feita' : i === atual ? 'atual' : '' },
      h('span', { class: 'meta-marca', 'aria-hidden': 'true' }, feito(i) ? '■' : '□'),
      h('span', {}, typeof m === 'string' ? m : tx(m)),
      feito(i) ? h('span', { class: 'visualmente-oculto' }, L(' (feito)', ' (done)')) : null)));
  };
  pintar(0);
  return { el: h('div', { class: 'metas' }, h('p', { class: 'metas-tit' }, L('Meta da bancada', 'Bench goal')), lista), pintar };
}

// Interruptor de alavanca em pixel (botão com role="switch")
export function interruptor(rotulo, valor, aoMudar, extra = {}) {
  const b = h('button', { class: 'chave', type: 'button', role: 'switch', 'aria-checked': String(!!valor), ...extra },
    h('span', { class: 'chave-trilho', 'aria-hidden': 'true' }, h('span', { class: 'chave-alavanca' })),
    h('span', { class: 'chave-rot' }, rotulo));
  b.addEventListener('click', () => {
    const novo = b.getAttribute('aria-checked') !== 'true';
    b.setAttribute('aria-checked', String(novo));
    (novo ? som.ligar : som.desligar)();
    aoMudar(novo ? 1 : 0);
  });
  b.definir = v => b.setAttribute('aria-checked', String(!!v));
  return b;
}

// Lâmpada em pixel
export const lampada = (acesa, classe = '') => s('svg', { viewBox: '0 0 12 14', class: `lampada ${acesa ? 'acesa' : ''} ${classe}`, 'aria-hidden': 'true', 'shape-rendering': 'crispEdges' },
  s('rect', { x: 3, y: 0, width: 6, height: 1, class: 'lp-c' }), s('rect', { x: 2, y: 1, width: 8, height: 1, class: 'lp-c' }),
  s('rect', { x: 1, y: 2, width: 10, height: 5, class: 'lp-c' }), s('rect', { x: 2, y: 7, width: 8, height: 1, class: 'lp-c' }),
  s('rect', { x: 3, y: 8, width: 6, height: 1, class: 'lp-c' }), s('rect', { x: 3, y: 2, width: 2, height: 2, class: 'lp-brilho' }),
  s('rect', { x: 4, y: 9, width: 4, height: 1, class: 'lp-base' }), s('rect', { x: 3, y: 10, width: 6, height: 1, class: 'lp-rosca' }),
  s('rect', { x: 4, y: 11, width: 4, height: 1, class: 'lp-base' }), s('rect', { x: 3, y: 12, width: 6, height: 1, class: 'lp-rosca' }),
  s('rect', { x: 5, y: 13, width: 2, height: 1, class: 'lp-base' }));


// Lâmpada posicionada dentro de outro SVG
function lampadaEm(x, y, escala, acesa) {
  const g = s('g', { transform: `translate(${x} ${y}) scale(${escala})`, class: `lampada ${acesa ? 'acesa' : ''}` });
  [...lampada(acesa).childNodes].forEach(nd => g.append(nd));
  return g;
}

// =====================================================================
// tabela e classificar
// =====================================================================
function tabela(def) {
  return { el: h('div', { class: 'bancada-tabela' }, tabelaDados(def)), pronta: () => true };
}

function classificar(def, ctx) {
  const id = `cl${++serial}`;
  let feita = false;
  const linhas = def.itens.map((it, i) => {
    const nome = `${id}-${i}`;
    const fb = h('p', { class: 'cl-fb', 'aria-live': 'polite' });
    const fs = h('fieldset', { class: 'cl-item' },
      h('legend', {}, rico(it.texto, 'span')),
      h('div', { class: 'cl-opcoes' }, def.categorias.map(c => h('label', { class: 'cl-op' },
        h('input', { type: 'radio', name: nome, value: c.id, onchange: () => som.clique() }), h('span', {}, tx(c.texto))))),
      fb);
    return { it, fs, fb, nome };
  });
  const ret = h('div', { class: 'retorno-area', 'aria-live': 'polite' });
  const conferir = h('button', { class: 'btn alt', type: 'button', onclick: () => {
    let certas = 0, vazias = 0;
    linhas.forEach(({ it, fs, fb, nome }) => {
      const v = fs.querySelector(`input[name="${nome}"]:checked`)?.value;
      fs.classList.remove('certo', 'errado');
      fb.textContent = '';
      if (!v) { vazias++; return; }
      if (v === it.certa) { certas++; fs.classList.add('certo'); }
      else { fs.classList.add('errado'); fb.textContent = tx(it.fb) || L('Releia o caderno.', 'Reread the notebook.'); }
    });
    const total = linhas.length;
    if (certas === total) {
      limpar(ret).append(h('p', { class: 'ok' }, L(`Todas as ${total} certas.`, `All ${total} correct.`)));
      if (!feita) { feita = true; ctx.aoMeta(); }
    } else {
      som.erro();
      limpar(ret).append(h('p', {}, vazias ? L(`${certas} de ${total} certas; faltam ${vazias} sem resposta.`, `${certas} of ${total} correct; ${vazias} still unanswered.`)
        : L(`${certas} de ${total} certas. As marcadas têm uma explicação embaixo.`, `${certas} of ${total} correct. The marked ones have an explanation underneath.`)));
      ctx.aoErro?.(`classificar:${certas}/${total}`);
    }
  } }, t('conferir'));
  return { el: h('div', { class: 'bancada-classificar' }, ...linhas.map(l => l.fs), h('div', { class: 'acoes esq' }, conferir), ret), pronta: () => feita };
}

// =====================================================================
// bits: lâmpadas com pesos
// def: { n, pesos (mostrar os pesos), mostrar: ['dec','hex','char','soma'], inicial, metas: [números], fixo }
// =====================================================================
function bits(def, ctx) {
  const n = def.n || 4;
  const P = M.pesos(n);
  let v = M.paraBits(def.inicial || 0, n);
  const metas = def.metas || [];
  let feitas = 0, feita = !metas.length;
  const mostrar = def.mostrar || ['dec', 'soma'];
  const painel = metas.length ? painelMetas(metas.map(m => (def.metaTexto ? tx(def.metaTexto).replace('{n}', m).replace('{c}', M.caractere(m)) : L(`Acender o número ${m}`, `Light up the number ${m}`)))) : null;
  const leitura = h('div', { class: 'bits-leitura', 'aria-live': 'polite' });
  const fila = h('div', { class: `bits-fila n${n}`, role: 'group', 'aria-label': L('Lâmpadas', 'Lamps') });

  const colunas = P.map((p, i) => {
    const lamp = h('span', { class: 'bits-lamp' }, lampada(v[i]));
    const peso = h('span', { class: `bits-peso${def.pesos === false ? ' oculto' : ''}` }, def.pesos === false ? '?' : String(p));
    const btn = interruptor(h('span', { class: 'visualmente-oculto' }, L(`Lâmpada que vale ${p}`, `Lamp worth ${p}`)), v[i], novo => { v[i] = novo; atualizar(true); },
      def.fixo ? { disabled: true } : {});
    const col = h('div', { class: `bits-col${v[i] ? ' acesa' : ''}` }, peso, lamp, h('span', { class: 'bits-bit', 'aria-hidden': 'true' }, String(v[i])), btn);
    fila.append(col);
    return { col, lamp, btn, bit: col.querySelector('.bits-bit') };
  });

  function atualizar(mexeu) {
    const valor = M.valorBits(v);
    colunas.forEach((c, i) => {
      c.col.classList.toggle('acesa', !!v[i]);
      limpar(c.lamp).append(lampada(v[i]));
      c.bit.textContent = String(v[i]);
    });
    const acesas = P.filter((_, i) => v[i]);
    const partes = [];
    if (mostrar.includes('soma')) partes.push(h('p', { class: 'bits-conta' }, acesas.length ? `${acesas.join(' + ')} = ` : L('nenhuma acesa = ', 'none lit = '), h('b', {}, String(valor))));
    if (mostrar.includes('bin')) partes.push(h('p', { class: 'bits-linha' }, h('span', { class: 'rot' }, L('Binário', 'Binary')), h('code', {}, M.textoBits(v))));
    if (mostrar.includes('dec')) partes.push(h('p', { class: 'bits-linha' }, h('span', { class: 'rot' }, L('Decimal', 'Decimal')), h('b', { class: 'bits-dec' }, String(valor))));
    if (mostrar.includes('hex')) partes.push(h('p', { class: 'bits-linha' }, h('span', { class: 'rot' }, L('Hexadecimal', 'Hexadecimal')), h('code', {}, M.hex(valor, Math.ceil(n / 4)))));
    if (mostrar.includes('char')) partes.push(h('p', { class: 'bits-linha' }, h('span', { class: 'rot' }, L('Caractere', 'Character')), h('b', { class: 'bits-char' }, valor >= 32 && valor < 127 ? `“${M.caractere(valor)}”` : L('(controle)', '(control)'))));
    limpar(leitura).append(partes);
    if (mexeu && !feita && valor === metas[feitas]) {
      feitas++;
      painel.pintar(feitas);
      fila.classList.remove('pisca'); void fila.offsetWidth; fila.classList.add('pisca');
      if (feitas >= metas.length) { feita = true; som.meta(); ctx.aoMeta(); }
      else { som.acerto(); anunciar(L(`${valor}: feito. Agora ${metas[feitas]}.`, `${valor}: done. Now ${metas[feitas]}.`)); }
    }
  }
  atualizar(false);
  return { el: h('div', { class: 'bancada-bits' }, painel?.el, fila, leitura), pronta: () => feita };
}

// =====================================================================
// desenhos de portas (caixa 48 × 36; entradas à esquerda, saída à direita em y = 18)
// =====================================================================
function desenhoPorta(nome, x, y, classe = '') {
  const g = s('g', { transform: `translate(${x} ${y})`, class: `porta-g ${classe}` });
  const corpo = { class: 'porta-corpo' };
  const bolinha = nome === 'NOT' || nome === 'NAND' || nome === 'NOR' || nome === 'XNOR';
  if (nome === 'AND' || nome === 'NAND') g.append(s('path', { ...corpo, d: nome === 'AND' ? 'M8 2H24A16 16 0 0 1 24 34H8Z' : 'M6 2H20A16 16 0 0 1 20 34H6Z' }));
  else if (nome === 'OR' || nome === 'NOR' || nome === 'XOR' || nome === 'XNOR') {
    const fim = nome === 'OR' || nome === 'XOR' ? 40 : 36;
    g.append(s('path', { ...corpo, d: `M8 2Q${fim - 18} 2 ${fim} 18Q${fim - 18} 34 8 34Q16 18 8 2Z` }));
    if (nome === 'XOR' || nome === 'XNOR') g.append(s('path', { class: 'porta-linha', d: 'M3 2Q11 18 3 34', fill: 'none' }));
  } else if (nome === 'NOT') g.append(s('path', { ...corpo, d: 'M8 4L34 18L8 32Z' }));
  else g.append(s('rect', { class: 'porta-vazia', x: 6, y: 2, width: 34, height: 32, rx: 3 }), s('text', { x: 23, y: 23, 'text-anchor': 'middle', class: 'porta-q' }, '?'));
  if (bolinha) g.append(s('circle', { class: 'porta-corpo', cx: nome === 'NOT' ? 38 : 40, cy: 18, r: 3.6 }));
  return g;
}
const PINOS = { 1: [18], 2: [10, 26], 3: [8, 18, 28] };

// =====================================================================
// porta: uma porta com interruptores; testar todas as combinações
// def: { porta, entradas (1 a 3), metafora: 'interruptor' | 'porta', nomes, meta: 'tabela' | null, saida (rótulo) }
// =====================================================================
function portaBancada(def, ctx) {
  const k = def.entradas || (def.porta === 'NOT' ? 1 : 2);
  const nomes = Array.from({ length: k }, (_, i) => 'ABC'[i]);
  const ent = Array(k).fill(0);
  const testadas = new Set();
  let feita = !def.meta;
  const svg = s('svg', { viewBox: '0 0 260 120', class: 'porta-desenho', role: 'img' });
  const saidaTxt = h('p', { class: 'porta-saida', 'aria-live': 'polite' });
  const corpoTab = h('tbody');
  const tab = h('table', { class: 'tabela-verdade' },
    h('caption', {}, L('Tabela verdade: a linha acende quando você testa aquela combinação', 'Truth table: a row lights up when you test that combination')),
    h('thead', {}, h('tr', {}, nomes.map(n => h('th', { scope: 'col' }, nomeDe(def, n))), h('th', { scope: 'col' }, def.saida ? tx(def.saida) : L('Saída', 'Output')))),
    corpoTab);
  const linhas = M.combinacoes(k);
  const metaTxt = h('p', { class: 'small porta-meta' });

  function desenhar() {
    const out = M.porta(def.porta, ent);
    limpar(svg);
    svg.setAttribute('aria-label', L(`Entradas ${nomes.map((n, i) => `${nomeDe(def, n)} ${ligadoTxt(ent[i])}`).join(', ')}; saída ${ligadoTxt(out)}`,
      `Inputs ${nomes.map((n, i) => `${nomeDe(def, n)} ${ligadoTxt(ent[i])}`).join(', ')}; output ${ligadoTxt(out)}`));
    if (def.metafora === 'interruptor' && (def.porta === 'AND' || def.porta === 'OR') && k === 2) {
      // bateria, dois interruptores (em fila para E, lado a lado para OU) e a lâmpada
      const fio = (d, on) => s('path', { d, class: `fio ${on ? 'on' : 'off'}`, fill: 'none' });
      const chave = (x, y, on, rot) => s('g', { transform: `translate(${x} ${y})` },
        s('circle', { cx: 0, cy: 0, r: 3, class: 'pino' }), s('circle', { cx: 28, cy: 0, r: 3, class: 'pino' }),
        s('path', { d: on ? 'M0 0L28 0' : 'M0 0L24 -14', class: `alavanca ${on ? 'on' : ''}` }),
        s('text', { x: 14, y: -18, 'text-anchor': 'middle', class: 'rot-svg' }, rot));
      svg.append(s('rect', { x: 8, y: 44, width: 20, height: 34, class: 'bateria' }), s('rect', { x: 14, y: 40, width: 8, height: 4, class: 'bateria' }),
        s('text', { x: 18, y: 66, 'text-anchor': 'middle', class: 'rot-svg claro' }, '+'));
      if (def.porta === 'AND') {
        const p1 = ent[0], p2 = ent[0] && ent[1];
        svg.append(fio('M18 40V20H60', 1), chave(60, 20, ent[0], nomeDe(def, 'A')), fio('M88 20H120', p1), chave(120, 20, ent[1], nomeDe(def, 'B')),
          fio('M148 20H210V44', p2), fio('M210 80V100H18V78', p2));
      } else {
        const on = ent[0] || ent[1];
        svg.append(fio('M18 40V20H44', 1), fio('M44 20V56', 1), fio('M44 20H90', 1), chave(90, 20, ent[0], nomeDe(def, 'A')), fio('M44 56H90', 1), chave(90, 56, ent[1], nomeDe(def, 'B')),
          fio('M118 20H160', ent[0]), fio('M118 56H160V20', ent[1]), fio('M160 20H210V44', on), fio('M210 80V100H18V78', on));
      }
      svg.append(lampadaEm(198, 42, 2.2, out));
    } else {
      const y0 = 42, ys = PINOS[k];
      nomes.forEach((n, i) => {
        svg.append(s('text', { x: 12, y: y0 + ys[i] + 4, class: 'rot-svg', 'text-anchor': 'middle' }, nomeDe(def, n)),
          s('path', { d: `M24 ${y0 + ys[i]}H96`, class: `fio ${ent[i] ? 'on' : 'off'}`, fill: 'none' }),
          s('text', { x: 60, y: y0 + ys[i] - 4, class: 'bit-svg', 'text-anchor': 'middle' }, String(ent[i])));
      });
      svg.append(desenhoPorta(def.porta, 96, y0, out ? 'ativa' : ''),
        s('path', { d: `M144 ${y0 + 18}H200`, class: `fio ${out ? 'on' : 'off'}`, fill: 'none' }),
        s('text', { x: 172, y: y0 + 14, class: 'bit-svg', 'text-anchor': 'middle' }, String(out)));
      svg.append(lampadaEm(204, y0 + 2, 2.2, out));
    }
    saidaTxt.textContent = L(`Saída: ${out ? '1, a lâmpada acende' : '0, a lâmpada apaga'}.`, `Output: ${out ? '1, the lamp is on' : '0, the lamp is off'}.`);
    // tabela
    const idx = M.valorBits(ent);
    testadas.add(idx);
    limpar(corpoTab).append(linhas.map((l, r) => h('tr', { class: `${r === idx ? 'atual' : ''} ${testadas.has(r) ? 'testada' : ''}` },
      l.map(b => h('td', { class: 'num' }, String(b))),
      h('td', { class: 'num saida' }, testadas.has(r) ? String(M.porta(def.porta, l)) : h('span', { 'aria-label': L('ainda não testada', 'not tested yet') }, '?')))));
    metaTxt.textContent = def.meta ? L(`Combinações testadas: ${testadas.size} de ${linhas.length}.`, `Combinations tested: ${testadas.size} of ${linhas.length}.`) : '';
    if (!feita && testadas.size === linhas.length) { feita = true; som.meta(); ctx.aoMeta(); }
  }
  const chaves = nomes.map((n, i) => interruptor(nomeDe(def, n), 0, v => { ent[i] = v; desenhar(); }));
  desenhar();
  return { el: h('div', { class: 'bancada-porta' },
    def.meta ? painelMetas([L('Teste todas as combinações dos interruptores', 'Test every combination of the switches')]).el : null,
    h('div', { class: 'porta-grade' }, h('div', { class: 'porta-palco' }, svg, h('div', { class: 'chaves' }, chaves), saidaTxt), h('div', { class: 'tab-rolagem', tabindex: '0', role: 'region', 'aria-label': L('Tabela verdade', 'Truth table') }, tab, metaTxt))),
  pronta: () => feita };
}

// =====================================================================
// circuito: encaixar portas e testar contra a tabela de casos
// def: { entradas, nomes, slots: [{ id, de, opcoes | fixa }], saida, alvo, rotuloSaida, explicar }
// =====================================================================
function circuito(def, ctx) {
  const id = `ci${++serial}`;
  const k = def.entradas.length;
  const ent = Array(k).fill(0);
  const escolhas = Object.fromEntries(def.slots.filter(sl => !sl.fixa).map(sl => [sl.id, sl.inicial || null]));
  let feita = false, testando = false, resultado = null;
  // posições: colunas por profundidade
  const prof = {};
  def.entradas.forEach(n => { prof[n] = 0; });
  def.slots.forEach(sl => { prof[sl.id] = 1 + Math.max(...sl.de.map(r => prof[r])); });
  const maxP = Math.max(...def.slots.map(sl => prof[sl.id]));
  const W = 150 + maxP * 120, H = Math.max(140, k * 56 + 30);
  const pos = {};
  def.entradas.forEach((n, i) => { pos[n] = { x: 46, y: 30 + i * ((H - 60) / Math.max(1, k - 1 || 1)) + (k === 1 ? (H - 60) / 2 : 0) }; });
  for (let p = 1; p <= maxP; p++) {
    const col = def.slots.filter(sl => prof[sl.id] === p);
    col.forEach((sl, j) => {
      const media = sl.de.reduce((a, r) => a + pos[r].y, 0) / sl.de.length;
      const y = col.length > 1 ? Math.min(H - 30, Math.max(30, media + (j - (col.length - 1) / 2) * 10)) : media;
      pos[sl.id] = { x: 40 + p * 120, y };
    });
  }
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'circuito-desenho', role: 'img' });
  const corpoTab = h('tbody');
  const linhas = M.combinacoes(k);
  const ret = h('div', { class: 'retorno-area', 'aria-live': 'polite' });
  const saidaTxt = h('p', { class: 'porta-saida', 'aria-live': 'polite' });

  function desenhar() {
    const { valores, saida } = M.avaliarCircuito(def, escolhas, ent);
    limpar(svg);
    svg.setAttribute('aria-label', L(`Circuito. ${def.entradas.map((n, i) => `${nomeDe(def, n)} ${ligadoTxt(ent[i])}`).join(', ')}. Saída ${saida == null ? 'indefinida: falta escolher porta' : ligadoTxt(saida)}.`,
      `Circuit. ${def.entradas.map((n, i) => `${nomeDe(def, n)} ${ligadoTxt(ent[i])}`).join(', ')}. Output ${saida == null ? 'undefined: a gate is missing' : ligadoTxt(saida)}.`));
    // fios
    def.slots.forEach(sl => {
      const ys = PINOS[sl.de.length] || PINOS[2];
      sl.de.forEach((r, i) => {
        const a = pos[r], b = pos[sl.id];
        const xa = r in prof && prof[r] === 0 ? a.x + 10 : a.x + 48;
        const yb = b.y - 18 + ys[i];
        const xm = xa + Math.max(10, (b.x - xa) / 2) - i * 6;
        const on = valores[r] === 1;
        svg.append(s('path', { d: `M${xa} ${a.y}H${xm}V${yb}H${b.x + 2}`, class: `fio ${on ? 'on' : 'off'}`, fill: 'none' }));
      });
    });
    // entradas
    def.entradas.forEach((n, i) => {
      const p = pos[n];
      const nm = nomeDe(def, n);
      svg.append(s('rect', { x: 2, y: p.y - 12, width: 58, height: 24, class: `entrada ${ent[i] ? 'on' : ''}` }),
        s('text', { x: 31, y: p.y + 4, 'text-anchor': 'middle', class: `rot-ent ${ent[i] ? 'claro' : ''}` }, nm.length > 8 ? `${nm.slice(0, 7)}.` : nm));
    });
    // portas (clicar troca a porta do espaço)
    def.slots.forEach(sl => {
      const p = pos[sl.id];
      const nome = sl.fixa || escolhas[sl.id];
      const g = desenhoPorta(nome, p.x, p.y - 18, `${valores[sl.id] === 1 ? 'ativa' : ''} ${sl.fixa ? 'fixa' : 'trocavel'}`);
      if (!sl.fixa) {
        g.addEventListener('click', () => { const ops = sl.opcoes; const i = ops.indexOf(escolhas[sl.id]); escolher(sl, ops[(i + 1) % ops.length]); });
        g.append(s('text', { x: 24, y: 48, 'text-anchor': 'middle', class: 'slot-rot' }, String(def.slots.filter(x => !x.fixa).indexOf(sl) + 1)));
      }
      svg.append(g);
    });
    // saída
    const ps = pos[def.saida];
    svg.append(s('path', { d: `M${ps.x + 48} ${ps.y}H${W - 46}`, class: `fio ${saida === 1 ? 'on' : 'off'}`, fill: 'none' }));
    svg.append(lampadaEm(W - 42, ps.y - 16, 2.3, saida === 1));
    saidaTxt.textContent = saida == null ? L('Falta escolher uma porta: a saída ainda não está definida.', 'A gate is still missing: the output is not defined yet.')
      : L(`${def.rotuloSaida ? tx(def.rotuloSaida) : 'Saída'}: ${saida}.`, `${def.rotuloSaida ? tx(def.rotuloSaida) : 'Output'}: ${saida}.`);
    pintarTabela();
  }
  function pintarTabela() {
    const atual = M.valorBits(ent);
    limpar(corpoTab).append(linhas.map((l, r) => {
      const res = resultado?.linhas[r];
      return h('tr', { class: `${r === atual ? 'atual' : ''} ${res ? (res.ok ? 'certa' : 'errada') : ''}` },
        l.map(b => h('td', { class: 'num' }, String(b))),
        h('td', { class: 'num' }, String(def.alvo[r])),
        h('td', { class: 'num saida' }, res ? [String(res.saida ?? '–'), ' ', h('span', { 'aria-hidden': 'true' }, res.ok ? '✓' : '✗'), h('span', { class: 'visualmente-oculto' }, res.ok ? L('certa', 'right') : L('errada', 'wrong'))] : '·'));
    }));
  }
  function escolher(sl, nome) {
    if (testando) return; // o circuito não muda no meio do teste
    escolhas[sl.id] = nome;
    const sel = seletores[sl.id];
    if (sel) sel.value = nome || '';
    resultado = null;
    som.clique();
    desenhar();
  }
  const seletores = {};
  const controles = def.slots.filter(sl => !sl.fixa).map((sl, j) => {
    const sid = `${id}-${sl.id}`;
    const sel = h('select', { id: sid, onchange: e => escolher(sl, e.target.value || null) },
      h('option', { value: '' }, L('escolher…', 'choose…')), sl.opcoes.map(o => h('option', { value: o, selected: escolhas[sl.id] === o }, nomePorta(o))));
    seletores[sl.id] = sel;
    const fontes = sl.de.map(r => (def.entradas.includes(r) ? nomeDe(def, r) : L(`porta ${def.slots.filter(x => !x.fixa).findIndex(x => x.id === r) + 1}`, `gate ${def.slots.filter(x => !x.fixa).findIndex(x => x.id === r) + 1}`)));
    return h('p', { class: 'campo slot-campo' }, h('label', { for: sid }, L(`Porta ${j + 1} (recebe ${fontes.join(' e ')})`, `Gate ${j + 1} (takes ${fontes.join(' and ')})`)), sel);
  });
  const chaves = def.entradas.map((n, i) => interruptor(nomeDe(def, n), 0, v => { ent[i] = v; desenhar(); }));
  const testar = h('button', { class: 'btn primario', type: 'button', onclick: async () => {
    if (testando) return;
    if (def.slots.some(sl => !sl.fixa && !escolhas[sl.id])) { som.erro(); limpar(ret).append(h('p', {}, L('Escolha uma porta para cada espaço antes de testar.', 'Choose a gate for every slot before testing.'))); return; }
    const travar = sim => { testando = sim; [testar, ...chaves, ...Object.values(seletores)].forEach(e => { e.disabled = sim; }); };
    travar(true);
    const r = M.testarCircuito(def, escolhas, def.alvo);
    resultado = { linhas: [] };
    const devagar = !document.documentElement.classList.contains('sem-movimento');
    for (let i = 0; i < linhas.length; i++) {
      linhas[i].forEach((b, j) => { ent[j] = b; chaves[j].definir(b); });
      resultado.linhas[i] = r.linhas[i];
      desenhar();
      (r.linhas[i].ok ? som.clique : som.desligar)();
      if (devagar) await new Promise(ok => setTimeout(ok, 260));
    }
    travar(false);
    if (r.ok) {
      limpar(ret).append(h('p', { class: 'ok' }, L(`As ${linhas.length} linhas batem com a tabela.`, `All ${linhas.length} rows match the table.`)));
      if (!feita) { feita = true; som.meta(); ctx.aoMeta(); }
    } else {
      som.erro();
      limpar(ret).append(h('p', {}, L(`${r.acertos} de ${linhas.length} linhas certas. As marcadas com ✗ mostram onde a saída do seu circuito difere da esperada.`,
        `${r.acertos} of ${linhas.length} rows right. Those marked ✗ show where your circuit's output differs from the expected one.`)));
      ctx.aoErro?.(`circuito:${def.slots.map(sl => sl.fixa || escolhas[sl.id]).join('-')}:${r.acertos}/${linhas.length}`);
    }
  } }, L('Testar todas as linhas', 'Test every row'));
  desenhar();
  return { el: h('div', { class: 'bancada-circuito' },
    painelMetas([L('Montar um circuito que acerte todas as linhas da tabela', 'Build a circuit that gets every row of the table right')]).el,
    h('div', { class: 'circuito-palco' }, svg, saidaTxt),
    h('div', { class: 'circuito-grade' },
      h('div', {}, h('p', { class: 'sub-tit' }, L('Escolher as portas', 'Choose the gates')), controles, h('p', { class: 'small' }, L('Dica: clicar numa porta do desenho também troca.', 'Tip: clicking a gate in the drawing also switches it.')),
        h('p', { class: 'sub-tit' }, L('Experimentar as entradas', 'Try the inputs')), h('div', { class: 'chaves' }, chaves)),
      h('div', { class: 'tab-rolagem', tabindex: '0', role: 'region', 'aria-label': L('Tabela verdade', 'Truth table') }, h('table', { class: 'tabela-verdade' },
        h('caption', {}, L('Tabela de casos: o que a saída deveria ser e o que o seu circuito dá', 'Test cases: what the output should be and what your circuit gives')),
        h('thead', {}, h('tr', {}, def.entradas.map(n => h('th', { scope: 'col' }, nomeDe(def, n))), h('th', { scope: 'col' }, L('Deveria', 'Expected')), h('th', { scope: 'col' }, L('Seu circuito', 'Yours')))),
        corpoTab))),
    h('div', { class: 'acoes esq' }, testar), ret),
  pronta: () => feita };
}

// =====================================================================
// somador: soma binária coluna a coluna
// def: { a, b, n, modo: 'sem-sinal' | 'com-sinal', vaiUmSaida: true }
// =====================================================================
function somador(def, ctx) {
  const n = def.n || 4;
  const R = M.somar(def.a, def.b, n);
  const soma = Array(n).fill(null), vem = Array(n).fill(null);
  vem[n - 1] = 0;
  let saida = null, feita = false;
  const mostrarSaida = def.vaiUmSaida !== false;
  const P = M.pesos(n);
  const ret = h('div', { class: 'retorno-area', 'aria-live': 'polite' });
  const grade = h('div', { class: `somador-grade n${n + 1}`, role: 'group', 'aria-label': L('Conta armada em binário', 'Binary column addition') });
  const interp = h('div', { class: 'somador-interp', 'aria-live': 'polite' });

  const celula = (valor, rotulo, aoClicar, classe = '') => {
    const b = h('button', { class: `cel ${classe} ${valor == null ? 'vazia' : ''}`, type: 'button', 'aria-label': `${rotulo}: ${valor == null ? L('vazio', 'empty') : valor}` }, valor == null ? '' : String(valor));
    b.addEventListener('click', aoClicar);
    return b;
  };
  const ciclo = v => (v == null ? 1 : v ? 0 : 1);
  function desenhar(marcas = {}) {
    limpar(grade);
    // cabeçalho com os pesos
    grade.append(h('span', { class: 'rot-linha' }, ''), mostrarSaida ? h('span', { class: 'peso' }, L('saída', 'out')) : h('span', {}), ...P.map(p => h('span', { class: 'peso' }, String(p))));
    // vai-um
    grade.append(h('span', { class: 'rot-linha' }, L('vai-um', 'carry')), mostrarSaida ? h('span', {}) : h('span', {}),
      ...vem.map((v, i) => (i === n - 1 ? h('span', { class: 'cel fixa vem' }, '0')
        : celula(v, L(`Vai-um que chega na coluna do ${P[i]}`, `Carry into the ${P[i]} column`), () => { vem[i] = ciclo(vem[i]); som.clique(); desenhar(); }, `vem ${marcas.vem?.[i] ? 'errada' : ''}`))));
    // A e B
    grade.append(h('span', { class: 'rot-linha' }, `A = ${def.modo === 'com-sinal' ? M.comSinal(R.A) : def.a}`), h('span', {}), ...R.A.map(b => h('span', { class: 'cel fixa' }, String(b))));
    grade.append(h('span', { class: 'rot-linha' }, `+ B = ${def.modo === 'com-sinal' ? M.comSinal(R.B) : def.b}`), h('span', {}), ...R.B.map(b => h('span', { class: 'cel fixa' }, String(b))));
    grade.append(h('span', { class: 'traco' }));
    // soma (e vai-um de saída)
    grade.append(h('span', { class: 'rot-linha' }, L('soma', 'sum')),
      mostrarSaida ? celula(saida, L('Vai-um de saída (não cabe nos bits)', 'Carry out (does not fit in the bits)'), () => { saida = ciclo(saida); som.clique(); desenhar(); }, `saida ${marcas.saida ? 'errada' : ''}`) : h('span', {}),
      ...soma.map((v, i) => celula(v, L(`Soma, coluna do ${P[i]}`, `Sum, ${P[i]} column`), () => { soma[i] = ciclo(soma[i]); som.clique(); desenhar(); }, `soma ${marcas.soma?.[i] ? 'errada' : ''}`)));
  }
  const conferir = h('button', { class: 'btn primario', type: 'button', onclick: async () => {
    if (feita) return;
    const mSoma = soma.map((v, i) => v !== R.soma[i]);
    const mVem = vem.map((v, i) => i < n - 1 && v !== R.vem[i]);
    const mSaida = mostrarSaida && saida !== R.vaiUm;
    if (soma.some(v => v == null)) { som.erro(); limpar(ret).append(h('p', {}, L('Preencha todas as casas da soma (clique para trocar entre 1 e 0).', 'Fill in every sum cell (click to switch between 1 and 0).'))); return; }
    if (mSoma.some(Boolean) || mVem.some(Boolean) || mSaida) {
      desenhar({ soma: mSoma, vem: mVem, saida: mSaida });
      som.erro();
      // aponta a primeira coluna errada, da direita para a esquerda
      let col = -1;
      for (let i = n - 1; i >= 0; i--) if (mSoma[i] || mVem[i]) { col = i; break; }
      const onde = col >= 0 ? L(`Comece pela coluna do ${P[col]}: some o que chega nela (${R.A[col]} + ${R.B[col]}${col < n - 1 ? ' + o vai-um' : ''}).`, `Start with the ${P[col]} column: add what reaches it (${R.A[col]} + ${R.B[col]}${col < n - 1 ? ' + the carry' : ''}).`)
        : L('A soma está certa; confira o vai-um de saída: sobrou 1 da coluna da esquerda?', 'The sum is right; check the carry out: was a 1 left over from the leftmost column?');
      limpar(ret).append(h('p', {}, L('Ainda não. As casas marcadas estão diferentes. ', 'Not yet. The marked cells differ. '), onde));
      ctx.aoErro?.(`somador:${col >= 0 ? `col${P[col]}` : 'saida'}`);
      return;
    }
    feita = true;
    desenhar();
    grade.classList.add('resolvida');
    const anima = !document.documentElement.classList.contains('sem-movimento');
    for (let i = n - 1; i >= 0; i--) {
      if (R.vem[i] && anima) { grade.querySelectorAll('.cel.vem')[i]?.classList.add('pula'); som.vaiUm(); await new Promise(ok => setTimeout(ok, 180)); }
    }
    const semS = R.valor, comS = M.comSinal(R.soma);
    limpar(interp).append(
      h('p', {}, L('Guardado nos ', 'Stored in the '), h('b', {}, `${n} bits`), ': ', h('code', {}, R.soma.join('')), mostrarSaida ? [L(' · vai-um de saída: ', ' · carry out: '), h('b', {}, String(R.vaiUm))] : null),
      def.modo === 'com-sinal'
        ? h('p', {}, L(`Lido sem sinal: ${semS}. Lido em complemento de dois: ${comS}.`, `Read unsigned: ${semS}. Read as two's complement: ${comS}.`), R.estouroComSinal ? h('b', { class: 'alerta' }, L(' Estouro com sinal!', ' Signed overflow!')) : null)
        : h('p', {}, L(`Lido sem sinal: ${semS}.`, `Read unsigned: ${semS}.`), R.estouroSemSinal ? h('b', { class: 'alerta' }, L(` Estouro: ${def.a} + ${def.b} = ${def.a + def.b} não cabe em ${n} bits.`, ` Overflow: ${def.a} + ${def.b} = ${def.a + def.b} does not fit in ${n} bits.`)) : null));
    limpar(ret).append(h('p', { class: 'ok' }, L('Conta certa, coluna por coluna.', 'Correct, column by column.')));
    som.meta();
    ctx.aoMeta();
  } }, t('conferir'));
  desenhar();
  return { el: h('div', { class: 'bancada-somador' },
    painelMetas([L('Preencher a soma e os vai-uns, da direita para a esquerda', 'Fill in the sum and the carries, right to left')]).el,
    grade, h('p', { class: 'small' }, L('Clique numa casa para pôr 1; clique de novo para trocar por 0.', 'Click a cell to put 1; click again to switch to 0.')),
    h('div', { class: 'acoes esq' }, conferir), interp, ret),
  pronta: () => feita };
}

// =====================================================================
// memoria: latch SR, flip-flop D e registrador
// def: { tipo: 'sr' | 'd' | 'reg', n, metas: [{ texto, q, s, r, aposTique, entradasDiferentes }] }
// =====================================================================
function memoria(def, ctx) {
  const tipo = def.tipo_mem || 'sr';
  const n = tipo === 'reg' ? def.n || 4 : 1;
  const st = { q: tipo === 'reg' ? Array(n).fill(0) : 0, s: 0, r: 0, d: tipo === 'reg' ? Array(n).fill(0) : 0, carregar: 0, ultimoTique: false, proibido: false };
  const hist = [];
  const metas = def.metas || [];
  let feitas = 0, feita = !metas.length;
  const painel = metas.length ? painelMetas(metas.map(m => m.texto)) : null;
  const palco = h('div', { class: 'mem-palco' });
  const estadoTxt = h('p', { class: 'porta-saida', 'aria-live': 'polite' });
  const onda = s('svg', { class: 'onda', viewBox: '0 0 300 86', role: 'img' });
  const qTxt = () => (tipo === 'reg' ? st.q.join('') : String(st.q));

  function registrarHist(tique) {
    hist.push({ d: tipo === 'd' ? st.d : tipo === 'sr' ? st.s : M.valorBits(st.d) % 2, c: tique ? 1 : 0, q: tipo === 'reg' ? st.q[n - 1] : st.q, r: st.r });
    if (hist.length > 14) hist.shift();
  }
  function desenharOnda() {
    limpar(onda);
    const linhas = tipo === 'sr' ? [['S', 'd'], ['R', 'r'], ['Q', 'q']] : [[tipo === 'reg' ? L('D₀', 'D₀') : 'D', 'd'], [L('relógio', 'clock'), 'c'], [tipo === 'reg' ? 'Q₀' : 'Q', 'q']];
    linhas.forEach(([rot, k], j) => {
      const y0 = 8 + j * 28;
      onda.append(s('text', { x: 4, y: y0 + 14, class: 'rot-svg peq' }, rot));
      let d = '';
      hist.forEach((p, i) => { const x = 60 + i * 17, y = y0 + (p[k] ? 2 : 18); d += `${i ? 'L' : 'M'}${x} ${y}H${x + 17}`; });
      onda.append(s('path', { d: d || `M60 ${y0 + 18}H62`, class: `onda-l onda-${k}`, fill: 'none' }));
    });
    onda.setAttribute('aria-label', L(`Histórico dos últimos ${hist.length} passos.`, `History of the last ${hist.length} steps.`));
  }
  function conferirMetas() {
    if (feita) return;
    const m = metas[feitas];
    const okQ = m.q == null || qTxt() === String(m.q);
    const okS = m.s == null || st.s === m.s, okR = m.r == null || st.r === m.r;
    const okT = !m.aposTique || st.ultimoTique;
    const okE = !m.entradasDiferentes || st.d.join('') !== qTxt();
    const okC = m.carregar == null || st.carregar === m.carregar;
    if (okQ && okS && okR && okT && okE && okC) {
      feitas++;
      painel.pintar(feitas);
      if (feitas >= metas.length) { feita = true; som.meta(); ctx.aoMeta(); }
      else { som.acerto(); anunciar(L('Meta cumprida. Próxima: ', 'Goal reached. Next: ') + tx(metas[feitas].texto)); }
    }
  }
  function desenhar() {
    limpar(palco);
    if (tipo === 'sr') {
      // dois NOR cruzados: S e R entram, Q sai e volta
      const sv = s('svg', { viewBox: '0 0 280 150', class: 'mem-desenho', role: 'img', 'aria-label': L(`Latch SR. S ${ligadoTxt(st.s)}, R ${ligadoTxt(st.r)}, Q ${ligadoTxt(st.q)}.`, `SR latch. S ${ligadoTxt(st.s)}, R ${ligadoTxt(st.r)}, Q ${ligadoTxt(st.q)}.`) });
      const nq = st.proibido ? 0 : 1 - st.q;
      sv.append(
        s('text', { x: 10, y: 34, class: 'rot-svg' }, 'R'), s('path', { d: 'M24 30H100', class: `fio ${st.r ? 'on' : 'off'}`, fill: 'none' }),
        s('text', { x: 10, y: 126, class: 'rot-svg' }, 'S'), s('path', { d: 'M24 122H100', class: `fio ${st.s ? 'on' : 'off'}`, fill: 'none' }),
        desenhoPorta('NOR', 100, 22, st.q ? 'ativa' : ''), desenhoPorta('NOR', 100, 98, nq ? 'ativa' : ''),
        s('path', { d: 'M144 40H200', class: `fio ${st.q ? 'on' : 'off'}`, fill: 'none' }),
        s('path', { d: 'M170 40V70L80 92V106H100', class: `fio volta ${st.q ? 'on' : 'off'}`, fill: 'none' }),
        s('path', { d: 'M144 116H200', class: `fio ${nq ? 'on' : 'off'}`, fill: 'none' }),
        s('path', { d: 'M170 116V86L80 64V48H100', class: `fio volta ${nq ? 'on' : 'off'}`, fill: 'none' }),
        s('text', { x: 206, y: 36, class: 'rot-svg' }, 'Q'), s('text', { x: 206, y: 128, class: 'rot-svg' }, 'Q̄'));
      sv.append(lampadaEm(226, 14, 2.4, st.q));
      palco.append(sv);
    } else {
      const sv = s('svg', { viewBox: `0 0 ${tipo === 'reg' ? 300 : 260} ${tipo === 'reg' ? 170 : 130}`, class: 'mem-desenho', role: 'img',
        'aria-label': tipo === 'reg' ? L(`Registrador de ${n} bits. Entradas ${st.d.join('')}, carregar ${ligadoTxt(st.carregar)}, guardado ${qTxt()}.`, `${n}-bit register. Inputs ${st.d.join('')}, load ${ligadoTxt(st.carregar)}, stored ${qTxt()}.`)
          : L(`Flip-flop D. D ${ligadoTxt(st.d)}, Q ${ligadoTxt(st.q)}.`, `D flip-flop. D ${ligadoTxt(st.d)}, Q ${ligadoTxt(st.q)}.`) });
      if (tipo === 'd') {
        sv.append(s('rect', { x: 90, y: 20, width: 80, height: 90, rx: 4, class: 'caixa-ff' }),
          s('text', { x: 100, y: 46, class: 'rot-svg' }, 'D'), s('text', { x: 152, y: 46, class: 'rot-svg' }, 'Q'),
          s('path', { d: 'M90 82L102 90L90 98', class: 'relogio-tri', fill: 'none' }),
          s('text', { x: 6, y: 46, class: 'rot-svg' }, 'D'), s('path', { d: 'M24 42H90', class: `fio ${st.d ? 'on' : 'off'}`, fill: 'none' }),
          s('text', { x: 6, y: 94, class: 'rot-svg peq' }, '⏱'), s('path', { d: 'M24 90H90', class: `fio relogio ${st.ultimoTique ? 'on pulso' : 'off'}`, fill: 'none' }),
          s('path', { d: 'M170 42H210', class: `fio ${st.q ? 'on' : 'off'}`, fill: 'none' }));
        sv.append(lampadaEm(212, 18, 2.4, st.q));
      } else {
        const P = M.pesos(n);
        for (let i = 0; i < n; i++) {
          const x = 30 + i * 62;
          sv.append(s('path', { d: `M${x + 20} 8V36`, class: `fio ${st.d[i] ? 'on' : 'off'}`, fill: 'none' }),
            s('text', { x: x + 20, y: 6, 'text-anchor': 'middle', class: 'bit-svg' }, String(st.d[i])),
            s('rect', { x, y: 36, width: 40, height: 50, rx: 3, class: 'caixa-ff' }), s('text', { x: x + 20, y: 66, 'text-anchor': 'middle', class: 'rot-svg peq' }, `D${n - 1 - i}`),
            s('path', { d: `M${x + 20} 86V112`, class: `fio ${st.q[i] ? 'on' : 'off'}`, fill: 'none' }));
          sv.append(lampadaEm(x + 8, 112, 2, st.q[i]), s('text', { x: x + 20, y: 164, 'text-anchor': 'middle', class: 'rot-svg peq' }, String(P[i])));
        }
        sv.append(s('path', { d: `M14 96H${30 + n * 62}`, class: `fio relogio ${st.ultimoTique ? 'on pulso' : 'off'}`, fill: 'none' }),
          s('path', { d: `M14 46H24`, class: `fio ${st.carregar ? 'on' : 'off'}`, fill: 'none' }));
      }
      palco.append(sv);
    }
    const proib = st.proibido ? L(' Combinação proibida: S e R ligados ao mesmo tempo deixam Q e Q̄ iguais, e ao soltar os dois o resultado é imprevisível.', ' Forbidden combination: S and R on together make Q and Q̄ equal, and releasing both gives an unpredictable result.') : '';
    estadoTxt.textContent = tipo === 'reg'
      ? L(`Guardado: ${qTxt()} (vale ${M.valorBits(st.q)}). Entradas: ${st.d.join('')}. Carregar: ${st.carregar ? 'ligado' : 'desligado'}.`, `Stored: ${qTxt()} (worth ${M.valorBits(st.q)}). Inputs: ${st.d.join('')}. Load: ${st.carregar ? 'on' : 'off'}.`)
      : L(`Q = ${st.q}: a lâmpada está ${st.q ? 'acesa' : 'apagada'}.`, `Q = ${st.q}: the lamp is ${st.q ? 'on' : 'off'}.`) + proib;
    palco.append(estadoTxt);
    desenharOnda();
  }
  const acao = (mudar, tique = false) => {
    mudar();
    st.ultimoTique = tique;
    if (tipo === 'sr') { const r = M.latchSR(st.q, st.s, st.r); st.q = r.q; st.proibido = r.proibido; }
    if (tipo === 'd' && tique) st.q = M.flipflopD(st.q, st.d, true);
    if (tipo === 'reg' && tique) st.q = M.registrador(st.q, st.d, st.carregar, true);
    registrarHist(tique);
    desenhar();
    conferirMetas();
  };
  let controles = [];
  if (tipo === 'sr') controles = [interruptor('S · set', 0, v => acao(() => { st.s = v; })), interruptor('R · reset', 0, v => acao(() => { st.r = v; }))];
  else if (tipo === 'd') controles = [interruptor('D', 0, v => acao(() => { st.d = v; }))];
  else controles = [...Array.from({ length: n }, (_, i) => interruptor(`D${n - 1 - i}`, 0, v => acao(() => { st.d[i] = v; }))), interruptor(L('carregar', 'load'), 0, v => acao(() => { st.carregar = v; }), { class: 'chave carregar' })];
  const tique = tipo === 'sr' ? null : h('button', { class: 'btn relogio-btn', type: 'button', onclick: () => { som.tique(); acao(() => {}, true); } }, h('span', { 'aria-hidden': 'true' }, '⏱ '), L('Dar um tique no relógio', 'Tick the clock'));
  registrarHist(false);
  desenhar();
  return { el: h('div', { class: `bancada-memoria mem-${tipo}` }, painel?.el,
    h('div', { class: 'mem-grade' }, palco, h('div', { class: 'mem-controles' }, h('div', { class: 'chaves' }, controles), tique, onda))),
  pronta: () => feita };
}

const TIPOS = { tabela, classificar, bits, porta: portaBancada, circuito, somador, memoria, alu, maquina, cache, entrada, pipeline, nucleos };
export const tiposBancada = Object.keys(TIPOS);

export function criarBancada(def, ctx = {}) {
  const fn = TIPOS[def.tipo];
  if (!fn) throw new Error(`bancada desconhecida: ${def.tipo}`);
  const b = fn(def, { aoMeta: () => {}, ...ctx });
  b.el.classList.add('bancada-corpo');
  return b;
}
