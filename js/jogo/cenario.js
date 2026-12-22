// Bison.sys: a oficina por trás das missões. Uma tela de 480×270 pixels desenhada por código e ampliada sem suavizar:
// parede de azulejo, lâmpadas, prateleira de peças, osciloscópio e, na bancada, a peça da Sílex-8 que o mundo ensina.
import { h, s } from './ui.js';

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
    s('svg', { class: 'cenario-bison', viewBox: '0 0 34 22', 'shape-rendering': 'crispEdges' }, s('use', { href: 'img/pixel.svg#bison' })));
  let ultima = null;
  return { el, acender(luz) { const k = luz.toFixed(2); if (k !== ultima) { ultima = k; pintar(tela, mundo, luz); } } };
}
