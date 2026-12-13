// Bison.sys: entrada do jogo (a raiz do site abre aqui; a ementa fica em /ementa/).
// Telas pelo endereço: #/ (oficina: cena do Bison, placar e trilha), #/missao/<id>, #/diagnostico,
// #/diario, #/revisao, #/certificado.
import { t, tx, L, setLang, getLang } from './i18n.js';
import { h, s, anunciar, limpar, retrato, rico } from './ui.js';
import * as E from './estado.js';
import { abrirMissao } from './motor.js';
import { telaDiagnostico } from './diagnostico.js';
import { nivel, xp, calibracao } from './logica.js';
import { cartaoRevisao, telaRevisao } from './revisao.js';
import { secaoConquistas } from './conquistas.js';
import { iniciarConta, botaoConta } from './conta.js';
import { iniciarMetricas } from './metricas.js';
import { telaCertificado, cursoCompleto } from './certificado.js';
import { som, configurarSom, tocarAmbiente } from './som.js';

const raiz = document.getElementById('app');
const CHAVE_IDIOMA = 'code-fauna-idioma'; // a mesma da ementa e do hub: o idioma acompanha a pessoa
let C = null, encerrarTela = null, avisoTrava = null;

async function carregarConteudo() {
  const base = new URL('../../conteudo/', import.meta.url);
  const j = await (await fetch(new URL('mundos.json', base))).json();
  const ids = j.mundos.flatMap(m => m.missoes);
  const missoes = Object.fromEntries(await Promise.all(ids.map(async id => [id, await (await fetch(new URL(`missoes/${id}.json`, base))).json()])));
  return { mundos: j.mundos, missoes, ordem: ids };
}

function aplicarAjustes() {
  const a = E.estado().ajustes;
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.toggle('texto-maior', !!a.textoMaior);
  document.documentElement.classList.toggle('alto-contraste', !!a.contraste);
  document.documentElement.classList.toggle('sem-movimento', a.animacoes === false || (a.animacoes == null && reduz));
  configurarSom({ ativo: a.som !== false });
}

function idiomaInicial() {
  const url = new URLSearchParams(location.search).get('lang');
  if (url === 'pt' || url === 'en') return url;
  const a = E.estado().ajustes.idioma;
  if (a) return a;
  try { const v = localStorage.getItem(CHAVE_IDIOMA); if (v === 'pt' || v === 'en') return v; } catch { /* sem armazenamento */ }
  return /^pt/i.test(navigator.language || '') ? 'pt' : 'en';
}

function trocarIdioma(l) {
  setLang(l);
  E.ajustar('idioma', l);
  try { localStorage.setItem(CHAVE_IDIOMA, l); } catch { /* sem armazenamento */ }
  montarTopo();
  rota();
}

// ---------- topo ----------
// Níveis da oficina: cada um é uma peça da máquina (600 XP = as 12 missões completas, com os casos novos).
export const NIVEIS = [
  { xp: 0, pt: 'Faísca', en: 'Spark' }, { xp: 50, pt: 'Fio', en: 'Wire' }, { xp: 120, pt: 'Lâmpada', en: 'Lamp' },
  { xp: 220, pt: 'Porta', en: 'Gate' }, { xp: 340, pt: 'Somador', en: 'Adder' }, { xp: 480, pt: 'Registrador', en: 'Register' },
  { xp: 600, pt: 'Processador', en: 'Processor' },
];
const xpTotal = () => Object.values(E.estado().missoes).reduce((n, r) => n + xp(r), 0);
function nivelDe(total) {
  let k = 0;
  NIVEIS.forEach((n, i) => { if (total >= n.xp) k = i; });
  const prox = NIVEIS[k + 1];
  return { k, nome: L(NIVEIS[k].pt, NIVEIS[k].en), prox, falta: prox ? prox.xp - total : 0, pct: prox ? Math.round(((total - NIVEIS[k].xp) / (prox.xp - NIVEIS[k].xp)) * 100) : 100 };
}

function montarTopo() {
  const topo = document.getElementById('topo');
  const seq = E.sequencia(), total = xpTotal();
  limpar(topo).append(h('div', { class: 'envelope topo-linha' },
    h('a', { class: 'voltar-cf', href: '/code-fauna/', 'aria-label': L('Voltar para a Code Fauna', 'Back to Code Fauna') }, h('span', { 'aria-hidden': 'true' }, '<'), h('span', { class: 'vt', 'aria-hidden': 'true' }, ' Code Fauna')),
    h('a', { class: 'marca', href: '#/' }, retrato('bison', 'marca-icone'), h('span', {}, 'Bison', h('b', {}, '.sys'))),
    h('div', { class: 'placar', role: 'group', 'aria-label': L('Seu placar', 'Your score') },
      h('span', { class: `placar-item seq ${seq ? 'on' : ''}`, title: L('Dias seguidos', 'Days in a row') }, h('span', { class: 'ico-fogo', 'aria-hidden': 'true' }), h('b', {}, seq), h('span', { class: 'visualmente-oculto' }, L(` ${seq === 1 ? 'dia seguido' : 'dias seguidos'}`, ` ${seq === 1 ? 'day in a row' : 'days in a row'}`))),
      h('span', { class: 'placar-item xp-item', title: 'XP' }, h('span', { class: 'ico-estrela', 'aria-hidden': 'true' }), h('b', {}, total), h('span', { class: 'visualmente-oculto' }, ' XP'))),
    h('div', { class: 'controles' },
      botaoConta(),
      botaoSom(),
      h('button', { class: 'botao-icone', type: 'button', onclick: abrirAjustes, 'aria-label': t('ajustes'), title: t('ajustes') }, h('span', { class: 'ico-engrenagem', 'aria-hidden': 'true' })),
      h('div', { class: 'idioma', role: 'group', 'aria-label': 'Idioma / Language' },
        ['pt', 'en'].map(l => h('button', { type: 'button', 'aria-pressed': String(getLang() === l), onclick: () => trocarIdioma(l) }, l.toUpperCase()))))));
}
function botaoSom() {
  const ligado = E.estado().ajustes.som !== false;
  const b = h('button', { class: 'botao-icone som-btn', type: 'button', 'aria-pressed': String(ligado), 'aria-label': t('sons'), title: ligado ? t('somLigado') : t('somDesligado') },
    h('span', { 'aria-hidden': 'true', class: `ico-som ${ligado ? '' : 'mudo'}` }));
  b.addEventListener('click', () => {
    const novo = E.estado().ajustes.som === false;
    E.ajustar('som', novo);
    aplicarAjustes();
    if (novo) som.acerto();
    tocarAmbiente(novo && E.estado().ajustes.ambiente);
    b.setAttribute('aria-pressed', String(novo));
    b.title = novo ? t('somLigado') : t('somDesligado');
    b.firstChild.classList.toggle('mudo', !novo);
    anunciar(novo ? t('somLigado') : t('somDesligado'));
  });
  return b;
}
function abrirAjustes() {
  const a = E.estado().ajustes;
  const voltar = document.activeElement;
  const caixa = (rotulo, valor, aoMudar) => h('label', { class: 'ajuste' },
    h('input', { type: 'checkbox', checked: valor, onchange: e => { aoMudar(e.target.checked); aplicarAjustes(); } }), h('span', {}, rotulo));
  let confirmar = false;
  const apagar = h('button', { class: 'btn perigo mini', type: 'button', onclick: () => {
    if (!confirmar) { confirmar = true; apagar.textContent = t('apagarQ'); return; }
    E.limparProgresso(); anunciar(t('apagado')); fechar(); rota();
  } }, t('apagarProgresso'));
  const fechar = () => { dlg.close(); dlg.remove(); voltar?.focus?.(); };
  const dlg = h('dialog', { class: 'ajustes', 'aria-labelledby': 'aj-t' },
    h('div', { class: 'aj-cab' }, h('h2', { id: 'aj-t' }, t('ajustes')), h('button', { class: 'botao-icone', type: 'button', 'aria-label': t('fechar'), onclick: () => fechar() }, '✕')),
    caixa(t('textoMaior'), !!a.textoMaior, v => E.ajustar('textoMaior', v)),
    caixa(t('contraste'), !!a.contraste, v => E.ajustar('contraste', v)),
    caixa(t('animacoes'), !document.documentElement.classList.contains('sem-movimento'), v => E.ajustar('animacoes', v)),
    caixa(t('sons'), a.som !== false, v => { E.ajustar('som', v); configurarSom({ ativo: v }); montarTopo(); }),
    caixa(t('ambiente'), !!a.ambiente, v => { E.ajustar('ambiente', v); tocarAmbiente(v && a.som !== false); }),
    caixa(L('Métricas anônimas', 'Anonymous metrics'), a.metricas !== false, v => E.ajustar('metricas', v)),
    h('p', { class: 'small aj-nota' }, L('Contam, sem nome nem conta, em que etapa as pessoas param e que erro mais confunde, para melhorar as missões. Nada do que você digita é enviado. Com “Não rastrear” ligado no navegador, nada sai.', 'They count, with no name or account, where people stop and which mistake confuses most, to improve the missions. Nothing you type is sent. With “Do Not Track” on in your browser, nothing is sent.')),
    h('hr'), apagar);
  dlg.addEventListener('cancel', e => { e.preventDefault(); fechar(); });
  document.body.append(dlg);
  dlg.showModal();
}

// ---------- trancas: missões em ordem; "Já sei um pouco" libera mundos inteiros ----------
const mundoDe = id => C.missoes[id].mundo;
function liberada(id) {
  const st = E.estado(), i = C.ordem.indexOf(id);
  if (i <= 0 || st.missoes[id]) return true;
  const ant = C.ordem[i - 1];
  if (st.missoes[ant]?.concluida) return true;
  const lib = st.liberado || {};
  return !!(lib[mundoDe(id)] || lib[mundoDe(ant)]);
}
const proximaMissao = () => C.ordem.find(id => !E.estado().missoes[id]?.concluida && liberada(id)) || null;

function statusMissao(id) {
  const r = E.estado().missoes[id];
  const total = C.missoes[id].etapas.length;
  if (r?.concluida) return { classe: 'concluida', texto: `${t('concluida')} · ${t(`nivel${nivel(r, total) || 1}`)}` };
  if (!liberada(id)) return { classe: 'trancada', texto: L('Trancada: conclua a anterior', 'Locked: finish the previous one') };
  if (r && (r.passo > 0 || Object.keys(r.etapas || {}).length)) return { classe: 'andamento', texto: t('emAndamento') };
  return { classe: 'nova', texto: t('nova') };
}

// ---------- cena da oficina (pixel art viva) ----------
// A Sílex-8 no fundo, com quatro módulos (mundos 01 a 04) que acendem conforme a pessoa conclui;
// os módulos 05 a 12 ficam cobertos por lona. O Bison respira e pisca; LEDs e o fio pulsam.
function cenaOficina() {
  const st = E.estado();
  const svg = s('svg', { viewBox: '0 0 320 150', class: 'cena', 'aria-hidden': 'true', 'shape-rendering': 'crispEdges', preserveAspectRatio: 'xMidYMid meet' });
  for (let y = 0; y < 104; y += 8) for (let x = (y / 8) % 2 ? -8 : 0; x < 320; x += 16) svg.append(s('rect', { x: x + 0.5, y: y + 0.5, width: 15, height: 7, class: 'pedra' }));
  svg.append(s('rect', { x: 0, y: 104, width: 320, height: 46, class: 'chao' }));
  for (let x = 0; x < 320; x += 24) svg.append(s('rect', { x, y: 104, width: 1, height: 46, class: 'tabua' }));
  // janela com lua
  svg.append(s('rect', { x: 24, y: 14, width: 34, height: 28, class: 'janela' }), s('rect', { x: 40, y: 14, width: 2, height: 28, class: 'caixilho' }), s('rect', { x: 24, y: 27, width: 34, height: 2, class: 'caixilho' }), s('rect', { x: 46, y: 18, width: 6, height: 6, class: 'lua' }));
  // lâmpada pendurada
  svg.append(s('rect', { x: 160, y: 0, width: 1, height: 14, class: 'fio-teto' }), s('rect', { x: 157, y: 14, width: 7, height: 6, class: 'lampada-teto' }), s('rect', { x: 150, y: 20, width: 21, height: 3, class: 'luz-teto' }));
  // a máquina
  const g = s('g', { transform: 'translate(120 30)' });
  g.append(s('rect', { x: 0, y: 0, width: 180, height: 74, class: 'maq' }), s('rect', { x: 3, y: 3, width: 174, height: 6, class: 'maq-topo' }));
  for (let k = 0; k < 12; k++) {
    const x = 6 + (k % 6) * 29, y = 13 + Math.floor(k / 6) * 30;
    const m = C.mundos[k];
    const ids = m?.missoes || [];
    const feitos = ids.filter(id => st.missoes[id]?.concluida).length;
    const pronto = ids.length && feitos === ids.length;
    if (!ids.length) { g.append(s('rect', { x, y, width: 26, height: 26, class: 'lona' }), s('rect', { x: x + 2, y: y + 6, width: 22, height: 1, class: 'lona-dobra' }), s('rect', { x: x + 4, y: y + 16, width: 18, height: 1, class: 'lona-dobra' })); continue; }
    g.append(s('rect', { x, y, width: 26, height: 26, class: `modulo ${pronto ? 'on' : feitos ? 'meio' : ''}` }));
    g.append(s('use', { href: `img/glifos.svg#g${m.numero}`, x: x + 7, y: y + 3, width: 12, height: 12, class: 'modulo-glifo' }));
    ids.forEach((id, j) => g.append(s('rect', { x: x + 4 + j * 7, y: y + 19, width: 4, height: 3, class: `led ${st.missoes[id]?.concluida ? 'on' : ''}`, style: `animation-delay:${(k * 3 + j) * 0.37}s` })));
  }
  svg.append(g);
  // bancada e Bison
  svg.append(s('rect', { x: 8, y: 96, width: 104, height: 6, class: 'bancada-tampo' }), s('rect', { x: 14, y: 102, width: 5, height: 30, class: 'bancada-pe' }), s('rect', { x: 100, y: 102, width: 5, height: 30, class: 'bancada-pe' }));
  svg.append(s('rect', { x: 70, y: 86, width: 14, height: 10, class: 'ferramenta' }), s('rect', { x: 73, y: 89, width: 3, height: 3, class: 'led on' }), s('rect', { x: 78, y: 89, width: 3, height: 3, class: 'led' }));
  // fio da bancada até a máquina, com pulso
  svg.append(s('rect', { x: 84, y: 92, width: 36, height: 2, class: 'cabo' }), s('rect', { x: 84, y: 92, width: 6, height: 2, class: 'cabo-pulso' }));
  svg.append(s('g', { class: 'bison-vivo' }, s('use', { href: 'img/pixel.svg#bison', x: 12, y: 60, width: 56, height: 38.5 })));
  return svg;
}

// ---------- oficina (tela inicial) ----------
function telaInicio() {
  const st = E.estado();
  const trava = avisoTrava && C.missoes[avisoTrava] ? avisoTrava : null;
  avisoTrava = null;
  const total = xpTotal(), nv = nivelDe(total), seq = E.sequencia();
  const comecou = Object.values(st.missoes).some(r => r.concluida || r.passo > 0 || Object.keys(r.etapas || {}).length);
  const prox = proximaMissao();
  const emAndamento = st.ultima && C.missoes[st.ultima] && !st.missoes[st.ultima]?.concluida && liberada(st.ultima) ? st.ultima : null;
  const alvo = emAndamento || prox;
  const idxAlvo = alvo ? C.ordem.indexOf(alvo) + 1 : 0;
  const completo = cursoCompleto(C);

  const falaBison = !comecou
    ? L('Oi! Esta é a Sílex-8, uma máquina desmontada. Vamos religá-la juntos, peça por peça? A primeira é só um painel de lâmpadas. Não precisa saber nada antes.', 'Hi! This is the Sílex-8, a machine in pieces. Shall we switch it back on together, part by part? The first part is just a panel of lamps. You don\'t need to know anything beforehand.')
    : completo ? L('Os quatro primeiros módulos estão acesos! A máquina já conta, decide, soma e lembra. Os próximos mundos chegam em breve.', 'The first four modules are lit! The machine can already count, decide, add and remember. The next worlds are coming soon.')
    : seq > 1 ? L(`${seq} dias seguidos na oficina! A Sílex-8 agradece.`, `${seq} days in a row at the workshop! The Sílex-8 thanks you.`)
    : L('Que bom ver você de volta. A bancada está do jeito que você deixou.', 'Good to see you back. The bench is just as you left it.');

  const cartao = alvo
    ? h('a', { class: 'jornada', href: `#/missao/${alvo}` },
        h('span', { class: 'jornada-tag' }, !comecou ? L('Primeira missão', 'First mission') : emAndamento ? t('continuarDeOnde') : L('Próxima missão', 'Next mission')),
        h('span', { class: 'jornada-tit' }, tx(C.missoes[alvo].titulo)),
        h('span', { class: 'jornada-sub' }, `${t('mundo', { n: C.missoes[alvo].mundo })} · ${tx(C.mundos.find(m => m.numero === C.missoes[alvo].mundo).tema)} · ${L('missão', 'mission')} ${idxAlvo}/${C.ordem.length}`),
        h('span', { class: 'btn primario grande jornada-btn' }, !comecou ? L('Começar a jornada', 'Start the journey') : L('Continuar', 'Continue'), h('span', { 'aria-hidden': 'true' }, ' ▸')))
    : h('a', { class: 'jornada', href: '#/certificado' },
        h('span', { class: 'jornada-tag' }, L('Tudo pronto', 'All done')),
        h('span', { class: 'jornada-tit' }, L('Você religou os quatro módulos!', 'You switched on all four modules!')),
        h('span', { class: 'btn primario grande jornada-btn' }, L('Ver o certificado', 'See the certificate')));

  limpar(raiz).append(h('div', { class: 'inicio' },
    h('section', { class: 'heroi' },
      cenaOficina(),
      h('div', { class: 'heroi-fala envelope' }, h('div', { class: 'balao-pixel' }, h('p', { class: 'fala-quem' }, 'Bison'), h('p', {}, falaBison)))),
    h('div', { class: 'envelope inicio-corpo' },
      h('h1', { class: 'visualmente-oculto', tabindex: '-1' }, L('Bison.sys: a oficina', 'Bison.sys: the workshop')),
      trava ? h('div', { class: 'retorno retorno-aviso aviso-trava', role: 'status' },
        h('p', { class: 'retorno-titulo' }, L(`“${tx(C.missoes[trava].titulo)}” ainda está trancada`, `“${tx(C.missoes[trava].titulo)}” is still locked`)),
        h('p', {}, L(`Ela fica no Mundo ${C.missoes[trava].mundo}, e as missões abrem em ordem. Se você já conhece o começo, faça o teste rápido e pule direto.`, `It's in World ${C.missoes[trava].mundo}, and missions open in order. If you already know the basics, take the quick test and skip ahead.`)),
        h('div', { class: 'acoes esq' }, h('a', { class: 'btn primario', href: '#/diagnostico' }, L('Já sei um pouco: fazer o teste', 'I know a bit: take the test')))) : null,
      h('div', { class: 'painel-inicio' },
        cartao,
        h('section', { class: 'nivel-cartao', 'aria-labelledby': 'nv-t' },
          h('p', { class: 'sobre', id: 'nv-t' }, L('Seu nível', 'Your level')),
          h('p', { class: 'nivel-nome' }, h('span', { class: 'nivel-num' }, nv.k + 1), nv.nome),
          h('div', { class: 'xp-barra', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(nv.pct), 'aria-label': L('Progresso até o próximo nível', 'Progress to the next level') }, h('span', { style: `width:${nv.pct}%` })),
          h('p', { class: 'small' }, nv.prox ? L(`${total} XP · faltam ${nv.falta} para ${nv.prox.pt}`, `${total} XP · ${nv.falta} to ${nv.prox.en}`) : L(`${total} XP · nível máximo`, `${total} XP · top level`)),
          h('p', { class: 'small seq-linha' }, h('span', { class: 'ico-fogo', 'aria-hidden': 'true' }), seq ? L(` ${seq} ${seq === 1 ? 'dia seguido' : 'dias seguidos'}`, ` ${seq} ${seq === 1 ? 'day in a row' : 'days in a row'}`) : L(' Jogue hoje para começar uma sequência', ' Play today to start a streak')))),
      !comecou ? h('a', { class: 'ja-sei', href: '#/diagnostico' }, retrato('quartzo'),
        h('span', {}, h('b', {}, L('Já sei um pouco', 'I know a bit')), h('span', {}, L('Faça um teste rápido e pule o que já domina.', 'Take a quick test and skip what you already know.')))) : null,
      comecou ? cartaoRevisao(C) : null,
      trilha(),
      h('div', { class: 'atalhos' },
        h('a', { class: 'atalho', href: '#/diario' }, h('span', { class: 'ico-livro', 'aria-hidden': 'true' }), h('span', {}, h('b', {}, t('diario')), h('span', {}, L('As regras que você já descobriu', 'The rules you have found')))),
        h('a', { class: 'atalho', href: 'ementa/' }, h('span', { class: 'ico-mapa', 'aria-hidden': 'true' }), h('span', {}, h('b', {}, L('Ementa', 'Syllabus')), h('span', {}, L('Os 12 mundos, para quem ensina e quem aprende', 'The 12 worlds, for teachers and learners'))))),
      secaoConquistas(C, st),
      h('footer', { class: 'rodape-jogo' }, h('p', {}, t('rodape'), ' ', h('a', { href: 'ementa/' }, L('Ementa completa', 'Full syllabus')), ' · ',
        h('a', { href: '/code-fauna/privacidade/' + L('', '#en') }, L('Privacidade', 'Privacy')), ' · ',
        h('a', { href: '/code-fauna/termos/' + L('', '#en') }, L('Termos de uso', 'Terms of use')), ' · ',
        h('a', { href: 'https://github.com/YUCAVALCANTE/bison-sys' }, L('Código no GitHub', 'Code on GitHub')))))));
}

// Trilha: todos os 12 mundos, com as missões como degraus. Mundos 05 a 12 aparecem trancados, com as missões planejadas.
function trilha() {
  const st = E.estado();
  const alvo = proximaMissao();
  const atos = [L('Ato I · Do bit à decisão', 'Act I · From bit to decision'), L('Ato II · A máquina pensa', 'Act II · The machine thinks'), L('Ato III · A máquina fala com o mundo', 'Act III · The machine talks to the world'), L('Ato IV · A máquina inteira', 'Act IV · The whole machine')];
  let atoAtual = 0, n = 0;
  const itens = [];
  C.mundos.forEach(m => {
    if (m.ato !== atoAtual) { atoAtual = m.ato; itens.push(h('li', { class: 'ato' }, h('h2', {}, atos[m.ato - 1] || ''))); }
    const pronto = m.missoes.length > 0;
    const feitos = m.missoes.filter(id => st.missoes[id]?.concluida).length;
    const lib = st.liberado?.[m.numero];
    const cab = h('div', { class: 'mundo-cab' },
      h('span', { class: 'mundo-glifo' }, s('svg', { viewBox: '0 0 12 12', 'aria-hidden': 'true', 'shape-rendering': 'crispEdges' }, s('use', { href: `img/glifos.svg#g${m.numero}` }))),
      h('div', {}, h('h3', {}, h('span', { class: 'mundo-n' }, t('mundo', { n: m.numero })), ' ', h('span', { lang: 'en' }, m.nome), ' · ', tx(m.tema)),
        h('p', { class: 'mundo-resumo' }, tx(m.resumo)),
        h('p', { class: 'mundo-prog' }, pronto ? L(`${feitos} de ${m.missoes.length} missões`, `${feitos} of ${m.missoes.length} missions`) + (lib && feitos < m.missoes.length ? L(' · liberado pelo teste', ' · unlocked by the test') : '') : h('span', { class: 'selo-breve' }, t('emBreve')))));
    const degraus = pronto
      ? m.missoes.map(id => {
          n++;
          const sm = statusMissao(id);
          const aqui = id === alvo;
          const conteudo = [h('span', { class: 'degrau-no', 'aria-hidden': 'true' }, sm.classe === 'concluida' ? '★' : sm.classe === 'trancada' ? '' : n),
            h('span', { class: 'degrau-txt' }, h('b', {}, tx(C.missoes[id].titulo)), h('span', {}, sm.texto)),
            aqui ? h('span', { class: 'degrau-aqui', 'aria-hidden': 'true' }, retrato('bison')) : null];
          return h('li', { class: `degrau ${sm.classe} ${aqui ? 'aqui' : ''}` }, sm.classe === 'trancada'
            ? h('span', { class: 'degrau-link', 'aria-disabled': 'true' }, ...conteudo, h('span', { class: 'visualmente-oculto' }, L(' (trancada)', ' (locked)')))
            : h('a', { class: 'degrau-link', href: `#/missao/${id}`, 'aria-current': aqui ? 'step' : null }, ...conteudo));
        })
      : null;
    const lista = pronto ? h('ol', { class: 'degraus' }, degraus)
      : h('div', { class: 'planejadas' }, h('p', { class: 'small' }, L('Missões planejadas:', 'Planned missions:')), h('ul', {}, (m.planejadas || []).map(p => h('li', {}, tx(p)))));
    itens.push(h('li', { class: `mundo ${pronto ? '' : 'futuro'} ${pronto && feitos === m.missoes.length ? 'completo' : ''}`, id: `mundo-${m.numero}` }, cab, lista));
  });
  return h('section', { class: 'trilha', 'aria-labelledby': 'trilha-t' },
    h('h2', { id: 'trilha-t', class: 'trilha-tit' }, L('Sua trilha pela máquina', 'Your trail through the machine')),
    h('ol', { class: 'trilha-lista' }, itens));
}

// Diário da oficina: as regras de cada missão concluída e a calibração das previsões
function telaDiario() {
  const st = E.estado();
  const prevs = Object.values(st.missoes).flatMap(r => Object.values(r.previsoes || {})).filter(p => p && typeof p === 'object');
  const cal = calibracao(prevs);
  const nomes = [t('certeza1'), t('certeza2'), t('certeza3')];
  let leitura = L('Faça previsões nas missões: aqui aparece o quanto a sua certeza combina com os acertos.', 'Make predictions in the missions: this is where you see how well your confidence matches your hits.');
  const [n1, , n3] = cal.niveis;
  if (cal.total >= 4) {
    const taxa = n => n.total ? n.certas / n.total : null;
    if (n3.total >= 2 && taxa(n3) < 0.6) leitura = L('Quando você diz “tenho certeza”, ainda erra bastante. Normal: a máquina segue regras exatas, e a intuição costuma pular casos. Antes de cravar, teste de cabeça uma linha diferente.', 'When you say “I\'m sure”, you still miss quite often. That\'s normal: the machine follows exact rules, and intuition tends to skip cases. Before committing, try a different row in your head.');
    else if (n3.total >= 2 && n1.total >= 1 && taxa(n3) > taxa(n1)) leitura = L('Sua certeza está bem calibrada: você acerta mais quando diz que tem certeza. É assim que trabalha quem projeta máquinas.', 'Your confidence is well calibrated: you get more right when you say you\'re sure. That\'s how machine designers work.');
    else leitura = L('Ainda poucas previsões para dizer muito. Continue registrando a sua certeza com honestidade.', 'Still too few predictions to say much. Keep recording your confidence honestly.');
  }
  const blocosRegras = C.mundos.map(m => h('section', { class: 'diario-mundo' },
    h('h2', {}, `${t('mundo', { n: m.numero })} · `, h('span', { lang: 'en' }, m.nome)),
    m.missoes.map(id => {
      const def = C.missoes[id], r = st.missoes[id];
      const regras = [...def.etapas, def.transferencia].map((et, i) => (r?.etapas?.[i] || (et === def.transferencia && r?.transf)) && et.regra ? et.regra : null).filter(Boolean);
      return h('div', { class: `pagina-diario ${r?.concluida ? '' : 'vazia'}` },
        h('h3', {}, tx(def.titulo)),
        r?.concluida && def.diario ? rico(def.diario, 'p', { class: 'diario-regra' }) : h('p', { class: 'small' }, L('Página em branco: conclua a missão para escrever aqui.', 'Blank page: complete the mission to write here.')),
        regras.length ? h('ul', { class: 'diario-notas' }, regras.map(rg => rico(rg, 'li'))) : null);
    })));
  limpar(raiz).append(h('article', { class: 'diario envelope' },
    h('a', { class: 'voltar', href: '#/' }, '← ', t('voltarMapa')),
    h('p', { class: 'sobre' }, 'Bison.sys'),
    h('h1', { tabindex: '-1' }, t('diario')),
    h('p', { class: 'lead' }, L('O que você descobriu na oficina, com as palavras certas. Volte aqui antes de uma missão nova.', 'What you found in the workshop, in the right words. Come back here before a new mission.')),
    h('section', { class: 'cartao calibracao', 'aria-labelledby': 'cal-t' },
      h('h2', { id: 'cal-t' }, L('Suas previsões', 'Your predictions')),
      h('table', { class: 'tab-dados tab-mini' },
        h('caption', {}, L('Acertos por grau de certeza', 'Hits by level of confidence')),
        h('thead', {}, h('tr', {}, [L('Certeza', 'Confidence'), L('Previsões', 'Predictions'), L('Certas', 'Right')].map(c => h('th', { scope: 'col' }, c)), h('th', { scope: 'col' }, h('span', { class: 'visualmente-oculto' }, L('Proporção de acertos', 'Share right'))))),
        h('tbody', {}, cal.niveis.map((n, k) => h('tr', {}, h('th', { scope: 'row' }, nomes[k]), h('td', { class: 'num' }, n.total), h('td', { class: 'num' }, n.certas),
          h('td', {}, n.total ? h('progress', { max: n.total, value: n.certas, 'aria-label': L(`${n.certas} de ${n.total}`, `${n.certas} of ${n.total}`) }) : '—'))))),
      h('p', {}, leitura),
      cal.surpresas ? h('p', { class: 'small' }, L(`Surpresas que ensinaram (tinha certeza e não era): ${cal.surpresas}.`, `Surprises that taught you (sure, but it wasn't so): ${cal.surpresas}.`)) : null),
    ...blocosRegras));
}

// ---------- rotas ----------
function rota() {
  encerrarTela?.(); encerrarTela = null;
  const [, tela, id] = (location.hash || '').match(/^#\/([\w-]+)(?:\/([\w-]+))?/) || [];
  document.title = t('titulo');
  if ((tela === 'missao' || tela === 'licao') && C.missoes[id]) {
    if (!liberada(id)) { avisoTrava = id; location.replace('#/'); return; }
    if (tela === 'licao') { location.replace(`#/missao/${id}`); return; }
    document.title = `${tx(C.missoes[id].titulo)} · Bison.sys`;
    const k = C.ordem.indexOf(id), prox = C.ordem[k + 1];
    encerrarTela = abrirMissao(C, id, raiz, {
      numero: k + 1, total: C.ordem.length,
      aoSair: () => { location.hash = '#/'; },
      aoProxima: prox ? () => { location.hash = `#/missao/${prox}`; } : null,
    });
  } else if (tela === 'diagnostico') {
    document.title = `${L('Já sei um pouco', 'I know a bit')} · Bison.sys`;
    encerrarTela = telaDiagnostico(C, raiz, {});
  } else if (tela === 'certificado') {
    document.title = `${L('Certificado', 'Certificate')} · Bison.sys`;
    telaCertificado(C, raiz);
  } else if (tela === 'revisao') {
    document.title = `${L('Revisão', 'Review')} · Bison.sys`;
    encerrarTela = telaRevisao(C, raiz);
  } else if (tela === 'diario') {
    document.title = `${t('diario')} · Bison.sys`;
    telaDiario();
  } else telaInicio();
  if (!document.body.classList.contains('em-missao')) montarTopo();
  const h1 = raiz.querySelector('h1');
  if (h1) h1.focus({ preventScroll: true });
  scrollTo(0, 0);
}

async function iniciar() {
  E.carregar();
  setLang(idiomaInicial());
  aplicarAjustes();
  montarTopo();
  try { C = await carregarConteudo(); }
  catch { limpar(raiz).append(h('div', { class: 'envelope erro-carregar' }, h('h1', {}, L('Ops!', 'Oops!')), h('p', {}, t('erroCarregar')), h('button', { class: 'btn primario', type: 'button', onclick: () => location.reload() }, L('Tentar de novo', 'Try again')))); return; }
  addEventListener('hashchange', rota);
  rota();
  iniciarMetricas();
  addEventListener('pointerdown', () => tocarAmbiente(E.estado().ajustes.ambiente && E.estado().ajustes.som !== false), { once: true });
  iniciarConta(() => {
    const tela = (location.hash.match(/^#\/([\w-]+)/) || [])[1];
    if (tela !== 'missao' && tela !== 'revisao' && tela !== 'diagnostico') rota();
  });
}
iniciar();
