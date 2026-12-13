// Bison.sys: sons de 8 bits gerados no navegador (Web Audio), sem nenhum arquivo de áudio.
// Discretos e sempre opcionais (GDD): o botão do topo e os ajustes ligam e desligam. O som nunca é a única pista:
// tudo o que soa também aparece na tela e no leitor de tela.
let ctx = null, ligado = true, volume = 0.12, ambiente = null;

export function configurarSom({ ativo, vol } = {}) {
  if (ativo != null) ligado = !!ativo;
  if (vol != null) volume = vol;
  if (!ligado) pararAmbiente();
}
export const somLigado = () => ligado;

function audio() {
  if (!ligado) return null;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch { return null; }
}

// Uma nota: onda quadrada (o timbre dos consoles de 8 e 16 bits), com envelope curto para não estalar
function nota(freq, ini, dur, { onda = 'square', vol = 1, desliza = 0 } = {}) {
  const a = audio();
  if (!a) return;
  const t0 = a.currentTime + ini;
  const o = a.createOscillator(), g = a.createGain();
  o.type = onda;
  o.frequency.setValueAtTime(freq, t0);
  if (desliza) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq * desliza), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(volume * vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

const N = { C4: 262, D4: 294, E4: 330, G4: 392, A4: 440, C5: 523, D5: 587, E5: 659, G5: 784, A5: 880, C6: 1047, E6: 1319, G6: 1568 };

export const som = {
  ligar: () => nota(N.G5, 0, 0.05, { vol: 0.7 }),            // interruptor para cima
  desligar: () => nota(N.C5, 0, 0.05, { vol: 0.6 }),         // interruptor para baixo
  clique: () => nota(N.E5, 0, 0.03, { onda: 'triangle', vol: 0.8 }),
  tique: () => { nota(1800, 0, 0.025, { onda: 'square', vol: 0.35 }); nota(900, 0.03, 0.03, { onda: 'triangle', vol: 0.5 }); },
  acerto: () => [N.C5, N.E5, N.G5].forEach((f, i) => nota(f, i * 0.07, 0.11)),
  erro: () => { nota(N.D4, 0, 0.12, { onda: 'triangle', vol: 0.9 }); nota(N.C4, 0.1, 0.16, { onda: 'triangle', vol: 0.9, desliza: 0.85 }); },
  meta: () => [N.G4, N.C5, N.E5, N.G5, N.C6].forEach((f, i) => nota(f, i * 0.06, 0.1, { vol: 0.8 })),
  vaiUm: () => nota(N.A5, 0, 0.08, { onda: 'triangle', desliza: 1.5 }),
  pista: () => nota(N.E5, 0, 0.08, { onda: 'triangle', vol: 0.6 }),
  missao: () => {
    const seq = [[N.C5, 0.1], [N.E5, 0.1], [N.G5, 0.1], [N.C6, 0.2], [N.G5, 0.1], [N.C6, 0.35]];
    let t = 0;
    seq.forEach(([f, d]) => { nota(f, t, d * 0.95); nota(f / 2, t, d * 0.95, { onda: 'triangle', vol: 0.5 }); t += d; });
  },
  // relé: dois estalos secos (a bobina puxa e o contato fecha), para os interruptores da oficina
  rele: () => { nota(140, 0, 0.018, { onda: 'square', vol: 0.45 }); nota(2400, 0.022, 0.012, { onda: 'square', vol: 0.25 }); nota(95, 0.03, 0.025, { onda: 'triangle', vol: 0.5 }); },
  conquista: () => [N.E6, N.G6, N.E6, N.G6].forEach((f, i) => nota(f, i * 0.05, 0.06, { vol: 0.5 })),
};

// Ambiente da oficina: um zumbido baixo e um tique raro, só quando a pessoa liga (desligado por padrão)
export function tocarAmbiente(ativo) {
  if (!ativo || !ligado) { pararAmbiente(); return; }
  const a = audio();
  if (!a || ambiente) return;
  const o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter();
  o.type = 'sawtooth'; o.frequency.value = 55;
  f.type = 'lowpass'; f.frequency.value = 180;
  g.gain.value = volume * 0.18;
  o.connect(f).connect(g).connect(a.destination);
  o.start();
  const tiques = setInterval(() => { if (ligado) nota(2400, 0, 0.015, { vol: 0.15 }); }, 2600);
  ambiente = { o, tiques };
}
function pararAmbiente() {
  if (!ambiente) return;
  try { ambiente.o.stop(); } catch { /* já parado */ }
  clearInterval(ambiente.tiques);
  ambiente = null;
}
