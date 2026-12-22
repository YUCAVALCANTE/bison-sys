// Bison.sys: insígnias. Celebram competências que o próprio jogo consegue observar (concluir um mundo,
// prever bem com certeza, resolver casos novos sem ajuda, revisar). Não liberam nada (GDD: XP não substitui domínio).
import { L } from './i18n.js';
import { h } from './ui.js';

const doMundo = (no, cor, icone, nome, desc) => ({
  id: `mundo-${no}`, cor, icone, nome, desc,
  medir: (C, st) => {
    const m = C.mundos.find(x => x.numero === no);
    const ids = m?.missoes || [];
    return { feitos: ids.filter(id => st.missoes[id]?.concluida).length, total: ids.length };
  },
});
const previsoes = st => Object.values(st.missoes).flatMap(r => Object.values(r.previsoes || {})).filter(p => p && typeof p === 'object');

export const CONQUISTAS = [
  doMundo('01', '#B9822F', 'M4 4h4v8H4zM10 4h4v8h-4zM16 4h4v8h-4zM3 16h18M3 20h18',
    { pt: 'Painel aceso', en: 'Panel lit' },
    { pt: 'Concluiu o Mundo 01: bits, binário, hexadecimal e caracteres.', en: 'Completed World 01: bits, binary, hexadecimal and characters.' }),
  doMundo('02', '#5E7C99', 'M3 8h5M3 16h5M8 4h5a8 8 0 0 1 0 16H8zM21 12h-0',
    { pt: 'Mestre das portas', en: 'Master of gates' },
    { pt: 'Concluiu o Mundo 02: portas lógicas, tabelas verdade e circuitos.', en: 'Completed World 02: logic gates, truth tables and circuits.' }),
  doMundo('03', '#3E8A5A', 'M12 4v16M4 12h16M4 20h4M16 4h4',
    { pt: 'Somador montado', en: 'Adder built' },
    { pt: 'Concluiu o Mundo 03: soma binária, vai-um, estouro e complemento de dois.', en: 'Completed World 03: binary addition, carry, overflow and two\'s complement.' }),
  doMundo('04', '#8A4E2A', 'M4 6h16v12H4zM8 10h2v4H8zM14 10h2v4h-2zM4 21h16',
    { pt: 'Memória viva', en: 'Living memory' },
    { pt: 'Concluiu o Mundo 04: latch, flip-flop, relógio e registrador.', en: 'Completed World 04: latch, flip-flop, clock and register.' }),
  doMundo('05', '#9A6A1E', 'M4 4l8 8-8 8M12 20h8',
    { pt: 'Bancada de operações', en: 'Operations bench' },
    { pt: 'Concluiu o Mundo 05: multiplexador, subtração e sinalizadores da ALU.', en: 'Completed World 05: multiplexer, subtraction and ALU flags.' }),
  doMundo('06', '#5E7C99', 'M4 5h16v14H4zM8 9h4M8 13h8M8 17h6',
    { pt: 'Leitor de instruções', en: 'Instruction reader' },
    { pt: 'Concluiu o Mundo 06: opcode, operando e programa armazenado.', en: 'Completed World 06: opcode, operand and stored program.' }),
  doMundo('07', '#3E8A5A', 'M12 3a9 9 0 1 0 9 9M21 3v6h-6',
    { pt: 'Ciclo completo', en: 'Full cycle' },
    { pt: 'Concluiu o Mundo 07: busca, decodificação, execução e o PC.', en: 'Completed World 07: fetch, decode, execute and the PC.' }),
  doMundo('08', '#8A4E2A', 'M4 7h10M4 12h16M4 17h8M18 4v6',
    { pt: 'Programador de assembly', en: 'Assembly programmer' },
    { pt: 'Concluiu o Mundo 08: rótulos, laços, pilha e sub-rotinas.', en: 'Completed World 08: labels, loops, stack and subroutines.' }),
  doMundo('09', '#B9822F', 'M3 6h6v12H3zM11 9h4v6h-4zM17 11h4v2h-4z',
    { pt: 'Perto e longe', en: 'Near and far' },
    { pt: 'Concluiu o Mundo 09: hierarquia de memória, cache e localidade.', en: 'Completed World 09: memory hierarchy, cache and locality.' }),
  doMundo('10', '#5E7FA0', 'M3 12h4l2-6 4 12 2-6h6',
    { pt: 'Conversa com o mundo', en: 'Talking to the world' },
    { pt: 'Concluiu o Mundo 10: barramento, polling, interrupções e E/S mapeada.', en: 'Completed World 10: bus, polling, interrupts and memory-mapped I/O.' }),
  doMundo('11', '#4F8069', 'M3 6h6M7 10h6M11 14h6M15 18h6',
    { pt: 'Várias mãos', en: 'Many hands' },
    { pt: 'Concluiu o Mundo 11: pipeline, conflitos e vários núcleos.', en: 'Completed World 11: pipeline, hazards and multiple cores.' }),
  doMundo('12', '#C8692B', 'M4 4h16v16H4zM8 8h8v8H8zM12 2v2M12 20v2M2 12h2M20 12h2',
    { pt: 'Técnico da Sílex-8', en: 'Sílex-8 technician' },
    { pt: 'Concluiu o Mundo 12 e o projeto final: a máquina roda.', en: 'Completed World 12 and the final project: the machine runs.' }),
  {
    id: 'calibrado', cor: '#5E7FA0', icone: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
    nome: { pt: 'Olho de projetista', en: 'Designer\'s eye' },
    desc: { pt: 'Acertou 8 previsões antes de ver o resultado.', en: 'Got 8 predictions right before seeing the result.' },
    medir: (C, st) => ({ feitos: Math.min(previsoes(st).filter(p => p.certa).length, 8), total: 8 }),
  },
  {
    id: 'surpresa', cor: '#8A6A9E', icone: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18',
    nome: { pt: 'Mudou de ideia', en: 'Changed your mind' },
    desc: { pt: 'Teve certeza, viu que não era bem assim e seguiu até o fim da missão. Duas vezes.', en: 'Was sure, saw it was not quite so, and carried on to the end of the mission. Twice.' },
    medir: (C, st) => ({ feitos: Math.min(Object.values(st.missoes).filter(r => r.concluida && Object.values(r.previsoes || {}).some(p => p?.conf === 3 && !p.certa)).length, 2), total: 2 }),
  },
  {
    id: 'autonomia', cor: '#85562A', icone: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z',
    nome: { pt: 'Por conta própria', en: 'On your own' },
    desc: { pt: 'Resolveu 3 casos novos sem abrir nenhuma pista.', en: 'Solved 3 new cases without opening any hint.' },
    medir: (C, st) => ({ feitos: Math.min(Object.values(st.missoes).filter(r => r.transf && !r.transf.pista).length, 3), total: 3 }),
  },
  {
    id: 'memoria', cor: '#4F8069', icone: 'M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4M12 8v4l3 2',
    nome: { pt: 'Volta à bancada', en: 'Back at the bench' },
    desc: { pt: 'Fez a revisão em 3 dias diferentes.', en: 'Did the review on 3 different days.' },
    medir: (C, st) => ({ feitos: Math.min((st.revisoes || []).length, 3), total: 3 }),
  },
];

export function calcularConquistas(C, st) {
  return CONQUISTAS.map(c => {
    const { feitos, total } = c.medir(C, st);
    return { ...c, feitos, total, ganha: total > 0 && feitos >= total };
  });
}
export const idsGanhas = (C, st) => new Set(calcularConquistas(C, st).filter(c => c.ganha).map(c => c.id));
export const novasDesde = (C, st, antes) => calcularConquistas(C, st).filter(c => c.ganha && !antes.has(c.id));

export function seloSVG(c, ganha = true) {
  const NS = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 48 48'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'selo-svg');
  const el = (pai, tag, attrs) => { const e = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); pai.append(e); return e; };
  const claro = '#F6EBDC';
  el(s, 'path', { d: 'M24 2l19 11v22L24 46 5 35V13z', fill: ganha ? c.cor : 'none', stroke: ganha ? c.cor : 'currentColor', 'stroke-width': 2, 'stroke-dasharray': ganha ? '' : '4 4', opacity: ganha ? 1 : 0.5 });
  el(s, 'path', { d: 'M24 7l15 8.7v16.6L24 41 9 32.3V15.7z', fill: 'none', stroke: ganha ? claro : 'currentColor', 'stroke-width': 1, opacity: ganha ? 0.55 : 0.3 });
  const g = el(s, 'g', { transform: 'translate(12 12)', fill: 'none', stroke: ganha ? claro : 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: ganha ? 1 : 0.5 });
  el(g, 'path', { d: c.icone });
  return s;
}

const rotuloProgresso = c => c.ganha ? L('Conquistada', 'Earned') : L(`${c.feitos} de ${c.total}`, `${c.feitos} of ${c.total}`);

// Seção do mapa com todas as conquistas e quanto falta para cada uma
export function secaoConquistas(C, st) {
  const lista = calcularConquistas(C, st);
  const n = lista.filter(c => c.ganha).length;
  return h('section', { class: 'conquistas', 'aria-labelledby': 'conq-t' },
    h('div', { class: 'conq-cab' }, h('h2', { id: 'conq-t' }, L('Conquistas', 'Achievements')),
      h('p', { class: 'small' }, L(`${n} de ${lista.length}. Marcam o caminho; não liberam nada.`, `${n} of ${lista.length}. They mark the path; they don't unlock anything.`))),
    h('ul', { class: 'conq-lista' }, lista.map(c => h('li', { class: `conq ${c.ganha ? 'ganha' : ''}` },
      seloSVG(c, c.ganha),
      h('div', {}, h('b', {}, L(c.nome.pt, c.nome.en)), h('p', {}, L(c.desc.pt, c.desc.en)),
        h('p', { class: 'conq-prog' }, rotuloProgresso(c),
          c.ganha ? null : h('progress', { class: 'barra', max: c.total, value: c.feitos, 'aria-hidden': 'true' })))))));
}

// Cartão que aparece quando uma conquista nova chega (fim de missão ou de revisão)
export function avisoNovas(novas) {
  if (!novas.length) return null;
  return h('div', { class: 'conq-nova', role: 'status' },
    ...novas.map(c => h('div', { class: 'conq-nova-item' }, seloSVG(c, true),
      h('div', {}, h('p', { class: 'kicker' }, L('Nova conquista', 'New achievement')), h('b', {}, L(c.nome.pt, c.nome.en)), h('p', {}, L(c.desc.pt, c.desc.en))))));
}
