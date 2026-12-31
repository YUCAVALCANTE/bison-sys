// Bancada de circuitos: mexer nas portas ou nas entradas enquanto "Testar todas as linhas" anima não pode quebrar a bancada.
// Joga a primeira bancada de circuito da missão "A porta do contra" com as animações ligadas.
// Uso: node testes/circuito.mjs http://localhost:8765/   (servidor na raiz do repositório)
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = (process.argv[2] || 'http://localhost:8765/').replace(/\/?$/, '/');
let falhas = 0, oks = 0;
const ok = (cond, msg) => { if (cond) oks++; else { falhas++; console.log('  FALHOU:', msg); } };

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'no-preference' });
p.on('pageerror', e => ok(false, `erro na página: ${e.message}`));
await p.goto(`${BASE}404.html`); // uma página sem o jogo aberto, só para montar a bancada
await p.evaluate(async base => {
  const { criarBancada } = await import(`${base}js/jogo/bancadas.js`);
  const missao = await (await fetch(`${base}conteudo/missoes/a-porta-do-contra.json`)).json();
  const achar = o => (!o || typeof o !== 'object' ? null : o.tipo === 'circuito' ? o : Object.values(o).map(achar).find(Boolean));
  const def = achar(missao);
  window.metas = 0;
  document.documentElement.classList.remove('sem-movimento');
  document.body.replaceChildren(criarBancada(def, { aoMeta: () => { window.metas++; } }).el);
  window.def = def;
}, BASE);
const testar = p.locator('.bancada-circuito .btn.primario'), portas = p.locator('.bancada-circuito select');
const def = await p.evaluate(() => window.def), livres = def.slots.filter(sl => !sl.fixa);
const montar = async () => { for (const [i, sl] of livres.entries()) await portas.nth(i).selectOption(def.solucao[sl.id]); };
await montar();
await testar.click();
await p.waitForTimeout(100);
ok(await portas.first().isDisabled(), 'durante o teste, as portas ficam travadas');
ok(await p.locator('.bancada-circuito .chave').first().isDisabled(), 'durante o teste, as entradas ficam travadas');
// o clique na porta do desenho também troca a porta: no meio do teste não pode fazer nada
await p.evaluate(() => document.querySelector('.circuito-desenho .trocavel').dispatchEvent(new MouseEvent('click', { bubbles: true })));
await p.waitForTimeout(300 * 2 ** def.entradas.length + 500);
ok(await testar.isEnabled(), 'depois do teste, o botão de testar volta');
ok(await portas.first().isEnabled(), 'depois do teste, as portas voltam');
ok(await p.evaluate(() => window.metas) === 1, 'o circuito certo cumpre a meta mesmo com um clique no meio do teste');
await b.close();
console.log(`${oks} conferências ok, ${falhas} falharam`);
process.exit(falhas ? 1 : 0);
