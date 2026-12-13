// Bison.sys: chuva de pixels ao concluir uma missão (só enfeite; some sozinha e não aparece com movimento reduzido).
const CORES = ['#F2B544', '#D9A066', '#7CD992', '#9CB8D1', '#F6EBDC', '#C8692B'];

export function festa(alvo) {
  if (!alvo || document.documentElement.classList.contains('sem-movimento')) return;
  const camada = document.createElement('div');
  camada.className = 'festa';
  camada.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 36; i++) {
    const p = document.createElement('span');
    const tam = 6 + (i % 3) * 3;
    const v = { '--x': `${(Math.random() * 2 - 1) * 260}px`, '--y': `${-120 - Math.random() * 180}px`, '--r': `${Math.round(Math.random() * 4) * 90}deg`,
      '--d': `${(0.9 + Math.random() * 0.7).toFixed(2)}s`, width: `${tam}px`, height: `${tam}px`, background: CORES[i % CORES.length], left: `${40 + Math.random() * 20}%` };
    for (const [k, x] of Object.entries(v)) p.style.setProperty(k, x); // pelo CSSOM: a CSP bloqueia estilo escrito como texto
    camada.append(p);
  }
  alvo.style.position = alvo.style.position || 'relative';
  alvo.append(camada);
  setTimeout(() => camada.remove(), 1900);
}
