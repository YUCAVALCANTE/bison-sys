// Bison.sys: as bancadas dos mundos 05 a 12, a parte da oficina onde a Sílex-8 vira um computador inteiro.
//   alu       dois números de 4 bits, uma operação e os sinalizadores Z, N, C e V
//   maquina   a Sílex-8 rodando: memória de 16 bytes, PC, IR, ACC, fases, fita de saída; opcionalmente com o montador
//   cache     percorrer a memória com uma cache de mapeamento direto e contar acertos e faltas
//   entrada   esperar o teclado perguntando de tempos em tempos (polling) ou sendo chamado (interrupção)
//   pipeline  as instruções na linha de montagem Busca, Decodifica, Executa, Grava, com e sem bolhas
//   nucleos   o mesmo trabalho em 1, 2, 4 ou 8 núcleos, com a parte que não se divide (Amdahl)
// Como as outras: devolve { el, pronta() }, chama ctx.aoMeta() ao cumprir a meta e ctx.aoErro(detalhe) num erro.
import { tx, L } from './i18n.js';
import { h, limpar, anunciar } from './ui.js';
import * as M from './logica.js';
import { som } from './som.js';
import { painelMetas, interruptor, lampada } from './bancadas.js';

let serial = 0;
const semMovimento = () => document.documentElement.classList.contains('sem-movimento') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const hex2 = v => v.toString(16).toUpperCase().padStart(2, '0');
const bin = (v, n) => v.toString(2).padStart(n, '0');
const comSinal = (v, n) => (v & (1 << (n - 1)) ? v - (1 << n) : v);

// Fila de metas em ordem; devolve conferir() que avança o quanto puder e avisa ao terminar
function filaMetas(metas, ctx, cumpre, textoMeta) {
  const painel = metas.length ? painelMetas(metas.map(textoMeta)) : null;
  const st = { feitas: 0, feita: !metas.length };
  st.painel = painel;
  st.conferir = (...args) => {
    if (st.feita) return false;
    const antes = st.feitas;
    while (st.feitas < metas.length && cumpre(metas[st.feitas], ...args)) st.feitas++;
    if (st.feitas === antes) return false;
    painel.pintar(st.feitas);
    if (st.feitas >= metas.length) { st.feita = true; som.meta(); ctx.aoMeta(); }
    else { som.acerto(); anunciar(L('Meta cumprida. Próxima: ', 'Goal reached. Next: ') + tx(textoMeta(metas[st.feitas]))); }
    return true;
  };
  return st;
}

// =====================================================================
// alu
// def: { n: 4, ops: ['ADD','SUB','AND','OR'], sinal: bool (mostra também com sinal), flags: ['z','n','c','v'],
//        inicial: { a, b, op }, metas: [{ texto, cond: { a?, b?, op?, r?, z?, n?, c?, v? }, sol: { a, b, op } }] }
// =====================================================================
const NOME_OP = { ADD: () => L('Somar (ADD)', 'Add (ADD)'), SUB: () => L('Subtrair (SUB)', 'Subtract (SUB)'), AND: () => L('E bit a bit (AND)', 'Bitwise AND'), OR: () => L('OU bit a bit (OR)', 'Bitwise OR') };
const SIMB_OP = { ADD: '+', SUB: '−', AND: 'E', OR: 'OU' };
const FLAG = {
  z: () => [L('Z · zero', 'Z · zero'), L('o resultado é zero', 'the result is zero')],
  n: () => [L('N · negativo', 'N · negative'), L('o bit da esquerda do resultado é 1', 'the result\'s leftmost bit is 1')],
  c: () => [L('C · vai-um', 'C · carry'), L('saiu um vai-um da última coluna', 'a carry came out of the last column')],
  v: () => [L('V · estouro', 'V · overflow'), L('o resultado com sinal não coube', 'the signed result did not fit')],
};

export function alu(def, ctx) {
  const n = def.n || 4;
  const ops = def.ops || M.OPS_ALU;
  const flags = def.flags || ['z', 'n', 'c', 'v'];
  const ini = def.inicial || {};
  const st = { a: ini.a || 0, b: ini.b || 0, op: ini.op || ops[0] };
  const metas = def.metas || [];
  const fila = filaMetas(metas, ctx, (mt, r) => Object.entries(mt.cond).every(([k, v]) => (k in st ? st[k] === v : r[k] === v)), mt => mt.texto);
  const P = M.pesos(n);
  const leitura = (v) => (def.sinal ? L(`${v} (com sinal: ${comSinal(v, n)})`, `${v} (signed: ${comSinal(v, n)})`) : String(v));

  function entradaNum(nome) {
    const bits = M.paraBits(st[nome], n);
    const valor = h('b', { class: 'alu-valor' });
    const chaves = P.map((p, i) => interruptor(h('span', { class: 'visualmente-oculto' }, L(`${nome.toUpperCase()}, bit que vale ${p}`, `${nome.toUpperCase()}, bit worth ${p}`)), bits[i], novo => {
      bits[i] = novo; st[nome] = M.valorBits(bits); atualizar();
    }));
    const pesos = h('div', { class: 'alu-pesos', 'aria-hidden': 'true' }, P.map(p => h('span', {}, String(p))));
    const el = h('div', { class: 'alu-entrada', role: 'group', 'aria-label': L(`Entrada ${nome.toUpperCase()}`, `Input ${nome.toUpperCase()}`) },
      h('p', { class: 'alu-rot' }, h('span', { class: 'alu-letra' }, nome.toUpperCase()), ' = ', valor), pesos, h('div', { class: 'chaves alu-chaves' }, chaves));
    return { el, valor, pintar: () => { valor.textContent = leitura(st[nome]); } };
  }
  const A = entradaNum('a'), B = entradaNum('b');
  const botoesOp = ops.map(o => h('button', { class: 'alu-op', type: 'button', 'aria-pressed': String(st.op === o), 'data-op': o,
    onclick: () => { st.op = o; (som.rele || som.clique)(); atualizar(); } }, h('span', { class: 'alu-simb', 'aria-hidden': 'true' }, SIMB_OP[o]), h('span', {}, NOME_OP[o]())));
  const lamps = h('div', { class: 'alu-lamps', 'aria-hidden': 'true' });
  const rTxt = h('p', { class: 'alu-r', 'aria-live': 'polite' });
  const flagsEl = h('ul', { class: 'alu-flags' });

  function atualizar() {
    const r = M.alu(st.a, st.b, st.op, n);
    A.pintar(); B.pintar();
    botoesOp.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.op === st.op)));
    const rb = M.paraBits(r.r, n);
    limpar(lamps).append(P.map((p, i) => h('span', { class: `alu-lamp${rb[i] ? ' acesa' : ''}` }, lampada(rb[i]), h('span', { class: 'bits-bit' }, String(rb[i])))));
    rTxt.textContent = L(`${bin(st.a, n)} ${SIMB_OP[st.op]} ${bin(st.b, n)} = ${bin(r.r, n)}, que vale ${leitura(r.r)}.`, `${bin(st.a, n)} ${SIMB_OP[st.op]} ${bin(st.b, n)} = ${bin(r.r, n)}, worth ${leitura(r.r)}.`);
    limpar(flagsEl).append(flags.map(f => {
      const [nome, sig] = FLAG[f]();
      return h('li', { class: `alu-flag${r[f] ? ' ligada' : ''}`, title: sig },
        h('span', { class: 'led', 'aria-hidden': 'true' }), h('span', {}, nome), h('b', {}, ` = ${r[f]}`), h('span', { class: 'visualmente-oculto' }, `: ${sig}`));
    }));
    fila.conferir(r);
  }
  atualizar();
  return {
    el: h('div', { class: 'bancada-alu' }, fila.painel?.el,
      h('div', { class: 'alu-grade' }, A.el, h('div', { class: 'alu-ops', role: 'group', 'aria-label': L('Operação', 'Operation') }, botoesOp), B.el),
      h('div', { class: 'alu-saida' }, h('p', { class: 'alu-rot' }, L('Resultado', 'Result')), lamps, rTxt),
      h('div', { class: 'alu-sinais' }, h('p', { class: 'alu-rot' }, L('Sinalizadores', 'Flags')), flagsEl)),
    pronta: () => fila.feita,
  };
}

// =====================================================================
// maquina: a Sílex-8
// def: { asm | programa (16 bytes), dados: [endereços de dado] (só com programa), editavel: bool, solucao (texto, só para conferir),
//        botoes: ['fase','instrucao','rodar'], pilha: bool (mostra SP), painel: endereço (8 lâmpadas), teclado: endereço,
//        teclas: { endereço: valor }, metas: [{ texto, cond: { acc, pc, fase, saida, mem, parada, ciclos, sp } }],
//        casos: [{ dados: { rótulo ou endereço: valor }, ldi: { de: para }, conds }]: a última meta só vale se o programa também passar neles }
// =====================================================================
const NOME_FASE = { busca: () => L('Busca', 'Fetch'), decodifica: () => L('Decodifica', 'Decode'), executa: () => L('Executa', 'Execute') };
const MSG_MONTAR = {
  rotuloRepetido: e => L(`rótulo ${e.extra} aparece duas vezes`, `label ${e.extra} appears twice`),
  cheia: () => L('o programa passou dos 16 bytes da memória', 'the program went past the 16 bytes of memory'),
  faltaOperando: () => L('falta o endereço ou o número depois da instrução', 'the address or number after the instruction is missing'),
  rotuloDesconhecido: e => L(`não existe o rótulo ${e.extra}`, `there is no label ${e.extra}`),
  grande: () => L('um byte guarda no máximo 255', 'a byte holds at most 255'),
  desconhecida: e => L(`a Sílex-8 não conhece a instrução ${e.extra}`, `the Sílex-8 doesn't know the instruction ${e.extra}`),
  operando: () => L('o endereço vai de 0 a 15 (4 bits)', 'addresses go from 0 to 15 (4 bits)'),
  semOperando: e => L(`${e.extra} não leva endereço`, `${e.extra} takes no address`),
};

export function maquina(def, ctx) {
  const id = `mq${++serial}`;
  const botoes = def.botoes || ['fase', 'instrucao', 'rodar'];
  let base = Array(M.TAM_MEM).fill(0), tipos = Array(M.TAM_MEM).fill(''), rotulos = {}, falha, montado = !def.editavel;
  function carregar(texto) {
    if (texto != null) {
      const r = M.montar(texto);
      if (r.erros.length) return r.erros;
      base = r.mem; tipos = r.tipos; rotulos = r.rotulos;
    } else {
      base = Array.from({ length: M.TAM_MEM }, (_, i) => def.programa?.[i] ?? 0);
      tipos = base.map((_, i) => ((def.dados || []).includes(i) ? 'd' : 'i'));
    }
    Object.entries(def.teclas || {}).forEach(([k, v]) => { base[k] = v; tipos[k] = 'd'; });
    falha = undefined;
    return [];
  }
  carregar(def.asm != null ? def.asm : null);
  let m = M.novaMaquina(base), antes = M.copiarMaquina(m), rodando = null;
  const metas = def.metas || [];
  // falha: undefined (ainda não testou este programa), null (passou em todos os casos) ou { caso, r } (o primeiro que não passou)
  function passouNosCasos() {
    if (!def.casos) return true;
    if (falha === undefined) {
      falha = null;
      for (const caso of def.casos) { const r = M.testarCaso({ mem: base, rotulos, tipos }, caso); if (!r.ok) { falha = { caso, r }; break; } }
    }
    return !falha;
  }
  const nomeCaso = c => [...Object.entries(c.dados || {}).map(([k, v]) => (/^\d+$/.test(k) ? L(`endereço ${k} = ${v}`, `address ${k} = ${v}`) : `${k} = ${v}`)),
    ...Object.entries(c.ldi || {}).map(([a, b]) => L(`LDI ${b} no lugar de LDI ${a}`, `LDI ${b} instead of LDI ${a}`))].join(', ');
  function textoFalha({ caso, r }) {
    if (r.falta) return L(`O programa precisa usar o rótulo “${r.falta}”: é nele que a bancada troca o valor para testar outros casos.`, `The program must use the label “${r.falta}”: that's where the bench swaps the value to test other cases.`);
    const fim = caso.conds[caso.conds.length - 1];
    const vazia = L('nada', 'nothing');
    const quer = fim.saida ? L(`a fita deveria mostrar ${fim.saida.join(', ') || vazia}`, `the tape should show ${fim.saida.join(', ') || vazia}`)
      : L(`o painel deveria passar por ${caso.conds.map(c => Object.values(c.mem)[0]).join(', ')}`, `the panel should go through ${caso.conds.map(c => Object.values(c.mem)[0]).join(', ')}`);
    const deu = fim.saida ? r.m.saida.slice(0, 8).join(', ') || vazia : String(r.m.mem[Object.keys(fim.mem)[0]]);
    const parou = r.parou ? '' : L(' E a máquina não parou.', ' And the machine didn\'t halt.');
    return L(`Com estes números a meta bate, mas o programa precisa valer para outros. Com ${nomeCaso(caso)}, ${quer}, e ${fim.saida ? 'mostrou' : 'terminou em'} ${deu}.${parou}`,
      `The goal matches with these numbers, but the program must work for others. With ${nomeCaso(caso)}, ${quer}, but it ${fim.saida ? 'showed' : 'ended at'} ${deu}.${parou}`);
  }
  const fila = filaMetas(metas, ctx, (mt, maq) => M.metaMaquina(mt.cond, maq) && (mt !== metas[metas.length - 1] || passouNosCasos()), mt => mt.texto);

  const regs = h('dl', { class: 'maq-regs' });
  const fases = h('ol', { class: 'maq-fases', 'aria-label': L('Fases do ciclo', 'Cycle phases') });
  const memEl = h('ol', { class: 'maq-mem', 'aria-label': L('Memória: 16 endereços', 'Memory: 16 addresses') });
  const fita = h('p', { class: 'maq-fita' });
  const msg = h('div', { class: 'retorno-area maq-msg', 'aria-live': 'polite' });
  const painelLamps = def.painel != null ? h('div', { class: 'maq-painel', role: 'img' }) : null;
  const teclado = def.teclado != null ? h('input', { id: `${id}-tec`, class: 'maq-teclado', type: 'number', min: 0, max: 15, inputmode: 'numeric', value: String(base[def.teclado]),
    onchange: e => { const v = Math.max(0, Math.min(15, Number(e.target.value) || 0)); e.target.value = String(v); base[def.teclado] = v; falha = undefined; m.mem[def.teclado] = v; som.clique(); desenhar(); } }) : null;

  function reg(nome, valor, extra, mudou) {
    return h('div', { class: `maq-reg${mudou ? ' mudou' : ''}` }, h('dt', {}, nome), h('dd', {}, h('b', {}, valor), extra ? h('span', { class: 'maq-reg-extra' }, extra) : null));
  }
  function desenhar() {
    limpar(regs).append(
      reg(L('PC · contador de programa', 'PC · program counter'), String(m.pc), null, m.pc !== antes.pc),
      reg(L('IR · instrução atual', 'IR · current instruction'), hex2(m.ir), M.desmontar(m.ir), m.ir !== antes.ir),
      reg(L('ACC · acumulador', 'ACC · accumulator'), String(m.acc), bin(m.acc, 8), m.acc !== antes.acc),
      def.pilha ? reg(L('SP · topo da pilha', 'SP · stack pointer'), String(m.sp), null, m.sp !== antes.sp) : null,
      reg(L('Z · zero', 'Z · zero'), String(m.z), null, m.z !== antes.z),
      reg(L('N · negativo', 'N · negative'), String(m.n), null, m.n !== antes.n),
      reg(L('Ciclos', 'Cycles'), String(m.ciclos), null, false));
    limpar(fases).append(['busca', 'decodifica', 'executa'].map(f => h('li', { class: m.fase === f && !m.parada ? 'proxima' : '' }, NOME_FASE[f](),
      m.fase === f && !m.parada ? h('span', { class: 'visualmente-oculto' }, L(' (próxima)', ' (next)')) : null)));
    limpar(memEl).append(m.mem.map((v, i) => {
      const dado = tipos[i] === 'd' || (def.pilha && i >= m.sp) || i === def.painel || i === def.teclado;
      const cls = ['maq-cel', i === m.pc && !m.parada ? 'pc' : '', v !== antes.mem[i] ? 'mudou' : '', dado ? 'dado' : '', def.pilha && i >= m.sp ? 'pilha' : ''].filter(Boolean).join(' ');
      return h('li', { class: cls },
        h('span', { class: 'maq-ad' }, String(i)), h('code', { class: 'maq-byte' }, hex2(v)),
        h('span', { class: 'maq-sig' }, dado ? String(v) : M.desmontar(v)),
        i === m.pc && !m.parada ? h('span', { class: 'visualmente-oculto' }, L(' (o PC aponta aqui)', ' (the PC points here)')) : null);
    }));
    fita.textContent = m.saida.length ? m.saida.join('  ·  ') : L('(vazia)', '(empty)');
    if (painelLamps) {
      const v = m.mem[def.painel], bs = M.paraBits(v, 8);
      painelLamps.setAttribute('aria-label', L(`Painel no endereço ${def.painel}: ${bs.join('')}, vale ${v}.`, `Panel at address ${def.painel}: ${bs.join('')}, worth ${v}.`));
      limpar(painelLamps).append(bs.map(b => lampada(b)));
    }
    if (teclado && document.activeElement !== teclado) teclado.value = String(m.mem[def.teclado]);
  }
  function aposFase() {
    fila.conferir(m);
    if (m.parada && !fila.feita) {
      som.erro();
      if (falha) {
        limpar(msg).append(h('p', {}, textoFalha(falha)));
        anunciar(textoFalha(falha));
        ctx.aoErro?.('maquina:caso');
        return;
      }
      const porque = m.erro === 'pilha' ? L(' A pilha encheu a memória.', ' The stack filled up the memory.') : m.erro === 'pilhaVazia' ? L(' Tentou tirar da pilha vazia.', ' It tried to pop an empty stack.') : '';
      limpar(msg).append(h('p', {}, L(`A máquina parou (HLT) e a meta ainda não foi cumprida. Fita: ${m.saida.join(', ') || 'vazia'}; ACC = ${m.acc}.${porque} Reinicie e acompanhe passo a passo.`,
        `The machine halted (HLT) and the goal isn't met yet. Tape: ${m.saida.join(', ') || 'empty'}; ACC = ${m.acc}.${porque} Reset and follow it step by step.`)));
      ctx.aoErro?.('maquina:parou');
    } else if (m.parada) limpar(msg).append(h('p', { class: 'ok' }, L('A máquina chegou ao HLT e parou.', 'The machine reached HLT and halted.'),
      def.casos && fila.feita ? L(` O programa também passou com ${def.casos.map(nomeCaso).join('; ')}.`, ` The program also passed with ${def.casos.map(nomeCaso).join('; ')}.`) : null));
  }
  function passo(fn) {
    if (!montado || m.parada || rodando) return;
    antes = M.copiarMaquina(m);
    fn(m);
    som.tique();
    desenhar();
    aposFase();
  }
  function parar() { if (rodando) { clearInterval(rodando); rodando = null; } pintarBotoes(); }
  function rodarTudo() {
    if (!montado || m.parada || rodando) return;
    limpar(msg);
    let fasesFeitas = 0;
    const LIM = 1200;
    const umaFase = () => {
      M.fase(m); fasesFeitas++;
      fila.conferir(m);
      if (fasesFeitas >= LIM && !m.parada) {
        limpar(msg).append(h('p', {}, L('Depois de 400 instruções a máquina ainda não parou: parece um laço sem fim. Confira o salto que deveria sair do laço.',
          'After 400 instructions the machine still hasn\'t halted: it looks like an endless loop. Check the jump that should leave the loop.')));
        ctx.aoErro?.('maquina:laco');
        return false;
      }
      return !m.parada;
    };
    antes = M.copiarMaquina(m);
    if (semMovimento()) {
      while (umaFase());
      desenhar(); aposFase();
      return;
    }
    som.rele?.();
    rodando = setInterval(() => {
      if (!el.isConnected) return parar();
      antes = M.copiarMaquina(m);
      const segue = umaFase();
      desenhar();
      if (!segue) { parar(); aposFase(); }
    }, 70);
    pintarBotoes();
  }
  function reiniciar() {
    parar();
    m = M.novaMaquina(base); antes = M.copiarMaquina(m);
    limpar(msg);
    desenhar();
  }
  const btn = (classe, txt, fn) => h('button', { class: `btn alt ${classe}`, type: 'button', onclick: fn }, txt);
  const bFase = botoes.includes('fase') ? btn('maq-fase', L('Uma fase', 'One phase'), () => passo(M.fase)) : null;
  const bInstr = botoes.includes('instrucao') ? btn('maq-instrucao', L('Uma instrução', 'One instruction'), () => passo(M.instrucao)) : null;
  const bRodar = botoes.includes('rodar') ? btn('maq-rodar primario', L('Rodar até parar', 'Run until halt'), rodarTudo) : null;
  const bParar = btn('maq-parar', L('Pausar', 'Pause'), parar);
  const bReini = btn('maq-reiniciar', L('Reiniciar', 'Reset'), reiniciar);
  function pintarBotoes() {
    [bFase, bInstr, bRodar].forEach(b => { if (b) b.disabled = !!rodando || !montado; });
    bParar.hidden = !rodando;
  }

  let editor = null;
  if (def.editavel) {
    const area = h('textarea', { id: `${id}-asm`, class: 'maq-asm', rows: 12, spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', 'aria-describedby': `${id}-dica`,
      oninput: () => { if (montado) { montado = false; parar(); limpar(msg).append(h('p', {}, L('O programa mudou: aperte “Montar e carregar” antes de rodar.', 'The program changed: press “Assemble and load” before running.'))); } } }, def.asm || '');
    const erros = h('div', { class: 'maq-erros', 'aria-live': 'polite' });
    const bMontar = h('button', { class: 'btn primario maq-montar', type: 'button', onclick: () => {
      parar();
      const e = carregar(area.value);
      if (e.length) {
        montado = false; som.erro();
        limpar(erros).append(h('ul', {}, e.map(x => h('li', {}, L(`Linha ${x.linha}: `, `Line ${x.linha}: `), MSG_MONTAR[x.msg](x)))));
        ctx.aoErro?.('maquina:montar');
      } else {
        montado = true; som.acerto();
        limpar(erros).append(h('p', { class: 'ok' }, L('Montado e carregado na memória. Agora rode.', 'Assembled and loaded into memory. Now run it.')));
      }
      reiniciar();
    } }, L('Montar e carregar', 'Assemble and load'));
    editor = h('div', { class: 'maq-editor' },
      h('label', { for: `${id}-asm`, class: 'maq-rot' }, L('Programa em assembly', 'Assembly program')),
      h('p', { id: `${id}-dica`, class: 'maq-dica' }, L('Uma instrução por linha. "rotulo:" marca um endereço, "DB n" guarda um número, "ORG n" pula para o endereço n, ";" começa um comentário.',
        'One instruction per line. "label:" marks an address, "DB n" stores a number, "ORG n" jumps to address n, ";" starts a comment.')),
      def.casos ? h('p', { class: 'maq-dica maq-casos' }, L('Quando a meta bater, a bancada roda o seu programa de novo com outros números. Ele precisa acertar em todos.',
        'When the goal matches, the bench runs your program again with other numbers. It has to get them all right.')) : null,
      area, h('div', { class: 'acoes esq' }, bMontar), erros);
  }
  if (def.editavel) {
    montado = !carregar(def.asm || '').length && !!(def.asm || '').trim();
    m = M.novaMaquina(base); antes = M.copiarMaquina(m);
  }

  desenhar();
  pintarBotoes();
  const el = h('div', { class: 'bancada-maquina' }, fila.painel?.el, editor,
    h('div', { class: 'maq-grade' },
      h('div', { class: 'maq-cpu' },
        h('p', { class: 'maq-rot' }, L('Processador', 'Processor')), regs, fases,
        h('div', { class: 'acoes esq maq-botoes' }, bFase, bInstr, bRodar, bParar, bReini)),
      h('div', { class: 'maq-memoria' }, h('p', { class: 'maq-rot' }, L('Memória', 'Memory')), memEl)),
    h('div', { class: 'maq-es' },
      h('div', { class: 'maq-saida' }, h('p', { class: 'maq-rot' }, L('Fita de saída (OUT)', 'Output tape (OUT)')), fita),
      painelLamps ? h('div', { class: 'maq-dispositivo' }, h('p', { class: 'maq-rot' }, L(`Painel de lâmpadas · endereço ${def.painel}`, `Lamp panel · address ${def.painel}`)), painelLamps) : null,
      teclado ? h('div', { class: 'maq-dispositivo' }, h('label', { class: 'maq-rot', for: `${id}-tec` }, L(`Teclado · endereço ${def.teclado}`, `Keypad · address ${def.teclado}`)), teclado) : null),
    msg);
  return { el, pronta: () => fila.feita };
}

// =====================================================================
// Bancadas de comparação: escolher um modo, rodar, ver o resultado e comparar numa tabela.
// def.metas: [{ texto, modo }] (rodar o modo cumpre a meta, em qualquer ordem)
// =====================================================================
function bancadaModos(def, ctx, cfg) {
  const id = `md${++serial}`;
  const modos = def.modos;
  let atual = modos[0].id, timer = null;
  const metas = def.metas || [];
  const feitas = new Set();
  const painel = metas.length ? painelMetas(metas.map(m => m.texto)) : null;
  let feita = !metas.length;
  const palco = h('div', { class: `modos-palco ${cfg.classe}-palco` });
  const resumo = h('p', { class: 'modos-resumo', 'aria-live': 'polite' });
  const tbody = h('tbody');
  const tabela = h('div', { class: 'modos-rolagem', tabindex: '0', role: 'region', 'aria-label': L('Comparação das rodadas', 'Comparing the runs'), hidden: true },
    h('table', { class: 'modos-tabela' },
      h('caption', {}, L('Comparação das rodadas', 'Comparing the runs')),
      h('thead', {}, h('tr', {}, cfg.colunas().map(c => h('th', { scope: 'col' }, c)))), tbody));
  const linhas = {};
  const escolha = h('fieldset', { class: 'modos-escolha' }, h('legend', {}, tx(def.rotuloModos) || L('Escolha', 'Choose')),
    modos.map(md => h('label', { class: 'modos-op' }, h('input', { type: 'radio', name: id, value: md.id, checked: md.id === atual,
      onchange: () => { atual = md.id; som.clique(); mostrar(null); } }), h('span', {}, tx(md.nome)))));
  function mostrar(res, k) {
    const md = modos.find(x => x.id === atual);
    limpar(palco).append(cfg.desenho(res || cfg.calc(md), md, res ? k : 0, !res));
    if (!res) resumo.textContent = L('Aperte “Rodar” para ver acontecer.', 'Press “Run” to watch it happen.');
  }
  function concluir(md, res) {
    resumo.textContent = cfg.resumo(res, md);
    const tr = h('tr', {}, h('th', { scope: 'row' }, tx(md.nome)), cfg.linha(res, md).map(v => h('td', {}, String(v))));
    if (linhas[md.id]) linhas[md.id].replaceWith(tr); else tbody.append(tr);
    linhas[md.id] = tr;
    tabela.hidden = false;
    metas.forEach((mt, i) => { if (mt.modo === md.id) feitas.add(i); });
    if (painel) painel.pintar(feitas);
    if (!feita && feitas.size >= metas.length) { feita = true; som.meta(); ctx.aoMeta(); }
    else if (metas.some(mt => mt.modo === md.id)) som.acerto();
  }
  const rodar = h('button', { class: 'btn primario modos-rodar', type: 'button', onclick: () => {
    if (timer) return;
    const md = modos.find(x => x.id === atual);
    const res = cfg.calc(md);
    const n = cfg.passos ? cfg.passos(res) : 0;
    if (!n || semMovimento()) { mostrar(res, n); concluir(md, res); return; }
    let k = 0;
    rodar.disabled = true;
    timer = setInterval(() => {
      if (!palco.isConnected) { clearInterval(timer); timer = null; return; }
      k++; som.tique(); mostrar(res, k);
      if (k >= n) { clearInterval(timer); timer = null; rodar.disabled = false; concluir(md, res); }
    }, cfg.intervalo || 110);
  } }, L('Rodar', 'Run'));
  mostrar(null);
  return {
    el: h('div', { class: `bancada-modos ${cfg.classe}` }, painel?.el, h('div', { class: 'modos-topo' }, escolha, h('div', { class: 'acoes esq' }, rodar)), palco, resumo, tabela),
    pronta: () => feita,
  };
}

// cache: def { linhas: 4, bloco: 4, modos: [{ id, nome, acessos | matriz: { lin, col, ordem } }] }
export function cache(def, ctx) {
  const linhas = def.linhas || 4, bloco = def.bloco || 4;
  const acessosDe = md => md.acessos || M.percorrer(md.matriz.lin, md.matriz.col, md.matriz.ordem);
  return bancadaModos(def, ctx, {
    classe: 'bancada-cache',
    calc: md => M.simularCache(acessosDe(md), { linhas, bloco }),
    passos: r => r.passos.length,
    intervalo: 90,
    colunas: () => [L('Percurso', 'Pattern'), L('Acertos', 'Hits'), L('Faltas', 'Misses'), L('Taxa de acerto', 'Hit rate')],
    linha: r => [r.acertos, r.faltas, `${Math.round(r.taxa * 100)}%`],
    resumo: r => L(`${r.acertos} acertos e ${r.faltas} faltas em ${r.passos.length} leituras: taxa de acerto de ${Math.round(r.taxa * 100)}%.`,
      `${r.acertos} hits and ${r.faltas} misses in ${r.passos.length} reads: a ${Math.round(r.taxa * 100)}% hit rate.`),
    desenho: (r, md, k, previa) => {
      const vistos = previa ? [] : r.passos.slice(0, k);
      const conteudo = Array(linhas).fill(null);
      vistos.forEach(p => { conteudo[p.linha] = p.bloco; });
      const ult = vistos[vistos.length - 1];
      return [
        h('div', { class: 'cache-cx' },
          h('p', { class: 'maq-rot' }, L(`Cache: ${linhas} linhas de ${bloco} endereços`, `Cache: ${linhas} lines of ${bloco} addresses`)),
          h('ol', { class: 'cache-linhas' }, conteudo.map((b, i) => h('li', { class: ult && ult.linha === i ? (ult.acerto ? 'acerto' : 'falta') : '' },
            h('span', { class: 'cache-num' }, L(`linha ${i}`, `line ${i}`)),
            h('code', {}, b == null ? L('vazia', 'empty') : L(`end. ${b * bloco} a ${b * bloco + bloco - 1}`, `addr. ${b * bloco} to ${b * bloco + bloco - 1}`)))))),
        h('div', { class: 'cache-acessos' },
          h('p', { class: 'maq-rot' }, L('Leituras, na ordem', 'Reads, in order')),
          h('ol', { class: 'cache-fila' }, (previa ? r.passos : r.passos).map((p, i) => {
            const visto = i < vistos.length;
            return h('li', { class: visto ? (p.acerto ? 'acerto' : 'falta') : 'espera' }, h('code', {}, String(p.ad)),
              visto ? h('span', { class: 'cache-marca' }, p.acerto ? '✓' : '✗') : null,
              visto ? h('span', { class: 'visualmente-oculto' }, p.acerto ? L(' acerto', ' hit') : L(' falta', ' miss')) : null);
          }))),
      ];
    },
  });
}

// entrada: def { total, teclas: [ticks], modos: [{ id, nome, tipo: 'polling'|'interrupcao', intervalo }] }
export function entrada(def, ctx) {
  return bancadaModos(def, ctx, {
    classe: 'bancada-entrada',
    calc: md => M.simularEntrada({ total: def.total, teclas: def.teclas, tipo: md.tipo, intervalo: md.intervalo || 1 }),
    passos: r => r.ticks.length,
    intervalo: 70,
    colunas: () => [L('Jeito', 'Approach'), L('Perguntas', 'Checks'), L('Perguntas à toa', 'Wasted checks'), L('Maior espera da tecla', 'Longest key wait')],
    linha: r => [r.perguntas, r.inuteis, r.atrasoMax],
    resumo: (r, md) => (md.tipo === 'interrupcao'
      ? L(`Nenhuma pergunta: o teclado chamou ${r.atendidas} vezes e cada tecla foi atendida na hora.`, `No checks: the keyboard called ${r.atendidas} times and each key was handled right away.`)
      : L(`${r.perguntas} perguntas, ${r.inuteis} delas à toa. A tecla que mais esperou ficou ${r.atrasoMax} tique(s) sem resposta.`, `${r.perguntas} checks, ${r.inuteis} of them wasted. The key that waited longest went ${r.atrasoMax} tick(s) unanswered.`)),
    desenho: (r, md, k, previa) => {
      const SIMB = { tecla: '⌨', pergunta: '?', atende: '✓', '': '' };
      const NOME = { tecla: () => L('tecla chegou', 'key arrived'), pergunta: () => L('perguntou: nada', 'checked: nothing'), atende: () => L('atendeu', 'handled'), '': () => '' };
      return [
        h('ol', { class: 'tempo-linha', 'aria-label': L('Linha do tempo, um tique por casa', 'Timeline, one tick per box') }, r.ticks.map((ev, i) => {
          const tecla = def.teclas.includes(i);
          const visto = !previa && i < k;
          const e = visto ? ev : (tecla ? 'tecla' : '');
          return h('li', { class: `tq ${e}${tecla ? ' tem-tecla' : ''}${visto ? '' : ' futuro'}` },
            h('span', { class: 'tq-n', 'aria-hidden': 'true' }, String(i)), h('span', { class: 'tq-s', 'aria-hidden': 'true' }, SIMB[e]),
            h('span', { class: 'visualmente-oculto' }, L(`tique ${i}: `, `tick ${i}: `), (tecla && e === 'atende' ? `${NOME.tecla()}, ` : ''), NOME[e]() || L('nada', 'nothing')));
        })),
        h('p', { class: 'tempo-legenda' }, h('span', {}, '⌨ ', L('tecla apertada', 'key pressed')), h('span', {}, '? ', L('processador perguntou e não havia nada', 'processor checked and there was nothing')), h('span', {}, '✓ ', L('tecla atendida', 'key handled'))),
      ];
    },
  });
}

// pipeline: def { instrs: [{ texto, dep }], modos: [{ id, nome, pipeline: bool, instrs? }] }
export function pipeline(def, ctx) {
  const instrsDe = md => md.instrs || def.instrs;
  return bancadaModos(def, ctx, {
    classe: 'bancada-pipeline',
    calc: md => ({ ...M.agendarPipeline(instrsDe(md), md.pipeline), instrs: instrsDe(md) }),
    passos: r => r.total,
    intervalo: 160,
    colunas: () => [L('Jeito', 'Approach'), L('Ciclos', 'Cycles'), L('Bolhas', 'Bubbles')],
    linha: r => [r.total, r.bolhas],
    resumo: r => L(`${r.instrs.length} instruções em ${r.total} ciclos${r.bolhas ? `, com ${r.bolhas} bolha(s) de espera` : ''}.`, `${r.instrs.length} instructions in ${r.total} cycles${r.bolhas ? `, with ${r.bolhas} waiting bubble(s)` : ''}.`),
    desenho: (r, md, k, previa) => {
      const ate = previa ? 0 : k;
      const cab = h('tr', {}, h('th', { scope: 'col' }, L('Instrução', 'Instruction')), Array.from({ length: r.total }, (_, c) => h('th', { scope: 'col', class: c < ate ? 'passou' : '' }, String(c + 1))));
      const corpo = r.instrs.map((it, i) => h('tr', {}, h('th', { scope: 'row' }, h('code', {}, tx(it.texto))),
        Array.from({ length: r.total }, (_, c) => {
          const e = c - r.ini[i];
          const espera = md.pipeline && i > 0 && c > r.ini[i - 1] && c < r.ini[i];
          const txt = e >= 0 && e < 4 ? M.ESTAGIOS[e] : '';
          const visto = c < ate;
          const cls = txt ? `est est-${txt}` : espera ? 'bolha' : '';
          return h('td', { class: `${cls}${visto ? '' : ' futuro'}` }, txt ? h('span', {}, txt) : espera ? h('span', { 'aria-label': L('bolha', 'bubble') }, '·') : '');
        })));
      return [
        h('div', { class: 'pipe-rolagem', tabindex: '0', role: 'region', 'aria-label': L('Quadro do pipeline', 'Pipeline chart') }, h('table', { class: 'pipe-tabela' }, h('thead', {}, cab), h('tbody', {}, corpo))),
        h('p', { class: 'tempo-legenda' }, ['B', 'D', 'E', 'G'].map(x => h('span', {}, h('b', { class: `est-${x}` }, x), ' ', { B: L('busca', 'fetch'), D: L('decodifica', 'decode'), E: L('executa', 'execute'), G: L('grava', 'write back') }[x])), h('span', {}, '· ', L('bolha (espera)', 'bubble (waiting)'))),
      ];
    },
  });
}

// nucleos: def { serial, paralelo, modos: [{ id, nome, nucleos }] } (tempos em segundos)
export function nucleos(def, ctx) {
  const total = def.serial + def.paralelo;
  const fmt = v => (Math.round(v * 10) / 10).toString().replace('.', L(',', '.'));
  return bancadaModos(def, ctx, {
    classe: 'bancada-nucleos',
    calc: md => ({ ...M.amdahl(def.serial, def.paralelo, md.nucleos), nucleos: md.nucleos }),
    colunas: () => [L('Núcleos', 'Cores'), L('Tempo (s)', 'Time (s)'), L('Ganho', 'Speedup')],
    linha: r => [fmt(r.tempo), `${fmt(r.ganho)}×`],
    resumo: r => L(`Com ${r.nucleos} núcleo(s): ${fmt(r.tempo)} s, ${fmt(r.ganho)} vezes mais rápido que com um.`, `With ${r.nucleos} core(s): ${fmt(r.tempo)} s, ${fmt(r.ganho)} times faster than with one.`),
    desenho: (r, md, k, previa) => {
      const parte = def.paralelo / r.nucleos;
      const larg = v => `${(v / total) * 100}%`;
      return h('div', { class: 'nuc-barras', role: 'img', 'aria-label': L(`${r.nucleos} núcleo(s): ${def.serial} s de parte que não se divide e ${fmt(parte)} s de parte dividida em cada núcleo.`, `${r.nucleos} core(s): ${def.serial} s of part that can't be split and ${fmt(parte)} s of split work on each core.`) },
        Array.from({ length: r.nucleos }, (_, i) => h('div', { class: 'nuc-linha' }, h('span', { class: 'nuc-rot', 'aria-hidden': 'true' }, L(`núcleo ${i + 1}`, `core ${i + 1}`)),
          h('span', { class: 'nuc-trilho' },
            i === 0 ? h('span', { class: 'nuc-serial', style: `width:${larg(def.serial)}` }) : h('span', { class: 'nuc-ocioso', style: `width:${larg(def.serial)}` }),
            h('span', { class: 'nuc-par', style: `width:${larg(parte)}` })))),
        h('p', { class: 'tempo-legenda' }, h('span', {}, h('b', { class: 'nuc-serial-l' }, '■'), ' ', L('parte que não se divide', 'part that can\'t be split')), h('span', {}, h('b', { class: 'nuc-par-l' }, '■'), ' ', L('parte dividida entre os núcleos', 'part split among the cores'))));
    },
  });
}
