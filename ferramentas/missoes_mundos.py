"""Bison.sys · os 12 mundos e suas 35 missões (3 por mundo; o Mundo 12 tem a revisão integradora e o projeto final)."""
from missoes_base import P
from missoes_a import MISSOES_A
from missoes_b import MISSOES_B
from missoes_c import MISSOES_C
from missoes_d import MISSOES_D
from missoes_e import MISSOES_E
from missoes_f import MISSOES_F

MISSOES = MISSOES_A + MISSOES_B + MISSOES_C + MISSOES_D + MISSOES_E + MISSOES_F

MUNDOS = [
    {"numero": "01", "nome": "Bits", "ato": 1, "peca": P("painel de lâmpadas", "lamp panel"), "tema": P("Lâmpadas que contam", "Lamps that count"),
     "resumo": P("Bit, binário, hexadecimal e letras guardadas como números.", "Bits, binary, hexadecimal and letters stored as numbers."),
     "missoes": ["acenda-o-numero", "a-placa-da-oficina", "letras-em-lampadas"]},
    {"numero": "02", "nome": "Logic", "ato": 1, "peca": P("caixa de portas", "gate box"), "tema": P("Portas que decidem", "Gates that decide"),
     "resumo": P("E, OU, NÃO, NÃO-E e XOR; tabelas verdade e circuitos.", "AND, OR, NOT, NAND and XOR; truth tables and circuits."),
     "missoes": ["interruptores", "a-porta-do-contra", "monte-o-alarme"]},
    {"numero": "03", "nome": "Arithmetic", "ato": 1, "peca": P("somador de 4 bits", "4-bit adder"), "tema": P("Somar com fios", "Adding with wires"),
     "resumo": P("Soma binária, meio-somador, estouro e complemento de dois.", "Binary addition, half adder, overflow and two's complement."),
     "missoes": ["somar-como-na-escola", "o-meio-somador", "o-contador-que-voltou-a-zero"]},
    {"numero": "04", "nome": "Memory", "ato": 1, "peca": P("registrador", "register"), "tema": P("A luz que lembra", "The light that remembers"),
     "resumo": P("Realimentação, latch SR, flip-flop D, relógio e registrador.", "Feedback, SR latch, D flip-flop, clock and register."),
     "missoes": ["a-luz-que-lembra", "o-tique-do-relogio", "guardar-um-numero"]},
    {"numero": "05", "nome": "ALU", "ato": 2, "peca": P("ALU", "ALU"), "tema": P("A bancada de operações", "The operations bench"),
     "resumo": P("Multiplexador, subtração por complemento de dois e sinalizadores Z, N, C e V.", "Multiplexer, subtraction by two's complement and the Z, N, C and V flags."), "missoes": ["o-seletor-de-caminhos", "subtrair-somando", "as-bandeiras"]},
    {"numero": "06", "nome": "Instructions", "ato": 2, "peca": P("decodificador", "decoder"), "tema": P("O idioma da máquina", "The machine's language"),
     "resumo": P("Conjunto de instruções, opcode e operando, programa armazenado.", "Instruction set, opcode and operand, stored program."), "missoes": ["ler-uma-instrucao", "a-tabela-de-opcodes", "programa-e-dado"]},
    {"numero": "07", "nome": "CPU", "ato": 2, "peca": P("unidade de controle", "control unit"), "tema": P("O ciclo da máquina", "The machine cycle"),
     "resumo": P("Contador de programa, busca, decodificação e execução.", "Program counter, fetch, decode and execute."), "missoes": ["um-passo-de-cada-vez", "onde-esta-o-pc", "o-primeiro-programa"]},
    {"numero": "08", "nome": "Assembly", "ato": 2, "peca": P("montador", "assembler"), "tema": P("Escrever para a máquina", "Writing for the machine"),
     "resumo": P("Rótulos, saltos, laços e pilha.", "Labels, jumps, loops and the stack."), "missoes": ["contagem-regressiva", "multiplicar-somando", "guardar-para-depois"]},
    {"numero": "09", "nome": "Hierarchy", "ato": 3, "peca": P("cache", "cache"), "tema": P("Perto e longe", "Near and far"),
     "resumo": P("Registradores, cache, RAM, latência e localidade.", "Registers, cache, RAM, latency and locality."), "missoes": ["a-mesa-e-o-armario", "em-linha-ou-em-coluna", "a-taxa-de-acerto"]},
    {"numero": "10", "nome": "IO", "ato": 3, "peca": P("barramento", "bus"), "tema": P("Conversar com o mundo", "Talking to the world"),
     "resumo": P("Barramentos, interrupções e periféricos.", "Buses, interrupts and peripherals."), "missoes": ["o-teclado-que-chama", "perguntar-o-tempo-todo", "endereco-que-e-aparelho"]},
    {"numero": "11", "nome": "Parallel", "ato": 3, "peca": P("pipeline", "pipeline"), "tema": P("Várias mãos", "Many hands"),
     "resumo": P("Pipeline, conflitos e vários núcleos.", "Pipeline, hazards and multiple cores."), "missoes": ["a-linha-de-montagem", "esperar-o-resultado", "dois-nucleos-nao-dobram-tudo"]},
    {"numero": "12", "nome": "Machine", "ato": 4, "peca": P("Sílex-8 completa", "complete Sílex-8"), "tema": P("A Sílex-8 completa", "The complete Sílex-8"),
     "resumo": P("Integrar tudo, rodar um programa e explicar os limites; projeto final com rubrica.", "Put it all together, run a program and explain the limits; final project with a rubric."), "missoes": ["do-fio-ao-programa", "projeto-final-a-maquina-roda"]},
]
