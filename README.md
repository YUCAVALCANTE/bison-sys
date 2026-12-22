# Bison.sys

**Understand the machine.**
Jogo educacional gratuito e open source da [Code Fauna](https://yucavalcante.com/code-fauna/): arquitetura de computadores e sistemas digitais, do bit à CPU, em português e inglês.

**Jogar:** <https://yucavalcante.com/bison-sys/> · **Ementa:** <https://yucavalcante.com/bison-sys/ementa/>

A Oficina Sílex guarda uma máquina desmontada, a Sílex-8. Com o bisão Bison, a aprendiz Faísca e o mentor Quartzo, você a reconstrói peça por peça: lâmpadas que contam, portas que decidem, fios que somam e luzes que lembram. Pixel art 16-bit, sons de 8 bits (desligáveis) e nada para instalar.

## O que já dá para jogar

O curso inteiro: os 12 mundos do GDD, com 35 missões e o projeto final.

| Mundo | Missões |
| --- | --- |
| 01 · Bits | Acenda o número · A placa da oficina · Letras em lâmpadas |
| 02 · Logic | Interruptores em fila e lado a lado · A porta do contra · Monte o alarme |
| 03 · Arithmetic | Somar como na escola · O meio somador · O contador que voltou a zero |
| 04 · Memory | A luz que lembra · O tique do relógio · Guardar um número |
| 05 · ALU | O seletor de caminhos · Subtrair somando · As bandeiras |
| 06 · Instructions | Ler uma instrução · A tabela de opcodes · Programa é dado |
| 07 · CPU | Um passo de cada vez · Onde está o PC? · O primeiro programa |
| 08 · Assembly | Contagem regressiva · Multiplicar somando · Guardar para depois |
| 09 · Hierarchy | A mesa e o armário · Em linha ou em coluna · A taxa de acerto |
| 10 · IO | O teclado que chama · Perguntar o tempo todo · Endereço que é aparelho |
| 11 · Parallel | A linha de montagem · Esperar o resultado · Dois núcleos não dobram tudo |
| 12 · Machine | Do fio ao programa · Projeto final: a máquina roda |

Do Mundo 06 em diante, a Sílex-8 roda de verdade: 16 bytes de memória, instruções de 8 bits (opcode + endereço), PC, IR, acumulador, bandeiras Z e N, pilha, montador com rótulos e entrada e saída mapeadas em memória. Dá para executar fase a fase, instrução a instrução ou até parar, e escrever os próprios programas em assembly.

Cada missão tem uma lição curta (ideia, palavras, exemplo resolvido e uma pergunta de conferência), três etapas e um caso novo. Antes de mexer na bancada a pessoa faz uma previsão e diz o quanto tem certeza. As pistas vêm em três degraus, e o último é um exemplo resolvido. Há XP, níveis, sequência de dias, meta semanal opcional, revisão espaçada, insígnias, diário da oficina e certificado com código de validação. O teste "Já sei um pouco" libera os mundos que a pessoa já domina. O detalhamento dos 12 mundos e a pesquisa por trás das dinâmicas estão em [docs/mundos.md](docs/mundos.md).

## Como está organizado

- `index.html`: o jogo (a raiz abre a oficina). Código em `js/jogo/`, estilos em `css/jogo.css`.
- `js/jogo/cenario.js`: a oficina em pixel por trás das missões, com a peça da Sílex-8 de cada mundo na bancada.
- `ementa/index.html`: a ementa, **gerada** por `ferramentas/gerar_pagina.py` a partir de `ferramentas/conteudo.py`.
- `conteudo/`: as missões em JSON, **geradas** por `ferramentas/gerar_missoes.py` a partir de `ferramentas/missoes_*.py`.
- `aulas/<slug>/`: uma aula estática por missão, para busca, **gerada** por `ferramentas/gerar_aulas.py`.
- `img/pixel.svg`, `img/glifos.svg`, `img/icone.svg`: pixel art **gerada** por `ferramentas/pixel.py`.
- `supabase/esquema.sql`: tabela de progresso, certificado e métricas anônimas (projeto Supabase da Code Fauna).

## Rodar e testar

```sh
python3 -m http.server 8765
npm i --no-save playwright axe-core
node testes/e2e.js http://localhost:8765/            # páginas estáticas (ementa, aulas, SEO)
node testes/jogo.mjs http://localhost:8765/          # joga as 35 missões do começo ao fim
node testes/acessibilidade.mjs http://localhost:8765/  # axe (WCAG 2.2 AA), reflow, alvos de toque, teclado, reduzir movimento
```

Os geradores têm `--conferir`, usado no CI para garantir que os arquivos gerados estão em dia.

## Licenças

- Código: [GNU AGPL-3.0](LICENSE).
- Conteúdo, textos e arte: [CC BY-NC-SA 4.0](LICENSE-CONTEUDO).
- Fontes Pixelify Sans, Atkinson Hyperlegible e IBM Plex Mono: SIL Open Font License (em `fontes/`).
- supabase-js 2.119.2 (só para a conta opcional): MIT, em `js/vendor/`.
- Nomes e logos da Code Fauna seguem a [política de marca](https://github.com/YUCAVALCANTE/code-fauna/blob/main/MARCA.md).

A referência oficial é o GDD conceitual, no hub da Code Fauna: [docs/gdd/bison-sys.md](https://github.com/YUCAVALCANTE/code-fauna/blob/main/docs/gdd/bison-sys.md).
