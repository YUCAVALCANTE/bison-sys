// Bison.sys: regras puras (sem tela), testadas no Node em testes/logica.test.mjs.
// Bits e bases, portas lógicas, circuitos, soma binária, memória (latch, flip-flop, registrador), respostas e níveis.

// ---------- bits e bases ----------
// bits: lista com o bit mais significativo primeiro, como se lê ([1, 0, 1, 1] = 1011 = 11)
export const valorBits = bits => bits.reduce((n, b) => n * 2 + (b ? 1 : 0), 0);
export function paraBits(n, largura) {
  const v = ((n % 2 ** largura) + 2 ** largura) % 2 ** largura;
  return Array.from({ length: largura }, (_, i) => (v >> (largura - 1 - i)) & 1);
}
export const pesos = largura => Array.from({ length: largura }, (_, i) => 2 ** (largura - 1 - i));
export const textoBits = (bits, grupo = 4) => bits.map((b, i) => (i && (bits.length - i) % grupo === 0 ? ' ' : '') + b).join('');
export const hex = (n, digitos = 1) => n.toString(16).toUpperCase().padStart(digitos, '0');
// Complemento de dois: o bit da esquerda vale −2^(n−1)
export function comSinal(bits) {
  const n = bits.length;
  return valorBits(bits) - (bits[0] ? 2 ** n : 0);
}
// Caractere de um código (só o trecho imprimível do ASCII; o resto aparece como “·”)
export const caractere = c => (c >= 32 && c < 127 ? String.fromCharCode(c) : '·');

// ---------- portas lógicas ----------
export const PORTAS = {
  AND: e => e.every(Boolean) ? 1 : 0,
  OR: e => e.some(Boolean) ? 1 : 0,
  NOT: e => e[0] ? 0 : 1,
  NAND: e => e.every(Boolean) ? 0 : 1,
  NOR: e => e.some(Boolean) ? 0 : 1,
  XOR: e => e.filter(Boolean).length % 2,
  XNOR: e => 1 - e.filter(Boolean).length % 2,
};
export const porta = (nome, entradas) => PORTAS[nome](entradas);

// Todas as combinações de n entradas, na ordem da tabela verdade (00, 01, 10, 11)
export const combinacoes = n => Array.from({ length: 2 ** n }, (_, k) => paraBits(k, n));

// ---------- circuitos ----------
// def = { entradas: ['A', 'B'], slots: [{ id: 'p1', de: ['A', 'B'] }, { id: 'p2', de: ['p1', 'C'] }], saida: 'p2' }
// escolhas = { p1: 'AND', p2: 'OR' }  (slot com "fixa" usa a porta fixa e não aparece para escolher)
// Os slots vêm em ordem: cada um só lê entradas ou slots anteriores.
export function avaliarCircuito(def, escolhas, valores) {
  const v = {};
  def.entradas.forEach((nome, i) => { v[nome] = valores[i] ? 1 : 0; });
  for (const sl of def.slots) {
    const nome = sl.fixa || escolhas[sl.id];
    v[sl.id] = nome ? porta(nome, sl.de.map(r => v[r])) : null;
  }
  return { valores: v, saida: v[def.saida] };
}
// Confere o circuito em todas as linhas da tabela. alvo: lista de saídas esperadas, na ordem de combinacoes().
export function testarCircuito(def, escolhas, alvo) {
  const linhas = combinacoes(def.entradas.length).map((ent, k) => {
    const { saida } = avaliarCircuito(def, escolhas, ent);
    return { entradas: ent, saida, esperada: alvo[k], ok: saida === alvo[k] };
  });
  return { linhas, ok: linhas.every(l => l.ok), acertos: linhas.filter(l => l.ok).length };
}
// Tabela verdade de uma função (para gerar o alvo a partir de uma porta ou expressão)
export const tabelaDe = (n, fn) => combinacoes(n).map(e => (fn(...e) ? 1 : 0));

// ---------- soma binária ----------
// Soma a e b (números) com largura n. Devolve os bits da soma, o vai-um de cada coluna (o que chega nela, da direita
// para a esquerda) e o vai-um de saída. estouroComSinal: os dois operandos com o mesmo sinal e o resultado com outro.
export function somar(a, b, n) {
  const A = paraBits(a, n), B = paraBits(b, n);
  const soma = Array(n).fill(0), vem = Array(n).fill(0);
  let c = 0;
  for (let i = n - 1; i >= 0; i--) {
    vem[i] = c;
    const t = A[i] + B[i] + c;
    soma[i] = t % 2;
    c = t >> 1;
  }
  const estouroComSinal = A[0] === B[0] && soma[0] !== A[0];
  return { A, B, soma, vem, vaiUm: c, valor: valorBits(soma), estouroSemSinal: c === 1, estouroComSinal };
}
// Meio-somador e somador completo (para conferir circuitos)
export const meioSomador = (a, b) => ({ s: a ^ b, c: a & b });
export const somadorCompleto = (a, b, ci) => ({ s: a ^ b ^ ci, c: (a & b) | (ci & (a ^ b)) });

// ---------- memória ----------
// Latch SR (com portas NOR): S liga, R desliga, os dois em 0 mantêm. Os dois em 1 é a combinação proibida.
export function latchSR(q, s, r) {
  if (s && r) return { q: 0, proibido: true };
  if (s) return { q: 1, proibido: false };
  if (r) return { q: 0, proibido: false };
  return { q, proibido: false };
}
// Flip-flop D: no tique (borda de subida), Q copia D; fora do tique, Q fica como está.
export const flipflopD = (q, d, tique) => (tique ? (d ? 1 : 0) : q);
// Registrador de n bits: no tique, se "carregar" estiver ligado, guarda as entradas; senão mantém.
export const registrador = (q, entradas, carregar, tique) => (tique && carregar ? entradas.map(b => (b ? 1 : 0)) : q.slice());
// Simula uma sequência de passos de um flip-flop D: [{ d, tique }] → lista de Q depois de cada passo
export function simularD(passos, q0 = 0) {
  let q = q0;
  return passos.map(p => (q = flipflopD(q, p.d, p.tique)));
}

// ---------- respostas ----------
export function lerNumero(txt) {
  const s = String(txt ?? '').trim().replace(/\s/g, '').replace(',', '.');
  if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  return Number(s);
}
export function conferirNumero(txt, resp) {
  const x = lerNumero(txt);
  if (x == null) return { ok: false, motivo: 'invalido' };
  const alvo = resp.valor;
  const tol = resp.tol ?? 0;
  if (Math.abs(x - alvo) <= tol + 1e-9) return { ok: true, x, alvo };
  const erro = (resp.erros || []).find(e => Math.abs(x - e.valor) <= (e.tol ?? tol) + 1e-9);
  return { ok: false, motivo: erro ? 'conhecido' : 'longe', erro, x, alvo };
}
// Texto de bits ou hexadecimal: ignora espaços, “_”, prefixos 0b/0x/h e maiúsculas
export const normalizar = txt => String(txt ?? '').trim().toUpperCase().replace(/[\s_.]/g, '').replace(/^0[BX]/, '').replace(/H$/, '');
export function conferirTexto(txt, resp) {
  const x = normalizar(txt);
  if (!x) return { ok: false, motivo: 'invalido' };
  const aceitas = resp.aceitas.map(normalizar);
  if (aceitas.includes(x)) return { ok: true, x, alvo: resp.aceitas[0] };
  const erro = (resp.erros || []).find(e => normalizar(e.valor) === x);
  if (resp.formato === 'bits' && !/^[01]+$/.test(x)) return { ok: false, motivo: 'formato', x };
  return { ok: false, motivo: erro ? 'conhecido' : 'longe', erro, x };
}

// ---------- calibração das previsões ----------
export function calibracao(previsoes) {
  const niveis = [1, 2, 3].map(conf => {
    const l = previsoes.filter(p => p.conf === conf);
    return { conf, total: l.length, certas: l.filter(p => p.certa).length };
  });
  const surpresas = previsoes.filter(p => p.conf === 3 && !p.certa).length;
  return { niveis, surpresas, total: previsoes.length };
}

// ---------- nível e XP (como no Sepia.lab, no Mole.sql e no Finch.stat) ----------
// 1 Reconhecer: concluiu, mas abriu algum exemplo resolvido; 2 Aplicar: sem exemplo; 3 Transferir: e resolveu o caso novo sem exemplo.
export function nivel(reg, totalEtapas) {
  if (!reg || !reg.concluida) return 0;
  const etapas = Object.values(reg.etapas || {});
  if (etapas.length < totalEtapas) return 0;
  if (etapas.some(e => e.demo)) return 1;
  return reg.transf && !reg.transf.demo ? 3 : 2;
}
// Nota do projeto final (0 a 100): cada etapa vale o peso da rubrica; cada pista desconta 10% da etapa e abrir o exemplo
// resolvido deixa a etapa valendo metade. Domínio: 80 ou mais e nenhum critério resolvido com o exemplo aberto.
export function notaProjeto(reg, pesos) {
  const partes = pesos.map((peso, i) => {
    const e = i < pesos.length - 1 ? reg?.etapas?.[i] : reg?.transf;
    const fator = !e ? 0 : e.demo ? 0.5 : 1 - 0.1 * Math.min(e.pista || 0, 2);
    return { peso, pontos: Math.round(peso * fator * 10) / 10, cumprido: !!e && !e.demo };
  });
  const nota = Math.round(partes.reduce((n, x) => n + x.pontos, 0));
  return { nota, partes, dominio: nota >= 80 && partes.every(x => x.cumprido) };
}
export function xp(reg) {
  if (!reg) return 0;
  return Object.keys(reg.etapas || {}).length * 10 + (reg.transf ? 20 : 0);
}

// =====================================================================
// Mundo 05 · ALU: soma, subtração (A + NÃO B + 1), E e OU com os sinalizadores
// Z (zero), N (negativo: bit mais à esquerda), C (vai-um que sai) e V (estouro com sinal)
// =====================================================================
export const OPS_ALU = ['ADD', 'SUB', 'AND', 'OR'];
export function alu(a, b, op, n = 4) {
  const m = 2 ** n - 1, topo = 2 ** (n - 1);
  a &= m; b &= m;
  let r, c = 0, v = 0;
  if (op === 'ADD' || op === 'SUB') {
    const bb = op === 'SUB' ? (~b & m) : b;
    const t = a + bb + (op === 'SUB' ? 1 : 0);
    r = t & m; c = t > m ? 1 : 0;
    v = ((a & topo) === (bb & topo) && (r & topo) !== (a & topo)) ? 1 : 0;
  } else r = op === 'AND' ? a & b : a | b;
  return { r, z: r === 0 ? 1 : 0, n: r & topo ? 1 : 0, c, v };
}
// multiplexador: escolhe uma das entradas pelo número do seletor
export const mux = (entradas, sel) => entradas[sel];

// =====================================================================
// Mundos 06 a 08 e 12 · a Sílex-8: 16 bytes de memória, instrução de 8 bits = opcode (4 bits) + operando (4 bits)
// =====================================================================
export const OPCODES = { NOP: 0, LDA: 1, ADD: 2, SUB: 3, STA: 4, LDI: 5, JMP: 6, JZ: 7, JN: 8, PUSH: 9, POP: 10, CALL: 11, RET: 12, OUT: 14, HLT: 15 };
export const MNEMONICO = Object.fromEntries(Object.entries(OPCODES).map(([k, v]) => [v, k]));
export const SEM_OPERANDO = new Set([0, 9, 10, 12, 14, 15]);
export const TAM_MEM = 16;

export function desmontar(byte) {
  const op = byte >> 4, a = byte & 15, nome = MNEMONICO[op];
  if (!nome) return '?';
  return SEM_OPERANDO.has(op) ? nome : `${nome} ${a}`;
}

// Montador: uma instrução por linha; "rotulo:" marca o endereço; "DB n" guarda um dado; "ORG n" pula para o endereço n;
// ";" começa um comentário.
export function montar(texto) {
  const itens = [], rotulos = {}, erros = [];
  let ad = 0;
  String(texto || '').split('\n').forEach((bruta, i) => {
    let l = bruta.replace(/;.*/, '').trim();
    const mr = l.match(/^([A-Za-z_][\w]*)\s*:\s*(.*)$/);
    if (mr) { const nome = mr[1].toUpperCase(); if (nome in rotulos) erros.push({ linha: i + 1, msg: 'rotuloRepetido', extra: nome }); rotulos[nome] = ad; l = mr[2].trim(); }
    if (!l) return;
    const [m, ...resto] = l.split(/[\s,]+/);
    const M = m.toUpperCase(), arg = resto.join(' ').toUpperCase();
    if (M === 'ORG') { if (!/^\d+$/.test(arg) || Number(arg) > 15) erros.push({ linha: i + 1, msg: 'operando' }); else ad = Number(arg); return; }
    if (ad >= TAM_MEM) { erros.push({ linha: i + 1, msg: 'cheia' }); return; }
    itens.push({ linha: i + 1, m: M, arg, ad: ad++ });
  });
  const mem = Array(TAM_MEM).fill(0), tipos = Array(TAM_MEM).fill('');
  const valor = (arg, linha) => {
    if (arg === '') { erros.push({ linha, msg: 'faltaOperando' }); return 0; }
    if (/^\d+$/.test(arg)) return Number(arg);
    if (arg in rotulos) return rotulos[arg];
    erros.push({ linha, msg: 'rotuloDesconhecido', extra: arg }); return 0;
  };
  itens.forEach(it => {
    tipos[it.ad] = it.m === 'DB' ? 'd' : 'i';
    if (it.m === 'DB') { const v = valor(it.arg, it.linha); if (v > 255) erros.push({ linha: it.linha, msg: 'grande' }); mem[it.ad] = v & 255; return; }
    if (!(it.m in OPCODES)) { erros.push({ linha: it.linha, msg: 'desconhecida', extra: it.m }); return; }
    const op = OPCODES[it.m];
    let a = 0;
    if (!SEM_OPERANDO.has(op)) { a = valor(it.arg, it.linha); if (a > 15) erros.push({ linha: it.linha, msg: 'operando' }); }
    else if (it.arg) erros.push({ linha: it.linha, msg: 'semOperando', extra: it.m });
    mem[it.ad] = (op << 4) | (a & 15);
  });
  return { mem, erros, rotulos, tipos, tamanho: itens.length };
}

export function novaMaquina(mem) {
  const m = Array.from({ length: TAM_MEM }, (_, i) => (mem?.[i] ?? 0) & 255);
  return { mem: m, pc: 0, ir: 0, acc: 0, sp: TAM_MEM, z: 1, n: 0, fase: 'busca', parada: false, ciclos: 0, saida: [], erro: null };
}
export const copiarMaquina = m => ({ ...m, mem: m.mem.slice(), saida: m.saida.slice() });

// Uma fase: busca (IR ← memória[PC], PC + 1), decodifica (separa opcode e operando), executa.
export function fase(m) {
  if (m.parada) return m;
  if (m.fase === 'busca') { m.ir = m.mem[m.pc]; m.pc = (m.pc + 1) & 15; m.fase = 'decodifica'; return m; }
  if (m.fase === 'decodifica') { m.fase = 'executa'; return m; }
  const op = m.ir >> 4, a = m.ir & 15;
  const flags = () => { m.z = m.acc === 0 ? 1 : 0; m.n = m.acc & 128 ? 1 : 0; };
  const empilhar = v => { if (m.sp <= 0) { m.erro = 'pilha'; m.parada = true; return; } m.sp--; m.mem[m.sp] = v & 255; };
  const desempilhar = () => { if (m.sp >= TAM_MEM) { m.erro = 'pilhaVazia'; m.parada = true; return 0; } return m.mem[m.sp++]; };
  switch (op) {
    case 1: m.acc = m.mem[a]; flags(); break;
    case 2: m.acc = (m.acc + m.mem[a]) & 255; flags(); break;
    case 3: m.acc = (m.acc - m.mem[a] + 256) & 255; flags(); break;
    case 4: m.mem[a] = m.acc; break;
    case 5: m.acc = a; flags(); break;
    case 6: m.pc = a; break;
    case 7: if (m.z) m.pc = a; break;
    case 8: if (m.n) m.pc = a; break;
    case 9: empilhar(m.acc); break;
    case 10: m.acc = desempilhar(); flags(); break;
    case 11: empilhar(m.pc); m.pc = a; break;
    case 12: m.pc = desempilhar() & 15; break;
    case 14: m.saida.push(m.acc); break;
    case 15: m.parada = true; break;
    default: break;
  }
  m.ciclos++;
  if (!m.parada) m.fase = 'busca';
  return m;
}
export function instrucao(m) { do fase(m); while (!m.parada && m.fase !== 'busca'); return m; }
export function rodar(m, limite = 400, aCada = null) {
  for (let i = 0; i < limite * 3 && !m.parada; i++) { fase(m); if (aCada && aCada(m) === false) break; }
  return m;
}
// Confere uma meta da bancada da máquina contra o estado
export function metaMaquina(c, m) {
  if (c.acc != null && m.acc !== c.acc) return false;
  if (c.pc != null && m.pc !== c.pc) return false;
  if (c.fase != null && m.fase !== c.fase) return false;
  if (c.ciclos != null && m.ciclos !== c.ciclos) return false;
  if (c.parada != null && m.parada !== c.parada) return false;
  if (c.saida && (m.saida.length !== c.saida.length || c.saida.some((v, i) => m.saida[i] !== v))) return false;
  if (c.mem && Object.entries(c.mem).some(([k, v]) => m.mem[k] !== v)) return false;
  if (c.sp != null && m.sp !== c.sp) return false;
  return true;
}

// =====================================================================
// Mundo 09 · cache de mapeamento direto: endereço → bloco → linha da cache
// =====================================================================
export function simularCache(acessos, { linhas = 4, bloco = 4 } = {}) {
  const cache = Array(linhas).fill(null);
  const passos = acessos.map(ad => {
    const b = Math.floor(ad / bloco), l = b % linhas;
    const acerto = cache[l] === b;
    if (!acerto) cache[l] = b;
    return { ad, bloco: b, linha: l, acerto };
  });
  const acertos = passos.filter(p => p.acerto).length;
  return { passos, acertos, faltas: passos.length - acertos, taxa: passos.length ? acertos / passos.length : 0 };
}
export const percorrer = (lin, col, ordem) => (ordem === 'coluna'
  ? Array.from({ length: lin * col }, (_, k) => (k % lin) * col + Math.floor(k / lin))
  : Array.from({ length: lin * col }, (_, k) => k));

// =====================================================================
// Mundo 10 · entrada: perguntar de tempos em tempos (polling) ou ser chamado (interrupção)
// =====================================================================
export function simularEntrada({ total, teclas, tipo, intervalo = 1 }) {
  const pend = [], ticks = [];
  let perguntas = 0, inuteis = 0, atrasoMax = 0, atrasoTotal = 0, atendidas = 0;
  for (let t = 0; t < total; t++) {
    const chegou = teclas.includes(t);
    if (chegou) pend.push(t);
    let ev = chegou ? 'tecla' : '';
    if (tipo === 'interrupcao') {
      if (chegou) { pend.length = 0; atendidas++; ev = 'atende'; }
    } else if (t % intervalo === 0) {
      perguntas++;
      if (pend.length) { pend.forEach(t0 => { atrasoMax = Math.max(atrasoMax, t - t0); atrasoTotal += t - t0; atendidas++; }); pend.length = 0; ev = 'atende'; }
      else { inuteis++; ev = chegou ? 'atende' : 'pergunta'; }
    }
    ticks.push(ev);
  }
  return { ticks, perguntas, inuteis, atrasoMax, atrasoTotal, atendidas, perdidas: pend.length };
}

// =====================================================================
// Casos de teste: depois da meta, o mesmo programa roda de novo com outros dados.
// montado: { mem, rotulos, tipos }; caso: { dados: { rótulo ou endereço: valor }, ldi: { de: para }, conds: [cond, ...] em ordem }
// Devolve { ok, falta (rótulo que sumiu do programa), m (a máquina no fim), parou }.
// =====================================================================
export function testarCaso({ mem, rotulos = {}, tipos = [] }, caso, limite = 400) {
  const dados = mem.map((v, i) => (caso.ldi && tipos[i] === 'i' && v >> 4 === OPCODES.LDI && (v & 15) in caso.ldi ? (OPCODES.LDI << 4) | caso.ldi[v & 15] : v));
  for (const [k, v] of Object.entries(caso.dados || {})) {
    const ad = /^\d+$/.test(k) ? Number(k) : rotulos[k.toUpperCase()];
    if (ad == null) return { ok: false, falta: k, m: null, parou: false };
    dados[ad] = v;
  }
  const m = novaMaquina(dados);
  let feitas = 0;
  for (let i = 0; i <= limite * 3; i++) {
    while (feitas < caso.conds.length && metaMaquina(caso.conds[feitas], m)) feitas++;
    if (feitas >= caso.conds.length) return { ok: true, m, parou: m.parada };
    if (m.parada) break;
    fase(m);
  }
  return { ok: false, m, parou: m.parada };
}

// =====================================================================
// Mundo 11 · pipeline de 4 estágios (Busca, Decodifica, Executa, Grava) e lei de Amdahl
// Sem pipeline: uma instrução por vez (4 ciclos cada). Com pipeline: uma nova a cada ciclo; se a instrução
// usa o resultado de outra, só decodifica depois que ela grava: dep (depende da de cima) ou depDe (índice de quem produz).
// Vizinhas custam 2 bolhas; com uma instrução no meio, 1; com duas ou mais, nenhuma.
// =====================================================================
export const ESTAGIOS = ['B', 'D', 'E', 'G'];
export function agendarPipeline(instrs, comPipeline) {
  const ini = [];
  instrs.forEach((it, i) => {
    if (!comPipeline) ini.push(i * 4);
    else if (i === 0) ini.push(0);
    else {
      const produtor = it.dep ? i - 1 : it.depDe;
      ini.push(Math.max(ini[i - 1] + 1, produtor == null ? 0 : ini[produtor] + 3));
    }
  });
  const total = instrs.length ? ini[ini.length - 1] + 4 : 0;
  const bolhas = comPipeline ? ini.reduce((n, x, i) => n + (i ? x - ini[i - 1] - 1 : 0), 0) : 0;
  return { ini, total, bolhas };
}
export const amdahl = (serial, paralelo, nucleos) => {
  const tempo = serial + paralelo / nucleos;
  return { tempo, ganho: (serial + paralelo) / tempo };
};
