// Testes das páginas estáticas no Chromium: a ementa (/ementa/), as aulas abertas (/aulas/), o shell do jogo e a 404.
// Uso: python3 -m http.server 8765 &  node testes/e2e.js http://localhost:8765/
const { chromium, devices } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = (process.argv[2] || 'http://localhost:8765/').replace(/\/?$/, '/');
const RAIZ = path.resolve(__dirname, '..');
let falhas = 0;
function ok(cond, msg) {
  if (cond) console.log('  ok  ' + msg);
  else { falhas++; console.log('  FALHOU  ' + msg); }
}
const ler = f => fs.readFileSync(path.join(RAIZ, f), 'utf8');
function arquivosExistem(html, dir) {
  const locais = [...html.matchAll(/(?:href|src)="([^"#:?]+?)(?:[?#][^"]*)?"/g)].map(m => m[1]).filter(u => !u.startsWith('/') && !/^(https?|mailto):/.test(u));
  return locais.filter(u => !fs.existsSync(path.join(RAIZ, dir, u)) && !fs.existsSync(path.join(RAIZ, dir, u, 'index.html')));
}

(async () => {
  const b = await chromium.launch();

  console.log('Arquivos e configuração');
  const jogo = ler('index.html');
  const ementa = ler('ementa/index.html');
  const manifesto = JSON.parse(ler('manifest.webmanifest'));
  ok(manifesto.icons.every(i => fs.existsSync(path.join(RAIZ, i.src))), 'todos os ícones do manifest existem');
  ok(arquivosExistem(jogo, '.').length === 0, 'arquivos referenciados pelo jogo existem ' + arquivosExistem(jogo, '.').join(' '));
  ok(arquivosExistem(ementa, 'ementa').length === 0, 'arquivos referenciados pela ementa existem ' + arquivosExistem(ementa, 'ementa').join(' '));
  for (const [nome, html] of [['jogo', jogo], ['ementa', ementa]]) {
    ok(!/<script>(?!\s*$)/.test(html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')), `${nome}: nenhum script inline (CSP)`);
    ok(!/style="/.test(html), `${nome}: nenhum estilo inline (CSP)`);
    ok(/Content-Security-Policy/.test(html), `${nome}: tem CSP`);
    ok(/<title>[^<]{20,72}<\/title>/.test(html), `${nome}: título curto`);
  }
  ok(/<link rel="canonical" href="https:\/\/yucavalcante.com\/bison-sys\/">/.test(jogo), 'jogo: canonical na raiz');
  const ld = JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(ementa)[1]);
  ok(ld['@type'] === 'Course' && ld.syllabusSections.length === 12 && ld.isAccessibleForFree, 'JSON-LD Course válido, com os 12 mundos e gratuito');
  ok(/<h1[^>]*>[\s\S]*Curso de arquitetura de computadores grátis/.test(ementa), 'o <h1> da ementa tem a busca principal (SEO)');
  const aulas = fs.readdirSync(path.join(RAIZ, 'aulas'));
  ok(aulas.length === 35, 'uma aula aberta por missão (35)');
  for (const a of aulas) {
    const h = ler(`aulas/${a}/index.html`);
    const faltam = arquivosExistem(h, `aulas/${a}`);
    if (faltam.length) ok(false, `aula ${a}: arquivos faltando ${faltam.join(' ')}`);
    if (!/href="\/code-fauna\/"/.test(h) || !/privacidade/.test(h)) ok(false, `aula ${a}: botão Code Fauna e privacidade`);
  }

  console.log('Ementa no computador');
  const p = await b.newPage({ viewport: { width: 1366, height: 860 }, locale: 'pt-BR' });
  const erros = [];
  p.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
  p.on('pageerror', e => erros.push(e.message));
  await p.goto(BASE + 'ementa/');
  await p.waitForTimeout(600);
  await p.keyboard.press('Tab');
  ok((await p.evaluate(() => document.activeElement.className)) === 'pular', 'o primeiro Tab leva ao link "Pular para o conteúdo"');
  ok((await p.locator('.voltar-cf[href="/code-fauna/"]').count()) === 1, 'botão "< Code Fauna" no topo');
  ok((await p.locator('.mundo').count()) === 12, 'a ementa mostra os 12 mundos');
  ok((await p.locator('.ato').count()) === 4, 'os 4 atos aparecem');
  ok((await p.locator('.mundo.jogavel').count()) === 12, 'os 12 mundos jogáveis estão marcados');
  ok((await p.locator('.etapa').count()) === 6, 'o ciclo tem as 6 etapas');
  ok((await p.locator('a[href^="../#/missao/"]').count()) === 35, 'cada missão jogável tem link direto para o jogo');
  const semPar = await p.evaluate(() => [...document.querySelectorAll('[data-pt]')].filter(e => !e.hasAttribute('data-en')).length);
  ok(semPar === 0, 'todo texto em PT tem versão em EN');
  const filhos = await p.evaluate(() => [...document.querySelectorAll('[data-pt]')].filter(e => e.children.length).length);
  ok(filhos === 0, 'elementos traduzidos não têm filhos (a troca de idioma não apaga marcação)');
  ok(await p.evaluate(() => document.documentElement.lang) === 'pt-BR', 'abre em português num navegador em português');
  await p.click('#b-idioma');
  ok(await p.evaluate(() => document.documentElement.lang) === 'en', 'o botão troca para inglês');
  ok((await p.textContent('#ementa-tit')) === 'Twelve worlds in four acts', 'títulos mudam de idioma');
  await p.reload();
  ok(await p.evaluate(() => document.documentElement.lang) === 'en', 'a escolha de idioma é lembrada (mesma chave do jogo e do hub)');
  await p.click('#b-idioma');
  ok(erros.length === 0, 'sem erros no console' + (erros.length ? ': ' + erros.join(' | ') : ''));

  console.log('Celular');
  const ctx = await b.newContext({ ...devices['Pixel 7'], locale: 'pt-BR' });
  const m = await ctx.newPage();
  for (const u of ['ementa/', `aulas/${aulas[0]}/`, '404.html']) {
    await m.goto(BASE + u);
    await m.waitForTimeout(300);
    ok(await m.evaluate(() => document.documentElement.scrollWidth - window.innerWidth) <= 0, `sem rolagem horizontal no celular: ${u}`);
  }
  await ctx.close();

  console.log('404');
  const e = await b.newPage();
  const resp = await e.goto(BASE + '404.html');
  ok(resp.ok() && (await e.textContent('h1')).includes('fio'), 'a página 404 abre');

  await b.close();
  console.log(falhas ? `\n${falhas} teste(s) falharam` : '\nTodos os testes passaram');
  process.exit(falhas ? 1 : 0);
})().catch(err => { console.error(err); process.exit(1); });
