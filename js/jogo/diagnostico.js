// Bison.sys: "Já sei um pouco". Duas perguntas por mundo, uma por vez, na mesma tela focada das missões.
// Acertou as duas de um mundo: o mundo é liberado e o teste segue para o próximo. Errou uma: para ali,
// e a pessoa começa naquele mundo. Ninguém perde nada: as missões liberadas continuam disponíveis para jogar.
import { cenario } from './cenario.js';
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
  '05': [
    { p: { pt: 'Um multiplexador tem A = 0, B = 1 e seletor S = 0. O que sai?', en: 'A multiplexer has A = 0, B = 1 and selector S = 0. What comes out?' },
      op: [o('0, porque S = 0 escolhe A', '0, because S = 0 picks A', true), o('1, porque S = 0 escolhe B', '1, because S = 0 picks B'), o('1, a soma de A e B', '1, the sum of A and B'), o('Nada', 'Nothing')] },
    { p: { pt: 'Como a ALU calcula A − B?', en: 'How does the ALU compute A − B?' },
      op: [o('A + (NÃO B) + 1', 'A + (NOT B) + 1', true), o('A + B', 'A + B'), o('(NÃO A) + B', '(NOT A) + B'), o('Com uma peça só para subtrair', 'With a part just for subtracting')] },
  ],
  '06': [
    { p: { pt: 'Na Sílex-8, a instrução 0001 1110 é LDA 14. Qual parte é o opcode?', en: 'On the Sílex-8, the instruction 0001 1110 is LDA 14. Which part is the opcode?' },
      op: [o('0001', '0001', true), o('1110', '1110'), o('O byte inteiro', 'The whole byte'), o('14', '14')] },
    { p: { pt: 'O que faz um byte da memória ser executado como instrução?', en: 'What makes a memory byte get executed as an instruction?' },
      op: [o('O PC apontar para ele', 'The PC pointing at it', true), o('Ser maior que 15', 'Being greater than 15'), o('Estar no endereço 0', 'Being at address 0'), o('Nada: dados nunca são executados', 'Nothing: data is never executed')] },
  ],
  '07': [
    { p: { pt: 'Qual é a ordem das fases da CPU?', en: 'What is the order of the CPU phases?' },
      op: [o('Busca, decodifica, executa', 'Fetch, decode, execute', true), o('Executa, busca, decodifica', 'Execute, fetch, decode'), o('Decodifica, executa, busca', 'Decode, execute, fetch'), o('Só executa', 'Only execute')] },
    { p: { pt: 'O último resultado foi zero e a instrução é JZ 9. Para onde vai o PC?', en: 'The last result was zero and the instruction is JZ 9. Where does the PC go?' },
      op: [o('Para 9', 'To 9', true), o('Para a instrução de baixo', 'To the next instruction'), o('Para 0', 'To 0'), o('A máquina para', 'The machine halts')] },
  ],
  '08': [
    { p: { pt: 'Num laço de contagem regressiva, o que faz o programa sair do laço?', en: 'In a countdown loop, what makes the program leave the loop?' },
      op: [o('Um JZ quando a conta chega a zero', 'A JZ when the count reaches zero', true), o('O JMP do fim', 'The JMP at the end'), o('O rótulo', 'The label'), o('O HLT do começo', 'The HLT at the start')] },
    { p: { pt: 'PUSH 1, PUSH 2, PUSH 3 e um POP. O que volta para o ACC?', en: 'PUSH 1, PUSH 2, PUSH 3 and one POP. What comes back to ACC?' },
      op: [o('3', '3', true), o('1', '1'), o('6', '6'), o('2', '2')] },
  ],
  '09': [
    { p: { pt: 'O que é um acerto (hit) de cache?', en: 'What is a cache hit?' },
      op: [o('O dado já estava na cache', 'The data was already in the cache', true), o('O dado foi buscado na RAM', 'The data was fetched from RAM'), o('Um erro de memória', 'A memory error'), o('Apagar a cache', 'Clearing the cache')] },
    { p: { pt: 'Uma tabela está guardada linha por linha. Qual percurso aproveita melhor a cache?', en: 'A table is stored row by row. Which traversal makes best use of the cache?' },
      op: [o('Por linhas', 'By rows', true), o('Por colunas', 'By columns'), o('Tanto faz', 'It doesn\'t matter'), o('Em ordem aleatória', 'In random order')] },
  ],
  '10': [
    { p: { pt: 'Na interrupção, quem avisa que há algo novo?', en: 'With an interrupt, who signals that there is something new?' },
      op: [o('O aparelho', 'The device', true), o('O processador, perguntando', 'The processor, by asking'), o('O programador', 'The programmer'), o('A cache', 'The cache')] },
    { p: { pt: 'Na E/S mapeada em memória, como se acende um painel no endereço 15?', en: 'With memory-mapped I/O, how do you light a panel at address 15?' },
      op: [o('Escrevendo nele com STA 15', 'Writing to it with STA 15', true), o('Com uma instrução especial de painel', 'With a special panel instruction'), o('Somando 15 no ACC', 'Adding 15 to ACC'), o('Não dá', 'You can\'t')] },
  ],
  '11': [
    { p: { pt: 'Num pipeline de 4 estágios, quantos ciclos levam 4 instruções independentes?', en: 'In a 4-stage pipeline, how many cycles do 4 independent instructions take?' },
      op: [o('7', '7', true), o('16', '16'), o('4', '4'), o('8', '8')] },
    { p: { pt: 'Um trabalho tem 2 s que não se dividem e 8 s que se dividem. Quanto leva com 4 núcleos?', en: 'A job has 2 s that can\'t be split and 8 s that can. How long with 4 cores?' },
      op: [o('4 s', '4 s', true), o('2,5 s', '2.5 s'), o('10 s', '10 s'), o('2 s', '2 s')] },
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
  const cena = cenario('12');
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
    h('div', { class: 'missao-corpo', tabindex: '-1' }, palco, cena.el),
    h('footer', { class: 'missao-pe' }, h('div', { class: 'missao-pe-in' }, h('div', { class: 'missao-pe-status' }), botaoPe))));

  const progresso = () => { cena.acender(i / fila.length); const pct = Math.round((i / fila.length) * 100); barra.firstChild.style.width = `${pct}%`; barra.setAttribute('aria-valuenow', String(pct)); };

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
