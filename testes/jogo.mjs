// Bison.sys · ponta a ponta do jogo: um navegador joga as 35 missões dos 12 mundos até o fim, com as respostas
// tiradas do próprio conteúdo (e das contas da logica.js), e confere a oficina (placar, trilha com travas),
// o teste "Já sei um pouco", diário, certificado, revisão, inglês, celular, ausência de erros no console
// e de envios ao Supabase em localhost.
// Uso: node testes/jogo.mjs http://localhost:8765/   (servidor na raiz do repositório)
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as M from '../js/jogo/logica.js';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const BASE = (process.argv[2] || 'http://localhost:8765/').replace(/\/?$/, '/');
const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ler = f => JSON.parse(fs.readFileSync(path.join(RAIZ, f), 'utf8'));
const MUNDOS = ler('conteudo/mundos.json').mundos;
const IDS = MUNDOS.flatMap(m => m.missoes);
const DEF = Object.fromEntries(IDS.map(id => [id, ler(`conteudo/missoes/${id}.json`)]));

let falhas = 0, oks = 0;
const ok = (cond, msg) => { if (cond) oks++; else { falhas++; console.log('  FALHOU:', msg); } };

// ---------- sem navegador: programas testados com mais de uma entrada, pipeline e nota do projeto ----------
{
  const roda = (texto, b, caso) => {
    const r = M.montar(texto);
    Object.entries(b.teclas || {}).forEach(([k, v]) => { r.mem[k] = v; });
    return M.testarCaso(r, caso);
  };
  const editaveis = IDS.flatMap(id => [...DEF[id].etapas, DEF[id].transferencia].map(e => [id, e.bancada])).filter(([, b]) => b?.editavel);
  ok(editaveis.length >= 17, `programas editáveis no conteúdo: ${editaveis.length}`);
  for (const [id, b] of editaveis) {
    ok(b.casos?.length >= 2, `${id}: pelo menos 2 casos de teste`);
    ok(b.casos.every(c => roda(b.solucao, b, c).ok), `${id}: a solução passa em todos os casos`);
  }
  const proj = DEF['projeto-final-a-maquina-roda'];
  const soma = proj.etapas[1].bancada, conta = proj.transferencia.bancada;
  const dados = 'n: DB 4\num: DB 1';
  ok(!soma.casos.every(c => roda(`LDI 10\nOUT\nHLT\n${dados}`, soma, c).ok), 'projeto: LDI 10 / OUT não passa como soma de 1 a n');
  ok(!conta.casos.every(c => roda(`LDI 1\nOUT\nLDI 2\nOUT\nLDI 3\nOUT\nLDI 4\nOUT\nHLT\n${dados}`, conta, c).ok), 'projeto: quatro pares LDI/OUT não passam no desafio');
  ok(M.testarCaso(M.montar('LDI 10\nOUT\nHLT'), soma.casos[0]).falta === 'n', 'caso de teste avisa o rótulo que falta');
  const pipe = is => { const r = M.agendarPipeline(is, true); return `${r.total}/${r.bolhas}`; };
  const i = (dep = {}) => ({ texto: 'x', ...dep });
  ok(pipe([i(), i({ dep: true }), i(), i({ dep: true })]) === '11/4', 'pipeline: duas dependências vizinhas, 11 ciclos e 4 bolhas');
  ok(pipe([i(), i(), i({ depDe: 0 }), i()]) === '8/1', 'pipeline: uma instrução no meio ainda deixa 1 bolha');
  ok(pipe([i(), i(), i(), i({ depDe: 0 })]) === '7/0', 'pipeline: duas no meio, sem bolha');
  const pesos = proj.rubrica.map(c => c.peso);
  const reg = (d, t) => ({ etapas: { 0: { pista: 0 }, 1: d, 2: { pista: 0 } }, transf: t });
  ok(pesos.reduce((a, b) => a + b) === 100, 'rubrica soma 100');
  ok(M.notaProjeto(reg({ pista: 0 }, { pista: 0 }), pesos).nota === 100, 'nota do projeto sem ajuda: 100');
  const comExemplo = M.notaProjeto(reg({ pista: 0 }, { pista: 3, demo: true }), pesos);
  ok(comExemplo.nota === 85 && !comExemplo.dominio, 'abrir o exemplo no desafio tira o domínio');
  ok(M.notaProjeto(reg({ pista: 1 }, { pista: 2 }), pesos).nota === 91, 'cada pista desconta 10% da etapa');
}

// liga ou desliga um interruptor (role=switch) até ficar no valor pedido
async function definir(chave, v) {
  if ((await chave.getAttribute('aria-checked')) !== String(!!v)) await chave.click();
}

async function cumprirBancada(p, b) {
  const corpo = p.locator('.bancada-bloco .bancada-corpo').last();
  if (b.tipo === 'bits') {
    for (const alvo of b.metas || []) {
      const bits = M.paraBits(alvo, b.n);
      for (let i = 0; i < b.n; i++) await definir(corpo.locator('.bits-col .chave').nth(i), bits[i]);
    }
  } else if (b.tipo === 'porta') {
    const k = b.entradas || (b.porta === 'NOT' ? 1 : 2);
    for (const comb of M.combinacoes(k)) for (let i = 0; i < k; i++) await definir(corpo.locator('.chaves .chave').nth(i), comb[i]);
  } else if (b.tipo === 'circuito') {
    // primeiro um circuito errado, para exercitar o retorno de erro
    const livres = b.slots.filter(sl => !sl.fixa);
    for (const sl of livres) await corpo.locator(`select[id$="-${sl.id}"]`).selectOption(sl.opcoes.find(o => o !== b.solucao[sl.id]) || b.solucao[sl.id]);
    await corpo.locator('.acoes .btn.primario').click();
    await p.waitForTimeout(150);
    if (livres.some(sl => sl.opcoes.length > 1)) ok(await corpo.locator('tr.errada').count() > 0, 'circuito errado marca linhas com ✗');
    for (const sl of livres) await corpo.locator(`select[id$="-${sl.id}"]`).selectOption(b.solucao[sl.id]);
    await corpo.locator('.acoes .btn.primario').click();
  } else if (b.tipo === 'somador') {
    const n = b.n || 4;
    const R = M.somar(b.a, b.b, n);
    const clicar = async (sel, i, v) => { for (let c = 0; c < (v ? 1 : 2); c++) await corpo.locator(sel).nth(i).click(); };
    for (let i = 0; i < n - 1; i++) await clicar('button.cel.vem', i, R.vem[i]);
    for (let i = 0; i < n; i++) await clicar('button.cel.soma', i, R.soma[i]);
    if (b.vaiUmSaida !== false) await clicar('button.cel.saida', 0, R.vaiUm);
    await corpo.locator('.acoes .btn.primario').click();
  } else if (b.tipo === 'memoria') {
    const tipo = b.tipo_mem || 'sr';
    const chaves = corpo.locator('.chaves .chave');
    if (tipo === 'sr') {
      for (const m of b.metas) {
        if (m.s === 1 && m.r === 1) { await definir(chaves.nth(0), 1); await definir(chaves.nth(1), 1); }
        else if (m.q === 1) { await definir(chaves.nth(1), 0); await definir(chaves.nth(0), 1); await definir(chaves.nth(0), 0); }
        else { await definir(chaves.nth(0), 0); await definir(chaves.nth(1), 1); await definir(chaves.nth(1), 0); }
      }
    } else if (tipo === 'd') {
      for (const m of b.metas) { await definir(chaves.nth(0), m.q); await corpo.locator('.relogio-btn').click(); }
    } else {
      const n = b.n || 4;
      for (const m of b.metas) {
        if (m.entradasDiferentes) {
          await definir(chaves.nth(n), 0);
          const inv = String(m.q).split('').map(c => (c === '1' ? 0 : 1));
          for (let i = 0; i < n; i++) await definir(chaves.nth(i), inv[i]);
        } else {
          for (let i = 0; i < n; i++) await definir(chaves.nth(i), String(m.q)[i] === '1');
          await definir(chaves.nth(n), 1);
        }
        await corpo.locator('.relogio-btn').click();
      }
    }
  } else if (b.tipo === 'alu') {
    const n = b.n || 4;
    const ent = corpo.locator('.alu-entrada');
    for (const mt of b.metas) {
      const { a, b: bb, op } = mt.sol;
      const ba = M.paraBits(a, n), bb2 = M.paraBits(bb, n);
      for (let i = 0; i < n; i++) await definir(ent.nth(0).locator('.chave').nth(i), ba[i]);
      for (let i = 0; i < n; i++) await definir(ent.nth(1).locator('.chave').nth(i), bb2[i]);
      await corpo.locator(`.alu-op[data-op="${op}"]`).click();
    }
    ok(await corpo.locator('.metas-lista li.feita').count() === b.metas.length, 'ALU: todas as metas cumpridas');
  } else if (b.tipo === 'maquina') {
    if (b.editavel) {
      // primeiro um programa com erro, para exercitar o retorno do montador
      await corpo.locator('.maq-asm').fill('XYZ 3\nLDA 99');
      await corpo.locator('.maq-montar').click();
      ok(await corpo.locator('.maq-erros li').count() === 2, 'montador aponta as linhas com erro');
      // a resposta pronta, sem fazer a conta, bate com a meta mas não passa nos outros casos
      const ult = b.metas[b.metas.length - 1].cond;
      if (ult.saida) {
        const rotulados = b.asm.split('\n').filter(l => /^\w+:\s+DB/.test(l.trim()));
        const pronta = [...ult.saida.flatMap(v => [`LDI ${v}`, 'OUT']), 'HLT', ...rotulados];
        if (!M.montar(pronta.join('\n')).erros.length) {
          await corpo.locator('.maq-asm').fill(pronta.join('\n'));
          await corpo.locator('.maq-montar').click();
          await corpo.locator('.maq-rodar').click();
          ok(/precisa valer para outros|precisa usar o rótulo/.test(await corpo.locator('.maq-msg').innerText()), 'resposta pronta não passa: a bancada testa com outros números');
        }
      }
      await corpo.locator('.maq-asm').fill(b.solucao);
      await corpo.locator('.maq-montar').click();
    }
    const feitas = () => corpo.locator('.metas-lista li.feita').count();
    if (await corpo.locator('.maq-rodar').count()) await corpo.locator('.maq-rodar').click();
    else {
      const btn = corpo.locator((await corpo.locator('.maq-instrucao').count()) ? '.maq-instrucao' : '.maq-fase');
      for (let k = 0; k < 300 && (await feitas()) < b.metas.length; k++) await btn.click();
    }
    ok(await feitas() === b.metas.length, `máquina: ${b.metas.length} metas cumpridas`);
  } else if (['cache', 'entrada', 'pipeline', 'nucleos'].includes(b.tipo)) {
    for (const mt of b.metas) {
      await corpo.locator(`.modos-escolha input[value="${mt.modo}"]`).check();
      await corpo.locator('.modos-rodar').click();
    }
    ok(await corpo.locator('.modos-tabela tbody tr').count() === new Set(b.metas.map(m => m.modo)).size, `${b.tipo}: tabela de comparação com uma linha por rodada`);
  } else if (b.tipo === 'classificar') {
    const itens = corpo.locator('.cl-item');
    for (let i = 0; i < b.itens.length; i++) await itens.nth(i).locator(`input[value="${b.itens[i].certa}"]`).check();
    await corpo.locator('.acoes button').click();
  }
}

async function responder(p, r) {
  if (!r || r.tipo === 'meta') return;
  const bloco = p.locator('.resposta');
  await bloco.waitFor({ state: 'visible', timeout: 4000 });
  if (r.tipo === 'escolha') {
    const certa = r.opcoes.findIndex(o => o.ok);
    const errada = r.opcoes.findIndex(o => !o.ok);
    if (errada >= 0) { await bloco.locator(`.opcao[data-op="${errada}"]`).click(); ok(await p.locator('.retorno-nao').count() > 0, 'escolha errada explica o erro'); }
    await bloco.locator(`.opcao[data-op="${certa}"]`).click();
  } else {
    await bloco.locator('input').fill('?!');
    await bloco.locator('button').click();
    ok(await p.locator('.retorno-aviso').count() > 0, 'resposta inválida avisa sem contar erro');
    await bloco.locator('input').fill(r.tipo === 'texto' ? r.aceitas[0] : String(r.valor));
    await bloco.locator('input').press('Enter');
  }
}

const pe = p => p.locator('.missao-pe .btn');
async function seguir(p) { await pe(p).click(); await p.waitForTimeout(60); }

async function jogarMissao(p, id) {
  const def = DEF[id];
  await p.goto(`${BASE}#/missao/${id}`);
  await p.waitForSelector('.tela-missao .missao-titulo');
  ok(await p.locator('.topo').isHidden(), `${id}: tela focada esconde o topo`);
  ok(await p.locator('.missao-progresso').count() === 1, `${id}: barra de progresso no topo`);
  await seguir(p); // abertura
  await p.waitForSelector('.termos');
  ok((await p.locator('.termo').count()) === def.licao.termos.length, `${id}: lição mostra os termos`);
  await seguir(p); // ideia
  await seguir(p); // exemplo resolvido
  ok(await pe(p).isDisabled(), `${id}: "confira" só segue depois de responder`);
  const cf = def.licao.confira;
  await p.locator(`.missao-palco .opcao[data-op="${cf.opcoes.findIndex(o => o.ok)}"]`).click();
  await seguir(p);
  const etapas = [...def.etapas, def.transferencia];
  for (let i = 0; i < etapas.length; i++) {
    const et = etapas[i];
    ok(await pe(p).isDisabled(), `${id}.${i}: o botão só libera depois de resolver`);
    if (et.previsao) {
      ok(await p.locator('.bancada-bloco').isHidden(), `${id}.${i}: bancada escondida antes da previsão`);
      await p.locator(`.previsao .opcao[data-op="${et.previsao.certa === 0 ? 1 : 0}"]`).click(); // previsão errada de propósito
      await p.locator('.previsao .certeza-3').click();
      await p.locator('.previsao .btn.primario').click();
    }
    if (et.bancada) await cumprirBancada(p, et.bancada);
    await responder(p, et.resposta);
    await p.waitForFunction(() => !document.querySelector('.missao-pe .btn').disabled, null, { timeout: 5000 }).catch(() => {});
    const livre = !(await pe(p).isDisabled());
    ok(livre, `${id}: etapa ${i + 1} resolvida`);
    if (!livre) { console.log((await p.locator('.missao-palco').innerText()).slice(0, 1500)); return false; }
    if (et.previsao) ok(await p.locator('.prev-retorno').count() === 1, `${id}.${i}: retorno da previsão aparece`);
    if (et.regra) ok(await p.locator('.regra').count() >= 1, `${id}.${i}: regra para o diário`);
    ok(/XP/.test(await p.locator('.missao-pe-status').innerText()), `${id}.${i}: +XP no rodapé`);
    await seguir(p);
  }
  await p.waitForSelector('.resultado .missao-titulo');
  if (def.rubrica) ok(/100%/.test(await p.locator('.boletim h2').innerText()) && await p.locator('.boletim li').count() === def.rubrica.length, `${id}: nota do projeto pela rubrica`);
  ok(/Nível|Level/.test(await p.locator('.resultado .missao-titulo').innerText()), `${id}: tela de resultado`);
  return true;
}

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ locale: 'pt-BR', viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  const erros = [], envios = [];
  p.on('pageerror', e => erros.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) erros.push(m.text()); });
  p.on('request', r => { if (/supabase\.co/.test(r.url())) envios.push(r.url()); });

  // primeira visita: a raiz abre o jogo, com a cena do Bison e o cartão da jornada
  await p.goto(BASE);
  await p.waitForSelector('.jornada');
  ok(await p.locator('html').getAttribute('lang') === 'pt-BR', 'idioma inicial PT');
  ok(/Começar a jornada/.test(await p.locator('.jornada').innerText()), 'cartão "Começar a jornada"');
  ok(await p.locator('.cena').count() === 1 && await p.locator('.balao-pixel').count() === 1, 'cena viva com fala do Bison');
  ok(await p.locator('.voltar-cf[href="/code-fauna/"]').count() === 1, 'botão "< Code Fauna" no topo');
  ok(await p.locator('.placar-item').count() === 2, 'placar com sequência e XP');
  ok(await p.locator('.trilha .mundo').count() === 12, 'trilha com os 12 mundos');
  ok(await p.locator('.degrau.trancada').count() === IDS.length - 1, 'só a primeira missão começa liberada');
  ok(await p.locator('.mundo.futuro').count() === 0, 'os 12 mundos estão prontos (nenhum sob a lona)');
  ok(await p.locator('a[href="#/diagnostico"]').count() === 1, 'atalho "Já sei um pouco"');
  ok(await p.locator('a[href^="/code-fauna/privacidade/"]').count() >= 1 && await p.locator('a[href^="/code-fauna/termos/"]').count() >= 1, 'links de privacidade e termos');
  // missão trancada não abre pelo endereço
  await p.goto(`${BASE}#/missao/${IDS[5]}`);
  await p.waitForSelector('.jornada');
  ok(true, 'missão trancada volta para a oficina');

  for (const id of IDS) { console.log('·', id); if (!(await jogarMissao(p, id))) break; }

  const st = await p.evaluate(() => JSON.parse(localStorage.getItem('bison-sys:v1')));
  ok(IDS.every(id => st.missoes[id]?.concluida), 'todas as missões concluídas no progresso');
  ok(Object.values(st.missoes).some(r => Object.values(r.previsoes).some(x => x.conf === 3 && !x.certa)), 'previsões com certeza guardadas');

  await p.goto(BASE);
  await p.waitForSelector('.jornada');
  ok(await p.locator('.degrau.concluida').count() === IDS.length, 'trilha mostra as missões concluídas');
  ok(await p.locator('.conq.ganha').count() >= 5, 'insígnias de mundo e de surpresa ganhas');
  ok(Number(await p.locator('.xp-item b').innerText()) >= IDS.length * 50, 'XP somado no placar');
  ok(/certificado/i.test(await p.locator('.jornada').innerText()), 'cartão leva ao certificado no fim');

  await p.goto(`${BASE}#/diario`);
  await p.waitForSelector('.diario-regra');
  ok(await p.locator('.diario-regra').count() === IDS.length, 'diário com uma regra por missão');
  ok(await p.locator('.calibracao table tbody tr').count() === 3, 'calibração por grau de certeza');

  await p.goto(`${BASE}#/certificado`);
  await p.waitForSelector('.certificado');
  ok(new RegExp(`${IDS.length} missões`).test(await p.locator('.certificado').innerText()), `certificado cita as ${IDS.length} missões`);

  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('bison-sys:v1')); for (const r of Object.values(s.missoes)) r.concluidaEm -= 2 * 86400000; localStorage.setItem('bison-sys:v1', JSON.stringify(s)); });
  await p.goto(`${BASE}#/revisao`);
  await p.reload();
  await p.waitForSelector('.rev-item');
  ok(/Revisão do dia|Daily review/.test(await p.locator('h1').innerText()), 'revisão espaçada abre com perguntas vencidas');

  await p.goto(`${BASE}?lang=en#/`);
  await p.waitForSelector('.trilha');
  ok(/Your trail through the machine/.test(await p.locator('.trilha-tit').innerText()), 'tela em inglês');

  // "Já sei um pouco": acertando tudo, os mundos 01 a 11 ficam liberados (o projeto final do 12 não se pula)
  const dctx = await b.newContext({ locale: 'pt-BR', reducedMotion: 'reduce' });
  const pd = await dctx.newPage();
  pd.on('pageerror', e => erros.push(e.message));
  await pd.goto(`${BASE}#/diagnostico`);
  await pd.waitForSelector('.missao-titulo');
  const { PERGUNTAS } = await import('../js/jogo/diagnostico.js').catch(() => ({ PERGUNTAS: null }));
  await pd.locator('.missao-pe .btn').click();
  // na ordem dos mundos (Object.values poria '10' e '11' antes de '01', por serem chaves numéricas)
  const FILA = PERGUNTAS ? MUNDOS.flatMap(m => PERGUNTAS[m.numero] || []) : [];
  const NPERG = FILA.length || 8;
  ok(NPERG === 22, `diagnóstico com 2 perguntas por mundo, do 01 ao 11 (${NPERG})`);
  for (let k = 0; k < NPERG; k++) {
    await pd.waitForSelector('.missao-palco .opcao');
    const textos = await pd.locator('.missao-palco .opcao').allInnerTexts();
    const q = FILA[k];
    const certa = q ? q.op.findIndex(o => o.ok) : 0;
    ok(textos.length === 4, `diagnóstico: pergunta ${k + 1} com 4 opções`);
    await pd.locator(`.missao-palco .opcao[data-op="${certa}"]`).click();
    await pd.locator('.missao-pe .btn').click();
  }
  await pd.waitForSelector('.resultado');
  const lib = await pd.evaluate(() => JSON.parse(localStorage.getItem('bison-sys:v1')).liberado);
  ok(['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11'].every(m => lib[m]), 'diagnóstico libera os mundos acertados');
  await pd.goto(BASE);
  await pd.waitForSelector('.trilha');
  ok(await pd.locator('.degrau.trancada').count() === 1, 'com o diagnóstico, só o projeto final continua trancado');

  // celular sem rolagem lateral
  const cel = await b.newContext({ viewport: { width: 375, height: 800 }, locale: 'pt-BR', reducedMotion: 'reduce' });
  const pc = await cel.newPage();
  await pc.goto(BASE);
  await pc.waitForSelector('.jornada');
  ok(await pc.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'celular sem rolagem lateral na oficina');
  await pc.goto(`${BASE}#/missao/${IDS[0]}`);
  await pc.waitForSelector('.missao-titulo');
  ok(await pc.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'celular sem rolagem lateral na missão');

  ok(!envios.length, `nada enviado ao Supabase em localhost (${envios.length})`);
  ok(!erros.length, `sem erros no console: ${erros.slice(0, 3).join(' | ')}`);
  await b.close();
  console.log(`${oks} verificações ok, ${falhas} falharam`);
  process.exit(falhas ? 1 : 0);
})();
