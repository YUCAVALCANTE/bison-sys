// Bison.sys: a missão em tela focada, como no Coral.py e no Silk.web: um passo por vez, barra de progresso no topo
// e botão fixo embaixo. Passos: abertura → a ideia → exemplo resolvido → confira → etapas (previsão, bancada,
// resposta) → caso novo → resultado. Quem já viu a lição volta direto para as etapas.
import { oiDaTela } from './espera.js';
import { t, tx, L } from './i18n.js';
import { h, anunciar, limpar, fala, retorno, escolha, rico, retrato } from './ui.js';
import * as E from './estado.js';
import { criarBancada } from './bancadas.js';
import { ev } from './metricas.js';
import { idsGanhas, novasDesde, avisoNovas } from './conquistas.js';
import { conferirNumero, conferirTexto, nivel, notaProjeto, xp } from './logica.js';
import { som } from './som.js';
import { vozDoBicho } from './voz.js';
import { festa } from './festa.js';
import { cenario } from './cenario.js';
import { ordemNaTela } from './ordem.js';

// ---------- caderno (palavras da missão) ----------
export function cartaoTermo(tm, compacto = false) {
  return h('div', { class: `termo${compacto ? ' compacto' : ''}` },
    h('p', { class: 'termo-nome' }, tx(tm.termo)),
    rico(tm.def, 'p', { class: 'termo-def' }),
    compacto ? null : h('dl', { class: 'termo-ex' },
      tm.dia ? h('div', {}, h('dt', {}, t('noDiaADia')), rico(tm.dia, 'dd')) : null,
      tm.maquina ? h('div', {}, h('dt', {}, t('naReserva')), rico(tm.maquina, 'dd')) : null));
}

function abrirCaderno(def) {
  const voltar = document.activeElement;
  const fechar = () => { dlg.close(); dlg.remove(); voltar?.focus?.(); };
  const dlg = h('dialog', { class: 'ajustes caderno-dlg', 'aria-labelledby': 'cad-t' },
    h('div', { class: 'aj-cab' }, h('h2', { id: 'cad-t' }, t('caderno')), h('button', { class: 'botao-icone', type: 'button', 'aria-label': t('fechar'), onclick: fechar }, '✕')),
    h('p', { class: 'small' }, t('cadernoTx')),
    ...(def.licao.termos || []).map(tm => cartaoTermo(tm)));
  dlg.addEventListener('cancel', e => { e.preventDefault(); fechar(); });
  document.body.append(dlg);
  dlg.showModal();
}

// ---------- pistas em degraus (a última é um exemplo resolvido) ----------
export function blocoPistas(pistas, { aoAbrir }) {
  let abertas = 0;
  const lista = h('ol', { class: 'pistas-lista' });
  const botao = h('button', { class: 'btn alt mini', type: 'button' });
  const atualizar = () => {
    botao.textContent = t('pista', { a: Math.min(abertas + 1, pistas.length), b: pistas.length });
    botao.hidden = abertas >= pistas.length;
  };
  botao.addEventListener('click', () => {
    const i = abertas++;
    const ultimo = i === pistas.length - 1;
    const item = h('li', { class: ultimo ? 'pista exemplo' : 'pista' }, h('p', { class: 'pista-rotulo' }, ultimo ? t('exemploComentado') : t('pistaN', { n: i + 1 })), rico(pistas[i]));
    lista.append(item);
    aoAbrir(abertas, ultimo);
    som.pista();
    atualizar();
    anunciar(tx(pistas[i]));
    if (botao.hidden) { item.setAttribute('tabindex', '-1'); item.focus(); } else botao.focus();
  });
  atualizar();
  return h('div', { class: 'pistas' }, lista, pistas.length ? botao : null);
}

// ---------- previsão com grau de certeza ----------
function blocoPrevisao(prev, salvo, aoRegistrar) {
  let escolhida = salvo?.op ?? null, conf = salvo?.conf ?? null;
  const msg = h('p', { class: 'small', 'aria-live': 'polite' }, salvo ? t('previsaoGuardada') : '');
  const ops = h('div', { class: 'opcoes prev-opcoes', role: 'radiogroup', 'aria-label': tx(prev.pergunta) });
  const ordem = ordemNaTela(prev.opcoes);
  const botoesOp = prev.opcoes.map((o, i) => {
    const b = h('button', { class: 'opcao', type: 'button', role: 'radio', 'data-op': i, 'aria-checked': String(escolhida === i), disabled: salvo ? true : null,
      onclick: () => { escolhida = i; som.clique(); botoesOp.forEach((x, k) => x.setAttribute('aria-checked', String(k === i))); } },
    h('span', { class: 'opcao-letra', 'aria-hidden': 'true' }, 'ABCDE'[ordem.indexOf(i)]), rico(o.texto || o, 'span'));
    return b;
  });
  ops.append(...ordem.map(i => botoesOp[i]));
  const nomes = [t('certeza1'), t('certeza2'), t('certeza3')];
  const confs = h('div', { class: 'certezas', role: 'radiogroup', 'aria-label': t('certeza') });
  const botoesConf = nomes.map((nm, k) => {
    const b = h('button', { class: `chip certeza-${k + 1}`, type: 'button', role: 'radio', 'aria-checked': String(conf === k + 1), disabled: salvo ? true : null,
      onclick: () => { conf = k + 1; som.clique(); botoesConf.forEach((x, j) => x.setAttribute('aria-checked', String(j === k))); } }, nm);
    confs.append(b);
    return b;
  });
  const registrar = h('button', { class: 'btn primario', type: 'button', hidden: !!salvo, onclick: () => {
    if (escolhida == null || conf == null) { msg.textContent = t('previsaoPede'); return; }
    const p = { op: escolhida, conf, certa: escolhida === prev.certa };
    [...botoesOp, ...botoesConf].forEach(b => { b.disabled = true; });
    registrar.hidden = true;
    msg.textContent = t('previsaoGuardada');
    som.clique();
    aoRegistrar(p);
  } }, t('registrarPrevisao'));
  return h('section', { class: 'previsao' },
    h('h2', { class: 'prev-h' }, t('previsaoTitulo')), rico(prev.pergunta),
    ops, h('p', { class: 'certeza-rot' }, t('certeza')), confs, h('div', { class: 'acoes esq' }, registrar), msg);
}
function retornoPrevisao(prev, p) {
  if (!p) return null;
  const titulo = p.certa ? t('previsaoCerta') : p.conf === 3 ? t('previsaoSurpresa') : t('previsaoErrada');
  return h('div', { class: `prev-retorno ${p.certa ? 'certa' : 'errada'}` }, h('p', { class: 'prev-tit' }, titulo),
    h('p', {}, L('Você previu: ', 'You predicted: '), h('b', {}, tx(prev.opcoes[p.op].texto || prev.opcoes[p.op])), '. ', L('O certo: ', 'Correct: '), h('b', {}, tx(prev.opcoes[prev.certa].texto || prev.opcoes[prev.certa])), '.'),
    prev.explica ? rico(prev.explica) : null);
}

// ---------- campo de resposta digitada (número ou texto de bits) ----------
function campoDigitado(r, id, aoConferir) {
  const ehTexto = r.tipo === 'texto';
  const inp = h('input', { id, type: 'text', autocomplete: 'off', spellcheck: 'false', class: `campo-num ${ehTexto ? 'campo-txt' : ''}`,
    inputmode: ehTexto ? (r.formato === 'bits' ? 'numeric' : 'text') : 'numeric', autocapitalize: ehTexto ? 'characters' : null });
  const enviar = () => aoConferir(inp, ehTexto ? conferirTexto(inp.value, r) : conferirNumero(inp.value, r));
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); enviar(); } });
  return h('div', {}, r.pergunta ? rico(r.pergunta, 'p', { class: 'pergunta-final' }) : null,
    h('p', { class: 'campo' }, h('label', { for: id }, t('suaResposta')), inp, r.unidade ? h('span', { class: 'unidade' }, tx(r.unidade)) : null,
      h('button', { class: 'btn primario', type: 'button', onclick: enviar }, t('responder'))));
}
const avisoInvalido = c => (c.motivo === 'formato' ? t('formatoBits') : c.motivo === 'invalido' ? null : null);

// ---------- a missão ----------
export function abrirMissao(C, id, raiz, { aoSair, aoProxima, numero, total: totalMissoes }) {
  const def = C.missoes[id];
  const etapas = [...def.etapas, { ...def.transferencia, transferencia: true }];
  const nEt = def.etapas.length;
  const reg = E.missao(id);
  const viuLicao = !!E.estado().licoes[id];
  const retomarEm = reg.passo > 0 && reg.passo < etapas.length ? reg.passo : 0;
  const telas = [];
  if (!viuLicao || retomarEm === 0) telas.push({ tipo: 'abertura' });
  if (!viuLicao) telas.push({ tipo: 'ideia' }, { tipo: 'exemplo' }, { tipo: 'confira' });
  etapas.forEach((_, i) => telas.push({ tipo: 'etapa', i }));
  telas.push({ tipo: 'resultado' });
  let atual = viuLicao && retomarEm > 0 ? telas.findIndex(x => x.tipo === 'etapa' && x.i === retomarEm) : 0;
  const conquistasAntes = idsGanhas(C, E.estado());
  const exercicio = i => `${id.slice(0, 16)}.${i < nEt ? i + 1 : 'T'}`;
  ev('licao_inicio', { licao: id, detalhe: atual > 0 ? 'retomou' : '' });
  document.body.classList.add('em-missao');

  const barra = h('div', { class: 'missao-progresso', role: 'progressbar', 'aria-label': L('Progresso da missão', 'Mission progress'), 'aria-valuemin': '0', 'aria-valuemax': '100' }, h('span'));
  const palco = h('div', { class: 'missao-palco' });
  const cena = cenario(def.mundo);
  const rotuloPe = h('span');
  const botaoPe = h('button', { class: 'btn primario grande', type: 'button' }, rotuloPe);
  const statusPe = h('div', { class: 'missao-pe-status', 'aria-live': 'polite' });
  let acaoPe = null;
  botaoPe.addEventListener('click', () => { if (!botaoPe.disabled && acaoPe) acaoPe(); });
  const pe = ({ rotulo, ativo = true, acao }) => { rotuloPe.textContent = rotulo; botaoPe.disabled = !ativo; botaoPe.classList.toggle('pronto', ativo); acaoPe = acao; };

  limpar(raiz).append(h('div', { class: 'tela-missao' },
    h('header', { class: 'missao-barra' },
      h('a', { class: 'voltar-cf', href: '/code-fauna/', 'aria-label': L('Voltar para a Code Fauna', 'Back to Code Fauna') }, h('span', { 'aria-hidden': 'true' }, '<'), h('span', { class: 'vt', 'aria-hidden': 'true' }, ' Code Fauna')),
      h('a', { class: 'missao-fechar', href: '#/', 'aria-label': L('Sair da missão (o progresso fica salvo)', 'Leave the mission (progress is saved)') }, '✕'),
      h('div', { class: 'missao-cab' }, h('p', { class: 'missao-onde' }, `${t('mundo', { n: def.mundo })} · ${L('Missão', 'Mission')} ${numero}/${totalMissoes}`), barra),
      h('button', { class: 'botao-icone caderno-btn', type: 'button', onclick: () => abrirCaderno(def) }, h('span', { 'aria-hidden': 'true' }, '▤ '), t('caderno'))),
    h('div', { class: 'missao-corpo', id: 'missao-corpo', tabindex: '-1' }, palco, cena.el),
    h('footer', { class: 'missao-pe' }, h('div', { class: 'missao-pe-in' }, statusPe, botaoPe))));
  oiDaTela(raiz.firstChild, () => [cena.el.querySelector('.cenario-bison'), palco.querySelector('.retrato-bison')], () => {});

  const seguir = () => { if (atual + 1 < telas.length) mostrar(atual + 1); };
  const titulo = (txt, extra) => h('h1', { tabindex: '-1', class: 'missao-titulo' }, txt, extra);

  function mostrar(k) {
    atual = k;
    const tela = telas[k];
    const pct = Math.round((k / (telas.length - 1)) * 100);
    barra.firstChild.style.width = `${pct}%`;
    barra.setAttribute('aria-valuenow', String(pct));
    cena.acender((k + 1) / telas.length);
    limpar(statusPe);
    if (tela.tipo === 'abertura') telaAbertura();
    else if (tela.tipo === 'ideia') telaIdeia();
    else if (tela.tipo === 'exemplo') telaExemplo();
    else if (tela.tipo === 'confira') telaConfira();
    else if (tela.tipo === 'etapa') telaEtapa(tela.i);
    else telaResultado();
    scrollTo(0, 0);
    palco.querySelector('h1')?.focus({ preventScroll: true });
  }

  function telaAbertura() {
    limpar(palco).append(
      h('p', { class: 'sobre' }, `${t('mundo', { n: def.mundo })} · ${tx(C.mundos.find(m => m.numero === def.mundo).tema)}`),
      titulo(tx(def.titulo)),
      fala(def.quem, rico(def.abertura)),
      viuLicao ? h('p', { class: 'small' }, h('button', { class: 'link', type: 'button', onclick: () => { telas.splice(1, 0, { tipo: 'ideia' }, { tipo: 'exemplo' }, { tipo: 'confira' }); seguir(); } }, L('Rever a lição antes', 'Review the lesson first'))) : null);
    pe({ rotulo: viuLicao ? L('Ir para as etapas', 'Go to the steps') : L('Começar', 'Start'), acao: seguir });
  }
  function telaIdeia() {
    const L0 = def.licao;
    limpar(palco).append(h('p', { class: 'sobre' }, t('licaoIdeia')), titulo(tx(def.titulo)),
      fala(def.quem, ...[].concat(L0.ideia).map(p => rico(p))),
      L0.termos?.length ? h('section', { class: 'cartao' }, h('h2', {}, t('termosTitulo')), h('div', { class: 'termos' }, L0.termos.map(tm => cartaoTermo(tm)))) : null);
    pe({ rotulo: t('seguir'), acao: seguir });
  }
  function telaExemplo() {
    const ex = def.licao.exemplo;
    let demo = null;
    try { demo = ex.bancada ? criarBancada({ ...ex.bancada }) : null; } catch { demo = null; }
    limpar(palco).append(h('p', { class: 'sobre' }, t('exemploResolvido')), titulo(tx(def.titulo)),
      h('section', { class: 'cartao' }, rico(ex.contexto),
        ex.passos ? h('ol', { class: 'passos-exemplo' }, ex.passos.map(p => rico(p, 'li'))) : null,
        demo ? demo.el : null,
        ex.conclusao ? rico(ex.conclusao, 'p', { class: 'conclusao' }) : null));
    pe({ rotulo: t('seguir'), acao: seguir });
  }
  function telaConfira() {
    const cf = def.licao.confira;
    const ret = h('div', { 'aria-live': 'polite' });
    let ok = false;
    limpar(palco).append(h('p', { class: 'sobre' }, t('confira')), titulo(tx(def.titulo)),
      fala(def.quem, rico(cf.pergunta)),
      escolha(cf.opcoes, (o, i, b) => {
        if (ok) return;
        b.classList.add(o.ok ? 'certa' : 'errada');
        (o.ok ? som.acerto : som.erro)();
        limpar(ret).append(retorno(o.ok ? 'ok' : 'nao', o.ok ? t('ok') : t('nao'), o.fb));
        if (o.ok) { ok = true; E.marcarLicao(id); pe({ rotulo: t('comecarMissao'), acao: seguir }); botaoPe.focus(); }
      }), ret);
    pe({ rotulo: L('Responda para seguir', 'Answer to continue'), ativo: false });
  }

  function telaEtapa(i) {
    E.salvarPasso(id, i);
    const et = etapas[i];
    let pistaMax = 0, demo = false, resolvida = false;
    const ret = h('div', { class: 'retorno-area', 'aria-live': 'polite' });
    const proximo = () => seguir();
    const falhou = detalhe => { som.erro(); ev('resposta', { licao: id, exercicio: exercicio(i), acertou: false, detalhe }); };
    let previsto = reg.previsoes?.[i] || null;
    const resolver = (extra = []) => {
      if (resolvida) return;
      resolvida = true;
      E.registrarEtapa(id, i, { pista: pistaMax, demo, transf: !!et.transferencia });
      ev('resposta', { licao: id, exercicio: exercicio(i), acertou: true, detalhe: demo ? 'exemplo' : `pistas:${pistaMax}` });
      som.acerto();
      limpar(ret).append(retorno('ok', t('ok'), ...extra, et.concluir),
        et.previsao ? retornoPrevisao(et.previsao, previsto) : null,
        et.regra ? h('div', { class: 'regra' }, h('p', { class: 'regra-tit' }, t('regraTitulo')), rico(et.regra)) : null);
      limpar(statusPe).append(h('p', { class: 'pe-ok' }, h('span', { 'aria-hidden': 'true' }, '★ '), `+${et.transferencia ? 20 : 10} XP`));
      pe({ rotulo: i + 1 < etapas.length ? t('seguir') : L('Ver o resultado', 'See the result'), acao: proximo });
      botaoPe.focus();
    };
    const pistas = blocoPistas(et.pistas || [], { aoAbrir: (n, ultimo) => { pistaMax = n; if (ultimo) demo = true; } });
    const cabeca = [];
    if (et.transferencia) cabeca.push(h('div', { class: 'transf-aviso' }, h('h2', {}, t('transfTitulo')), h('p', {}, t('transfTx'))));
    const rotulo = h('p', { class: 'sobre' }, et.transferencia ? t('transferencia') : t('etapa', { a: i + 1, b: nEt }));

    const blocoResposta = h('div', { class: 'resposta' });
    const montarResposta = () => {
      const r = et.resposta || { tipo: 'meta' };
      if (r.tipo === 'escolha') {
        const grupo = escolha(r.opcoes, (o, k, b) => {
          if (b.classList.contains('errada') || resolvida) return;
          if (o.ok) {
            b.classList.add('certa');
            grupo.querySelectorAll('button').forEach(x => x.setAttribute('aria-disabled', 'true'));
            resolver([o.fb]);
          } else {
            b.classList.add('errada'); b.setAttribute('aria-disabled', 'true');
            E.registrarErro(id, tx(o.fb));
            falhou(`escolha:${'ABCDE'[k]}`);
            limpar(ret).append(retorno('nao', t('nao'), o.fb));
          }
        }, tx(r.pergunta) || null);
        limpar(blocoResposta).append(r.pergunta ? rico(r.pergunta, 'p', { class: 'pergunta-final' }) : null, grupo);
      } else if (r.tipo === 'numero' || r.tipo === 'texto') {
        limpar(blocoResposta).append(campoDigitado(r, `resp-${i}`, (inp, c) => {
          if (resolvida) return;
          if (c.motivo === 'invalido' || c.motivo === 'formato') {
            limpar(ret).append(retorno('aviso', t('quase'), c.motivo === 'formato' ? t('formatoBits') : r.tipo === 'texto' ? t('textoInvalido') : t('numeroInvalido')));
            inp.focus(); return;
          }
          if (c.ok) { inp.setAttribute('aria-invalid', 'false'); resolver([`${r.tipo === 'texto' ? r.aceitas[0] : c.alvo}${r.unidade ? ` ${tx(r.unidade)}` : ''}.`]); return; }
          inp.setAttribute('aria-invalid', 'true');
          E.registrarErro(id, `${inp.value}`);
          falhou(c.erro ? `${r.tipo}:conhecido:${c.erro.valor}` : `${r.tipo}:longe`);
          limpar(ret).append(retorno('nao', t('nao'), c.erro ? c.erro.fb : (r.fb || L('Ainda não. Refaça com calma, da direita para a esquerda; as pistas ajudam.', 'Not yet. Go through it calmly, right to left; the hints help.'))));
        }));
      }
    };

    const blocoBancada = h('div', { class: 'bancada-bloco' });
    const montarBancada = () => {
      if (!et.bancada) return;
      const bancada = criarBancada(et.bancada, {
        aoMeta: () => {
          anunciar(t('metaFeita'));
          if (!et.resposta || et.resposta.tipo === 'meta') resolver([t('metaFeita')]);
          else { montarResposta(); blocoResposta.hidden = false; blocoResposta.querySelector('button, input')?.focus(); }
        },
        aoErro: d => { ev('resposta', { licao: id, exercicio: exercicio(i), acertou: false, detalhe: d }); },
      });
      limpar(blocoBancada).append(h('h2', { class: 'bancada-tit' }, et.bancada.titulo ? tx(et.bancada.titulo) : t('bancada')), bancada.el);
      if (bancada.pronta() && et.resposta && et.resposta.tipo !== 'meta') { montarResposta(); blocoResposta.hidden = false; }
    };
    const temMeta = et.bancada && (!et.resposta || et.resposta.tipo === 'meta' || et.esperarMeta);
    if (!temMeta) montarResposta(); else blocoResposta.hidden = true;
    const prevBloco = et.previsao ? blocoPrevisao(et.previsao, previsto, p => {
      previsto = p;
      E.registrarPrevisao(id, i, p);
      blocoBancada.hidden = false;
      if (!temMeta) blocoResposta.hidden = false;
      montarBancada();
      blocoBancada.querySelector('button, input, select')?.focus();
    }) : null;
    if (et.previsao && !previsto) { blocoBancada.hidden = true; if (!temMeta) blocoResposta.hidden = true; }
    else montarBancada();

    limpar(palco).append(...cabeca, rotulo, titulo(tx(def.titulo)), fala(et.quem || def.quem, ...[].concat(et.pergunta).map(p => rico(p))),
      et.dados ? criarBancada({ tipo: 'tabela', ...et.dados }).el : null,
      prevBloco, blocoBancada, blocoResposta, ret, pistas);
    pe({ rotulo: L('Resolva para seguir', 'Solve it to continue'), ativo: false });
  }

  // Projeto final: a nota pela rubrica, critério por critério
  function boletim(r) {
    const { nota, partes, dominio } = notaProjeto(r, def.rubrica.map(c => c.peso));
    return h('section', { class: 'cartao boletim' },
      h('h2', {}, L(`Nota do projeto: ${nota}%`, `Project score: ${nota}%`)),
      h('ul', {}, def.rubrica.map((c, i) => h('li', {}, h('b', {}, tx(c.nome)), `: ${String(partes[i].pontos).replace('.', L(',', '.'))} ${L('de', 'of')} ${c.peso}`,
        partes[i].cumprido ? '' : L(' (feito com o exemplo resolvido aberto)', ' (done with the worked example open)')))),
      h('p', {}, dominio ? L('Domínio: 80% ou mais e os quatro critérios cumpridos.', 'Mastery: 80% or more and all four criteria met.')
        : L('Para concluir com domínio, chegue a 80% com os quatro critérios feitos sem o exemplo resolvido. Use “Jogar de novo”: vale o seu melhor resultado em cada etapa.',
          'To finish with mastery, reach 80% with all four criteria done without the worked example. Use “Play again”: your best result in each step counts.')));
  }
  function telaResultado() {
    E.concluirMissao(id);
    ev('licao_fim', { licao: id, acertou: true });
    const r = E.estado().missoes[id];
    const nv = nivel(r, nEt) || 1;
    const prevs = Object.values(r.previsoes || {});
    const novas = novasDesde(C, E.estado(), conquistasAntes);
    som.missao();
    if (novas.length) setTimeout(() => som.conquista(), 900);
    setTimeout(() => { if (palco.querySelector('.resultado')) vozDoBicho(); }, 2000); // depois da música, o bicho comemora
    limpar(palco).append(h('div', { class: 'resultado' },
      h('svg', { class: 'resultado-bison', viewBox: '0 0 32 22', 'aria-hidden': 'true' }),
      h('p', { class: 'sobre' }, t('resultadoTitulo')),
      titulo(t('nivelTitulo', { n: t(`nivel${nv}`) })),
      h('p', {}, t(`nivelExp${nv}`)),
      h('p', { class: 'xp' }, '★ ', t('xp', { n: xp(r) })),
      def.rubrica ? boletim(r) : null,
      prevs.length ? h('p', {}, t('previsoesAcertos', { a: prevs.filter(p => p.certa).length, b: prevs.length })) : null,
      def.diario ? h('div', { class: 'regra grande' }, h('p', { class: 'regra-tit' }, `${t('diario')} · ${tx(def.titulo)}`), rico(def.diario)) : null,
      avisoNovas(novas),
      h('div', { class: 'acoes esq' },
        h('button', { class: 'btn alt', type: 'button', onclick: () => { E.salvarPasso(id, 0); telas.splice(0, telas.length, ...etapas.map((_, i) => ({ tipo: 'etapa', i })), { tipo: 'resultado' }); mostrar(0); } }, t('jogarDeNovo')),
        h('a', { class: 'btn alt', href: '#/diario' }, L('Abrir o diário da oficina', 'Open the workshop journal')))));
    // o Bison comemora (sprite em pixel)
    const sv = palco.querySelector('.resultado-bison');
    sv.outerHTML = '<svg class="resultado-bison" viewBox="0 0 32 22" aria-hidden="true" shape-rendering="crispEdges"><use href="img/pixel.svg#bison"/></svg>';
    festa(palco.querySelector('.resultado'));
    pe({ rotulo: aoProxima ? t('proximaMissao') : t('voltarMapa'), acao: aoProxima || aoSair });
    anunciar(`${t('resultadoTitulo')}. ${t('nivelTitulo', { n: t(`nivel${nv}`) })}`);
  }

  mostrar(atual);
  if (retomarEm > 0 && viuLicao) anunciar(t('retomando'));
  return () => { document.body.classList.remove('em-missao'); };
}
export { retrato };
