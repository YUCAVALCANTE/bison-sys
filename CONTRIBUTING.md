# Como contribuir

1. Abra uma issue contando o que quer mudar (erro de conteúdo, tradução, acessibilidade, ideia de missão).
2. Faça um fork, crie uma branch com nome descritivo e mande um pull request para a `main`.
3. Missões ficam em `ferramentas/missoes_*.py` (rode `python3 ferramentas/gerar_missoes.py` e `python3 ferramentas/gerar_aulas.py`); a ementa fica em `ferramentas/conteudo.py` (rode `python3 ferramentas/gerar_pagina.py`). Não edite os arquivos gerados à mão.
4. Com o site servido localmente, rode `node testes/e2e.js`, `node testes/jogo.mjs` e `node testes/acessibilidade.mjs`. O check `conteudo` do CI precisa passar.

Regras de conteúdo: todo texto em português e inglês (`data-pt` e `data-en`); rigor técnico acima de efeito visual (a Sílex-8 é um modelo simplificado e o jogo diz isso onde importa); toda bancada com texto equivalente para leitor de tela; tudo jogável só com teclado; cor nunca como único sinal; linguagem simples, pensada para quem só tem a aritmética da escola. O currículo segue o GDD do Bison.sys no hub da Code Fauna: mudanças de currículo começam lá.

Ao contribuir, você concorda em licenciar o código sob AGPL-3.0 e o conteúdo sob CC BY-NC-SA 4.0.
