# Segurança

Encontrou uma falha? Não abra uma issue pública. Use **Security → Report a vulnerability** neste repositório no GitHub (aviso privado).

## O que a página faz para se proteger

- **Conta a partir da segunda missão.** A primeira missão é livre; o progresso fica no navegador (localStorage). Quem entra com Google ou GitHub (Supabase Auth) guarda o progresso na tabela `progresso_sys`, protegida por RLS (cada pessoa só lê e grava a própria linha).
- **Métricas anônimas** (etapa, acerto ou erro, sem nada do que a pessoa digita), desligáveis nos ajustes e nunca enviadas com "Não rastrear" ligado nem em localhost.
- **Content Security Policy** em todas as páginas: nenhum script ou estilo inline, tudo servido do próprio site, conexões só com o próprio site e com o Supabase da Code Fauna.
- **Fontes locais**, sem chamadas a serviços de terceiros.
- **CI só de leitura** (`permissions: contents: read`), com a action de checkout fixada por hash e sem credenciais persistidas.
- **Branch main protegida** por ruleset (`docs/github/ruleset-bison-sys.json`): PR obrigatório, check `conteudo` verde, sem force push e sem exclusão.
