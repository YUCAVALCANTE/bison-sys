// Auditoria automática de acessibilidade do Bison.sys com axe-core (regras WCAG 2.0, 2.1 e 2.2 A/AA e boas práticas),
// no mesmo molde da do Silk.web. Abre as telas principais no Chromium, no computador e num celular emulado, e confere
// também rolagem horizontal (reflow), alvos de toque menores que 24 px (links no meio do texto são exceção da WCAG 2.5.8),
// navegação por teclado (Tab chega ao botão principal e o foco é visível) e o modo "reduzir movimento".
// Não substitui teste com leitor de tela nem com pessoas.
//
// Uso, com o jogo servido localmente (python3 -m http.server 8000):
//   npm i --no-save playwright axe-core
//   node testes/acessibilidade.mjs [http://localhost:8000/]
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
const AXE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const BASE = (process.argv[2] || 'http://localhost:8000/').replace(/\/?$/, '/');
const RAIZ = new URL('..', import.meta.url);
const ler = c => JSON.parse(readFileSync(new URL('conteudo/' + c, RAIZ), 'utf8'));
const mundos = ler('mundos.json').mundos;
const ids = mundos.flatMap(m => m.missoes);

// Progresso de teste: mundos 01 e 02 concluídos e uma missão em andamento, para a oficina mostrar todos os estados.
const feito = { etapas: { 0: { pista: 0, demo: false }, 1: { pista: 0, demo: false }, 2: { pista: 0, demo: false } }, transf: { pista: 0, demo: false }, concluida: true, concluidaEm: Date.now() - 3 * 864e5, passo: 0, previsoes: { 0: { op: 0, conf: 3, certa: false } }, erros: [] };
const missoes = Object.fromEntries(ids.slice(0, 6).map(id => [id, feito]));
missoes[ids[6]] = { etapas: { 0: { pista: 1, demo: false } }, transf: null, concluida: false, passo: 1, previsoes: {}, erros: [] };
const hoje = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
const S = { v: 1, ajustes: { idioma: 'pt' }, missoes, licoes: Object.fromEntries(ids.slice(0, 7).map(i => [i, true])), dias: [hoje - 1, hoje], meta: { porSemana: 3 }, revisao: {}, revisoes: [], antesVisto: true, liberado: {}, ultima: ids[6] };

let problemas = 0;
async function auditar(p, nome) {
  await p.addScriptTag({ content: AXE });
  const v = await p.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } })).violations.map(x => `${x.impact} ${x.id}: ${x.nodes.slice(0, 3).map(n => n.target.join(' ')).join(', ')}`));
  const sobra = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const pequenos = await p.evaluate(() => [...document.querySelectorAll('button,a,summary,input,select')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.width < 24 || r.height < 24) && !e.closest('p, li, td'); }).map(e => (e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 30)));
  const erros = [...v, ...(sobra > 0 ? [`rolagem horizontal de ${sobra}px`] : []), ...pequenos.map(x => `alvo menor que 24px: ${x}`)];
  problemas += erros.length;
  console.log(`${erros.length ? '✗' : '✓'} ${nome}`); erros.forEach(e => console.log('    ' + e));
}
// Tab até o botão (ou link) pedido e confere que o foco aparece (contorno visível)
async function teclado(p, seletor, nome) {
  let achou = false;
  for (let i = 0; i < 60 && !achou; i++) {
    await p.keyboard.press('Tab');
    achou = await p.evaluate(sel => document.activeElement?.matches(sel), seletor);
  }
  const visivel = achou && await p.evaluate(() => { const c = getComputedStyle(document.activeElement); return c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) >= 2; });
  if (!achou || !visivel) problemas++;
  console.log(`${achou && visivel ? '✓' : '✗'} teclado: ${nome}${achou ? (visivel ? '' : ' (foco sem contorno visível)') : ' (Tab não chega)'}`);
}

const b = await chromium.launch();
for (const [modo, opts] of [['computador', { viewport: { width: 1280, height: 900 } }], ['celular', devices['iPhone 13']]]) {
  console.log(`\n== ${modo}`);
  const ctx = await b.newContext({ ...opts, locale: 'pt-BR', bypassCSP: true });
  const p = await ctx.newPage();
  const ir = async (hash, sel) => { await p.goto('about:blank'); await p.goto(BASE + hash); await p.waitForSelector(sel); await p.waitForTimeout(400); };
  await ir('', '.jornada'); await auditar(p, 'oficina (primeira visita)');
  if (modo === 'computador') { await p.goto(BASE); await p.waitForSelector('.jornada'); await teclado(p, '.jornada', 'chega ao cartão "Começar a jornada"'); }
  await p.evaluate(s => localStorage.setItem('bison-sys:v1', JSON.stringify(s)), S);
  await ir('', '.revisao-cartao'); await auditar(p, 'oficina com progresso');
  await ir('#/diagnostico', '.missao-titulo'); await auditar(p, '"Já sei um pouco" (abertura)');
  await p.click('.missao-pe .btn'); await p.waitForTimeout(300); await auditar(p, '"Já sei um pouco" (pergunta)');
  await p.click('.missao-palco .opcao >> nth=1'); await p.waitForTimeout(300); await auditar(p, '"Já sei um pouco" (retorno)');
  // uma missão nova de cada mundo, para passar pelas bancadas
  for (const id of [ids[0], ids[3], ids[5], ids[6], ids[9], ids[11]]) {
    await p.evaluate(([s, id]) => { s.liberado = { '01': 1, '02': 1, '03': 1, '04': 1 }; delete s.missoes[id]; delete s.licoes[id]; localStorage.setItem('bison-sys:v1', JSON.stringify(s)); }, [S, id]);
    await ir(`#/missao/${id}`, '.missao-titulo'); await auditar(p, `missão ${id}: abertura`);
    await p.click('.missao-pe .btn'); await p.waitForTimeout(250); await auditar(p, `missão ${id}: lição`);
    for (let k = 0; k < 2; k++) { await p.click('.missao-pe .btn'); await p.waitForTimeout(200); }
    for (let k = 0; k < 4 && await p.locator('.missao-pe .btn').isDisabled(); k++) { await p.click(`.missao-palco .opcao >> nth=${k}`); await p.waitForTimeout(150); }
    if (!(await p.locator('.missao-pe .btn').isDisabled())) { await p.click('.missao-pe .btn'); await p.waitForTimeout(300); await auditar(p, `missão ${id}: primeira etapa`); }
    const prev = p.locator('.previsao .opcao');
    if (await prev.count()) { await prev.first().click(); await p.click('.previsao .certeza-2'); await p.click('.previsao .btn.primario'); await p.waitForTimeout(250); await auditar(p, `missão ${id}: bancada depois da previsão`); }
  }
  await p.evaluate(s => localStorage.setItem('bison-sys:v1', JSON.stringify(s)), S);
  await ir('#/diario', '.diario'); await auditar(p, 'diário da oficina');
  await ir('#/revisao', 'h1'); await auditar(p, 'revisão');
  await ir('#/certificado', 'h1'); await auditar(p, 'certificado (incompleto)');
  await ir('', '.jornada'); await p.click('.controles .botao-icone[aria-label]:not(.som-btn):not(.conta-btn)'); await p.waitForSelector('dialog[open]'); await p.waitForTimeout(300); await auditar(p, 'ajustes');
  await p.goto(BASE + 'ementa/'); await p.waitForTimeout(500); await auditar(p, 'ementa');
  await p.goto(BASE + 'ementa/?lang=en'); await p.waitForTimeout(500); await auditar(p, 'ementa em inglês');
  await p.goto(BASE + 'aulas/numeros-binarios/'); await p.waitForTimeout(400); await auditar(p, 'aula aberta');
  await p.goto(BASE + '404.html'); await p.waitForTimeout(300); await auditar(p, 'página 404');
  await ctx.close();
}
// reduzir movimento: nenhuma animação rodando
const rm = await (await b.newContext({ reducedMotion: 'reduce' })).newPage();
await rm.goto(BASE); await rm.waitForSelector('.jornada');
const anim = await rm.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length);
if (anim) problemas++;
console.log(`${anim ? '✗' : '✓'} reduzir movimento desliga as animações (${anim} rodando)`);
await b.close();
console.log(`\n${problemas} problema(s).`);
process.exit(problemas ? 1 : 0);
