// Bison.sys: entrada do jogo (a raiz do site abre aqui; a ementa fica em /ementa/).
// Telas pelo endereço: #/ (oficina: cena do Bison, placar e trilha), #/missao/<id>, #/diagnostico,
// #/diario, #/revisao, #/certificado.
import './cuidados.js';
import { pintarEntrada } from './cenario.js';
import { t, tx, L, setLang, getLang } from './i18n.js';
import { h, s, anunciar, limpar, retrato, rico, cliqueSeparado } from './ui.js';
import * as E from './estado.js';
import { abrirMissao } from './motor.js';
import { telaDiagnostico } from './diagnostico.js';
import { nivel, xp, calibracao } from './logica.js';
import { cartaoRevisao, telaRevisao } from './revisao.js';
import { secaoConquistas } from './conquistas.js';
import { iniciarConta, botaoConta, usuario, telaDeConsulta } from './conta.js';
import { iniciarMetricas } from './metricas.js';
import { telaCertificado, cursoCompleto } from './certificado.js';
import { som, configurarSom, tocarAmbiente } from './som.js';
import { vozDoBicho, ligarVoz, vozLigada } from './voz.js';
import { andarNoMapa } from './caminho.js';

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

// clicar no bicho, em qualquer tela, faz ele falar
document.addEventListener('click', e => { if (e.target.closest?.('.retrato-bison, .resultado-bison, .cena')) vozDoBicho(); });
function aplicarAjustes() {
  const a = E.estado().ajustes;
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  ligarVoz(a.somBicho ?? a.som !== false); // quem já jogava sem som continua sem som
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
// Níveis da oficina: cada um é uma peça da máquina, na ordem em que ela é religada
// (1750 XP = as 35 missões completas, cada uma valendo 50 com o caso novo).
export const NIVEIS = [
  { xp: 0, pt: 'Faísca', en: 'Spark' }, { xp: 50, pt: 'Fio', en: 'Wire' }, { xp: 150, pt: 'Lâmpada', en: 'Lamp' },
  { xp: 300, pt: 'Porta', en: 'Gate' }, { xp: 450, pt: 'Somador', en: 'Adder' }, { xp: 600, pt: 'Registrador', en: 'Register' },
  { xp: 800, pt: 'ALU', en: 'ALU' }, { xp: 1050, pt: 'Processador', en: 'Processor' }, { xp: 1350, pt: 'Computador', en: 'Computer' },
  { xp: 1750, pt: 'Técnico da Sílex-8', en: 'Sílex-8 Technician' },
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
  const algum = () => E.estado().ajustes.som !== false || vozLigada(); // este botão cala tudo; na roda dentada cada som tem o seu
  const ligado = algum();
  const b = h('button', { class: 'botao-icone som-btn', type: 'button', 'aria-pressed': String(ligado), 'aria-label': t('sons'), title: ligado ? t('somLigado') : t('somDesligado') },
    h('span', { 'aria-hidden': 'true', class: `ico-som ${ligado ? '' : 'mudo'}` }));
  b.addEventListener('click', () => {
    const novo = !algum();
    E.ajustar('som', novo); E.ajustar('somBicho', novo);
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
  let confirmar = false; const separado = cliqueSeparado();
  const apagar = h('button', { class: 'btn perigo mini', type: 'button', onclick: e => {
    if (!separado(e)) return;
    if (!confirmar) { confirmar = true; apagar.textContent = t('apagarQ'); return; }
    E.limparProgresso(usuario()?.id); anunciar(t('apagado')); fechar(); rota();
  } }, usuario() ? L('Apagar meu progresso neste aparelho e na conta', 'Delete my progress on this device and in the account') : t('apagarProgresso'));
  const fechar = () => { dlg.close(); dlg.remove(); voltar?.focus?.(); };
  const dlg = h('dialog', { class: 'ajustes', 'aria-labelledby': 'aj-t' },
    h('div', { class: 'aj-cab' }, h('h2', { id: 'aj-t' }, t('ajustes')), h('button', { class: 'botao-icone', type: 'button', 'aria-label': t('fechar'), onclick: () => fechar() }, '✕')),
    caixa(t('textoMaior'), !!a.textoMaior, v => E.ajustar('textoMaior', v)),
    caixa(t('contraste'), !!a.contraste, v => E.ajustar('contraste', v)),
    caixa(t('animacoes'), !document.documentElement.classList.contains('sem-movimento'), v => E.ajustar('animacoes', v)),
    caixa(L('Sons do jogo', 'Game sounds'), a.som !== false, v => { E.ajustar('somBicho', vozLigada()); E.ajustar('som', v); configurarSom({ ativo: v }); montarTopo(); }),
    caixa(L('Som do bicho', 'Animal sounds'), vozLigada(), v => { E.ajustar('somBicho', v); ligarVoz(v); vozDoBicho(); montarTopo(); }),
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

// ---------- cena da oficina ----------
// A Sílex-8 em pé na oficina, com os 12 módulos (um por mundo) que acendem conforme a pessoa conclui, e o bisão
// diante dela. A pintura fica em cenario.js; aqui se escolhe o enquadramento e o tamanho inteiro do pixel.
function cenaOficina() {
  const st = E.estado();
  const mundos = C.mundos.map(m => m.missoes.length ? m.missoes.filter(id => st.missoes[id]?.concluida).length / m.missoes.length : 0);
  const tela = h('canvas', { class: 'cena', 'aria-hidden': 'true' });
  let antes = '';
  const pintar = () => {
    const v = document.documentElement.clientWidth, estreito = v < 760, px = estreito ? Math.min(3, v / 208) : v >= 1720 ? 3 : v >= 1280 ? 2 : v / 640;
    const chave = `${estreito}|${v}`; if (chave === antes) return; antes = chave;
    pintarEntrada(tela, mundos, estreito, v / px);
    tela.style.width = `${tela.width * px}px`; tela.style.height = `${tela.height * px}px`;
    tela.parentElement?.style.setProperty('--px', `${px}px`);
  };
  pintar();
  // a pintura acompanha a largura da janela e se despede junto com a tela
  const aoMudar = () => { if (tela.isConnected) pintar(); else removeEventListener('resize', aoMudar); };
  addEventListener('resize', aoMudar);
  requestAnimationFrame(() => { antes = ''; if (tela.isConnected) pintar(); });
  return tela;
}

// ---------- medidor da oficina: o nível é um mostrador analógico em pixel, a sequência é uma pilha carregando ----------
function medidor(total, nv, seq) {
  const C0 = { x: 50, y: 50 }, R = 38;
  const dial = s('svg', { viewBox: '0 0 100 58', class: 'mostrador', 'aria-hidden': 'true', 'shape-rendering': 'crispEdges' });
  dial.append(s('rect', { x: 4, y: 4, width: 92, height: 50, class: 'mostrador-fundo' }));
  const N = NIVEIS.length - 1, frac = Math.min(1, (nv.k + (nv.prox ? nv.pct / 100 : 0)) / N);
  for (let i = 0; i <= 30; i++) {
    const a = Math.PI * (1 - i / 30), maior = NIVEIS.some((_, k) => Math.round(k / N * 30) === i);
    const tam = maior ? 4 : 2, r = maior ? R - 1 : R;
    dial.append(s('rect', { x: Math.round(C0.x + Math.cos(a) * r - tam / 2), y: Math.round(C0.y - Math.sin(a) * r - tam / 2), width: tam, height: tam,
      class: `marca-m ${i / 30 <= frac ? 'on' : ''} ${maior ? 'maior' : ''}` }));
  }
  NIVEIS.forEach((n, k) => {
    const a = Math.PI * (1 - k / N);
    const t = s('text', { x: Math.round(C0.x + Math.cos(a) * (R - 9)), y: Math.round(C0.y - Math.sin(a) * (R - 9)) + 2 + (k === 0 || k === N ? -5 : k === 1 || k === N - 1 ? -6 : 0), class: `marca-n ${k <= nv.k ? 'on' : ''}`, 'text-anchor': 'middle' });
    t.textContent = k + 1;
    dial.append(t);
  });
  const ponteiro = s('g', { class: 'ponteiro' }, s('rect', { x: 50, y: 49, width: 31, height: 2, class: 'ponteiro-haste' }), s('rect', { x: 78, y: 48, width: 4, height: 4, class: 'ponteiro-ponta' }));
  ponteiro.style.setProperty('--ang', `${-180 * (1 - frac)}deg`);
  dial.append(ponteiro, s('rect', { x: 46, y: 46, width: 8, height: 8, class: 'eixo' }), s('rect', { x: 48, y: 48, width: 4, height: 4, class: 'eixo-brilho' }));
  const cel = Math.min(seq, 7);
  return h('section', { class: 'nivel-cartao placa', 'aria-labelledby': 'nv-t' },
    h('p', { class: 'sobre', id: 'nv-t' }, L('Seu nível', 'Your level')),
    dial,
    h('div', { class: 'visor' },
      h('p', { class: 'nivel-nome' }, h('span', { class: 'nivel-num' }, nv.k + 1), nv.nome),
      h('div', { class: 'xp-barra', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(nv.pct), 'aria-label': L('Progresso até o próximo nível', 'Progress to the next level') }, h('span', { style: `width:${nv.pct}%` })),
      h('p', { class: 'visor-xp' }, nv.prox ? L(`${total} XP · faltam ${nv.falta} para ${nv.prox.pt}`, `${total} XP · ${nv.falta} to ${nv.prox.en}`) : L(`${total} XP · nível máximo`, `${total} XP · top level`))),
    h('div', { class: 'pilha-linha' },
      h('span', { class: `pilha ${seq ? 'carregando' : ''}`, 'aria-hidden': 'true' }, Array.from({ length: 7 }, (_, i) => h('span', { class: `celula ${i < cel ? 'on' : ''}` }))),
      h('span', { class: 'small' }, seq ? L(`${seq} ${seq === 1 ? 'dia seguido' : 'dias seguidos'}: a pilha carrega um gomo por dia`, `${seq} ${seq === 1 ? 'day in a row' : 'days in a row'}: the battery gains a cell each day`) : L('Jogue hoje para começar a carregar a pilha', 'Play today to start charging the battery'))));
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
    : completo ? L('Os doze módulos estão acesos! A Sílex-8 conta, decide, calcula, lembra, roda programas e conversa com o mundo. Você religou um computador inteiro.', 'All twelve modules are lit! The Sílex-8 counts, decides, computes, remembers, runs programs and talks to the world. You switched a whole computer back on.')
    : seq > 1 ? L(`${seq} dias seguidos na oficina! A Sílex-8 agradece.`, `${seq} days in a row at the workshop! The Sílex-8 thanks you.`)
    : L('Que bom ver você de volta. A bancada está do jeito que você deixou.', 'Good to see you back. The bench is just as you left it.');

  // A próxima missão é um cartucho pronto para encaixar na Sílex-8: etiqueta com o mundo, contatos dourados embaixo.
  const glifoMundo = n => h('span', { class: 'cartucho-glifo', 'aria-hidden': 'true' }, s('svg', { viewBox: '0 0 12 12', 'shape-rendering': 'crispEdges' }, s('use', { href: `img/glifos.svg#g${n}` })));
  const cartucho = (href, tag, tit, sub, rotulo, n) => h('a', { class: 'jornada cartucho', href },
    h('span', { class: 'cartucho-corpo' },
      h('span', { class: 'cartucho-topo', 'aria-hidden': 'true' }, h('span', { class: 'cartucho-led' })),
      h('span', { class: 'cartucho-etiqueta' }, glifoMundo(n),
        h('span', { class: 'cartucho-txt' }, h('span', { class: 'jornada-tag' }, tag), h('span', { class: 'jornada-tit' }, tit), sub ? h('span', { class: 'jornada-sub' }, sub) : null)),
      h('span', { class: 'cartucho-contatos', 'aria-hidden': 'true' })),
    h('span', { class: 'btn primario grande jornada-btn' }, rotulo, h('span', { 'aria-hidden': 'true' }, ' ▸')));
  const cartao = alvo
    ? cartucho(`#/missao/${alvo}`, !comecou ? L('Primeira missão', 'First mission') : emAndamento ? t('continuarDeOnde') : L('Próxima missão', 'Next mission'),
        tx(C.missoes[alvo].titulo),
        `${t('mundo', { n: C.missoes[alvo].mundo })} · ${tx(C.mundos.find(m => m.numero === C.missoes[alvo].mundo).tema)} · ${L('missão', 'mission')} ${idxAlvo}/${C.ordem.length}`,
        !comecou ? L('Começar a jornada', 'Start the journey') : L('Continuar', 'Continue'), C.missoes[alvo].mundo)
    : cartucho('#/certificado', L('Tudo pronto', 'All done'), L('Você religou a Sílex-8 inteira!', 'You switched the whole Sílex-8 back on!'), null, L('Ver o certificado', 'See the certificate'), '12');

  limpar(raiz).append(h('div', { class: 'inicio' },
    h('section', { class: 'heroi' },
      cenaOficina(),
      h('div', { class: 'heroi-fala envelope' }, h('div', { class: 'balao-pixel' }, h('p', { class: 'fala-quem' }, 'Bison'), h('p', {}, falaBison)))),
    h('div', { class: 'parede' }, h('div', { class: 'envelope inicio-corpo' },
      h('h1', { class: 'visualmente-oculto', tabindex: '-1' }, L('Bison.sys: a oficina', 'Bison.sys: the workshop')),
      trava ? h('div', { class: 'retorno retorno-aviso aviso-trava', role: 'status' },
        h('p', { class: 'retorno-titulo' }, L(`“${tx(C.missoes[trava].titulo)}” ainda está trancada`, `“${tx(C.missoes[trava].titulo)}” is still locked`)),
        h('p', {}, L(`Ela fica no Mundo ${C.missoes[trava].mundo}, e as missões abrem em ordem. Se você já conhece o começo, faça o teste rápido e pule direto.`, `It's in World ${C.missoes[trava].mundo}, and missions open in order. If you already know the basics, take the quick test and skip ahead.`)),
        h('div', { class: 'acoes esq' }, h('a', { class: 'btn primario', href: '#/diagnostico' }, L('Já sei um pouco: fazer o teste', 'I know a bit: take the test')))) : null,
      h('div', { class: 'bancada-inicio' },
        h('div', { class: 'painel-inicio' }, cartao, medidor(total, nv, seq)),
        !comecou ? h('a', { class: 'ja-sei chave-atalho placa', href: '#/diagnostico' },
          h('span', { class: 'alavanca', 'aria-hidden': 'true' }, h('span', { class: 'alavanca-cabo' })),
          h('span', { class: 'chave-txt' }, h('b', {}, L('Já sei um pouco', 'I know a bit')), h('span', {}, L('Puxe a chave de atalho: um teste rápido pula o que você já domina.', 'Pull the shortcut lever: a quick test skips what you already know.'))),
          retrato('quartzo')) : null),
      comecou ? cartaoRevisao(C) : null,
      trilha(),
      h('div', { class: 'atalhos' },
        h('a', { class: 'atalho placa', href: '#/diario' }, h('span', { class: 'ico-livro', 'aria-hidden': 'true' }), h('span', {}, h('b', {}, t('diario')), h('span', {}, L('As regras que você já descobriu', 'The rules you have found')))),
        h('a', { class: 'atalho placa', href: 'ementa/' }, h('span', { class: 'ico-mapa', 'aria-hidden': 'true' }), h('span', {}, h('b', {}, L('Ementa', 'Syllabus')), h('span', {}, L('Os 12 mundos, para quem ensina e quem aprende', 'The 12 worlds, for teachers and learners'))))),
      secaoConquistas(C, st),
      h('footer', { class: 'rodape-jogo' }, h('p', {}, t('rodape'), ' ', h('a', { href: 'ementa/' }, L('Ementa completa', 'Full syllabus')), ' · ',
        h('a', { href: '/code-fauna/privacidade/' + L('', '#en') }, L('Privacidade', 'Privacy')), ' · ',
        h('a', { href: '/code-fauna/termos/' + L('', '#en') }, L('Termos de uso', 'Terms of use')), ' · ',
        h('a', { href: 'https://github.com/YUCAVALCANTE/bison-sys' }, L('Código no GitHub', 'Code on GitHub'))))))));
  const vez = proximaMissao();
  andarNoMapa(raiz.querySelector('.marco-anda'), [...raiz.querySelectorAll('.modulo-placa[id]')].map(el => ({ id: el.id.slice(6), el })), C.mundos.find(m => m.missoes.includes(vez))?.numero);
}

// Trilha: a Sílex-8 por dentro. Cada mundo pronto é um módulo parafusado no rack, com as missões como chips ligados
// por uma trilha de cobre que acende conforme a pessoa avança. Um mundo sem missões prontas ficaria numa prateleira,
// sob a lona, com as missões planejadas num "ver o que vem" (hoje os 12 estão prontos).
function trilha() {
  const st = E.estado();
  const alvo = proximaMissao();
  const atos = [L('Ato I · Do bit à decisão', 'Act I · From bit to decision'), L('Ato II · A máquina pensa', 'Act II · The machine thinks'), L('Ato III · A máquina fala com o mundo', 'Act III · The machine talks to the world'), L('Ato IV · A máquina inteira', 'Act IV · The whole machine')];
  const glifo = n => h('span', { class: 'mundo-glifo' }, s('svg', { viewBox: '0 0 12 12', 'aria-hidden': 'true', 'shape-rendering': 'crispEdges' }, s('use', { href: `img/glifos.svg#g${n}` })));
  let n = 0;
  const modulo = m => {
    const feitos = m.missoes.filter(id => st.missoes[id]?.concluida).length;
    const lib = st.liberado?.[m.numero];
    const completo = feitos === m.missoes.length;
    const slots = h('ol', { class: 'degraus slots' }, m.missoes.map(id => {
      n++;
      const sm = statusMissao(id);
      const aqui = id === alvo;
      const conteudo = [h('span', { class: 'degrau-no chip', 'aria-hidden': 'true' }, sm.classe === 'concluida' ? '★' : sm.classe === 'trancada' ? '' : n),
        h('span', { class: 'degrau-txt' }, h('b', {}, tx(C.missoes[id].titulo)), h('span', {}, sm.texto)),
        aqui ? h('span', { class: 'degrau-aqui marco-anda', 'aria-hidden': 'true' }, h('img', { src: 'img/bisao.png', alt: '', width: 124, height: 92 })) : null]; // quem anda pela trilha até a missão da vez
      return h('li', { class: `degrau slot ${sm.classe} ${aqui ? 'aqui' : ''}` }, sm.classe === 'trancada'
        ? h('span', { class: 'degrau-link', 'aria-disabled': 'true' }, ...conteudo, h('span', { class: 'visualmente-oculto' }, L(' (trancada)', ' (locked)')))
        : h('a', { class: 'degrau-link', href: `#/missao/${id}`, 'aria-current': aqui ? 'step' : null }, ...conteudo));
    }));
    slots.style.setProperty('--fio', String(m.missoes.length > 1 ? Math.min(1, feitos / (m.missoes.length - 1)) : 0));
    return h('li', { class: `mundo modulo-placa placa ${completo ? 'completo' : feitos ? 'meio' : ''}`, id: `mundo-${m.numero}` },
      h('div', { class: 'mundo-cab' }, glifo(m.numero),
        h('div', { class: 'mundo-info' }, h('h3', {}, h('span', { class: 'mundo-n' }, t('mundo', { n: m.numero })), ' ', h('span', { lang: 'en' }, m.nome), ' · ', tx(m.tema)),
          h('p', { class: 'mundo-resumo' }, tx(m.resumo))),
        h('div', { class: 'mundo-leds' },
          h('span', { class: 'leds', 'aria-hidden': 'true' }, m.missoes.map(id => h('span', { class: `led-m ${st.missoes[id]?.concluida ? 'on' : ''}` }))),
          h('p', { class: 'mundo-prog' }, L(`${feitos} de ${m.missoes.length} missões`, `${feitos} of ${m.missoes.length} missions`) + (lib && feitos < m.missoes.length ? L(' · liberado pelo teste', ' · unlocked by the test') : '')))),
      slots);
  };
  const lona = m => h('li', { class: 'mundo futuro lona-placa', id: `mundo-${m.numero}` },
    h('div', { class: 'mundo-cab' }, glifo(m.numero),
      h('div', { class: 'mundo-info' }, h('h3', {}, h('span', { class: 'mundo-n' }, t('mundo', { n: m.numero })), ' ', h('span', { lang: 'en' }, m.nome)),
        h('p', { class: 'mundo-resumo' }, tx(m.tema), h('span', { class: 'selo-breve' }, t('emBreve'))))),
    (m.planejadas || []).length ? h('details', { class: 'planejadas' }, h('summary', {}, m.planejadas.length === 1 ? L('1 missão planejada', '1 planned mission') : L(`${m.planejadas.length} missões planejadas`, `${m.planejadas.length} planned missions`)),
      h('p', { class: 'small' }, tx(m.resumo)),
      h('ul', {}, m.planejadas.map(p => h('li', {}, tx(p))))) : null);
  const itens = [];
  [1, 2, 3, 4].forEach(ato => {
    const ms = C.mundos.filter(m => m.ato === ato);
    if (!ms.length) return;
    const prontos = ms.filter(m => m.missoes.length), futuros = ms.filter(m => !m.missoes.length);
    itens.push(h('li', { class: 'ato' }, h('h2', {}, h('span', { class: 'fita' }, atos[ato - 1]))));
    prontos.forEach(m => itens.push(modulo(m)));
    if (futuros.length) itens.push(h('li', { class: 'prateleira' }, h('ul', { class: 'lonas' }, futuros.map(lona))));
  });
  return h('section', { class: 'trilha', 'aria-labelledby': 'trilha-t' },
    h('div', { class: 'trilha-cab' },
      h('h2', { id: 'trilha-t', class: 'trilha-tit' }, L('Sua trilha pela máquina', 'Your trail through the machine')),
      h('p', { class: 'small' }, L('Cada módulo que você religa acende na Sílex-8 lá em cima.', 'Every module you switch back on lights up in the Sílex-8 above.'))),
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
  // na oficina, todo controle é um interruptor: estalo de relé ao apertar (as missões têm os próprios sons)
  raiz.addEventListener('pointerdown', e => {
    if (document.body.classList.contains('em-missao')) return;
    if (e.target.closest('a.jornada, .chave-atalho, a.degrau-link, .atalho, .btn, summary')) som.rele();
  });
  addEventListener('pointerdown', () => tocarAmbiente(E.estado().ajustes.ambiente && E.estado().ajustes.som !== false), { once: true });
  const aoMudarConta = () => {
    const tela = (location.hash.match(/^#\/([\w-]+)/) || [])[1];
    if (tela !== 'missao' && tela !== 'revisao' && tela !== 'diagnostico') rota();
  };
  // Chegou progresso da conta ou de outra aba: a tela não é refeita por baixo de quem está respondendo, escrevendo ou navegando nela.
  let quem = usuario()?.id;
  const semAtrapalhar = () => {
    const trocou = quem !== usuario()?.id, foco = document.activeElement, campos = 'input, textarea, select, [contenteditable="true"]';
    quem = usuario()?.id;
    const ocupada = raiz.contains(foco) && (trocou ? foco.matches(campos) : foco !== raiz && !foco.matches('h1'));
    if (ocupada || (!trocou && (!telaDeConsulta() || raiz.querySelector('input[type="text"], textarea, [contenteditable="true"]')))) { montarTopo(); return; }
    const y = scrollY; aoMudarConta(); if (!trocou) scrollTo(0, y);
  };
  E.quandoVierDeFora(() => { aplicarAjustes(); semAtrapalhar(); });
  iniciarConta(semAtrapalhar);
}
iniciar();
