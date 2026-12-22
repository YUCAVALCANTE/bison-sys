# Bison.sys · detalhamento dos 12 mundos

Este documento detalha o currículo do GDD conceitual v1.0 (hub da Code Fauna, `docs/gdd/bison-sys.md`).
Ele **não muda** o que o GDD decidiu (12 mundos, 4 atos, ciclo de 6 etapas, projeto final). O MVP foram os mundos 01 a 04; hoje os 12 estão jogáveis.
Acrescenta o que o GDD deixa em aberto: as missões de cada mundo, a peça da máquina que cada um devolve,
os equívocos que cada mundo desmonta e as escolhas de dinâmica, com o motivo de cada uma.
O que vai além do GDD está marcado com **(além do GDD)**.

## A ideia em uma frase

A Oficina Sílex guarda uma máquina desmontada, a **Sílex-8**. Cada mundo devolve uma peça dela, e cada peça é
construída com as peças dos mundos anteriores: lâmpadas viram portas, portas viram somadores, somadores viram a ALU,
a ALU e a memória viram a CPU. No fim, o programa que você escreveu roda na máquina que você montou.

## Por que estas dinâmicas (pesquisa)

| Dinâmica | De onde vem | Como aparece no jogo |
| --- | --- | --- |
| Construir de baixo para cima, cada peça com a anterior | nand2tetris e Nand Game | Mapa da oficina: a peça de um mundo vira ferramenta do seguinte |
| Contar com cartas de pontos (8, 4, 2, 1) antes de falar em "base 2" | CS Unplugged, atividade *Binary Numbers* | Mundo 01 começa acendendo lâmpadas com pesos; a palavra "binário" vem depois |
| Testar um circuito contra uma tabela de casos, com retorno por caso | Turing Complete e Nand Game | Bancada de circuito: cada linha da tabela verdade acende verde ou vermelha |
| Executar passo a passo com registradores visíveis | Playsemble (estudo com 107 alunos, 2026) e simuladores SAP-1/Little Man Computer | Mundos 06 a 08: busca, decodificação e execução com cada registrador à vista |
| Prever antes de ver, com grau de certeza | Padrão da Code Fauna (Finch.stat, Mole.sql) | Toda etapa com experimento pede uma previsão e mostra a calibração no diário |
| Concretude que esmaece (concreto → ícone → símbolo) | Pesquisa em ensino de matemática e computação | Interruptor e lâmpada → porta desenhada → expressão booleana |
| Exemplos resolvidos e pistas em degraus | Efeito do exemplo resolvido (teoria da carga cognitiva) | Três pistas: pergunta, onde olhar, exemplo comentado |

A dificuldade sobe pela complexidade do problema, nunca pela velocidade (GDD). A primeira tarefa do jogo é
acender lâmpadas até somar 5, e dá para fazer em menos de um minuto.

## Personagens (além do GDD nos nomes)

- **Bison**, o bisão, guia principal. Paciente, fala pouco e mostra a peça funcionando. Não resolve o desafio.
- **Faísca**, a aprendiz da oficina. Traz hipóteses incompletas ("se tem número, é soma, né?") para o jogador conferir.
- **Quartzo**, o mentor de campo. Questiona resultados: "funcionou neste caso; e nos outros três?".

O GDD não define a espécie de Faísca e de Quartzo; como no Finch.stat, eles aparecem como emblemas em pixel art
(uma centelha âmbar e um cristal azul), não como bichos.

## Ato I · Reconhecer e interpretar

### Mundo 01 · Bits — "Lâmpadas que contam"
- **Competências:** bit, valor posicional, binário ↔ decimal, hexadecimal como apelido de 4 bits, quantos valores cabem em *n* bits (2ⁿ), texto como números (ASCII/Unicode).
- **Peça devolvida:** o painel de lâmpadas da Sílex-8.
- **Missões:**
  1. *Acenda o número* — lâmpadas com pesos 8, 4, 2, 1; formar 5, 11 e 15. Transferência: seis lâmpadas (32 a 1), formar 37.
  2. *A placa da oficina* — ler binário, escrever decimal em binário, agrupar de 4 em 4 para o hexadecimal. Transferência: um byte em hexadecimal (2F) em decimal.
  3. *Letras em lâmpadas* — cada letra é um número (A = 65); quantos símbolos cabem em 7 e em 8 bits. Transferência: por que o Unicode precisou de mais bits.
- **Equívocos desmontados:** "binário é outro tipo de número" (é outro jeito de escrever o mesmo número); "hexadecimal é mais um sistema para decorar" (é um apelido curto de 4 bits).

### Mundo 02 · Logic — "Portas que decidem"
- **Competências:** E (AND), OU (OR), NÃO (NOT), NÃO-E (NAND), OU exclusivo (XOR), tabela verdade, circuitos combinacionais, álgebra booleana básica.
- **Peça devolvida:** a caixa de portas lógicas.
- **Missões:**
  1. *Interruptores em fila e lado a lado* — dois interruptores em série (E) e em paralelo (OU); testar todas as combinações. Transferência: porta com três entradas.
  2. *A porta do contra* — NÃO, NÃO-E e o interruptor de escada (XOR); descobrir a porta pela tabela. Transferência: escolher a porta de uma tabela nova.
  3. *Monte o alarme* — circuito com duas portas: toca se (porta aberta E alarme armado) OU botão de pânico. Transferência: votação da maioria (pelo menos 2 de 3).
- **Equívocos desmontados:** "OU quer dizer um ou outro, nunca os dois" (esse é o XOR); "funcionou num caso, então está certo" (teste todas as linhas).

### Mundo 03 · Arithmetic — "Somar com fios"
- **Competências:** soma binária com vai-um, meio-somador, somador completo, somador de largura fixa, estouro (overflow), complemento de dois.
- **Peça devolvida:** o somador de 4 bits.
- **Missões:**
  1. *Somar como na escola* — soma coluna por coluna, da direita para a esquerda, com vai-um. Transferência: uma soma com vai-um em cadeia.
  2. *O meio-somador* — a soma de dois bits é um XOR e o vai-um é um E; montar o circuito. Transferência: por que o somador completo precisa de três entradas.
  3. *O contador que voltou a zero* (missão demonstrativa do GDD) — 1111 + 0001 em 4 bits sem sinal dá 0000 com vai-um 1. Transferência: 0111 + 0001 em complemento de dois.
- **Equívocos desmontados:** "o computador sempre sabe o resultado certo" (só cabe o que a largura permite); "1000 é sempre oito" (depende da interpretação).

### Mundo 04 · Memory — "A luz que lembra"
- **Competências:** realimentação, latch SR, flip-flop D, relógio (clock), borda de subida, registrador com habilitação de carga.
- **Peça devolvida:** o registrador de 4 bits.
- **Missões:**
  1. *A luz que lembra* — latch SR: ligar, soltar e ver que a luz continua. Transferência: o que acontece com S e R ao mesmo tempo.
  2. *O tique do relógio* — flip-flop D: a saída só muda no tique. Transferência: prever a saída depois de uma sequência de tiques.
  3. *Guardar um número* — registrador de 4 bits com "carregar": guardar 1001 e mantê-lo enquanto as entradas mudam. Transferência: tique com carregar desligado.
- **Equívocos desmontados:** "memória é um lugar"; aqui ela é um circuito que se mantém pela própria saída.

**Checkpoint do Ato I:** um painel de 4 bits recebe uma soma que estoura. Você explica o que ficou guardado,
o que se perdeu e como saber que houve estouro, sem calculadora.

## Ato II · Aplicar e construir

### Mundo 05 · ALU — "A bancada de operações"
- **Competências:** multiplexador, seleção de operação, ALU com soma, subtração (por complemento de dois), E, OU; sinalizadores zero, negativo, vai-um e estouro.
- **Peça devolvida:** a ALU da Sílex-8.
- **Missões:** *O seletor de caminhos* (multiplexador 2:1 montado com portas E, OU e NÃO); *Subtrair somando* (A − B = A + não B + 1); *As bandeiras* (quando o zero, o negativo e o estouro acendem).

### Mundo 06 · Instructions — "O idioma da máquina"
- **Competências:** conjunto de instruções (ISA), código de operação (opcode) e operando, formato da instrução, programa armazenado.
- **Peça devolvida:** o decodificador de instruções.
- **Missões:** *Ler uma instrução* (0001 0101 = LDA 5); *Tabela de opcodes da Sílex-8* (LDA, ADD, SUB, STA, OUT, JMP, JZ, HLT); *Programa é dado* (o mesmo byte como número ou como instrução).

### Mundo 07 · CPU — "O ciclo da máquina"
- **Competências:** contador de programa (PC), registrador de instrução, acumulador, busca, decodificação e execução, sinais de controle.
- **Peça devolvida:** a unidade de controle; a Sílex-8 liga pela primeira vez.
- **Missões:** *Um passo de cada vez* (executar LDA e ADD passo a passo); *Onde está o PC?* (prever o PC depois de cada ciclo); *O primeiro programa* (somar dois números da memória e mostrar no painel).

### Mundo 08 · Assembly — "Escrever para a máquina"
- **Competências:** montador, rótulos, saltos condicionais, laços, pilha e chamada de sub-rotina.
- **Peça devolvida:** o montador da oficina.
- **Missões:** *Contagem regressiva* (laço com JZ); *Multiplicar somando* (laço com acumulador); *Guardar para depois* (pilha: empilhar e desempilhar).

**Checkpoint do Ato II:** escrever um programa curto, prever o estado dos registradores depois de 5 ciclos e
conferir na máquina.

## Ato III · Comparar e diagnosticar

### Mundo 09 · Hierarchy — "Perto e longe"
- **Competências:** registradores, cache, RAM e disco; latência; localidade temporal e espacial; acerto e falta de cache.
- **Missões:** *A mesa e o armário* (por que existe cache); *Percorrer em linha ou em coluna* (comparar padrões de acesso); *A taxa de acerto*.
- **Equívoco desmontado:** "mais memória deixa tudo mais rápido".

### Mundo 10 · IO — "Conversar com o mundo"
- **Competências:** barramentos de dados, endereço e controle; E/S mapeada em memória; consulta (polling) versus interrupção.
- **Missões:** *O teclado que chama* (interrupção); *Perguntar o tempo todo* (polling e o custo dele); *Endereço que é um aparelho*.

### Mundo 11 · Parallel — "Várias mãos"
- **Competências:** pipeline, conflitos (hazards) de dados, de controle e estruturais; bolhas; múltiplos núcleos; lei de Amdahl introdutória.
- **Missões:** *A linha de montagem* (pipeline de 4 estágios); *Esperar o resultado* (conflito de dados e bolha); *Dois núcleos não dobram tudo*.
- **Equívoco desmontado:** "frequência maior é sempre mais desempenho" (GDD, riscos e limites).

**Checkpoint do Ato III:** dois programas que fazem a mesma coisa, um com bom padrão de acesso e outro não.
Você diagnostica qual é mais rápido e por quê.

## Ato IV · Integrar e defender

### Mundo 12 · Machine — "A Sílex-8 completa"
- **Competências:** integração das camadas, salto por bandeira (JN), limites do modelo.
- **Missões:** *Do fio ao programa* (ligar cada peça à sua função e rodar o programa que escolhe o maior número com SUB + JN); *Projeto final: a máquina roda*.
- **Projeto final (GDD):** construir a CPU didática com ALU, registradores, memória e conjunto de instruções,
  executar um programa e explicar as limitações. Rubrica do GDD: compreensão 20%, aplicação 30%,
  transferência 30%, justificativa 20%; domínio com 80% ou mais e todos os critérios essenciais.
  No jogo, cada etapa da missão final é um critério: Compreensão (por que a mesma máquina roda qualquer programa),
  Aplicação (escrever o laço que soma de 1 a n), Justificativa (separar limite real, "só mais devagar" e mito) e
  Transferência (programa novo, contar de 1 até n, sem exemplo).

## O que está jogável (12 mundos)

- 35 missões: três por mundo (o Mundo 12 tem duas, a revisão integradora e o projeto final), cada uma com lição curta,
  três etapas e um caso novo (transferência).
- 13 tipos de bancada: lâmpadas com pesos, porta lógica, circuito com encaixe de portas, somador coluna a coluna,
  memória (latch, flip-flop e registrador), tabela, classificar, ALU de 4 bits com bandeiras, a Sílex-8 rodando
  (com montador), cache de mapeamento direto, linha do tempo de polling e interrupção, quadro de pipeline e núcleos (Amdahl).
- A Sílex-8: 16 bytes, instrução = opcode (4 bits) + operando (4 bits); NOP, LDA, ADD, SUB, STA, LDI, JMP, JZ, JN,
  PUSH, POP, CALL, RET, OUT, HLT; ACC de 8 bits, bandeiras Z e N, pilha descendo do endereço 15. O montador aceita
  rótulos, DB, ORG e comentários. `ferramentas/silex.py` é uma cópia em Python que confere, na geração do conteúdo,
  que toda meta da máquina e da ALU é alcançável com o programa ou a solução escrita na missão.
- Previsão com grau de certeza, pistas em três degraus (a última é um exemplo comentado), revisão espaçada
  (caixas de Leitner), meta semanal sem punição, selos por competência e diário da oficina.
- Sons de 8 bits gerados no navegador (nenhum arquivo de áudio), desligáveis no topo e nos ajustes.
- Animações que ilustram estado (fio aceso, vai-um que pula de coluna, relógio que bate) e param com
  "reduzir movimento".
- Conta opcional da Code Fauna e certificado com código de validação ao concluir as 35 missões.

## Limites declarados (GDD)

A Sílex-8 é um modelo simplificado. Ela não tem atrasos de propagação reais, cache de verdade nem
endereçamento complexo, e o jogo diz isso nas telas em que a simplificação importa.
