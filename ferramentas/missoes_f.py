"""Bison.sys · missões dos mundos 11 (Parallel) e 12 (Machine), com o projeto final."""
from missoes_base import P, op, termo, escolha, numero, previsao, META
from missoes_c import OPCODES

OPCODES_COMPLETA = {
    "legenda": P("A Sílex-8 completa: todas as instruções", "The complete Sílex-8: every instruction"),
    "colunas": [P("Opcode", "Opcode"), P("Nome", "Name"), P("O que faz", "What it does")],
    "linhas": [["0000 (0)", "NOP", P("não faz nada: só passa para a próxima", "does nothing: just moves on to the next one")]] + OPCODES["linhas"][:7] + [
        ["1000 (8)", "JN a", P("pula para a se o último resultado foi negativo (N = 1)", "jumps to a if the last result was negative (N = 1)")],
        ["1001 (9)", "PUSH", P("guarda o ACC na pilha", "pushes ACC onto the stack")],
        ["1010 (10)", "POP", P("tira o topo da pilha para o ACC", "pops the top of the stack into ACC")],
        ["1011 (11)", "CALL a", P("chama a sub-rotina em a", "calls the subroutine at a")],
        ["1100 (12)", "RET", P("volta da sub-rotina", "returns from the subroutine")],
    ] + OPCODES["linhas"][7:],
}

INDEPENDENTES = [{"texto": "R1 ← 1"}, {"texto": "R2 ← 2"}, {"texto": "R3 ← 3"}, {"texto": "R4 ← 4"}]
COM_DEPENDENCIA = [{"texto": "R1 ← 5"}, {"texto": "R2 ← R1 + 1", "dep": True}, {"texto": "R3 ← 7"}, {"texto": "R4 ← R3 + 2", "dep": True}]
# Para esconder as 2 bolhas, são precisas duas instruções independentes entre quem produz e quem usa.
UMA_DEPENDENCIA = [{"texto": "R1 ← 5"}, {"texto": "R2 ← R1 + 1", "dep": True}, {"texto": "R3 ← 7"}, {"texto": "R4 ← 9"}]
REORDENADO = [{"texto": "R1 ← 5"}, {"texto": "R3 ← 7"}, {"texto": "R4 ← 9"}, {"texto": "R2 ← R1 + 1", "depDe": 0}]

MAIOR = """        LDA a
        SUB b       ; a - b: negativo se a < b
        JN bmaior
        LDA a
        OUT
        HLT
bmaior: LDA b
        OUT
        HLT
a:      DB 3
b:      DB 8"""

ESQUELETO_SOMA = """; Projeto final: mostrar 1 + 2 + ... + n
; Use um laço: some n em soma, diminua n, repita até n chegar a 0.

        HLT
n:      DB 4
um:     DB 1
soma:   DB 0"""

SOMA_1_A_N = """laco:   LDA soma
        ADD n
        STA soma
        LDA n
        SUB um
        STA n
        JZ fim
        JMP laco
fim:    LDA soma
        OUT
        HLT
n:      DB 4
um:     DB 1
soma:   DB 0"""

CONTA_ATE_N = """        LDI 1
laco:   OUT
        STA i
        SUB n
        JZ fim
        LDA i
        ADD um
        JMP laco
fim:    HLT
i:      DB 0
n:      DB 4
um:     DB 1"""

RUBRICA = {
    "legenda": P("Rubrica do projeto final", "Final project rubric"),
    "colunas": [P("Critério", "Criterion"), P("Peso", "Weight"), P("O que mostra", "What it shows"), P("Onde", "Where")],
    "linhas": [
        [P("Compreensão", "Understanding"), "20%", P("explicar por que a máquina roda qualquer programa", "explain why the machine runs any program"), P("etapa 1", "step 1")],
        [P("Aplicação", "Application"), "30%", P("escrever e rodar o programa da soma", "write and run the sum program"), P("etapa 2", "step 2")],
        [P("Justificativa", "Justification"), "20%", P("separar limites reais de mitos", "tell real limits from myths"), P("etapa 3", "step 3")],
        [P("Transferência", "Transfer"), "30%", P("resolver um problema novo sozinho", "solve a new problem alone"), P("desafio final", "final challenge")],
    ],
}

# ===================================================================================================
# MUNDO 11 · PARALLEL — "Várias mãos"
# ===================================================================================================
linha = {
    "id": "a-linha-de-montagem", "mundo": "11", "quem": "bison",
    "titulo": P("A linha de montagem", "The assembly line"),
    "seo": {"slug": "pipeline-do-processador", "titulo": P("Pipeline do processador: como várias instruções andam ao mesmo tempo", "Processor pipeline: how several instructions move at once"),
            "descricao": P("Entenda o pipeline: enquanto uma instrução executa, a próxima já é decodificada e outra é buscada. Compare na simulação o processador sem e com pipeline e conte os ciclos.",
                           "Understand the pipeline: while one instruction executes, the next is already being decoded and another fetched. Compare a processor with and without a pipeline in the simulation and count cycles.")},
    "abertura": P("Na lavanderia da oficina, a Faísca lava, seca e dobra **uma** roupa antes de começar a próxima. O Bison coloca a segunda peça na máquina de lavar enquanto a primeira está na secadora. “Mesmas máquinas”, ele diz. “Só que **ninguém fica parado**.”",
                  "In the workshop's laundry, Faísca washes, dries and folds **one** garment before starting the next. Bison puts the second piece in the washer while the first is in the dryer. “Same machines”, he says. “Only **nobody stands idle**.”"),
    "licao": {
        "ideia": [P("A Sílex-8 faz uma instrução inteira por vez: busca, decodifica, executa. Enquanto executa, a parte que busca fica parada. Um **pipeline** separa o trabalho em **estágios** (aqui: Busca, Decodifica, Executa, Grava) e põe uma instrução diferente em cada um.",
                    "The Sílex-8 does one whole instruction at a time: fetch, decode, execute. While it executes, the fetching part sits idle. A **pipeline** splits the work into **stages** (here: Fetch, Decode, Execute, Write back) and puts a different instruction in each."),
                  P("Cada instrução continua levando 4 ciclos, mas uma **termina a cada ciclo**. Com 4 estágios, 4 instruções levam 4 + 3 = 7 ciclos, em vez de 16. Para muitas instruções, fica quase 4 vezes mais rápido.",
                    "Each instruction still takes 4 cycles, but one **finishes every cycle**. With 4 stages, 4 instructions take 4 + 3 = 7 cycles, instead of 16. For many instructions, it's almost 4 times faster.")],
        "termos": [
            termo("Pipeline", "Pipeline", "Dividir a execução em estágios e ter uma instrução diferente em cada um ao mesmo tempo.", "Splitting execution into stages and having a different instruction in each at the same time.",
                  "Linha de montagem; lavar, secar e dobrar ao mesmo tempo peças diferentes.", "An assembly line; washing, drying and folding different pieces at the same time.", "", ""),
            termo("Estágio", "Stage", "Uma parte do trabalho da instrução, feita num ciclo.", "One part of an instruction's work, done in one cycle.", "", "", "", ""),
            termo("Vazão (throughput)", "Throughput", "Quantas instruções terminam por ciclo.", "How many instructions finish per cycle.", "", "", "", ""),
        ],
        "exemplo": {
            "contexto": P("4 instruções independentes, 4 estágios.", "4 independent instructions, 4 stages."),
            "passos": [P("Sem pipeline: 4 × 4 = **16** ciclos.", "Without a pipeline: 4 × 4 = **16** cycles."),
                       P("Com pipeline: a 1ª termina no ciclo 4; as outras, uma por ciclo: **7** ciclos.", "With a pipeline: the 1st finishes at cycle 4; the others, one per cycle: **7** cycles.")],
            "conclusao": P("Nenhuma instrução ficou mais rápida; a fábrica é que produz mais.", "No instruction got faster; the factory just produces more."),
        },
        "confira": {
            "pergunta": P("Com pipeline, quanto tempo leva **cada** instrução, do começo ao fim?", "With a pipeline, how long does **each** instruction take, start to finish?"),
            "opcoes": [op("Os mesmos 4 ciclos", "The same 4 cycles", True, "O ganho vem de sobrepor instruções, não de acelerar cada uma.", "The gain comes from overlapping instructions, not speeding each up."),
                       op("1 ciclo, como na vazão", "1 cycle, like throughput", False, "Uma termina por ciclo, mas cada uma passou pelos 4 estágios.", "One finishes per cycle, but each went through all 4 stages."),
                       op("16 ciclos", "16 cycles", False, "16 é o total de 4 instruções sem pipeline.", "16 is the total for 4 instructions without a pipeline.")],
        },
    },
    "etapas": [
        {"quem": "faisca",
         "pergunta": [P("Rode as 4 instruções **sem** e **com** pipeline e compare os ciclos.", "Run the 4 instructions **without** and **with** a pipeline and compare the cycles.")],
         "previsao": previsao(P("Com pipeline, quantos ciclos?", "With a pipeline, how many cycles?"), [P("4", "4"), P("7", "7"), P("16", "16")], 1,
                              P("A primeira leva 4 ciclos para atravessar a linha; as outras 3 saem uma por ciclo: 4 + 3.", "The first takes 4 cycles to cross the line; the other 3 come out one per cycle: 4 + 3.")),
         "bancada": {"tipo": "pipeline", "instrs": INDEPENDENTES, "rotuloModos": P("Processador", "Processor"),
                     "modos": [{"id": "seq", "nome": P("Sem pipeline", "No pipeline"), "pipeline": False}, {"id": "pipe", "nome": P("Com pipeline", "With pipeline"), "pipeline": True}],
                     "metas": [{"texto": P("Rodar sem pipeline", "Run without a pipeline"), "modo": "seq"}, {"texto": P("Rodar com pipeline", "Run with a pipeline"), "modo": "pipe"}]},
         "resposta": META,
         "pistas": [P("No quadro, cada linha é uma instrução e cada coluna é um ciclo.", "In the chart, each row is an instruction and each column a cycle."), P("Com pipeline, as instruções começam em ciclos seguidos, em escada.", "With a pipeline, instructions start on consecutive cycles, like stairs."),
                    P("Exemplo resolvido: 16 ciclos sem; 7 com.", "Worked example: 16 cycles without; 7 with.")],
         "regra": P("Pipeline de k estágios: n instruções levam k + (n − 1) ciclos.", "A k-stage pipeline: n instructions take k + (n − 1) cycles.")},
        {"quem": "bison",
         "pergunta": [P("Com o mesmo pipeline de 4 estágios, quantos ciclos levam **10** instruções independentes?", "With the same 4-stage pipeline, how many cycles do **10** independent instructions take?")],
         "resposta": numero(13, erros=[(40, P("40 é sem pipeline.", "40 is without a pipeline.")), (10, P("A primeira ainda precisa atravessar os 4 estágios.", "The first still has to cross all 4 stages.")),
                                       (14, P("Quase: 4 para a primeira e mais 1 para cada uma das outras 9.", "Almost: 4 for the first and 1 more for each of the other 9."))]),
         "pistas": [P("A primeira termina no ciclo 4.", "The first finishes at cycle 4."), P("Depois sai uma por ciclo: mais 9.", "Then one per cycle: 9 more."),
                    P("Exemplo resolvido: 4 + 9 = **13** ciclos (sem pipeline: 40).", "Worked example: 4 + 9 = **13** cycles (without a pipeline: 40).")],
         "regra": P("Quanto mais instruções, mais perto o ganho chega do número de estágios.", "The more instructions, the closer the gain gets to the number of stages.")},
        {"quem": "quartzo",
         "pergunta": [P("O Quartzo propõe: “E se a gente dividir em **8 estágios** menores?” O que acontece com o ganho, para muitas instruções?", "Quartzo suggests: “What if we split it into **8** smaller stages?” What happens to the gain, for many instructions?")],
         "resposta": escolha(op("Pode chegar perto de 8 vezes, se os estágios ficarem equilibrados e nada precisar esperar", "It can approach 8 times, if the stages stay balanced and nothing has to wait", True, "É por isso que processadores reais têm muitos estágios, com limites que você verá na próxima missão.", "That's why real processors have many stages, with limits you'll see in the next mission."),
                             op("Fica igual: o número de estágios não importa, porque cada instrução continua fazendo o mesmo trabalho", "It stays the same: the number of stages doesn't matter, because each instruction does the same work", False, "Mais estágios = mais instruções ao mesmo tempo na linha.", "More stages = more instructions on the line at once."),
                             op("Fica mais lento, sempre", "It always gets slower", False, "Cada instrução demora mais ciclos, mas sai uma por ciclo.", "Each instruction takes more cycles, but one comes out per cycle.")),
         "pistas": [P("Com n grande, o tempo é quase n ciclos com pipeline e k × n sem.", "With large n, time is almost n cycles with a pipeline and k × n without."), P("O ganho é perto de k.", "The gain is close to k."),
                    P("Exemplo resolvido: k = 8 → ganho perto de 8, no caso ideal.", "Worked example: k = 8 → gain close to 8, in the ideal case.")],
         "regra": P("Ganho ideal do pipeline ≈ número de estágios.", "Ideal pipeline gain ≈ number of stages.")},
    ],
    "transferencia": {
        "quem": "quartzo",
        "pergunta": [P("Uma lavanderia tem 3 etapas de 1 hora: lavar, secar, dobrar. Usando as três máquinas em linha, quantas horas levam **5** cestos?", "A laundry has 3 one-hour steps: wash, dry, fold. Using the three machines as a line, how many hours do **5** baskets take?")],
        "resposta": numero(7, unidade="h", erros=[(15, P("15 é um cesto por vez.", "15 is one basket at a time.")), (5, P("O primeiro cesto ainda leva 3 horas para sair.", "The first basket still takes 3 hours to come out."))]),
        "pistas": [P("É um pipeline de 3 estágios.", "It's a 3-stage pipeline."), P("k + (n − 1).", "k + (n − 1)."),
                   P("Exemplo resolvido: 3 + 4 = **7** horas.", "Worked example: 3 + 4 = **7** hours.")],
        "regra": P("Pipeline é uma ideia geral: qualquer trabalho em etapas pode se sobrepor.", "Pipelining is a general idea: any work in steps can overlap."),
    },
    "revisao": [{"quem": "bison", "pergunta": P("O que o pipeline melhora?", "What does a pipeline improve?"),
                 "resposta": escolha(op("Quantas instruções terminam por ciclo (vazão)", "How many instructions finish per cycle (throughput)", True, "Cada instrução continua levando o mesmo tempo.", "Each instruction still takes the same time."),
                                     op("Quanto tempo cada instrução leva, do começo ao fim", "How long each instruction takes, from start to finish", False, "Esse continua igual.", "That stays the same."),
                                     op("O tamanho da memória", "Memory size", False, "Não tem relação.", "Unrelated."))}],
    "diario": P("Pipeline: estágios (Busca, Decodifica, Executa, Grava) com uma instrução diferente em cada. n instruções em k estágios: k + (n − 1) ciclos. Melhora a vazão; cada instrução leva o mesmo tempo. Ganho ideal ≈ k.",
                "Pipeline: stages (Fetch, Decode, Execute, Write back) with a different instruction in each. n instructions in k stages: k + (n − 1) cycles. It improves throughput; each instruction takes the same time. Ideal gain ≈ k."),
}

esperar = {
    "id": "esperar-o-resultado", "mundo": "11", "quem": "faisca",
    "titulo": P("Esperar o resultado", "Waiting for the result"),
    "seo": {"slug": "conflitos-de-dados-no-pipeline", "titulo": P("Conflitos de dados no pipeline: bolhas e reordenação de instruções", "Data hazards in the pipeline: bubbles and instruction reordering"),
            "descricao": P("Veja o que acontece quando uma instrução precisa do resultado da anterior: o pipeline espera e cria bolhas. Aprenda a reordenar instruções independentes para não perder ciclos.",
                           "See what happens when an instruction needs the result of the previous one: the pipeline waits and creates bubbles. Learn to reorder independent instructions so no cycles are lost.")},
    "abertura": P("A linha de montagem da Faísca travou. A instrução **R2 ← R1 + 1** chegou para ser decodificada, mas **R1 ainda não foi gravado**: a instrução de cima está no meio do caminho. “Ela vai ter que esperar”, diz o Bison. “E quem espera numa linha de montagem…”",
                  "Faísca's assembly line jammed. The instruction **R2 ← R1 + 1** arrived to be decoded, but **R1 hasn't been written yet**: the instruction above is halfway along. “It'll have to wait”, says Bison. “And whoever waits on an assembly line…”"),
    "licao": {
        "ideia": [P("Quando uma instrução precisa do resultado da anterior, há um **conflito de dados** (hazard). Ela não pode seguir até o valor ser gravado. Os ciclos em que a linha fica esperando são **bolhas**: estágios vazios.",
                    "When an instruction needs the previous one's result, there's a **data hazard**. It can't move on until the value is written. The cycles in which the line waits are **bubbles**: empty stages."),
                  P("Truque: se houver instruções **independentes** por perto, dá para **reordenar**, colocando-as entre as duas que dependem uma da outra. Nesta linha, cada instrução no meio esconde uma bolha: com duas, a espera some. O resultado é o mesmo, e a linha não para. Compiladores fazem isso o tempo todo.",
                    "Trick: if there are **independent** instructions nearby, you can **reorder**, placing them between the two that depend on each other. On this line, each instruction in between hides one bubble: with two, the wait is gone. The result is the same, and the line doesn't stop. Compilers do this all the time.")],
        "termos": [
            termo("Conflito de dados (hazard)", "Data hazard", "Uma instrução precisa de um valor que a anterior ainda não gravou.", "An instruction needs a value the previous one hasn't written yet.", "", "", "", ""),
            termo("Bolha", "Bubble", "Ciclo em que um estágio fica vazio porque a instrução está esperando.", "A cycle in which a stage sits empty because the instruction is waiting.",
                  "A roupa molhada esperando a secadora liberar.", "The wet laundry waiting for the dryer to free up.", "", ""),
            termo("Reordenar", "Reordering", "Trocar a ordem de instruções independentes sem mudar o resultado.", "Changing the order of independent instructions without changing the result.", "", "", "", ""),
        ],
        "exemplo": {
            "contexto": P("R1 ← 5, depois R2 ← R1 + 1.", "R1 ← 5, then R2 ← R1 + 1."),
            "passos": [P("R1 ← 5 grava no ciclo 4.", "R1 ← 5 writes back at cycle 4."),
                       P("R2 ← R1 + 1 só pode decodificar depois disso: começa 2 ciclos atrasada. **2 bolhas**.", "R2 ← R1 + 1 can only decode after that: it starts 2 cycles late. **2 bubbles**.")],
            "conclusao": P("Uma dependência custou 2 ciclos. Duas dependências, 4.", "One dependency cost 2 cycles. Two dependencies, 4."),
        },
        "confira": {
            "pergunta": P("Qual destes pares causa conflito de dados?", "Which of these pairs causes a data hazard?"),
            "opcoes": [op("R1 ← 5 e depois R2 ← R1 + 1", "R1 ← 5 then R2 ← R1 + 1", True, "A segunda usa o R1 que a primeira ainda está gravando.", "The second uses the R1 the first is still writing."),
                       op("R1 ← 5 e depois R3 ← 7", "R1 ← 5 then R3 ← 7", False, "São independentes.", "They're independent."),
                       op("R3 ← 7 e depois R1 ← 5", "R3 ← 7 then R1 ← 5", False, "Também independentes.", "Also independent.")],
        },
    },
    "etapas": [
        {"quem": "faisca",
         "pergunta": [P("Rode o programa com duas dependências, sem e com pipeline.", "Run the program with two dependencies, without and with a pipeline.")],
         "bancada": {"tipo": "pipeline", "instrs": COM_DEPENDENCIA, "rotuloModos": P("Processador", "Processor"),
                     "modos": [{"id": "seq", "nome": P("Sem pipeline", "No pipeline"), "pipeline": False}, {"id": "pipe", "nome": P("Com pipeline", "With pipeline"), "pipeline": True}],
                     "metas": [{"texto": P("Rodar sem pipeline", "Run without a pipeline"), "modo": "seq"}, {"texto": P("Rodar com pipeline", "Run with a pipeline"), "modo": "pipe"}]},
         "resposta": numero(4, pergunta=P("Quantas bolhas apareceram com pipeline?", "How many bubbles showed up with the pipeline?"), erros=[(2, P("São duas dependências, cada uma com 2 bolhas.", "There are two dependencies, each with 2 bubbles."))]),
         "esperarMeta": True,
         "pistas": [P("As bolhas aparecem riscadas no quadro.", "Bubbles show up hatched in the chart."), P("Cada instrução com “R… + …” usa o resultado da de cima.", "Each instruction with “R… + …” uses the result of the one above."),
                    P("Exemplo resolvido: 2 + 2 = **4** bolhas; 11 ciclos em vez de 7.", "Worked example: 2 + 2 = **4** bubbles; 11 cycles instead of 7.")],
         "regra": P("Cada dependência com a instrução anterior custa bolhas no pipeline.", "Each dependency on the previous instruction costs bubbles in the pipeline.")},
        {"quem": "bison",
         "pergunta": [P("Outro programa: só **R2 ← R1 + 1** depende de alguém. O Bison reordenou e pôs as duas instruções independentes, R3 e R4, no meio. Rode a ordem original e a reordenada.", "Another program: only **R2 ← R1 + 1** depends on something. Bison reordered it and put the two independent instructions, R3 and R4, in the middle. Run the original order and the reordered one.")],
         "previsao": previsao(P("Quantos ciclos a versão reordenada vai levar?", "How many cycles will the reordered version take?"), [P("9, igual", "9, the same"), P("7, sem bolhas", "7, no bubbles"), P("16", "16")], 1,
                              P("Entre R1 ← 5 e R2 ← R1 + 1 agora há duas instruções: R1 grava no ciclo 4, e R2 só decodifica no ciclo 5. Ninguém espera.", "Between R1 ← 5 and R2 ← R1 + 1 there are now two instructions: R1 writes back at cycle 4, and R2 only decodes at cycle 5. Nobody waits.")),
         "bancada": {"tipo": "pipeline", "instrs": UMA_DEPENDENCIA, "rotuloModos": P("Ordem", "Order"),
                     "modos": [{"id": "orig", "nome": P("Ordem original", "Original order"), "pipeline": True},
                               {"id": "reord", "nome": P("Reordenada", "Reordered"), "pipeline": True, "instrs": REORDENADO}],
                     "metas": [{"texto": P("Rodar a ordem original", "Run the original order"), "modo": "orig"}, {"texto": P("Rodar a reordenada", "Run the reordered one"), "modo": "reord"}]},
         "resposta": numero(7, pergunta=P("Quantos ciclos levou a versão reordenada?", "How many cycles did the reordered version take?"), erros=[(9, P("Essa é a ordem original, com 2 bolhas.", "That's the original order, with 2 bubbles.")), (8, P("Seria com uma instrução só no meio: sobraria 1 bolha.", "That would be with just one instruction in between: 1 bubble would remain."))]),
         "esperarMeta": True,
         "pistas": [P("Olhe a tabela de comparação.", "Look at the comparison table."), P("Sem bolhas, 4 instruções levam 4 + 3 ciclos.", "With no bubbles, 4 instructions take 4 + 3 cycles."),
                    P("Exemplo resolvido: **7** ciclos, mesmo resultado nos registradores.", "Worked example: **7** cycles, same result in the registers.")],
         "regra": P("Intercalar instruções independentes esconde a espera: aqui, uma por bolha.", "Interleaving independent instructions hides the wait: here, one per bubble.")},
        {"quem": "quartzo",
         "pergunta": [P("A Faísca quer reordenar mais: pôr **R2 ← R1 + 1** antes de **R1 ← 5**. Pode?", "Faísca wants to reorder further: put **R2 ← R1 + 1** before **R1 ← 5**. Is that allowed?")],
         "resposta": escolha(op("Não: R2 usaria o R1 antigo, e o resultado mudaria", "No: R2 would use the old R1, and the result would change", True, "Reordenar só vale quando o resultado continua o mesmo.", "Reordering is only allowed when the result stays the same."),
                             op("Sim: a ordem nunca importa, porque o pipeline junta os resultados no fim", "Yes: order never matters, because the pipeline merges the results at the end", False, "Importa quando uma usa o resultado da outra.", "It matters when one uses the other's result."),
                             op("Sim, desde que tenha pipeline", "Yes, as long as there's a pipeline", False, "O pipeline não muda o significado do programa.", "The pipeline doesn't change the program's meaning.")),
         "pistas": [P("O que R2 ← R1 + 1 calcularia se R1 ainda não fosse 5?", "What would R2 ← R1 + 1 compute if R1 weren't 5 yet?"), P("Dependências definem uma ordem obrigatória.", "Dependencies define a required order."),
                    P("Exemplo resolvido: não pode; quem depende vem sempre depois de quem produz.", "Worked example: it can't; the consumer always comes after the producer.")],
         "regra": P("Só se reordena o que é independente: quem usa um valor vem depois de quem o produz.", "Only independent instructions are reordered: whoever uses a value comes after whoever produces it.")},
    ],
    "transferencia": {
        "quem": "quartzo",
        "pergunta": [P("Seis instruções num pipeline de 4 estágios, **cada uma dependendo da anterior** (2 bolhas por dependência). Quantos ciclos?", "Six instructions in a 4-stage pipeline, **each depending on the previous one** (2 bubbles per dependency). How many cycles?")],
        "resposta": numero(19, erros=[(9, P("9 seria sem nenhuma dependência.", "9 would be with no dependencies at all.")), (24, P("24 é sem pipeline.", "24 is without a pipeline.")),
                                      (21, P("A primeira instrução não depende de ninguém: são 5 dependências.", "The first instruction depends on nothing: there are 5 dependencies."))]),
        "pistas": [P("Sem dependências: 4 + 5 = 9 ciclos.", "With no dependencies: 4 + 5 = 9 cycles."), P("São 5 dependências (da 2ª à 6ª), 2 bolhas cada.", "There are 5 dependencies (2nd to 6th), 2 bubbles each."),
                   P("Exemplo resolvido: 9 + 5 × 2 = **19** ciclos, quase o dobro.", "Worked example: 9 + 5 × 2 = **19** cycles, almost double.")],
        "regra": P("Ciclos = k + (n − 1) + bolhas. Uma corrente de dependências come o ganho do pipeline.", "Cycles = k + (n − 1) + bubbles. A chain of dependencies eats the pipeline's gain."),
    },
    "revisao": [{"quem": "faisca", "pergunta": P("O que é uma bolha no pipeline?", "What is a bubble in the pipeline?"),
                 "resposta": escolha(op("Um ciclo em que um estágio fica vazio esperando um resultado", "A cycle in which a stage sits empty waiting for a result", True, "Tempo perdido.", "Lost time."),
                                     op("Uma instrução extra que o programador escreve para o pipeline descansar", "An extra instruction the programmer writes so the pipeline can rest", False, "Não faz trabalho nenhum: é espera.", "It does no work: it's waiting."),
                                     op("Um erro de cálculo", "A calculation error", False, "O resultado fica certo; só demora mais.", "The result stays right; it just takes longer."))}],
    "diario": P("Conflito de dados: uma instrução precisa do resultado da anterior e espera (bolhas). Reordenar instruções independentes esconde a espera sem mudar o resultado. Quem usa um valor vem sempre depois de quem o produz.",
                "Data hazard: an instruction needs the previous one's result and waits (bubbles). Reordering independent instructions hides the wait without changing the result. Whoever uses a value always comes after whoever produces it."),
}

nucleos = {
    "id": "dois-nucleos-nao-dobram-tudo", "mundo": "11", "quem": "quartzo",
    "titulo": P("Dois núcleos não dobram tudo", "Two cores don't double everything"),
    "seo": {"slug": "lei-de-amdahl-e-processadores-multinucleo", "titulo": P("Lei de Amdahl: por que mais núcleos não deixam tudo mais rápido", "Amdahl's law: why more cores don't make everything faster"),
            "descricao": P("Entenda processadores com vários núcleos e a lei de Amdahl: a parte do trabalho que não se divide limita o ganho. Simule 1, 2, 4 e 8 núcleos e calcule o tempo e o ganho.",
                           "Understand multicore processors and Amdahl's law: the part of the work that can't be split limits the gain. Simulate 1, 2, 4 and 8 cores and compute time and speedup.")},
    "abertura": P("A oficina comprou uma segunda Sílex-8. A Faísca comemora: “Agora tudo fica duas vezes mais rápido!” O Quartzo aponta para a única **chave de fenda** da oficina: “Tudo o que precisa dela continua na fila.”",
                  "The workshop bought a second Sílex-8. Faísca cheers: “Now everything will be twice as fast!” Quartzo points to the workshop's only **screwdriver**: “Everything that needs it is still in line.”"),
    "licao": {
        "ideia": [P("Um processador com vários **núcleos** é como várias Sílex-8 lado a lado. Um trabalho que se divide em partes independentes fica mais rápido. Mas quase todo programa tem uma parte que **não se divide** (preparar, juntar os resultados, a chave de fenda única).",
                    "A processor with several **cores** is like several Sílex-8s side by side. A job that splits into independent parts gets faster. But almost every program has a part that **can't be split** (preparing, joining results, the single screwdriver)."),
                  P("**Lei de Amdahl**: tempo = parte que não se divide + parte dividida ÷ núcleos. Com 2 s fixos e 8 s divisíveis: 1 núcleo leva 10 s; 8 núcleos levam 2 + 1 = 3 s. Nunca menos que 2 s, por mais núcleos que se ponha.",
                    "**Amdahl's law**: time = part that can't be split + split part ÷ cores. With 2 s fixed and 8 s splittable: 1 core takes 10 s; 8 cores take 2 + 1 = 3 s. Never under 2 s, however many cores you add.")],
        "termos": [
            termo("Núcleo", "Core", "Uma unidade de processamento completa; um processador moderno tem vários.", "A complete processing unit; a modern processor has several.", "", "", "", ""),
            termo("Lei de Amdahl", "Amdahl's law", "O ganho com mais núcleos é limitado pela parte que não se divide.", "The gain from more cores is limited by the part that can't be split.",
                  "Dez pessoas descascam batatas mais rápido, mas a panela ferve no mesmo tempo.", "Ten people peel potatoes faster, but the pot boils in the same time.", "", ""),
            termo("Ganho (speedup)", "Speedup", "Tempo com 1 núcleo ÷ tempo com vários.", "Time with 1 core ÷ time with several.", "", "", "", ""),
        ],
        "exemplo": {
            "contexto": P("2 s que não se dividem + 8 s divisíveis.", "2 s that can't be split + 8 s splittable."),
            "passos": [P("2 núcleos: 2 + 8 ÷ 2 = **6 s** (ganho 10 ÷ 6 ≈ 1,7).", "2 cores: 2 + 8 ÷ 2 = **6 s** (speedup 10 ÷ 6 ≈ 1.7)."),
                       P("4 núcleos: 2 + 2 = **4 s** (ganho 2,5).", "4 cores: 2 + 2 = **4 s** (speedup 2.5)."),
                       P("Infinitos núcleos: 2 + 0 = **2 s** (ganho máximo 5).", "Infinite cores: 2 + 0 = **2 s** (maximum speedup 5).")],
            "conclusao": P("Dobrar os núcleos não dobrou a velocidade.", "Doubling the cores didn't double the speed."),
        },
        "confira": {
            "pergunta": P("O que limita o ganho de pôr mais núcleos?", "What limits the gain from adding cores?"),
            "opcoes": [op("A parte do trabalho que não se divide", "The part of the work that can't be split", True, "Ela leva o mesmo tempo com qualquer número de núcleos.", "It takes the same time with any number of cores."),
                       op("O tamanho da tela", "The screen size", False, "Não tem relação.", "Unrelated."),
                       op("Nada: o ganho é sempre igual ao número de núcleos", "Nothing: the gain always equals the number of cores", False, "Só se tudo se dividisse perfeitamente, o que é raro.", "Only if everything split perfectly, which is rare.")],
        },
    },
    "etapas": [
        {"quem": "quartzo",
         "pergunta": [P("O trabalho tem **2 s** que não se dividem e **8 s** que se dividem. Rode com 1, 2, 4 e 8 núcleos.", "The job has **2 s** that can't be split and **8 s** that can. Run with 1, 2, 4 and 8 cores.")],
         "previsao": previsao(P("Com 8 núcleos, o trabalho fica quantas vezes mais rápido?", "With 8 cores, how many times faster does the job get?"), [P("8 vezes", "8 times"), P("Um pouco mais de 3 vezes", "A bit over 3 times"), P("2 vezes", "2 times")], 1,
                              P("10 ÷ (2 + 1) ≈ 3,3. A parte fixa pesa cada vez mais.", "10 ÷ (2 + 1) ≈ 3.3. The fixed part weighs more and more.")),
         "bancada": {"tipo": "nucleos", "serial": 2, "paralelo": 8, "rotuloModos": P("Núcleos", "Cores"),
                     "modos": [{"id": "n1", "nome": P("1 núcleo", "1 core"), "nucleos": 1}, {"id": "n2", "nome": P("2 núcleos", "2 cores"), "nucleos": 2},
                               {"id": "n4", "nome": P("4 núcleos", "4 cores"), "nucleos": 4}, {"id": "n8", "nome": P("8 núcleos", "8 cores"), "nucleos": 8}],
                     "metas": [{"texto": P("Rodar com 1", "Run with 1"), "modo": "n1"}, {"texto": P("Rodar com 2", "Run with 2"), "modo": "n2"},
                               {"texto": P("Rodar com 4", "Run with 4"), "modo": "n4"}, {"texto": P("Rodar com 8", "Run with 8"), "modo": "n8"}]},
         "resposta": numero(4, unidade="s", pergunta=P("Quanto tempo levou com 4 núcleos?", "How long did it take with 4 cores?"), erros=[(2.5, P("2,5 é o ganho. Pergunta-se o tempo.", "2.5 is the speedup. The question asks for the time.")), (2, P("2 s é só a parte que não se divide.", "2 s is only the part that can't be split."))]),
         "esperarMeta": True,
         "pistas": [P("Tempo = 2 + 8 ÷ núcleos.", "Time = 2 + 8 ÷ cores."), P("8 ÷ 4 = 2.", "8 ÷ 4 = 2."),
                    P("Exemplo resolvido: 2 + 2 = **4 s**.", "Worked example: 2 + 2 = **4 s**.")],
         "regra": P("Tempo com n núcleos = parte fixa + parte divisível ÷ n.", "Time with n cores = fixed part + splittable part ÷ n.")},
        {"quem": "faisca",
         "pergunta": [P("E com **infinitos** núcleos? Qual é o menor tempo possível para esse trabalho?", "And with **infinite** cores? What's the shortest possible time for this job?")],
         "resposta": numero(2, unidade="s", erros=[(0, P("A parte que não se divide continua lá.", "The part that can't be split is still there.")), (10, P("10 s é com 1 núcleo.", "10 s is with 1 core."))]),
         "pistas": [P("8 ÷ infinito é quase 0.", "8 ÷ infinity is almost 0."), P("Sobra a parte que não se divide.", "What's left is the part that can't be split."),
                    P("Exemplo resolvido: **2 s**; ganho máximo 10 ÷ 2 = 5 vezes.", "Worked example: **2 s**; maximum speedup 10 ÷ 2 = 5 times.")],
         "regra": P("Ganho máximo = tempo total ÷ parte que não se divide.", "Maximum speedup = total time ÷ part that can't be split.")},
        {"quem": "bison",
         "pergunta": [P("Para deixar esse programa mais rápido em 8 núcleos, onde vale mais a pena trabalhar?", "To make this program faster on 8 cores, where is it most worth working?")],
         "resposta": escolha(op("Diminuir a parte que não se divide", "Shrinking the part that can't be split", True, "Com 8 núcleos ela já é 2 dos 3 segundos.", "With 8 cores it's already 2 of the 3 seconds."),
                             op("Comprar 16 núcleos", "Buying 16 cores", False, "Iria de 3 s para 2,5 s: pouco.", "It would go from 3 s to 2.5 s: not much."),
                             op("Dividir ainda mais a parte divisível", "Splitting the splittable part even further", False, "Ela já está dividida; só leva 1 s.", "It's already split; it only takes 1 s.")),
         "pistas": [P("Com 8 núcleos: 2 s fixos + 1 s dividido.", "With 8 cores: 2 s fixed + 1 s split."), P("Qual das duas partes é a maior agora?", "Which of the two parts is bigger now?"),
                    P("Exemplo resolvido: a parte fixa (2 de 3 s) é o gargalo.", "Worked example: the fixed part (2 of 3 s) is the bottleneck.")],
         "regra": P("Com muitos núcleos, o gargalo é a parte que não se divide.", "With many cores, the bottleneck is the part that can't be split.")},
    ],
    "transferencia": {
        "quem": "quartzo",
        "pergunta": [P("Um relatório tem **1 min** que não se divide e **9 min** que se dividem. Com **3** núcleos, quantos minutos leva?", "A report has **1 min** that can't be split and **9 min** that can. With **3** cores, how many minutes does it take?")],
        "resposta": numero(4, unidade="min", erros=[(3.33, P("Tudo dividido por 3 só se nada fosse fixo.", "Everything divided by 3 only if nothing were fixed.")), (10, P("10 min é com 1 núcleo.", "10 min is with 1 core."))]),
        "pistas": [P("Tempo = fixo + divisível ÷ núcleos.", "Time = fixed + splittable ÷ cores."), P("9 ÷ 3 = 3.", "9 ÷ 3 = 3."),
                   P("Exemplo resolvido: 1 + 3 = **4 min** (ganho 2,5, não 3).", "Worked example: 1 + 3 = **4 min** (speedup 2.5, not 3).")],
        "regra": P("Amdahl vale para qualquer trabalho dividido entre várias mãos.", "Amdahl applies to any work divided among many hands."),
    },
    "revisao": [{"quem": "quartzo", "pergunta": P("Um trabalho é metade divisível e metade não. Qual o ganho máximo, com infinitos núcleos?", "A job is half splittable and half not. What's the maximum speedup, with infinite cores?"),
                 "resposta": escolha(op("2 vezes", "2 times", True, "Sobra a metade fixa: o tempo cai no máximo à metade.", "The fixed half remains: time drops at most by half."),
                                     op("Infinitas vezes", "Infinite times", False, "A parte fixa não some.", "The fixed part doesn't disappear."),
                                     op("Nenhum ganho", "No gain", False, "A metade divisível fica mais rápida.", "The splittable half does get faster."))}],
    "diario": P("Vários núcleos aceleram só a parte que se divide. Amdahl: tempo = parte fixa + parte divisível ÷ núcleos. Ganho máximo = total ÷ parte fixa. Com muitos núcleos, o gargalo é a parte que não se divide.",
                "Several cores speed up only the part that splits. Amdahl: time = fixed part + splittable part ÷ cores. Maximum speedup = total ÷ fixed part. With many cores, the bottleneck is the part that can't be split."),
}

# ===================================================================================================
# MUNDO 12 · MACHINE — "A Sílex-8 completa"
# ===================================================================================================
fio_programa = {
    "id": "do-fio-ao-programa", "mundo": "12", "quem": "bison",
    "titulo": P("Do fio ao programa", "From wire to program"),
    "seo": {"slug": "como-o-computador-funciona-do-bit-ao-programa", "titulo": P("Como o computador funciona, do bit ao programa: revisão completa", "How a computer works, from bit to program: full review"),
            "descricao": P("Junte todas as peças: bits, portas, somador, registradores, ALU, instruções, ciclo da CPU, memória e entrada e saída. Rode um programa que decide sozinho qual número é maior.",
                           "Put all the parts together: bits, gates, adder, registers, ALU, instructions, CPU cycle, memory and input/output. Run a program that decides on its own which number is larger.")},
    "abertura": P("A Sílex-8 está montada. O Bison apaga as luzes da oficina e deixa só os LEDs piscando. “Lembra da primeira lâmpada que você acendeu? **Tudo isto** é feito daquilo. Vamos seguir uma instrução do fio até o programa.”",
                  "The Sílex-8 is assembled. Bison turns off the workshop lights and leaves only the LEDs blinking. “Remember the first lamp you lit? **All of this** is made of that. Let's follow one instruction from wire to program.”"),
    "licao": {
        "ideia": [P("Cada mundo construiu uma camada: **bits** (01) viram **portas** (02), que viram **somadores** (03) e **registradores** (04); juntos formam a **ALU** (05). As **instruções** (06) dizem à **CPU** (07) o que fazer, e o **assembly** (08) torna isso escrevível.",
                    "Each world built a layer: **bits** (01) become **gates** (02), which become **adders** (03) and **registers** (04); together they make the **ALU** (05). **Instructions** (06) tell the **CPU** (07) what to do, and **assembly** (08) makes that writable."),
                  P("Em volta, a **cache** (09) deixa a memória perto, a **E/S** (10) conversa com o mundo e o **paralelismo** (11) faz várias coisas ao mesmo tempo. A última instrução nova, **JN** (pula se negativo), usa a bandeira N para decidir.",
                    "Around it, the **cache** (09) keeps memory close, **I/O** (10) talks to the world and **parallelism** (11) does several things at once. The last new instruction, **JN** (jump if negative), uses the N flag to decide.")],
        "termos": [
            termo("Camadas de abstração", "Layers of abstraction", "Cada camada usa a de baixo sem precisar pensar nos detalhes dela.", "Each layer uses the one below without thinking about its details.",
                  "Dirigir sem saber como funciona o motor.", "Driving without knowing how the engine works.", "", ""),
            termo("JN (salto se negativo)", "JN (jump if negative)", "Salta se a bandeira N estiver acesa.", "Jumps if the N flag is on.", "", "", "Com SUB, compara dois números.", "With SUB, compares two numbers."),
        ],
        "exemplo": {
            "contexto": P("Seguindo **SUB b** pelas camadas.", "Following **SUB b** through the layers."),
            "passos": [P("O PC aponta o endereço; a memória entrega o byte pelo barramento (busca).", "The PC points to the address; memory delivers the byte over the bus (fetch)."),
                       P("A unidade de controle lê o opcode 3 e escolhe Subtrair na ALU (decodifica).", "The control unit reads opcode 3 and chooses Subtract on the ALU (decode)."),
                       P("A ALU soma A + NÃO B + 1 com somadores de portas; o ACC, feito de flip-flops, guarda; as bandeiras acendem (executa).", "The ALU adds A + NOT B + 1 with gate-built adders; ACC, made of flip-flops, stores it; the flags light up (execute).")],
            "bancada": {"tipo": "tabela", **OPCODES_COMPLETA},
            "conclusao": P("Uma linha de assembly atravessa todos os mundos.", "One line of assembly crosses every world."),
        },
        "confira": {
            "pergunta": P("Do que é feito o ACC?", "What is ACC made of?"),
            "opcoes": [op("De flip-flops, que são portas com realimentação", "Flip-flops, which are gates with feedback", True, "Mundo 04.", "World 04."),
                       op("De cache, que é a memória mais próxima da ALU", "Cache, which is the memory closest to the ALU", False, "A cache é outra memória, fora do processador.", "The cache is another memory, outside the processor."),
                       op("De instruções", "Instructions", False, "Instruções são bytes guardados; o ACC é circuito.", "Instructions are stored bytes; ACC is circuitry.")],
        },
    },
    "etapas": [
        {"quem": "bison",
         "pergunta": [P("Ligue cada peça da Sílex-8 ao que ela faz.", "Match each Sílex-8 part to what it does.")],
         "bancada": {"tipo": "classificar",
                     "categorias": [{"id": "guarda", "texto": P("Guarda valores", "Stores values")}, {"id": "calcula", "texto": P("Calcula", "Computes")},
                                    {"id": "escolhe", "texto": P("Escolhe caminhos ou instruções", "Chooses paths or instructions")}, {"id": "liga", "texto": P("Liga as peças entre si", "Connects the parts")}],
                     "itens": [{"texto": P("Registrador (ACC)", "Register (ACC)"), "certa": "guarda", "fb": P("Feito de flip-flops: lembra um número.", "Made of flip-flops: remembers a number.")},
                               {"texto": P("ALU", "ALU"), "certa": "calcula", "fb": P("Soma, subtrai, E, OU.", "Adds, subtracts, AND, OR.")},
                               {"texto": P("Unidade de controle", "Control unit"), "certa": "escolhe", "fb": P("Lê o opcode e escolhe os caminhos.", "Reads the opcode and picks the paths.")},
                               {"texto": P("Barramento", "Bus"), "certa": "liga", "fb": P("Fios de endereço, dados e controle.", "Address, data and control wires.")},
                               {"texto": P("Multiplexador", "Multiplexer"), "certa": "escolhe", "fb": P("Escolhe qual entrada passa.", "Picks which input passes.")},
                               {"texto": P("Memória", "Memory"), "certa": "guarda", "fb": P("Guarda programa e dados.", "Stores program and data.")}]},
         "resposta": META,
         "pistas": [P("Pergunte: a peça lembra, calcula, decide ou conecta?", "Ask: does the part remember, compute, decide or connect?"), P("Há duas peças que guardam e duas que escolhem.", "There are two parts that store and two that choose."),
                    P("Exemplo resolvido: ACC e memória guardam; ALU calcula; controle e MUX escolhem; barramento liga.", "Worked example: ACC and memory store; ALU computes; control and MUX choose; bus connects.")],
         "regra": P("Um computador é feito de peças que guardam, calculam, escolhem e ligam.", "A computer is made of parts that store, compute, choose and connect.")},
        {"quem": "faisca",
         "pergunta": [P("Rode o programa que mostra o **maior** de dois números. Ele subtrai e usa **JN** para decidir.", "Run the program that outputs the **larger** of two numbers. It subtracts and uses **JN** to decide.")],
         "dados": OPCODES_COMPLETA,
         "bancada": {"tipo": "maquina", "asm": MAIOR,
                     "metas": [{"texto": P("Executar SUB b: a − b dá negativo e N acende", "Run SUB b: a − b is negative and N lights"), "cond": {"acc": 251, "pc": 2}},
                               {"texto": P("O JN pula para bmaior", "JN jumps to bmaior"), "cond": {"pc": 6, "fase": "busca"}},
                               {"texto": P("A fita mostra o maior: 8", "The tape shows the larger one: 8"), "cond": {"saida": [8]}}]},
         "resposta": META,
         "pistas": [P("3 − 8 em 8 bits dá 251 (que, com sinal, é −5): N = 1.", "3 − 8 in 8 bits gives 251 (which, signed, is −5): N = 1."), P("JN só pula se N = 1.", "JN only jumps if N = 1."),
                    P("Exemplo resolvido: ACC = 251, N = 1, JN pula para 6, LDA b, OUT 8.", "Worked example: ACC = 251, N = 1, JN jumps to 6, LDA b, OUT 8.")],
         "regra": P("Comparar = subtrair + saltar pela bandeira (JZ para igual, JN para menor). O JN só acerta enquanto a diferença cabe com sinal em 8 bits (−128 a 127): com estouro, o N engana, como em “As bandeiras”.", "Comparing = subtracting + jumping on a flag (JZ for equal, JN for less). JN is only right while the difference fits in signed 8 bits (−128 to 127): with overflow, N misleads, as in “The flags”.")},
        {"quem": "quartzo",
         "pergunta": [P("Quando a Sílex-8 executa **ADD 15**, que mundos estão trabalhando ao mesmo tempo?", "When the Sílex-8 runs **ADD 15**, which worlds are at work at the same time?")],
         "resposta": escolha(op("Todos os de baixo: bits e portas formam o somador da ALU, flip-flops guardam no ACC, a CPU faz busca, decodificação e execução", "All the ones below: bits and gates make the ALU's adder, flip-flops store into ACC, the CPU fetches, decodes and executes", True, "Cada camada se apoia na de baixo.", "Each layer rests on the one below."),
                             op("Só o Mundo 06, porque é uma instrução", "Only World 06, because it's an instruction", False, "A instrução só funciona porque as camadas de baixo existem.", "The instruction only works because the lower layers exist."),
                             op("Só a ALU", "Only the ALU", False, "Antes de somar, alguém buscou e decodificou; depois, alguém guardou.", "Before adding, something fetched and decoded; afterwards, something stored.")),
         "pistas": [P("Pense no caminho: buscar, decodificar, somar, guardar.", "Think of the path: fetch, decode, add, store."), P("O somador é feito de portas; o ACC, de flip-flops.", "The adder is made of gates; ACC, of flip-flops."),
                    P("Exemplo resolvido: busca (memória, PC), decodifica (controle), soma (ALU = portas), guarda (ACC = flip-flops).", "Worked example: fetch (memory, PC), decode (control), add (ALU = gates), store (ACC = flip-flops).")],
         "regra": P("Uma instrução usa todas as camadas, do bit ao ciclo da CPU.", "One instruction uses every layer, from the bit to the CPU cycle.")},
    ],
    "transferencia": {
        "quem": "quartzo",
        "pergunta": [P("Mude o programa para mostrar o **menor** dos dois números.", "Change the program to output the **smaller** of the two numbers.")],
        "dados": OPCODES_COMPLETA,
        "bancada": {"tipo": "maquina", "editavel": True, "asm": MAIOR,
                    "solucao": MAIOR.replace("        LDA a\n        OUT", "        LDA b\n        OUT", 1).replace("bmaior: LDA b", "bmaior: LDA a"),
                    "casos": [{"dados": {"a": 9, "b": 4}, "conds": [{"saida": [4]}]}, {"dados": {"a": 5, "b": 5}, "conds": [{"saida": [5]}]}, {"dados": {"a": 0, "b": 1}, "conds": [{"saida": [0]}]}],
                     "metas": [{"texto": P("Fazer a fita mostrar 3", "Make the tape show 3"), "cond": {"saida": [3]}}]},
        "resposta": META,
        "pistas": [P("A comparação continua a mesma: se a − b é negativo, a é o menor.", "The comparison stays the same: if a − b is negative, a is the smaller one."), P("Troque o que cada ramo carrega antes do OUT.", "Swap what each branch loads before OUT."),
                   P("Exemplo resolvido: no ramo de cima LDA b; em bmaior, LDA a.", "Worked example: in the top branch LDA b; at bmaior, LDA a.")],
        "regra": P("A decisão (o salto) e a ação (o que carregar) são partes separadas do programa.", "The decision (the jump) and the action (what to load) are separate parts of the program."),
    },
    "revisao": [{"quem": "bison", "pergunta": P("Qual instrução salta quando o último resultado foi negativo?", "Which instruction jumps when the last result was negative?"),
                 "resposta": escolha(op("JN", "JN", True, "Pula se N = 1.", "Jumps if N = 1."),
                                     op("JZ", "JZ", False, "JZ pula com resultado zero.", "JZ jumps on a zero result."),
                                     op("JMP", "JMP", False, "JMP pula sempre.", "JMP always jumps."))}],
    "diario": P("Camadas: bits → portas → somador e flip-flops → ALU → instruções → CPU → assembly, com cache, E/S e paralelismo em volta. Comparar = SUB + JZ (iguais) ou JN (menor).",
                "Layers: bits → gates → adder and flip-flops → ALU → instructions → CPU → assembly, with cache, I/O and parallelism around them. Comparing = SUB + JZ (equal) or JN (less)."),
}

projeto = {
    "id": "projeto-final-a-maquina-roda", "mundo": "12", "quem": "quartzo",
    # pesos na ordem das etapas; a última é a transferência (nota em notaProjeto, js/jogo/logica.js)
    "rubrica": [{"nome": P("Compreensão", "Understanding"), "peso": 20}, {"nome": P("Aplicação", "Application"), "peso": 30},
                {"nome": P("Justificativa", "Justification"), "peso": 20}, {"nome": P("Transferência", "Transfer"), "peso": 30}],
    "titulo": P("Projeto final: a máquina roda", "Final project: the machine runs"),
    "seo": {"slug": "projeto-final-arquitetura-de-computadores", "titulo": P("Projeto final de arquitetura de computadores: programe a Sílex-8 do zero", "Computer architecture final project: program the Sílex-8 from scratch"),
            "descricao": P("Projeto final com rubrica: explique o programa armazenado, escreva um laço em assembly que soma de 1 a n, separe limites reais de mitos e resolva um problema novo sozinho.",
                           "Final project with a rubric: explain the stored program, write an assembly loop that adds 1 to n, tell real limits from myths and solve a new problem on your own.")},
    "abertura": P("Último dia na oficina. O Quartzo prende uma folha na parede: a **rubrica**. “Hoje ninguém te dá o programa. Você explica, escreve, julga e resolve um problema que nunca viu. Se a Sílex-8 rodar, você é **técnico de oficina**.”",
                  "Last day in the workshop. Quartzo pins a sheet to the wall: the **rubric**. “Today nobody hands you the program. You explain, write, judge and solve a problem you've never seen. If the Sílex-8 runs, you're a **workshop technician**.”"),
    "licao": {
        "ideia": [P("O projeto tem quatro critérios, como na rubrica: **Compreensão** (20%), **Aplicação** (30%), **Justificativa** (20%) e **Transferência** (30%). Cada pista desconta 10% da etapa, e abrir o exemplo resolvido faz a etapa valer metade. Para concluir com domínio, chegue a **80%** com os quatro critérios feitos sem o exemplo resolvido. A nota aparece no fim, e dá para refazer.",
                    "The project has four criteria, as in the rubric: **Understanding** (20%), **Application** (30%), **Justification** (20%) and **Transfer** (30%). Each hint takes 10% off the step, and opening the worked example makes the step worth half. To finish with mastery, reach **80%** with all four criteria done without the worked example. Your score shows at the end, and you can try again."),
                  P("O programa central soma **1 + 2 + … + n**. Plano: uma variável **soma** começa em 0; a cada volta, soma recebe n e n diminui 1; quando n chega a 0, mostra a soma. É a multiplicação do Mundo 08 com um detalhe: o número somado muda a cada volta.",
                    "The core program adds **1 + 2 + … + n**. Plan: a **sum** variable starts at 0; each lap, sum gets n and n drops by 1; when n reaches 0, output the sum. It's World 08's multiplication with one twist: the number added changes every lap.")],
        "termos": [
            termo("Rubrica", "Rubric", "Tabela que diz o que será avaliado e quanto vale cada parte.", "A table saying what will be assessed and what each part is worth.", "", "", "", ""),
            termo("Domínio", "Mastery", "Concluir com 80% ou mais, com todos os critérios feitos sem o exemplo resolvido.", "Finishing with 80% or more, with every criterion done without the worked example.", "", "", "", ""),
        ],
        "exemplo": {
            "contexto": P("A rubrica, critério por critério.", "The rubric, criterion by criterion."),
            "passos": [P("Compreensão: explicar por que a mesma máquina roda qualquer programa.", "Understanding: explain why the same machine runs any program."),
                       P("Aplicação: o programa da soma rodando e mostrando o resultado certo.", "Application: the sum program running and showing the right result."),
                       P("Justificativa: separar o que a Sílex-8 não consegue do que ela só faz mais devagar.", "Justification: separate what the Sílex-8 can't do from what it only does more slowly."),
                       P("Transferência: um programa novo, sem exemplo.", "Transfer: a new program, with no example.")],
            "bancada": {"tipo": "tabela", **RUBRICA},
            "conclusao": P("Cada etapa a seguir é um critério da rubrica.", "Each following step is a rubric criterion."),
        },
        "confira": {
            "pergunta": P("Quanto é 1 + 2 + 3 + 4?", "What is 1 + 2 + 3 + 4?"),
            "opcoes": [op("10", "10", True, "É o que o programa precisa mostrar com n = 4.", "That's what the program must output with n = 4."),
                       op("24", "24", False, "24 é 1 × 2 × 3 × 4.", "24 is 1 × 2 × 3 × 4."),
                       op("4", "4", False, "4 é o n, não a soma.", "4 is n, not the sum.")],
        },
    },
    "etapas": [
        {"quem": "quartzo",
         "pergunta": [P("**Compreensão (20%).** Por que a mesma Sílex-8 consegue rodar a contagem, a multiplicação e o programa do maior número, sem mudar um fio?", "**Understanding (20%).** Why can the same Sílex-8 run the countdown, the multiplication and the larger-number program without changing a single wire?")],
         "resposta": escolha(op("Porque o programa é guardado na memória como bytes, e o ciclo de busca, decodificação e execução roda qualquer sequência deles", "Because the program is stored in memory as bytes, and the fetch, decode, execute cycle runs any sequence of them", True, "Programa armazenado + ciclo da CPU: a essência do computador.", "Stored program + CPU cycle: the essence of the computer."),
                             op("Porque a ALU tem um circuito para cada programa", "Because the ALU has a circuit for each program", False, "A ALU tem poucas operações; os programas combinam essas operações.", "The ALU has few operations; programs combine them."),
                             op("Porque o montador refaz os fios", "Because the assembler rewires it", False, "O montador só traduz texto em bytes.", "The assembler only translates text into bytes.")),
         "pistas": [P("Onde fica o programa? (Mundo 06)", "Where does the program live? (World 06)"), P("Quem lê e obedece cada byte? (Mundo 07)", "What reads and obeys each byte? (World 07)"),
                    P("Exemplo resolvido: programa armazenado na memória + ciclo da CPU.", "Worked example: stored program in memory + CPU cycle.")],
         "concluir": P("Critério de Compreensão cumprido.", "Understanding criterion met."),
         "regra": P("Computador de uso geral = programa armazenado + ciclo de busca, decodificação e execução.", "General-purpose computer = stored program + fetch, decode, execute cycle.")},
        {"quem": "faisca",
         "pergunta": [P("**Aplicação (30%).** Escreva o programa que mostra **1 + 2 + … + n**, com n = 4. Os dados já estão no fim. Ele precisa funcionar também com outros valores de n: a bancada vai testar.", "**Application (30%).** Write the program that outputs **1 + 2 + … + n**, with n = 4. The data is already at the end. It must also work for other values of n: the bench will test it.")],
         "dados": OPCODES_COMPLETA,
         "bancada": {"tipo": "maquina", "editavel": True, "asm": ESQUELETO_SOMA, "solucao": SOMA_1_A_N,
                     "casos": [{"dados": {"n": 5}, "conds": [{"saida": [15], "parada": True}]}, {"dados": {"n": 1}, "conds": [{"saida": [1], "parada": True}]}],
                     "metas": [{"texto": P("Fazer a fita mostrar 10 e parar", "Make the tape show 10 and halt"), "cond": {"saida": [10], "parada": True}}]},
         "resposta": META,
         "pistas": [P("Parta da multiplicação do Mundo 08: lá, somava-se sempre a; aqui, soma-se n.", "Start from World 08's multiplication: there, a was always added; here, n is added."),
                    P("Volta: LDA soma / ADD n / STA soma; depois LDA n / SUB um / STA n / JZ fim / JMP laco.", "Lap: LDA sum / ADD n / STA sum; then LDA n / SUB one / STA n / JZ end / JMP loop."),
                    P("Exemplo resolvido: laco: LDA soma, ADD n, STA soma, LDA n, SUB um, STA n, JZ fim, JMP laco; fim: LDA soma, OUT, HLT.", "Worked example: loop: LDA sum, ADD n, STA sum, LDA n, SUB one, STA n, JZ end, JMP loop; end: LDA sum, OUT, HLT.")],
         "concluir": P("Critério de Aplicação cumprido: a Sílex-8 roda um programa seu.", "Application criterion met: the Sílex-8 runs a program of yours."),
         "regra": P("Laço de acumulação: soma ← soma + algo; contador ← contador − 1; sai no zero.", "Accumulation loop: sum ← sum + something; counter ← counter − 1; leave at zero.")},
        {"quem": "bison",
         "pergunta": [P("**Justificativa (20%).** Separe o que é limite real da Sílex-8, o que ela só faz mais devagar e o que é mito.", "**Justification (20%).** Separate what's a real limit of the Sílex-8, what it only does more slowly and what's a myth.")],
         "bancada": {"tipo": "classificar",
                     "categorias": [{"id": "limite", "texto": P("Limite real", "Real limit")}, {"id": "lento", "texto": P("Consegue, só que mais devagar", "Can do it, only more slowly")}, {"id": "mito", "texto": P("Mito", "Myth")}],
                     "itens": [{"texto": P("Um programa de 20 bytes não cabe na memória", "A 20-byte program doesn't fit in memory"), "certa": "limite", "fb": P("São só 16 endereços.", "There are only 16 addresses.")},
                               {"texto": P("Multiplicar, sem instrução MUL", "Multiplying, with no MUL instruction"), "certa": "lento", "fb": P("Um laço de somas resolve (Mundo 08).", "A loop of additions does it (World 08).")},
                               {"texto": P("Uma instrução de cada vez, sem pipeline", "One instruction at a time, no pipeline"), "certa": "lento", "fb": P("Funciona, mas sem sobreposição (Mundo 11).", "It works, but with no overlap (World 11).")},
                               {"texto": P("“Ela não consegue tomar decisões”", "“It can't make decisions”"), "certa": "mito", "fb": P("JZ e JN decidem pelo resultado.", "JZ and JN decide by the result.")},
                               {"texto": P("“Para mudar de programa é preciso refazer os fios”", "“Changing programs requires rewiring”"), "certa": "mito", "fb": P("Programa armazenado: basta trocar bytes.", "Stored program: just change bytes.")}]},
         "resposta": META,
         "pistas": [P("Limite real: impossível dentro da Sílex-8, mesmo com tempo.", "Real limit: impossible within the Sílex-8, even with time."), P("Mais devagar: dá, com mais instruções ou mais ciclos.", "Slower: doable, with more instructions or cycles."),
                    P("Exemplo resolvido: 20 bytes → limite; MUL e pipeline → mais devagar; decisões e fios → mito.", "Worked example: 20 bytes → limit; MUL and pipeline → slower; decisions and wiring → myth.")],
         "concluir": P("Critério de Justificativa cumprido. Falta só a Transferência.", "Justification criterion met. Only Transfer is left."),
         "regra": P("Distinga capacidade (o que é possível) de desempenho (quão rápido).", "Tell capability (what's possible) apart from performance (how fast).")},
    ],
    "transferencia": {
        "quem": "quartzo",
        "pergunta": [P("**Transferência (30%).** Problema novo: mostre na fita os números **de 1 até n**, em ordem crescente (n = 4: 1, 2, 3, 4). O programa precisa funcionar com qualquer n de 1 para cima.", "**Transfer (30%).** New problem: output **1 up to n** on the tape, in increasing order (n = 4: 1, 2, 3, 4). The program must work for any n from 1 up.")],
        "dados": OPCODES_COMPLETA,
        "bancada": {"tipo": "maquina", "editavel": True, "asm": "; mostre 1, 2, ..., n\n\n        HLT\ni:      DB 0\nn:      DB 4\num:     DB 1", "solucao": CONTA_ATE_N,
                    "casos": [{"dados": {"n": 6}, "conds": [{"saida": [1, 2, 3, 4, 5, 6], "parada": True}]}, {"dados": {"n": 1}, "conds": [{"saida": [1], "parada": True}]}],
                     "metas": [{"texto": P("Fazer a fita mostrar 1, 2, 3, 4 e parar", "Make the tape show 1, 2, 3, 4 and halt"), "cond": {"saida": [1, 2, 3, 4], "parada": True}}]},
        "resposta": META,
        "pistas": [P("Agora o contador sobe. Como saber quando parar? Compare com n subtraindo.", "Now the counter goes up. How do you know when to stop? Compare with n by subtracting."),
                   P("Mostre i, guarde i, calcule i − n: se deu zero, acabou; senão, i + 1 e volte.", "Output i, store i, compute i − n: if zero, done; otherwise, i + 1 and go back."),
                   P("Exemplo resolvido: LDI 1; laco: OUT, STA i, SUB n, JZ fim, LDA i, ADD um, JMP laco; fim: HLT.", "Worked example: LDI 1; loop: OUT, STA i, SUB n, JZ end, LDA i, ADD one, JMP loop; end: HLT.")],
        "regra": P("Contar para cima: compare o contador com o limite subtraindo e saia no zero.", "Counting up: compare the counter with the limit by subtracting and leave at zero."),
    },
    "revisao": [{"quem": "quartzo", "pergunta": P("Na rubrica do projeto, quais critérios valem mais?", "In the project rubric, which criteria are worth most?"),
                 "resposta": escolha(op("Aplicação e Transferência, 30% cada", "Application and Transfer, 30% each", True, "Fazer funcionar e resolver o novo.", "Making it work and solving the new."),
                                     op("Compreensão, 50%", "Understanding, 50%", False, "Compreensão vale 20%.", "Understanding is worth 20%."),
                                     op("Todos valem igual", "They're all equal", False, "Justificativa e Compreensão valem 20%; as outras, 30%.", "Justification and Understanding are 20%; the others, 30%."))}],
    "diario": P("Projeto final: Compreensão (programa armazenado + ciclo), Aplicação (soma de 1 a n com laço), Justificativa (limite real × mais devagar × mito), Transferência (contar até n comparando por subtração). Domínio: 80% e todos os critérios.",
                "Final project: Understanding (stored program + cycle), Application (sum 1 to n with a loop), Justification (real limit × slower × myth), Transfer (count up to n comparing by subtraction). Mastery: 80% and every criterion."),
}

MISSOES_F = [linha, esperar, nucleos, fio_programa, projeto]
