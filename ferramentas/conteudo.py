"""Conteúdo da página da ementa do Bison.sys, em português e inglês.

Fonte: GDD conceitual do Bison.sys, v1.0 (dezembro de 2026), no hub da Code Fauna (docs/gdd/bison-sys.md),
detalhado em docs/mundos.md. Mudanças de currículo começam no GDD e no docs/mundos.md, não aqui.
"""

ATOS = [
    {
        "no": ("Ato I", "Act I"), "nome": ("Do bit à decisão", "From bit to decision"),
        "sub": ("Reconhecer e interpretar", "Recognize and interpret"),
        "meta": ("Ver que tudo no computador é feito de lâmpadas acesas e apagadas, e que com elas dá para contar, decidir, somar e lembrar.",
                 "See that everything in a computer is made of lamps that are on or off, and that with them you can count, decide, add and remember."),
        "mundos": [
            ("01", "Bits", ("Lâmpadas que contam", "Lamps that count"),
             ("Bit, valor posicional, binário e decimal, hexadecimal como apelido de 4 bits, quantos valores cabem em n bits, letras como números (ASCII e Unicode).",
              "Bit, place value, binary and decimal, hexadecimal as a nickname for 4 bits, how many values fit in n bits, letters as numbers (ASCII and Unicode)."),
             ("Codificar números e caracteres no painel de lâmpadas.", "Encode numbers and characters on the lamp panel.")),
            ("02", "Logic", ("Portas que decidem", "Gates that decide"),
             ("AND, OR, NOT, NAND, XOR, tabela verdade, circuitos combinacionais e álgebra booleana básica.",
              "AND, OR, NOT, NAND, XOR, truth tables, combinational circuits and basic Boolean algebra."),
             ("Montar o circuito de um alarme e testá-lo em todas as linhas da tabela.", "Build an alarm circuit and test it on every row of the table.")),
            ("03", "Arithmetic", ("Somar com fios", "Adding with wires"),
             ("Soma binária com vai-um, meio somador, somador completo, largura fixa, estouro (overflow) e complemento de dois.",
              "Binary addition with carry, half adder, full adder, fixed width, overflow and two's complement."),
             ("Construir um somador de 4 bits e explicar por que 1111 + 0001 volta a 0000.", "Build a 4-bit adder and explain why 1111 + 0001 wraps to 0000.")),
            ("04", "Memory", ("A luz que lembra", "The light that remembers"),
             ("Realimentação, latch SR, flip-flop D, relógio (clock) e registrador com carga.",
              "Feedback, SR latch, D flip-flop, clock and register with load."),
             ("Guardar um número num registrador enquanto as entradas mudam.", "Store a number in a register while the inputs change.")),
        ],
        "checkpoint": ("Um painel de 4 bits recebe uma soma que estoura. Você explica o que ficou guardado, o que se perdeu e como saber que houve estouro, sem calculadora.",
                       "A 4-bit panel receives a sum that overflows. You explain what was stored, what was lost and how to tell there was an overflow, without a calculator."),
        "mitos": [
            ("Binário não é outro tipo de número: é outro jeito de escrever o mesmo número.", "Binary isn't another kind of number: it's another way to write the same number."),
            ("Funcionar num caso não prova o circuito: teste todas as linhas.", "Working in one case doesn't prove a circuit: test every row."),
            ("O computador não “sabe” o resultado certo: só cabe o que a largura permite.", "The computer doesn't “know” the right result: only what the width allows fits."),
            ("Memória não é um lugar: é um circuito que se mantém pela própria saída.", "Memory isn't a place: it's a circuit that holds itself through its own output."),
        ],
    },
    {
        "no": ("Ato II", "Act II"), "nome": ("A máquina pensa", "The machine thinks"),
        "sub": ("Aplicar e construir", "Apply and build"),
        "meta": ("Juntar as peças numa ALU, dar à máquina um idioma de instruções e ver a Sílex-8 executar um programa, passo a passo.",
                 "Put the parts together into an ALU, give the machine a language of instructions and watch the Sílex-8 run a program, step by step."),
        "mundos": [
            ("05", "ALU", ("A bancada de operações", "The operations bench"),
             ("Multiplexador, seleção de operação, soma, subtração por complemento de dois, AND e OR; sinalizadores zero, negativo, vai-um e estouro.",
              "Multiplexer, operation select, addition, subtraction by two's complement, AND and OR; zero, negative, carry and overflow flags."),
             ("Selecionar a função de uma ALU e prever as bandeiras.", "Select an ALU function and predict the flags.")),
            ("06", "Instructions", ("O idioma da máquina", "The machine's language"),
             ("Conjunto de instruções (ISA), opcode e operando, formato da instrução, programa armazenado.",
              "Instruction set (ISA), opcode and operand, instruction format, stored program."),
             ("Decodificar instruções da Sílex-8 e ver que programa também é dado.", "Decode Sílex-8 instructions and see that a program is also data.")),
            ("07", "CPU", ("O ciclo da máquina", "The machine cycle"),
             ("Contador de programa, registrador de instrução, acumulador; busca, decodificação e execução; sinais de controle.",
              "Program counter, instruction register, accumulator; fetch, decode and execute; control signals."),
             ("Simular ciclos de instrução com cada registrador à vista.", "Simulate instruction cycles with every register in view.")),
            ("08", "Assembly", ("Escrever para a máquina", "Writing for the machine"),
             ("Montador, rótulos, saltos condicionais, laços, pilha e sub-rotinas.",
              "Assembler, labels, conditional jumps, loops, stack and subroutines."),
             ("Escrever um laço que multiplica somando.", "Write a loop that multiplies by adding.")),
        ],
        "checkpoint": ("Escrever um programa curto, prever o estado dos registradores depois de 5 ciclos e conferir na máquina.",
                       "Write a short program, predict the registers after 5 cycles and check on the machine."),
        "mitos": [
            ("Subtrair não precisa de um circuito novo: é somar o complemento.", "Subtracting needs no new circuit: it's adding the complement."),
            ("O mesmo byte pode ser número ou instrução: depende de quem lê.", "The same byte can be a number or an instruction: it depends on who reads it."),
        ],
    },
    {
        "no": ("Ato III", "Act III"), "nome": ("A máquina fala com o mundo", "The machine talks to the world"),
        "sub": ("Comparar e diagnosticar", "Compare and diagnose"),
        "meta": ("Entender por que alguns programas são mais rápidos que outros: memória perto e longe, periféricos e trabalho em paralelo.",
                 "Understand why some programs are faster than others: near and far memory, peripherals and parallel work."),
        "mundos": [
            ("09", "Hierarchy", ("Perto e longe", "Near and far"),
             ("Registradores, cache, RAM e disco; latência; localidade temporal e espacial; acerto e falta de cache.",
              "Registers, cache, RAM and disk; latency; temporal and spatial locality; cache hits and misses."),
             ("Comparar padrões de acesso e medir a taxa de acerto.", "Compare access patterns and measure the hit rate.")),
            ("10", "IO", ("Conversar com o mundo", "Talking to the world"),
             ("Barramentos de dados, endereço e controle; E/S mapeada em memória; polling e interrupções.",
              "Data, address and control buses; memory-mapped I/O; polling and interrupts."),
             ("Coordenar um teclado e um painel sem perder teclas.", "Coordinate a keyboard and a panel without losing keystrokes.")),
            ("11", "Parallel", ("Várias mãos", "Many hands"),
             ("Pipeline, conflitos de dados, de controle e estruturais, bolhas, múltiplos núcleos e a lei de Amdahl.",
              "Pipelines, data, control and structural hazards, bubbles, multiple cores and Amdahl's law."),
             ("Analisar dependências e prever o ganho real de dois núcleos.", "Analyze dependencies and predict the real gain of two cores.")),
        ],
        "checkpoint": ("Dois programas fazem a mesma coisa, um com bom padrão de acesso e outro não. Você diagnostica qual é mais rápido e por quê.",
                       "Two programs do the same thing, one with a good access pattern and one without. You diagnose which is faster and why."),
        "mitos": [
            ("Mais memória não deixa tudo mais rápido.", "More memory doesn't make everything faster."),
            ("Frequência maior não é sempre mais desempenho.", "A higher clock speed isn't always more performance."),
            ("Dois núcleos não dobram a velocidade de tudo.", "Two cores don't double the speed of everything."),
        ],
    },
    {
        "no": ("Ato IV", "Act IV"), "nome": ("A máquina inteira", "The whole machine"),
        "sub": ("Integrar e defender", "Integrate and defend"),
        "meta": ("Montar a Sílex-8 completa, rodar nela o seu programa e explicar os limites do modelo.",
                 "Assemble the complete Sílex-8, run your program on it and explain the model's limits."),
        "mundos": [
            ("12", "Machine", ("A Sílex-8 completa", "The complete Sílex-8"),
             ("Integração das camadas, salto por bandeira (JN), limites do modelo e projeto final com rubrica.", "Integrating the layers, jumping on a flag (JN), model limits and a final project with a rubric."),
             ("Escrever e rodar, sem exemplo, um programa na CPU que você construiu.", "Write and run, with no example, a program on the CPU you built.")),
        ],
        "checkpoint": ("O projeto final: construir a CPU didática, executar um programa e defender as escolhas e os limites.",
                       "The final project: build the teaching CPU, run a program and defend the choices and limits."),
        "extensoes": ("A Sílex-8 é um modelo simplificado: não tem atrasos de propagação reais nem endereçamento complexo, e o jogo diz isso onde importa.",
                      "The Sílex-8 is a simplified model: it has no real propagation delays or complex addressing, and the game says so where it matters."),
    },
]

CICLO = [
    (("Observar", "Observe"), ("Receber o contexto da oficina e identificar o problema.", "Get the workshop context and identify the problem.")),
    (("Prever", "Predict"), ("Registrar o resultado esperado e o quanto tem certeza.", "Record the expected result and how sure you are.")),
    (("Construir", "Build"), ("Acender lâmpadas, encaixar portas, somar colunas, dar tiques.", "Light lamps, fit gates, add columns, tick the clock.")),
    (("Testar", "Test"), ("Comparar o que aconteceu com o critério, linha por linha.", "Compare what happened with the criterion, row by row.")),
    (("Refletir", "Reflect"), ("Explicar o erro, a alternativa e o limite. A regra vai para o diário.", "Explain the mistake, the alternative and the limit. The rule goes into the journal.")),
    (("Transferir", "Transfer"), ("Resolver um caso novo com menos apoio.", "Solve a new case with less support.")),
]

PERSONAGENS = [
    ("bison", "Bison", ("Bisão, guia da oficina", "Bison, workshop guide"),
     ("Paciente, fala pouco e mostra a peça funcionando. Ajuda, mas não resolve o desafio por você.", "Patient, says little and shows the part working. He helps, but doesn't solve the challenge for you.")),
    ("faisca", "Faísca", ("Aprendiz da oficina", "Workshop apprentice"),
     ("Traz hipóteses incompletas, como “se tem número, é soma, né?”, para você conferir.", "Brings half-baked hypotheses, like “if there's a number, it's addition, right?”, for you to check.")),
    ("quartzo", "Quartzo", ("Mentor de campo", "Field mentor"),
     ("Questiona resultados: “funcionou neste caso; e nos outros três?”.", "Questions results: “it worked in this case; what about the other three?”.")),
]

RUBRICA = [
    (20, ("Compreensão", "Understanding"), ("Explica conceitos e pré-condições.", "Explains concepts and preconditions.")),
    (30, ("Aplicação", "Application"), ("Resolve a tarefa e valida o resultado.", "Solves the task and validates the result.")),
    (30, ("Transferência", "Transfer"), ("Adapta o método a um problema não visto.", "Adapts the method to an unseen problem.")),
    (20, ("Justificativa", "Justification"), ("Comunica limites, escolhas e riscos.", "Communicates limits, choices and risks.")),
]

FRONTEIRAS = [
    ("raven-sh", "Raven.sh", ("Sistemas operacionais e terminal. O Bison.sys mostra o hardware que sustenta a execução.", "Operating systems and the terminal. Bison.sys shows the hardware underneath.")),
    ("coral-py", "Coral.py", ("Programação em Python. O Bison.sys explica o que acontece dentro da máquina quando o código roda.", "Programming in Python. Bison.sys explains what happens inside the machine when code runs.")),
    ("nautilus-math", "Nautilus.math", ("Matemática para computação. Bases numéricas e lógica aparecem lá na forma de fórmula.", "Math for computing. Number bases and logic appear there as formulas.")),
]

REFERENCIAS = [
    ("https://csed.acm.org/knowledge-areas/", "ACM/IEEE · Computer Science Curricula, knowledge areas"),
    ("https://www.nand2tetris.org/", "Nand to Tetris · The Elements of Computing Systems"),
    ("https://www.csunplugged.org/en/topics/binary-numbers/", "CS Unplugged · Binary numbers"),
]
