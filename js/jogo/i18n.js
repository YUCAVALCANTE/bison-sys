// Bison.sys: textos fixos da interface em PT e EN. tx() lê os textos {pt, en} do conteúdo.
let lang = 'pt';
export const getLang = () => lang;
export function setLang(l) { lang = l === 'en' ? 'en' : 'pt'; document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR'; }
export const tx = o => o == null ? '' : typeof o === 'string' ? o : (o[lang] ?? o.pt ?? '');
export const L = (pt, en) => lang === 'en' ? en : pt;

const T = {
  pt: {
    titulo: 'Bison.sys · Jogar', voltarMapa: 'Voltar à oficina', ajustes: 'Ajustes', fechar: 'Fechar',
    antesTitulo: 'Bem-vinda, bem-vindo à Oficina Sílex',
    antesLead: 'Aqui mora a Sílex-8, uma máquina desmontada. O Bison vai ajudar você a reconstruí-la peça por peça: primeiro lâmpadas que contam, depois portas que decidem, fios que somam e luzes que lembram. Não precisa saber nada de eletrônica nem de programação: só a conta de mais da escola.',
    antesComo: 'Como funciona uma missão', antes1: 'O Bison, a Faísca ou o Quartzo trazem um problema da oficina.', antes2: 'Antes de mexer, você faz uma previsão e diz o quanto tem certeza.', antes3: 'Depois mexe na bancada: acende lâmpadas, encaixa portas, soma coluna por coluna, dá tiques no relógio.', antes4: 'Compara o que aconteceu com o que previu. Quando a surpresa aparece, a ideia firma.', antes5: 'A regra da missão vai para o diário da oficina, com as palavras certas.',
    antesDicas: 'Bom saber', antesD1: 'Errar não custa nada: cada resposta vem explicada e você tenta de novo. Não há vidas nem cronômetro.', antesD2: 'As pistas vêm em degraus: primeiro uma pergunta, depois onde olhar e, por fim, um exemplo resolvido.', antesD3: 'Os sons são de 8 bits e dá para desligar no botão do topo. Tudo o que soa também aparece escrito.', antesD4: 'Tudo funciona com teclado: Tab para andar, Enter ou espaço para ligar um interruptor.',
    comecarZero: 'Começar do zero', jaJoguei: 'Ver a oficina', rever: 'Antes de começar',
    continuarDeOnde: 'Continuar de onde parou', etapaDe: 'etapa {a} de {b}', mundo: 'Mundo {n}', emBreve: 'Em breve',
    nova: 'Nova', emAndamento: 'Em andamento', concluida: 'Concluída', nivel1: 'Reconhecer', nivel2: 'Aplicar', nivel3: 'Transferir',
    xp: '{n} XP',
    licaoTitulo: 'Antes de começar', licaoIdeia: 'A ideia', termosTitulo: 'Palavras desta missão', noDiaADia: 'No dia a dia', naReserva: 'Na Sílex-8',
    exemploResolvido: 'Exemplo resolvido', confira: 'Confira se ficou claro', comecarMissao: 'Começar a missão', pularLicao: 'Já sei isso, pular a lição',
    caderno: 'Caderno', cadernoTx: 'As palavras desta missão, para consultar quando quiser.',
    previsaoTitulo: 'Antes de mexer: sua previsão', certeza: 'Quanta certeza você tem?', certeza1: 'É um chute', certeza2: 'Acho que sim', certeza3: 'Tenho certeza',
    registrarPrevisao: 'Registrar a previsão', previsaoPede: 'Escolha uma resposta e diga quanta certeza tem. Errar a previsão não tira ponto nenhum.',
    previsaoGuardada: 'Previsão registrada. A bancada está liberada.',
    previsaoCerta: 'Sua previsão estava certa.', previsaoErrada: 'Sua previsão não bateu.', previsaoSurpresa: 'Você tinha certeza e não bateu. Ótimo: essa é a surpresa que mais ensina. Guarde o porquê.',
    bancada: 'Bancada', simulacao: 'Simulação', conferir: 'Conferir', responder: 'Responder', suaResposta: 'Sua resposta',
    pista: 'Preciso de uma pista ({a} de {b})', pistaN: 'Pista {n}', exemploComentado: 'Exemplo resolvido',
    seguir: 'Seguir', ok: 'Certo!', quase: 'Quase', nao: 'Ainda não', metaFeita: 'Meta da bancada cumprida.',
    numeroInvalido: 'Escreva um número, como 12.', textoInvalido: 'Escreva a resposta, como 1011 ou 2F.', formatoBits: 'Use só 0 e 1, como 1011.', regraTitulo: 'Para o diário da oficina',
    transfTitulo: 'Agora num caso novo', transfTx: 'Um problema parecido, em outra parte da máquina. É aqui que dá para ver se a ideia ficou: tente sem abrir o exemplo resolvido.',
    resultadoTitulo: 'Missão concluída', nivelTitulo: 'Nível: {n}', nivelExp1: 'Você concluiu usando algum exemplo resolvido. Tente de novo mais tarde, sem ele, para subir de nível.', nivelExp2: 'Você resolveu as etapas por conta própria. Resolva o caso novo sem exemplo para chegar a Transferir.', nivelExp3: 'Você resolveu tudo e ainda aplicou a ideia num caso novo.',
    previsoesAcertos: 'Previsões certas: {a} de {b}', proximaMissao: 'Próxima missão', jogarDeNovo: 'Jogar de novo', retomando: 'Você parou aqui da última vez. Continuando de onde saiu.',
    textoMaior: 'Texto maior', contraste: 'Mais contraste', animacoes: 'Animações', sons: 'Sons de 8 bits', ambiente: 'Zumbido da oficina (som ambiente)', apagarProgresso: 'Apagar meu progresso neste aparelho', apagarQ: 'Tem certeza? Clique de novo para apagar.', apagado: 'Progresso apagado.',
    somLigado: 'Som ligado', somDesligado: 'Som desligado',
    quemBison: 'Bison, guia da oficina', quemFaisca: 'Faísca, aprendiz', quemQuartzo: 'Quartzo, mentor de campo',
    etapa: 'Etapa {a} de {b}', transferencia: 'Caso novo', diario: 'Diário da oficina',
    rodape: 'Bison.sys faz parte da Code Fauna. Gratuito e open source.', erroCarregar: 'Não deu para abrir o jogo. Tente atualizar a página.',
  },
  en: {
    titulo: 'Bison.sys · Play', voltarMapa: 'Back to the workshop', ajustes: 'Settings', fechar: 'Close',
    antesTitulo: 'Welcome to the Flint Workshop',
    antesLead: 'This is home to the Sílex-8, a machine in pieces. Bison will help you rebuild it part by part: first lamps that count, then gates that decide, wires that add and lights that remember. No electronics or coding needed: just school addition.',
    antesComo: 'How a mission works', antes1: 'Bison, Faísca or Quartzo bring a problem from the workshop.', antes2: 'Before touching anything, you make a prediction and say how sure you are.', antes3: 'Then you work at the bench: light lamps, fit gates, add column by column, tick the clock.', antes4: 'You compare what happened with what you predicted. Surprise is where the idea sets.', antes5: 'The mission\'s rule goes into the workshop journal, in the right words.',
    antesDicas: 'Good to know', antesD1: 'Mistakes cost nothing: every answer is explained and you try again. No lives, no timer.', antesD2: 'Hints come in steps: first a question, then where to look, and finally a worked example.', antesD3: 'Sounds are 8-bit and can be turned off with the button at the top. Everything that makes a sound is also written on screen.', antesD4: 'Everything works with a keyboard: Tab to move, Enter or Space to flip a switch.',
    comecarZero: 'Start from scratch', jaJoguei: 'See the workshop', rever: 'Before you start',
    continuarDeOnde: 'Continue where you left off', etapaDe: 'step {a} of {b}', mundo: 'World {n}', emBreve: 'Coming soon',
    nova: 'New', emAndamento: 'In progress', concluida: 'Completed', nivel1: 'Recognise', nivel2: 'Apply', nivel3: 'Transfer',
    xp: '{n} XP',
    licaoTitulo: 'Before you start', licaoIdeia: 'The idea', termosTitulo: 'Words in this mission', noDiaADia: 'In everyday life', naReserva: 'In the Sílex-8',
    exemploResolvido: 'Worked example', confira: 'Check you got it', comecarMissao: 'Start the mission', pularLicao: 'I know this, skip the lesson',
    caderno: 'Notebook', cadernoTx: 'The words in this mission, to look up whenever you like.',
    previsaoTitulo: 'Before you touch: your prediction', certeza: 'How sure are you?', certeza1: 'It\'s a guess', certeza2: 'I think so', certeza3: 'I\'m sure',
    registrarPrevisao: 'Record the prediction', previsaoPede: 'Pick an answer and say how sure you are. A wrong prediction costs nothing.',
    previsaoGuardada: 'Prediction recorded. The bench is open.',
    previsaoCerta: 'Your prediction was right.', previsaoErrada: 'Your prediction didn\'t match.', previsaoSurpresa: 'You were sure and it didn\'t match. Great: this is the kind of surprise that teaches most. Hold on to the why.',
    bancada: 'Bench', simulacao: 'Simulation', conferir: 'Check', responder: 'Answer', suaResposta: 'Your answer',
    pista: 'I need a hint ({a} of {b})', pistaN: 'Hint {n}', exemploComentado: 'Worked example',
    seguir: 'Continue', ok: 'Right!', quase: 'Almost', nao: 'Not yet', metaFeita: 'Bench goal reached.',
    numeroInvalido: 'Type a number, such as 12.', textoInvalido: 'Type the answer, such as 1011 or 2F.', formatoBits: 'Use only 0 and 1, such as 1011.', regraTitulo: 'For the workshop journal',
    transfTitulo: 'Now in a new case', transfTx: 'A similar problem, in another part of the machine. This is where you can tell whether the idea stuck: try without opening the worked example.',
    resultadoTitulo: 'Mission complete', nivelTitulo: 'Level: {n}', nivelExp1: 'You finished using a worked example. Try again later without it to level up.', nivelExp2: 'You solved the steps on your own. Solve the new case without the example to reach Transfer.', nivelExp3: 'You solved everything and applied the idea to a new case.',
    previsoesAcertos: 'Correct predictions: {a} of {b}', proximaMissao: 'Next mission', jogarDeNovo: 'Play again', retomando: 'You stopped here last time. Picking up where you left off.',
    textoMaior: 'Larger text', contraste: 'More contrast', animacoes: 'Animations', sons: '8-bit sounds', ambiente: 'Workshop hum (ambient sound)', apagarProgresso: 'Delete my progress on this device', apagarQ: 'Are you sure? Click again to delete.', apagado: 'Progress deleted.',
    somLigado: 'Sound on', somDesligado: 'Sound off',
    quemBison: 'Bison, workshop guide', quemFaisca: 'Faísca, apprentice', quemQuartzo: 'Quartzo, field mentor',
    etapa: 'Step {a} of {b}', transferencia: 'New case', diario: 'Workshop journal',
    rodape: 'Bison.sys is part of Code Fauna. Free and open source.', erroCarregar: 'Could not open the game. Try reloading the page.',
  },
};

export function t(chave, vars) {
  let s = T[lang][chave] ?? T.pt[chave] ?? chave;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
  return s;
}
