// Bison.sys: a oficina por trás das missões. Uma tela de 480×270 pixels desenhada por código e ampliada sem suavizar:
// parede de azulejo, lâmpadas, prateleira de peças, osciloscópio e, na bancada, a peça da Sílex-8 que o mundo ensina.
import { h } from './ui.js';

const W = 480, H = 270, TAMPO = 226;
const COR = { preto: '#0C1214', creme: '#F6EBDC', led: '#F2B544', luz: '#FFE3A0', fosforo: '#7CD992', placa: '#1E7A52', placa2: '#2B9A68', cobre: '#E08A45', ouro: '#E8C25A', chip: '#1B1F2A', metal: '#8FA6B4', metal2: '#5C7382', verm: '#E5533D', azul: '#3E8EDE', lilas: '#A97BE0', madeira: '#8A5A34', madeira2: '#6E4426' };
const PECAS = [COR.verm, COR.azul, COR.led, COR.fosforo, COR.lilas, COR.cobre];
let g, sorte;
const semear = n => { let x = n * 7919 + 13; sorte = () => (x = x * 16807 % 2147483647) / 2147483647; };
const r = (x, y, w, a, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(a)); };
const caixa = (x, y, w, a, c, claro = '#ffffff40', escuro = '#00000050') => { r(x, y, w, a, COR.preto); r(x + 1, y + 1, w - 2, a - 2, c); r(x + 1, y + 1, w - 2, 1, claro); r(x + 1, y + 1, 1, a - 2, claro); r(x + 1, y + a - 2, w - 2, 1, escuro); r(x + w - 2, y + 1, 1, a - 2, escuro); };
const disco = (cx, cy, raio, c) => { for (let y = -raio; y <= raio; y++) { const m = Math.floor(Math.sqrt(raio * raio + raio * 0.8 - y * y)); if (m >= 0) r(cx - m, cy + y, m * 2 + 1, 1, c); } };
const DIG = { 0: '75557', 1: '26227', 2: '71747', 3: '71717', 4: '55711', 5: '74717', 6: '74757', 7: '71122', 8: '75757', 9: '75717', '+': '02720', '=': '07070', '-': '00700', '>': '42124' };
const letra = (x, y, ch, c, k = 1) => [...(DIG[ch] || '00000')].forEach((d, j) => { for (let b = 0; b < 3; b++) if (+d >> (2 - b) & 1) r(x + b * k, y + j * k, k, k, c); });

// ---------- peças da bancada ----------
const lampada = (x, y, acesa, c = COR.led) => { if (acesa) { disco(x, y, 8, '#FFE3A01F'); disco(x, y, 6, '#FFE3A02E'); } disco(x, y, 4, COR.preto); disco(x, y, 3, acesa ? c : '#3B4A50'); r(x - 2, y - 2, 2, 1, acesa ? '#fff' : '#6C7E86'); r(x - 2, y + 4, 5, 3, COR.metal2); r(x - 2, y + 5, 5, 1, COR.metal); };
const led = (x, y, c, aceso = true) => { if (aceso) r(x - 1, y - 1, 5, 5, `${c}55`); r(x, y, 3, 3, aceso ? c : '#33434A'); if (aceso) r(x, y, 1, 1, '#fff'); };
const chip = (x, y, w, a, c = COR.chip) => { for (let i = 3; i < w - 3; i += 4) { r(x + i, y - 2, 2, 2, COR.metal); r(x + i, y + a, 2, 2, COR.metal2); } caixa(x, y, w, a, c, '#ffffff2a'); r(x + 2, y + a / 2 - 1, 2, 2, '#ffffff55'); };
const placa = (x, y, w, a) => { caixa(x, y, w, a, COR.placa, '#58c894', '#0f4a30'); for (let i = 6; i < w - 6; i += 9) { r(x + i, y + 4, 1, a - 8, '#17694680'); } [[3, 3], [w - 6, 3], [3, a - 6], [w - 6, a - 6]].forEach(([i, j]) => { r(x + i, y + j, 3, 3, COR.ouro); r(x + i + 1, y + j + 1, 1, 1, COR.preto); }); };
const trilha = (pts, c = COR.ouro, e = 1) => { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = pts[i], [d, f] = pts[i + 1]; if (b === f) r(Math.min(a, d), b, Math.abs(d - a) + e, e, c); else r(a, Math.min(b, f), e, Math.abs(f - b) + e, c); } };
const resistor = (x, y) => { r(x - 4, y + 2, 20, 1, COR.metal); caixa(x, y, 12, 5, '#D9B98A'); r(x + 2, y + 1, 1, 3, COR.verm); r(x + 5, y + 1, 1, 3, COR.lilas); r(x + 8, y + 1, 1, 3, COR.ouro); };
const capacitor = (x, y, c = COR.azul) => { caixa(x, y, 8, 12, c); r(x + 5, y + 1, 1, 10, '#ffffff66'); r(x + 2, y + 12, 1, 3, COR.metal); r(x + 5, y + 12, 1, 3, COR.metal); };
const chave = (x, y, alta) => { caixa(x, y, 9, 15, COR.metal2); r(x + 3, y + 3, 3, 9, COR.preto); r(x + 2, alta ? y + 3 : y + 8, 5, 4, alta ? COR.fosforo : COR.creme); };
const visor = (x, y, w, a, txt, k = 2) => { caixa(x, y, w, a, '#0E2A16'); [...txt].forEach((ch, i) => letra(x + 4 + i * 4 * k, y + (a - 5 * k) / 2, ch, COR.fosforo, k)); };
const porta = (x, y, tipo, c) => { for (let j = 0; j < 17; j++) { const d = Math.abs(j - 8), ini = tipo === 'ou' ? Math.round(4 - d * d / 16) : 0, fim = tipo === 'ou' ? 25 - Math.round(d * d / 3.6) : 14 + Math.round(Math.sqrt(Math.max(0, 72 - d * d))); r(x + ini - 1, y + j, fim - ini + 2, 1, COR.preto); if (j && j < 16) { r(x + ini, y + j, fim - ini, 1, c); r(x + ini, y + j, 1, 1, '#ffffff90'); } } r(x + 1, y + 1, 10, 1, '#ffffff70'); };

const MUNDOS = [
  // 01 painel de lâmpadas: 8 4 2 1
  () => { placa(170, 168, 140, 52); [[190, 1, 8], [222, 0, 4], [254, 0, 2], [286, 1, 1]].forEach(([x, on, n]) => { lampada(x, 184, on); chave(x - 4, 196, on); trilha([[x, 191], [x, 196]]); letra(x + 8, 180, String(n), COR.creme); }); trilha([[178, 214], [302, 214]]); },
  // 02 caixa de portas
  () => { placa(158, 162, 164, 58); trilha([[166, 174], [186, 174]]); trilha([[166, 182], [186, 182]]); porta(186, 170, 'e', COR.azul); trilha([[166, 200], [186, 200]]); trilha([[166, 208], [186, 208]]); porta(186, 196, 'ou', COR.verm); trilha([[210, 178], [232, 178], [232, 188], [244, 188]]); trilha([[212, 204], [232, 204], [232, 196], [244, 196]]); porta(244, 184, 'e', COR.led); trilha([[268, 192], [290, 192]]); lampada(298, 188, 1); [174, 200].forEach(y => led(162, y - 1, COR.fosforo)); [182, 208].forEach(y => led(162, y - 1, COR.fosforo, 0)); },
  // 03 somador
  () => { placa(160, 158, 160, 62); [[0, 168, '1011'], [1, 182, '0110']].forEach(([, y, b]) => [...b].forEach((d, i) => { lampada(200 + i * 18, y, d === '1'); })); letra(174, 176, '+', COR.creme, 2); r(172, 196, 100, 2, COR.ouro); [...'10001'].forEach((d, i) => lampada(182 + i * 18, 206, d === '1', COR.fosforo)); [0, 1, 2, 3].forEach(i => trilha([[200 + i * 18, 190], [200 + i * 18, 198]])); chip(284, 168, 24, 16); chip(284, 194, 24, 16, '#2A2440'); },
  // 04 registrador e relógio
  () => { placa(156, 164, 128, 56); [0, 1, 2, 3].forEach(i => { chip(166 + i * 28, 186, 20, 18, i % 2 ? '#2A2440' : COR.chip); led(174 + i * 28, 193, COR.fosforo, i !== 1); trilha([[176 + i * 28, 206], [176 + i * 28, 213]]); trilha([[176 + i * 28, 176], [176 + i * 28, 183]]); }); trilha([[162, 213], [276, 213]], COR.cobre, 2); trilha([[162, 175], [276, 175]]); caixa(290, 176, 36, 44, COR.metal2); disco(308, 193, 12, COR.preto); disco(308, 193, 11, COR.creme); r(308, 184, 1, 10, COR.preto); r(308, 193, 7, 1, COR.verm); r(296, 210, 24, 5, COR.preto); [298, 306, 314].forEach(x => r(x, 211, 4, 3, COR.fosforo)); },
  // 05 ALU: o funil de operações e as bandeiras
  () => { placa(150, 156, 180, 64); for (let j = 0; j < 38; j++) { const rec = Math.round(j * 0.62), vao = j < 11 ? 11 - j : 0; r(186 + rec - 1, 166 + j, 108 - rec * 2 + 2, 1, COR.preto); r(186 + rec, 166 + j, 108 - rec * 2, 1, j < 2 ? '#7fb6ec' : COR.azul); if (vao) r(240 - vao, 166 + j, vao * 2, 1, COR.placa); } letra(208, 178, '+', COR.creme, 3); letra(240, 178, '-', COR.creme, 3); letra(258, 178, '>', COR.creme, 3); trilha([[204, 158], [204, 166]], COR.cobre, 3); trilha([[274, 158], [274, 166]], COR.cobre, 3); trilha([[239, 204], [239, 214]], COR.cobre, 3); [COR.verm, COR.led, COR.fosforo, COR.lilas].forEach((c, i) => { r(302 + i * 6, 180, 1, 32, COR.metal); r(303 + i * 6, 180 + i * 3, 4, 5, c); }); chip(158, 176, 18, 22); },
  // 06 decodificador: a fita perfurada entra, uma linha acende
  () => { for (let i = 0; i < 9; i++) { r(126 + i * 9, 196 - (i % 2), 9, 18, '#E9D9B6'); for (let k = 0; k < 4; k++) if ((i * 7 + k * 5) % 3) r(129 + i * 9, 199 - (i % 2) + k * 4, 2, 2, COR.preto); } caixa(204, 162, 60, 58, COR.metal2); caixa(210, 168, 48, 18, '#0E2A16'); letra(216, 172, '1', COR.fosforo, 2); letra(226, 172, '0', COR.fosforo, 2); letra(238, 172, '1', COR.fosforo, 2); r(200, 194, 8, 22, COR.preto); [0, 1, 2, 3].forEach(i => { trilha([[264, 172 + i * 12], [292, 172 + i * 12]], i === 2 ? COR.led : COR.cobre, i === 2 ? 2 : 1); lampada(298, 170 + i * 12, i === 2); }); [216, 228, 240, 252].forEach((x, i) => disco(x, 203, 3, PECAS[i])); },
  // 07 CPU: chip grande, com as três fases acesas em volta
  () => { placa(156, 152, 168, 68); for (let i = 0; i < 9; i++) { r(206 + i * 8, 160, 3, 6, COR.ouro); r(206 + i * 8, 206, 3, 6, COR.ouro); } for (let i = 0; i < 5; i++) { r(196, 170 + i * 8, 6, 3, COR.ouro); r(278, 170 + i * 8, 6, 3, COR.ouro); } caixa(201, 165, 78, 42, COR.chip, '#ffffff30'); caixa(218, 174, 44, 24, '#3B4A66'); disco(240, 186, 7, COR.led); disco(240, 186, 4, COR.luz); for (let i = 0; i < 5; i++) trilha([[162, 171 + i * 8], [196, 171 + i * 8]]); for (let i = 0; i < 5; i++) trilha([[284, 171 + i * 8], [316, 171 + i * 8]]); [COR.fosforo, COR.led, COR.verm].forEach((c, i) => led(168 + i * 8, 158, c)); capacitor(300, 154, COR.azul); capacitor(310, 154, COR.verm); },
  // 08 Assembly: o terminal com o programa e o laço
  () => { caixa(182, 146, 116, 66, '#C9BFA8'); caixa(190, 152, 100, 50, '#0B2314'); [[0, 22, 14], [6, 16, 20], [6, 26, 8], [6, 14, 18], [0, 30, 0]].forEach(([rec, a, b], i) => { r(204 + rec, 157 + i * 8, a, 3, i === 3 ? COR.led : COR.fosforo); if (b) r(208 + rec + a, 157 + i * 8, b, 3, COR.azul); }); trilha([[256, 182], [274, 182], [274, 166], [262, 166]], COR.led); r(262, 164, 1, 5, COR.led); r(261, 165, 1, 3, COR.led); r(204, 197, 5, 3, COR.creme); caixa(172, 212, 136, 9, '#A99F88'); for (let i = 0; i < 30; i++) r(178 + i * 4.2, 214 + (i % 2) * 3, 3, 2, i % 9 ? '#4A4438' : COR.verm); r(288, 206, 4, 2, COR.fosforo); },
  // 09 cache: a gaveta pequena perto, o armário grande longe
  () => { caixa(150, 200, 26, 20, COR.verm); r(158, 208, 10, 3, COR.creme); caixa(184, 184, 40, 36, COR.led); [190, 202].forEach(y => { r(188, y, 32, 1, COR.preto); r(200, y + 4, 8, 2, COR.preto); }); caixa(236, 146, 92, 74, COR.azul); for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { caixa(241 + x * 17, 151 + y * 13, 15, 11, '#5BA5EA'); r(246 + x * 17, 156 + y * 13, 5, 1, COR.creme); } trilha([[162, 196], [162, 176], [204, 176], [204, 182]], COR.creme); trilha([[204, 176], [204, 160], [234, 160]], COR.creme); },
  // 10 barramento: teclado, impressora e campainha no mesmo fio
  () => { r(136, 208, 208, 3, COR.cobre); r(136, 213, 208, 3, COR.ouro); caixa(150, 184, 50, 18, '#C9BFA8'); for (let i = 0; i < 21; i++) r(154 + (i % 7) * 6, 187 + Math.floor(i / 7) * 4, 4, 3, i === 9 ? COR.verm : '#4A4438'); caixa(216, 170, 48, 32, COR.metal2); r(224, 156, 32, 16, COR.creme); [160, 164, 168].forEach((y, i) => r(228, y, 22 - i * 5, 1, COR.preto)); r(222, 186, 36, 3, COR.preto); led(254, 194, COR.fosforo); caixa(286, 192, 34, 10, COR.madeira); disco(303, 186, 9, COR.ouro); r(293, 187, 21, 6, COR.ouro); r(291, 192, 25, 2, COR.preto); r(297, 180, 2, 7, '#fff8'); [174, 240, 303].forEach(x => { r(x, 202, 2, 6, COR.cobre); r(x + 5, 202, 2, 11, COR.ouro); }); [[280, 172], [324, 172]].forEach(([x, y]) => { r(x, y, 2, 6, COR.led); r(x + (x < 300 ? 3 : -3), y - 5, 2, 5, COR.led); }); },
  // 11 pipeline: quatro estações na esteira, peças em todas ao mesmo tempo
  () => { caixa(132, 206, 216, 8, '#3B4A50'); for (let x = 136; x < 346; x += 8) { disco(x + 2, 217, 2, COR.metal); } [COR.azul, COR.led, COR.verm, COR.fosforo].forEach((c, i) => { const x = 142 + i * 52; caixa(x, 156, 40, 28, c); caixa(x + 6, 161, 28, 12, COR.preto); letra(x + 17, 164, String(i + 1), COR.creme); r(x + 17, 184, 6, 8, COR.metal); r(x + 14, 190, 12, 3, COR.metal2); chip(x + 10, 197, 20, 8, PECAS[(i + 2) % 6]); led(x + 32, 177, COR.fosforo); }); },
  // 12 a Sílex-8 inteira
  () => { caixa(136, 132, 208, 88, '#4B6472'); r(140, 135, 200, 4, '#6F8B9A'); for (let k = 0; k < 12; k++) { const x = 142 + (k % 6) * 24, y = 144 + Math.floor(k / 6) * 24; caixa(x, y, 21, 20, '#173A22'); disco(x + 10, y + 8, 3, PECAS[k % 6]); [4, 9, 14].forEach(i => led(x + i, y + 14, COR.fosforo)); } visor(292, 144, 44, 20, '64738'.slice(0, 5), 2); [...'10110101'].forEach((d, i) => led(294 + i * 5, 172, COR.led, d === '1')); [0, 1, 2, 3].forEach(i => chave(294 + i * 10, 180, i % 2)); trilha([[142, 196], [282, 196]], COR.cobre, 2); for (let i = 0; i < 20; i++) r(144 + i * 7, 204, 4, 10, i % 5 ? '#2B3B44' : COR.led); },
];

// O que não muda de um mundo para o outro: parede, janela, prateleiras, lâmpadas penduradas, bancada.
function oficina(luz) {
  for (let y = 0; y < TAMPO; y += 12) for (let x = (y / 12) % 2 ? -12 : 0; x < W; x += 24) { const c = ['#1C4A4C', '#1E4F50', '#1A4547'][Math.floor(sorte() * 3)]; r(x, y, 24, 12, '#123336'); r(x + 1, y + 1, 23, 11, c); r(x + 1, y + 1, 23, 1, '#2A6263'); }
  const janela = x => { caixa(x, 60, 52, 62, COR.madeira); r(x + 4, 64, 44, 54, '#16264A'); r(x + 4, 96, 44, 22, '#22386A'); disco(x + 34, 76, 6, COR.creme); [[10, 70], [18, 84], [26, 74], [12, 94], [40, 92]].forEach(([a, b]) => r(x + a, b, 1, 1, '#fff')); for (let i = 0; i < 6; i++) { const a = 8 + (i * 13) % 14; r(x + 4 + i * 7.4, 118 - a, 7, a, '#101A36'); r(x + 6 + i * 7.4, 121 - a, 2, 2, i % 2 ? COR.led : '#101A36'); } r(x + 25, 64, 2, 54, COR.madeira); r(x + 4, 90, 44, 2, COR.madeira); };
  janela(12); janela(416);
  // prateleiras com potes de peças coloridas e carretéis de fio
  const prat = (x, y, w) => { let k = x + 4; while (k < x + w - 12) { const c = PECAS[Math.floor(sorte() * 6)], t = sorte(); if (t < 0.45) { r(k, y - 14, 10, 14, '#BFE6E855'); r(k + 1, y - 9, 8, 8, c); for (let i = 0; i < 6; i++) r(k + 1 + sorte() * 7, y - 9 + sorte() * 7, 1, 1, '#fff9'); r(k, y - 16, 10, 2, COR.metal); k += 13; } else if (t < 0.75) { r(k, y - 12, 2, 12, COR.creme); r(k + 9, y - 12, 2, 12, COR.creme); r(k + 2, y - 10, 7, 8, c); for (let i = 0; i < 4; i++) r(k + 2, y - 9 + i * 2, 7, 1, '#0003'); k += 14; } else { caixa(k, y - 10, 14, 10, c); r(k + 4, y - 7, 6, 3, COR.creme); k += 17; } } r(x, y, w, 3, COR.madeira); r(x, y + 3, w, 1, COR.madeira2); [x + 5, x + w - 8].forEach(a => r(a, y + 4, 3, 6, COR.metal2)); };
  prat(74, 92, 78); prat(328, 92, 78); prat(78, 130, 60); prat(342, 130, 60);
  // lampadinhas embaixo das prateleiras de dentro, uma a uma conforme a missão avança
  [80, 92, 104, 116, 358, 370, 382, 394].forEach((x, i) => { const on = i < Math.round(luz * 8); r(x, 96, 1, 5, COR.preto); if (on) disco(x, 105, 7, '#FFE3A02A'); r(x - 1, 100, 3, 2, COR.metal2); disco(x, 105, 3, COR.preto); disco(x, 105, 2, on ? COR.led : '#38565A'); r(x - 1, 104, 1, 1, on ? '#fff' : '#5F8184'); });
  // ferramentas penduradas
  [[14, 140], [444, 140]].forEach(([x, y]) => { r(x, y, 3, 16, COR.metal); r(x - 1, y + 16, 5, 12, COR.verm); r(x + 10, y, 3, 12, COR.metal); r(x + 8, y - 2, 7, 4, COR.metal); r(x + 9, y + 12, 5, 14, COR.azul); r(x + 20, y, 2, 10, COR.metal); r(x + 19, y + 10, 4, 14, COR.led); });
  // varal de lâmpadas: acendem conforme a missão avança
  const n = 9; let ant = null;
  for (let i = 0; i < n; i++) { const x = 32 + i * 52, y = 30; if (ant !== null) for (let a = ant; a < x; a += 2) { const u = (a - ant) / 52; r(a, 16 + Math.round(26 * u * (1 - u)), 2, 1, COR.preto); } r(x, 16, 1, 8, COR.preto); ant = x; const on = i < Math.round(luz * n); if (on) { disco(x, y, 13, '#FFE3A014'); disco(x, y, 9, '#FFE3A022'); } r(x - 2, 23, 5, 3, COR.metal2); disco(x, y, 4, COR.preto); disco(x, y, 3, on ? COR.led : '#38565A'); r(x - 2, y - 2, 2, 2, on ? '#fff' : '#5F8184'); }
  // luminária sobre a peça
  r(239, 0, 2, 112, COR.preto); for (let j = 0; j < 10; j++) r(232 - j * 1.6, 112 + j, 16 + j * 3.2, 1, j < 2 ? '#F08A6E' : COR.verm); r(224, 122, 32, 3, COR.luz);
  for (let j = 0; j < TAMPO - 125; j += 2) r(224 - j * 0.9, 125 + j, 32 + j * 1.8, 2, '#FFE3A016');
  // bancada com gavetas
  r(0, TAMPO, W, H - TAMPO, COR.madeira2); r(0, TAMPO - 6, W, 8, COR.madeira); r(0, TAMPO - 6, W, 1, '#C08A55'); r(0, TAMPO + 2, W, 2, '#3A2212'); for (let i = 0; i < 50; i++) r(sorte() * W, TAMPO - 4 + sorte() * 4, 6 + sorte() * 10, 1, '#6E442680'); for (let x = 6; x < W; x += 60) { caixa(x, TAMPO + 9, 54, 26, '#7E5030'); r(x + 20, TAMPO + 19, 14, 4, COR.ouro); r(x + 20, TAMPO + 22, 14, 1, '#8A6A20'); } r(0, H - 4, W, 4, '#3A2212');
  // osciloscópio, multímetro e miudezas
  const osc = x => { caixa(x, 180, 48, 40, '#C9BFA8'); caixa(x + 4, 184, 30, 24, '#0B2314'); for (let i = 0; i < 28; i++) r(x + 5 + i, 196 + Math.round(6 * Math.sin(i / 3.2)), 1, 2, COR.fosforo); [186, 194, 202].forEach((y, i) => disco(x + 40, y + 1, 2, PECAS[i])); r(x + 6, 212, 34, 3, '#8A8068'); };
  osc(352); osc(30);
  resistor(110, 214); resistor(404, 214); capacitor(412, 200, COR.lilas); capacitor(8, 205, COR.verm); capacitor(18, 205, COR.azul);
}

export function pintar(canvas, mundo, luz) {
  g = canvas.getContext('2d'); g.clearRect(0, 0, W, H); semear(41);
  oficina(luz); (MUNDOS[Number(mundo) - 1] || MUNDOS[0])();
}

// O cenário de uma tela: a pintura mais o Bison, que fica de pé na bancada.
export function cenario(mundo) {
  const tela = h('canvas', { width: W, height: H });
  const el = h('div', { class: 'missao-cenario', 'aria-hidden': 'true' }, tela,
    h('img', { class: 'cenario-bison', src: 'img/bisao.png', alt: '', width: 124, height: 92 }));
  let ultima = null;
  return { el, acender(luz) { const k = luz.toFixed(2); if (k !== ultima) { ultima = k; pintar(tela, mundo, luz); } } };
}

// ---------- a entrada: a oficina inteira, com a Sílex-8 desmontada na parede e o bisão diante dela ----------
// `mundos` diz quanto de cada um dos 12 módulos já foi religado (0 a 1): a peça acende e o corredor clareia junto.
const VAOS = [
  (x, y, on) => [0, 1, 2].forEach(i => { disco(x + 7 + i * 9, y + 10, 3, on && i !== 1 ? COR.led : '#4A5F66'); r(x + 6 + i * 9, y + 14, 3, 3, COR.metal2); }),
  (x, y, on) => { trilha([[x + 2, y + 7], [x + 8, y + 7]], on ? COR.led : COR.metal2); trilha([[x + 2, y + 14], [x + 8, y + 14]], on ? COR.led : COR.metal2); for (let j = 0; j < 13; j++) r(x + 8, y + 4 + j, 7 + Math.round(Math.sqrt(Math.max(0, 40 - (j - 6) ** 2))), 1, on ? COR.azul : '#3D5968'); disco(x + 27, y + 10, 2, on ? COR.led : '#4A5F66'); },
  (x, y, on) => { letra(x + 5, y + 5, '+', on ? COR.creme : '#5C7382', 2); [0, 1, 2, 3].forEach(i => r(x + 14 + i * 4, y + 6, 3, 3, on && i % 2 ? COR.led : '#4A5F66')); r(x + 14, y + 11, 15, 1, COR.metal); [0, 1, 2, 3].forEach(i => r(x + 14 + i * 4, y + 13, 3, 3, on ? COR.fosforo : '#4A5F66')); },
  (x, y, on) => [0, 1, 2].forEach(i => { chip(x + 3 + i * 10, y + 7, 8, 9, on ? '#2A2440' : '#22282E'); led(x + 5 + i * 10, y + 10, COR.fosforo, on); }),
  (x, y, on) => { for (let j = 0; j < 13; j++) r(x + 4 + Math.round(j * .6), y + 4 + j, 25 - Math.round(j * 1.2), 1, on ? COR.verm : '#5A4640'); r(x + 14, y + 4, 5, 3, '#141C20'); },
  (x, y, on) => { for (let i = 0; i < 6; i++) r(x + 3 + i * 5, y + 5 + (i % 2), 5, 11, on ? '#E9D9B6' : '#7A7263'); for (let i = 0; i < 12; i++) if (i % 5 !== 2) r(x + 5 + (i % 6) * 5, y + 8 + Math.floor(i / 6) * 4, 2, 2, '#141C20'); },
  (x, y, on) => { for (let i = 0; i < 5; i++) { r(x + 9 + i * 3, y + 2, 2, 17, COR.ouro); r(x + 5, y + 5 + i * 3, 23, 1, COR.ouro); } caixa(x + 8, y + 5, 17, 12, '#1B1F2A'); r(x + 13, y + 9, 7, 4, on ? COR.led : '#4A5F66'); },
  (x, y, on) => { caixa(x + 3, y + 3, 27, 16, on ? '#0E2A16' : '#141C20'); [[0, 9], [3, 13], [3, 7], [0, 11]].forEach(([a, w], i) => r(x + 6 + a, y + 6 + i * 3, w, 1, on ? COR.fosforo : '#33434A')); },
  (x, y, on) => { [0, 1, 2].forEach(i => caixa(x + 3 + i * 10, y + 14 - i * 5, 8, 5 + i * 5, on ? [COR.verm, COR.led, COR.azul][i] : ['#5A4640', '#5E543C', '#3D5968'][i])); },
  (x, y, on) => { [6, 10, 14].forEach((j, i) => r(x + 2, y + j, 29, 2, on ? [COR.cobre, COR.ouro, COR.creme][i] : '#4A5F66')); [8, 16, 24].forEach((i, k) => r(x + i, y + 3 + k * 2, 3, 10, COR.metal2)); },
  (x, y, on) => { r(x + 2, y + 15, 29, 2, COR.metal2); [0, 1, 2, 3].forEach(i => { r(x + 3 + i * 7, y + 9, 6, 6, on ? PECAS[i] : '#4A5F66'); r(x + 5 + i * 7, y + 4, 2, 4, COR.metal2); }); },
  (x, y, on) => { for (let i = 0; i < 12; i++) r(x + 4 + (i % 6) * 4.4, y + 5 + Math.floor(i / 6) * 6, 3, 3, on ? PECAS[(i * 5) % 6] : '#4A5F66'); },
];

// O gabinete: metal pintado, com cantos chanfrados, respiros, rodapé e um vão por mundo. `cols` muda no celular.
function gabinete(x, y, cols, mundos) {
  const lin = 12 / cols, w = cols * 39 + 13, TOPO = 46, a = lin * 29 + TOPO + 13, corpo = '#B9583A', claro = '#DD7B52', esc = '#7C3524';
  for (let i = 0; i < 6; i++) r(x + 6 + i, y + a + 6 + i, w - 4 - i, 1, '#00000030');
  r(x + 2, y, w - 4, a, COR.preto); r(x, y + 2, w, a - 2, COR.preto); r(x + 1, y + 2, w - 2, a - 4, corpo); r(x + 2, y + 1, w - 4, 2, claro); r(x + 1, y + 3, 1, a - 6, claro); r(x + w - 3, y + 3, 2, a - 6, esc); r(x + 1, y + a - 8, w - 2, 7, esc);
  // no alto: dois carretéis de fita, o letreiro e o mostrador, como nas máquinas dos anos 60
  r(x + 6, y + 6, w - 12, 35, '#2A1A16'); r(x + 7, y + 7, w - 14, 33, '#EBD9B8'); r(x + 7, y + 7, w - 14, 1, '#FFF3D8'); r(x + 7, y + 38, w - 14, 2, '#C4AC86');
  const giro = Math.round(mundos.reduce((p, q) => p + q, 0) * 2) % 3;
  [x + 24, x + 58].forEach((cx, i) => { disco(cx, y + 23, 14, COR.preto); disco(cx, y + 23, 13, COR.metal); disco(cx, y + 23, 11, i ? '#6B4A34' : '#4E3324'); disco(cx, y + 23, 5, COR.metal); disco(cx, y + 23, 2, COR.preto); [[0, -9], [8, 5], [-8, 5]].forEach(([p, q]) => { const t = giro * .7, a1 = p * Math.cos(t) - q * Math.sin(t), b1 = p * Math.sin(t) + q * Math.cos(t); disco(Math.round(cx + a1), Math.round(y + 23 + b1), 2, '#EBD9B8'); }); });
  r(x + 24, y + 38, 35, 1, '#4E3324');
  const px = x + 80, larg = w - 92; caixa(px, y + 11, larg, 12, COR.preto); for (let i = 0; i < Math.floor((larg - 6) / 6); i++) r(px + 4 + i * 6, y + 15, 3, 4, (mundos[i % 12] || 0) >= 1 ? COR.fosforo : '#33434A');
  for (let i = 0; i < Math.floor(larg / 9); i++) { r(px + i * 9, y + 28, 6, 7, COR.preto); r(px + 1 + i * 9, y + 29, 4, 3, [corpo, COR.creme, COR.azul][i % 3]); }
  for (let k = 0; k < 12; k++) {
    const vx = x + 6 + (k % cols) * 39, vy = y + TOPO + Math.floor(k / cols) * 29, f = mundos[k] || 0, on = f >= 1, meio = f > 0;
    r(vx, vy, 37, 26, '#4A2018'); r(vx + 1, vy + 1, 35, 24, on ? '#2C4A3A' : meio ? '#3E4530' : '#1D2B30'); r(vx + 1, vy + 1, 35, 2, '#0C1214');
    VAOS[k](vx + 2, vy + 1, on || meio);
    r(vx + 3, vy + 22, 31, 1, '#0C1214'); r(vx + 3, vy + 22, Math.round(31 * f), 1, on ? COR.fosforo : COR.led);
    if (on) { r(vx, vy, 37, 1, COR.luz); r(vx, vy, 1, 26, COR.luz); }
  }
  [x + 6, x + w - 14].forEach(p => { r(p, y + a, 8, 5, COR.preto); r(p + 1, y + a, 6, 4, COR.metal2); });
  return { w, a };
}

export const ENTRADA = { largo: { W: 640, H: 222 }, estreito: { W: 208, H: 262 } };
let bisao = null; // criada no primeiro desenho: os testes importam este módulo fora do navegador
export function pintarEntrada(canvas, mundos, estreito, largura = 0) {
  const { W: BASE, H: AL } = ENTRADA[estreito ? 'estreito' : 'largo'], LG = Math.max(BASE, Math.ceil(largura)), piso = estreito ? 200 : 164;
  if (!bisao) { bisao = new Image(); bisao.src = 'img/bisao.png'; }
  canvas.width = LG; canvas.height = AL; g = canvas.getContext('2d'); semear(41);
  const luz = mundos.reduce((a, b) => a + b, 0) / 12;
  // parede de azulejo com um friso de madeira
  for (let y = 0; y < piso; y += 12) for (let x = (y / 12) % 2 ? -12 : 0; x < LG; x += 24) { r(x, y, 24, 12, '#123336'); r(x + 1, y + 1, 23, 11, ['#1C4A4C', '#1E4F50', '#1A4547'][Math.floor(sorte() * 3)]); r(x + 1, y + 1, 23, 1, '#2A6263'); }
  r(0, piso - 9, LG, 9, COR.madeira2); r(0, piso - 9, LG, 1, '#A87448'); r(0, piso - 2, LG, 2, '#3A2212');
  // chão de tábuas largas em perspectiva, com o clarão da luminária
  r(0, piso, LG, AL - piso, '#5E3A22');
  for (let y = piso, k = 0; y < AL; k++) { const e = 7 + k * 4; r(0, y, LG, 1, '#3A2212'); r(0, y + 1, LG, 1, '#7A4E2E'); for (let x = -((k * 53) % 90); x < LG; x += 90 + k * 14) r(x, y, 1, e, '#3A2212'); for (let i = 0; i < LG / 14; i++) r(sorte() * LG, y + 2 + sorte() * (e - 2), 5 + sorte() * 14, 1, '#4E2E1A'); y += e; }
  g.translate(Math.floor((LG - BASE) / 2), 0);
  const mx = estreito ? 70 : 334, my = estreito ? 28 : 46, foco = estreito ? 70 : 262;
  if (!estreito) {
    // janela alta: a noite e a cidade lá fora
    caixa(28, 26, 92, 84, COR.madeira); r(33, 31, 82, 74, '#16264A'); r(33, 66, 82, 39, '#22386A'); disco(98, 48, 9, COR.creme); disco(95, 46, 2, '#DCC8AD'); disco(101, 51, 1, '#DCC8AD');
    [[42, 40], [56, 52], [68, 38], [80, 60], [50, 66], [75, 47], [108, 70]].forEach(([a, b]) => r(a, b, 1, 1, '#fff'));
    for (let i = 0; i < 9; i++) { const a = 12 + (i * 17) % 23; r(33 + i * 9.2, 105 - a, 9, a, '#101A36'); for (let j = 0; j < 3; j++) if ((i + j) % 2) r(35 + i * 9.2 + j * 2, 109 - a + j * 4, 1, 2, COR.led); }
    r(73, 31, 2, 74, COR.madeira); r(33, 68, 82, 2, COR.madeira); r(24, 110, 100, 5, '#A87448'); r(24, 114, 100, 1, '#3A2212');
    caixa(34, 98, 12, 12, '#B9583A'); [[36, 90], [40, 86], [44, 91], [39, 93]].forEach(([a, b]) => r(a, b, 2, 98 - b, '#4F9A5E')); [[33, 90], [41, 84], [45, 89]].forEach(([a, b]) => r(a, b, 5, 3, '#6CC07A'));
  }
  if (estreito) { // no celular, uma janela pequena ao lado da máquina
    caixa(9, 50, 50, 62, COR.madeira); r(13, 54, 42, 54, '#16264A'); r(13, 84, 42, 24, '#22386A'); disco(43, 66, 7, COR.creme); disco(41, 64, 1, '#DCC8AD'); [[20, 60], [28, 72], [18, 78], [50, 80]].forEach(([a, b]) => r(a, b, 1, 1, '#fff'));
    for (let i = 0; i < 6; i++) { const a = 9 + (i * 17) % 15; r(13 + i * 7, 108 - a, 7, a, '#101A36'); r(15 + i * 7, 111 - a, 1, 2, i % 2 ? COR.led : '#101A36'); }
    r(33, 54, 2, 54, COR.madeira); r(13, 82, 42, 2, COR.madeira); r(6, 112, 56, 4, '#A87448'); r(6, 115, 56, 1, '#3A2212');
  }
  // prateleira de peças e ferramentas
  const prat = (x, y, w) => { let k = x + 5; while (k < x + w - 16) { const c = PECAS[Math.floor(sorte() * 6)], t = sorte(); if (t < .5) { r(k, y - 15, 11, 15, '#BFE6E855'); r(k + 1, y - 9, 9, 8, c); r(k + 2, y - 13, 1, 10, '#ffffff66'); r(k, y - 17, 11, 2, COR.metal); k += 14; } else if (t < .75) { r(k, y - 13, 2, 13, COR.creme); r(k + 10, y - 13, 2, 13, COR.creme); r(k + 2, y - 11, 8, 9, c); for (let i = 0; i < 4; i++) r(k + 2, y - 10 + i * 2, 8, 1, '#0003'); k += 15; } else { caixa(k, y - 11, 16, 11, c); r(k + 4, y - 8, 7, 3, COR.creme); k += 19; } } r(x, y, w, 3, '#A87448'); r(x, y + 3, w, 2, COR.madeira2); [x + 6, x + w - 10].forEach(p => r(p, y + 5, 4, 6, COR.madeira2)); };
  if (!estreito) { prat(138, 62, 92); prat(138, 96, 74); prat(588, 62, 260); prat(588, 98, 260); if (LG > 700) prat(-260, 74, 250); }
  // varal de lâmpadas: uma por mundo, acende quando o módulo volta
  const passo = BASE / 12; let ant = null;
  for (let i = 0; i < 12; i++) { const x = Math.round(passo * (i + .5)), y = 14 + [0, 5, 2, 7, 1, 4][i % 6]; if (ant !== null) for (let a = ant; a < x; a++) { const u = (a - ant) / passo; r(a, 4 + Math.round(18 * u * (1 - u)), 1, 1, COR.preto); } ant = x; r(x, 4, 1, y - 8, COR.preto); const on = (mundos[i] || 0) >= 1; if (on) { disco(x, y, 11, '#FFE3A01C'); disco(x, y, 7, '#FFE3A02C'); } const k = estreito ? 2 : 3; r(x - 1, y - k - 3, 3, 3, COR.metal2); disco(x, y, k + 1, COR.preto); disco(x, y, k, on ? COR.led : '#38565A'); r(x - 1, y - 2, 1, 1, on ? '#fff' : '#7E9EA0'); }
  const m = gabinete(mx, my, estreito ? 3 : 6, mundos);
  // cabo solto do gabinete até a caixa de ferramentas, no chão
  if (!estreito) {
    const cab = [[mx + 6, my + m.a - 8], [mx - 26, piso + 4], [mx - 6, piso + 44], [mx + 44, piso + 34]];
    for (let t = 0; t <= 1; t += .003) { const u = 1 - t, p = i => u ** 3 * cab[0][i] + 3 * u * u * t * cab[1][i] + 3 * u * t * t * cab[2][i] + t ** 3 * cab[3][i]; r(p(0), p(1) + 2, 2, 1, '#00000040'); r(p(0), p(1), 2, 2, '#141C20'); r(p(0), p(1), 1, 1, '#5C7382'); }
    caixa(mx + 1, my + m.a - 13, 11, 10, '#2A1A16'); r(mx + 4, my + m.a - 10, 5, 4, COR.metal);
    caixa(mx + 42, piso + 30, 12, 9, COR.led); r(mx + 54, piso + 32, 4, 1, COR.metal); r(mx + 54, piso + 36, 4, 1, COR.metal);
    // osciloscópio sobre um banquinho, do outro lado da máquina
    const ox = 594, oy = piso - 24; for (let j = 0; j < 4; j++) r(ox - 2 + j, oy + 50 + j, 48 - j * 2, 1, '#00000055'); [4, 35].forEach(p => { r(ox + p - 1, oy + 30, 6, 23, '#1B0F08'); r(ox + p, oy + 30, 4, 22, '#A87448'); r(ox + p + 3, oy + 30, 1, 22, COR.madeira2); }); r(ox, oy + 27, 44, 4, '#A87448'); caixa(ox + 1, oy - 7, 42, 34, '#C9BFA8'); caixa(ox + 4, oy - 4, 26, 22, '#0B2314'); for (let i = 0; i < 24; i++) r(ox + 5 + i, oy + 7 + Math.round(6 * Math.sin(i / 3)), 1, 2, COR.fosforo); [0, 8, 16].forEach((d, i) => disco(ox + 36, oy + d - 1, 2, PECAS[i]));
  }
  // luminária e o cone de luz sobre o bisão
  const ly = estreito ? 40 : 34; if (!estreito) { r(foco, 0, 2, ly, COR.preto); for (let j = 0; j < 12; j++) r(foco - 7 - j * 1.6, ly + j, 16 + j * 3.2, 1, j < 2 ? '#F6D27A' : COR.led); r(foco - 24, ly + 12, 50, 2, '#fff6d8'); for (let j = 0; j < AL - ly - 14; j += 2) r(foco - 24 - j * .55, ly + 14 + j, 50 + j * 1.1, 2, '#FFE3A012'); }
  // sombra e bisão, por cima de tudo
  const bx = estreito ? 2 : 190, by = estreito ? AL - 100 : AL - 104; for (let j = 0; j < 9; j++) { const q = Math.round(56 * Math.sqrt(1 - ((j - 4) / 5) ** 2)); r(bx + 60 - q, by + 83 + j, q * 2, 1, '#00000045'); }
  if (bisao.complete) g.drawImage(bisao, bx, by); else bisao.addEventListener('load', () => pintarEntrada(canvas, mundos, estreito), { once: true });
  return luz;
}
