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
export function xp(reg) {
  if (!reg) return 0;
  return Object.keys(reg.etapas || {}).length * 10 + (reg.transf ? 20 : 0);
}
