// Bison.sys: "Já sei um pouco". Duas perguntas por mundo, uma por vez, na mesma tela focada das missões.
// Acertou as duas de um mundo: o mundo é liberado e o teste segue para o próximo. Errou uma: para ali,
// e a pessoa começa naquele mundo. Ninguém perde nada: as missões liberadas continuam disponíveis para jogar.
import { t, L, tx } from './i18n.js';
import { h, limpar, fala, escolha, retorno, anunciar } from './ui.js';
import * as E from './estado.js';
import { som } from './som.js';
import { festa } from './festa.js';

const o = (pt, en, ok = false) => ({ texto: { pt, en }, ok });
export const PERGUNTAS = {
  '01': [
    { p: { pt: 'Quatro lâmpadas valem 8, 4, 2 e 1. Acesas, apagada, acesa, apagada (1010). Que número é?', en: 'Four lamps are worth 8, 4, 2 and 1. On, off, on, off (1010). What number is it?' },
      op: [o('10', '10', true), o('1010', '1010'), o('5', '5'), o('12', '12')] },
    { p: { pt: 'Em hexadecimal, uma letra resume quatro bits. Quanto vale F?', en: 'In hexadecimal, one letter sums up four bits. What is F worth?' },
      op: [o('6', '6'), o('15', '15', true), o('16', '16'), o('F não é número', 'F is not a number')] },
  ],
  '02': [
    { p: { pt: 'Uma porta AND recebe 1 e 0. O que sai?', en: 'An AND gate gets 1 and 0. What comes out?' },
      op: [o('1', '1'), o('0', '0', true), o('10', '10'), o('Depende do relógio', 'It depends on the clock')] },
    { p: { pt: 'Qual porta dá 1 só quando as duas entradas são diferentes?', en: 'Which gate gives 1 only when the two inputs are different?' },
      op: [o('OR', 'OR'), o('NAND', 'NAND'), o('XOR', 'XOR', true), o('NOT', 'NOT')] },
  ],
  '03': [
    { p: { pt: 'Some em binário: 0011 + 0001.', en: 'Add in binary: 0011 + 0001.' },
      op: [o('0012', '0012'), o('0100', '0100', true), o('0010', '0010'), o('1100', '1100')] },
    { p: { pt: 'Com quatro bits, 1111 + 0001 dá 0000 e sobra um vai-um. Como isso se chama?', en: 'With four bits, 1111 + 0001 gives 0000 with a carry left over. What is that called?' },
      op: [o('Estouro (overflow)', 'Overflow', true), o('Erro de digitação', 'A typo'), o('Complemento', 'Complement'), o('Reinício', 'Reset')] },
  ],
  '04': [
    { p: { pt: 'Num flip-flop D, quando a saída Q passa a copiar a entrada D?', en: 'In a D flip-flop, when does output Q start copying input D?' },
      op: [o('Sempre que D muda', 'Whenever D changes'), o('No tique do relógio', 'On the clock tick', true), o('Nunca', 'Never'), o('Quando falta energia', 'When power is lost')] },
    { p: { pt: 'Num latch SR, S = 0 e R = 0. O que acontece com a luz?', en: 'In an SR latch, S = 0 and R = 0. What happens to the light?' },
      op: [o('Apaga', 'It turns off'), o('Acende', 'It turns on'), o('Guarda o que estava', 'It keeps what it had', true), o('Pisca', 'It blinks')] },
  ],
};

export function telaDiagnostico(C, raiz, { aoSair }) {
  const mundos = C.mundos.filter(m => m.missoes.length && PERGUNTAS[m.numero]).map(m => m.numero);
  const fila = mundos.flatMap(m => PERGUNTAS[m].map((q, k) => ({ m, k, q })));
  let i = 0;
  const passou = [];
  document.body.classList.add('em-missao');
  const barra = h('div', { class: 'missao-progresso', role: 'progressbar', 'aria-label': L('Progresso do teste', 'Test progress'), 'aria-valuemin': '0', 'aria-valuemax': '100' }, h('span'));
  const palco = h('div', { class: 'missao-palco' });
  const rotuloPe = h('span');
  const botaoPe = h('button', { class: 'btn primario grande', type: 'button' }, rotuloPe);
  let acao = null;
  botaoPe.addEventListener('click', () => { if (!botaoPe.disabled && acao) acao(); });
  const pe = (rotulo, ativo, fn) => { rotuloPe.textContent = rotulo; botaoPe.disabled = !ativo; botaoPe.classList.toggle('pronto', ativo); acao = fn; };

  limpar(raiz).append(h('div', { class: 'tela-missao' },
    h('header', { class: 'missao-barra' },
      h('a', { class: 'voltar-cf', href: '/code-fauna/', 'aria-label': L('Voltar para a Code Fauna', 'Back to Code Fauna') }, h('span', { 'aria-hidden': 'true' }, '<'), h('span', { class: 'vt', 'aria-hidden': 'true' }, ' Code Fauna')),
      h('a', { class: 'missao-fechar', href: '#/', 'aria-label': L('Sair do teste', 'Leave the test') }, '✕'),
      h('div', { class: 'missao-cab' }, h('p', { class: 'missao-onde' }, L('Já sei um pouco', 'I know a bit')), barra),
      h('span')),
    h('div', { class: 'missao-corpo', tabindex: '-1' }, palco),
    h('footer', { class: 'missao-pe' }, h('div', { class: 'missao-pe-in' }, h('div', { class: 'missao-pe-status' }), botaoPe))));

  const progresso = () => { const pct = Math.round((i / fila.length) * 100); barra.firstChild.style.width = `${pct}%`; barra.setAttribute('aria-valuenow', String(pct)); };

  function abertura() {
    progresso();
    limpar(palco).append(h('p', { class: 'sobre' }, L('Teste rápido', 'Quick test')),
      h('h1', { tabindex: '-1', class: 'missao-titulo' }, L('Já sabe um pouco de como o computador funciona?', 'Already know a bit about how computers work?')),
      fala('bison', h('p', {}, L(`São até ${fila.length} perguntas, duas por mundo. Cada mundo em que você acertar as duas fica liberado. Errou? Tudo bem: você começa ali, e nada fica trancado para sempre.`, `Up to ${fila.length} questions, two per world. Each world where you get both right is unlocked. Missed one? That's fine: you start there, and nothing stays locked forever.`))));
    pe(L('Começar o teste', 'Start the test'), true, pergunta);
    palco.querySelector('h1').focus();
  }

  function pergunta() {
    progresso();
    const { m, q } = fila[i];
    const mundo = C.mundos.find(x => x.numero === m);
    const ret = h('div', { 'aria-live': 'polite' });
    let respondida = false;
    limpar(palco).append(h('p', { class: 'sobre' }, `${t('mundo', { n: m })} · ${tx(mundo.tema)}`),
      h('h1', { tabindex: '-1', class: 'missao-titulo' }, tx(q.p)),
      escolha(q.op.map(x => ({ ...x, texto: x.texto })), (op, k, b) => {
        if (respondida) return;
        respondida = true;
        b.classList.add(op.ok ? 'certa' : 'errada');
        (op.ok ? som.acerto : som.erro)();
        const certa = q.op.find(x => x.ok);
        limpar(ret).append(op.ok ? retorno('ok', t('ok')) : retorno('nao', L('Essa não', 'Not that one'), L(`A resposta é ${tx(certa.texto)}. Você vai ver isso no Mundo ${m}.`, `The answer is ${tx(certa.texto)}. You'll see this in World ${m}.`)));
        const fimDoMundo = fila[i + 1]?.m !== m;
        if (!op.ok) { pe(L('Ver onde começo', 'See where I start'), true, () => fim(m)); }
        else if (fimDoMundo) { passou.push(m); pe(i + 1 < fila.length ? t('seguir') : L('Ver o resultado', 'See the result'), true, () => { i++; i < fila.length ? pergunta() : fim(null); }); }
        else pe(t('seguir'), true, () => { i++; pergunta(); });
        botaoPe.focus();
      }, tx(q.p)), ret);
    pe(L('Escolha uma resposta', 'Pick an answer'), false, null);
    palco.querySelector('h1').focus();
  }

  function fim(paradoEm) {
    barra.firstChild.style.width = '100%';
    if (passou.length) E.liberarMundos(passou); else E.marcarAntes();
    const comeco = paradoEm || C.mundos.find(x => x.missoes.length && !passou.includes(x.numero))?.numero;
    const primeira = comeco ? C.mundos.find(x => x.numero === comeco).missoes[0] : null;
    som.missao();
    limpar(palco).append(h('div', { class: 'resultado' },
      h('p', { class: 'sobre' }, L('Resultado do teste', 'Test result')),
      h('h1', { tabindex: '-1', class: 'missao-titulo' }, passou.length
        ? L(`${passou.length === 1 ? 'Um mundo liberado' : `${passou.length} mundos liberados`}!`, `${passou.length === 1 ? 'One world' : `${passou.length} worlds`} unlocked!`)
        : L('Vamos começar do começo', "Let's start at the start")),
      fala('bison', h('p', {}, passou.length
        ? L(`Você já domina ${passou.map(n => `o Mundo ${n}`).join(', ')}. As missões de lá ficam abertas para quando quiser revisar. ${comeco ? `Sua próxima bancada é no Mundo ${comeco}.` : 'Você passou em tudo o que já está pronto!'}`, `You already master ${passou.map(n => `World ${n}`).join(', ')}. Its missions stay open whenever you want to review. ${comeco ? `Your next bench is in World ${comeco}.` : 'You passed everything that is ready so far!'}`)
        : L('Sem problema nenhum: o Mundo 01 começa do zero, com lâmpadas. Em dez minutos você já está contando em binário.', 'No problem at all: World 01 starts from scratch, with lamps. In ten minutes you will be counting in binary.')))));
    if (passou.length) festa(palco.querySelector('.resultado'));
    pe(primeira ? L('Ir para a bancada', 'Go to the bench') : t('voltarMapa'), true, () => { location.hash = primeira ? `#/missao/${primeira}` : '#/'; });
    palco.querySelector('h1').focus();
    anunciar(palco.querySelector('h1').textContent);
  }

  abertura();
  return () => { document.body.classList.remove('em-missao'); aoSair?.(); };
}
