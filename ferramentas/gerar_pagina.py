#!/usr/bin/env python3
"""Gera ementa/index.html do Bison.sys a partir de ferramentas/conteudo.py.

A raiz do site (index.html) é o jogo; a ementa fica em /bison-sys/ementa/.

Uso:
  python3 ferramentas/gerar_pagina.py             # regrava ementa/index.html
  python3 ferramentas/gerar_pagina.py --conferir  # falha se estiver desatualizado (CI)
"""
import html, json, os, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from conteudo import ATOS, CICLO, PERSONAGENS, RUBRICA, FRONTEIRAS, REFERENCIAS  # noqa: E402

RAIZ = os.path.dirname(AQUI)
URL = "https://yucavalcante.com/bison-sys/ementa/"
TITULO = "Curso de arquitetura de computadores grátis · ementa do Bison.sys"
DESC = ("Ementa do Bison.sys, curso grátis de arquitetura de computadores do zero, jogando: binário, portas lógicas, "
        "somadores, memória, ALU, CPU, assembly, cache e pipeline. 12 mundos em pixel art.")
SPRITE = {"bison": ("cabeca", "0 0 16 16"), "faisca": ("faisca", "0 0 16 16"), "quartzo": ("quartzo", "0 0 16 16")}


def e(s):
    return html.escape(s, quote=True)


def T(pt, en, tag="span", cls="", attrs=""):
    c = f' class="{cls}"' if cls else ""
    return f'<{tag}{c}{attrs} data-pt="{e(pt)}" data-en="{e(en)}">{e(pt)}</{tag}>'


def P(par, tag="span", cls="", attrs=""):
    return T(par[0], par[1], tag, cls, attrs)


def missoes_jogaveis():
    mundos = json.load(open(os.path.join(RAIZ, "conteudo", "mundos.json"), encoding="utf-8"))["mundos"]
    out = {}
    for m in mundos:
        lst = []
        for mid in m["missoes"]:
            j = json.load(open(os.path.join(RAIZ, "conteudo", "missoes", mid + ".json"), encoding="utf-8"))
            lst.append((mid, j["titulo"], j["seo"]["slug"]))
        out[m["numero"]] = (lst, m.get("planejadas", []))
    return out


def json_ld():
    secoes = [{"@type": "Syllabus", "name": f"{no} · {nome}", "description": cont[0]}
              for a in ATOS for no, nome, _tema, cont, _m in a["mundos"]]
    dado = {
        "@context": "https://schema.org", "@type": "Course",
        "name": "Bison.sys · curso de arquitetura de computadores grátis",
        "description": DESC, "url": URL, "inLanguage": ["pt-BR", "en"], "isAccessibleForFree": True,
        "educationalLevel": "Iniciante",
        "teaches": ["Sistema binário", "Hexadecimal", "Portas lógicas", "Álgebra booleana", "Somadores", "Complemento de dois",
                    "Flip-flops", "Registradores", "ALU", "CPU", "Assembly", "Memória cache", "Pipeline"],
        "image": "https://yucavalcante.com/bison-sys/img/og.png",
        "provider": {"@type": "Organization", "name": "Code Fauna", "url": "https://yucavalcante.com/code-fauna/"},
        "author": {"@type": "Person", "name": "Yury Cavalcante", "url": "https://yucavalcante.com/"},
        "offers": {"@type": "Offer", "price": 0, "priceCurrency": "BRL", "category": "Free"},
        "hasCourseInstance": {"@type": "CourseInstance", "courseMode": "Online", "courseWorkload": "PT6H"},
        "license": "https://creativecommons.org/licenses/by-nc-sa/4.0/",
        "syllabusSections": secoes,
    }
    return json.dumps(dado, ensure_ascii=False, indent=1)


def mundo_html(no, nome, tema, cont, missao, jog):
    lst, plan = jog.get(no, ([], []))
    if lst:
        selo = T("Jogável", "Playable", "span", "selo-jogavel")
        itens = "".join(f'<li><a href="../#/missao/{mid}">{P((t["pt"], t["en"]))}</a> <a class="aula-link" href="../aulas/{slug}/">{T("aula", "lesson")}</a></li>' for mid, t, slug in lst)
    else:
        selo = T("Em breve", "Coming soon", "span", "selo-breve")
        itens = "".join(f'<li>{P((p["pt"], p["en"]))}</li>' for p in plan)
    return f'''          <li class="mundo{' jogavel' if lst else ''}">
            <div class="mundo-topo"><svg class="glifo" viewBox="0 0 12 12" aria-hidden="true" shape-rendering="crispEdges"><use href="../img/glifos.svg#g{no}"/></svg><span class="mundo-no">{no}</span>{selo}</div>
            <h4><span lang="en">{e(nome)}</span> · {P(tema)}</h4>
            {P(cont, "p", "comp")}
            <p class="dominio">{T("Missão prática", "Practical mission", "span", "dom-rot")} {P(missao, "span")}</p>
            <ul class="mundo-missoes">{itens}</ul>
          </li>'''


def ato_html(k, ato, jog):
    mundos = "\n".join(mundo_html(*m, jog) for m in ato["mundos"])
    if ato.get("mitos"):
        extra = f'<div class="mitos">{T("Equívocos que o ato desmonta", "Misconceptions this act takes apart", "p", "mini-tit")}<ul>{"".join(f"<li>{P(m)}</li>" for m in ato["mitos"])}</ul></div>'
    else:
        extra = f'<div class="mitos">{T("Limites declarados", "Stated limits", "p", "mini-tit")}{P(ato["extensoes"], "p")}</div>'
    return f'''      <article class="ato" id="ato-{k + 1}" aria-labelledby="ato-{k + 1}-tit">
        <header class="ato-cab">
          {P(ato["no"], "span", "ato-no")}
          {P(ato["nome"], "h3", "", f' id="ato-{k + 1}-tit"')}
          {P(ato["sub"], "p", "ato-sub")}
          {P(ato["meta"], "p", "ato-meta")}
        </header>
        <ol class="mundos">
{mundos}
        </ol>
        <div class="ato-pe">
          <div class="checkpoint">{T("Checkpoint do ato", "Act checkpoint", "p", "mini-tit")}{P(ato["checkpoint"], "p")}</div>
          {extra}
        </div>
      </article>'''


def pagina():
    jog = missoes_jogaveis()
    atos = "\n".join(ato_html(k, a, jog) for k, a in enumerate(ATOS))
    ciclo = "\n".join(f'        <li class="etapa"><span class="etapa-no">0{k + 1}</span>{P(n, "h3")}{P(d, "p")}</li>' for k, (n, d) in enumerate(CICLO))
    pers = "\n".join(f'''        <li class="pers pers-{s}">
          <svg class="emblema" viewBox="{SPRITE[s][1]}" aria-hidden="true" shape-rendering="crispEdges"><use href="../img/pixel.svg#{SPRITE[s][0]}"/></svg>
          <h3>{n}</h3>
          {P(papel, "p", "papel")}
          {P(d, "p")}
        </li>''' for s, n, papel, d in PERSONAGENS)
    rub = "\n".join(f'          <li><div class="rub-cab">{P(n, "span", "rub-nome")}<span class="rub-peso">{w}%</span></div><div class="rub-barra" aria-hidden="true"><span class="w{w}"></span></div>{P(d, "p", "rub-des")}</li>' for w, n, d in RUBRICA)
    front = "\n".join(f'          <li><a href="/{s}/">{n}</a> {P(d, "span")}</li>' for s, n, d in FRONTEIRAS)
    refs = "\n".join(f'          <li><a href="{u}" rel="noopener">{e(n)}</a></li>' for u, n in REFERENCIAS)
    return f'''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: https://*.goatcounter.com; font-src 'self'; connect-src 'self' https://*.goatcounter.com; manifest-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>{TITULO}</title>
<meta name="description" content="{e(DESC)}">
<meta name="theme-color" content="#3B2416">
<meta name="color-scheme" content="dark">
<link rel="canonical" href="{URL}">
<link rel="alternate" hreflang="pt-BR" href="{URL}">
<link rel="alternate" hreflang="en" href="{URL}?lang=en">
<link rel="icon" href="../img/icone.svg" type="image/svg+xml">
<link rel="icon" href="../img/favicon-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="../img/apple-touch-icon.png">
<link rel="manifest" href="../manifest.webmanifest">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Code Fauna">
<meta property="og:title" content="Bison.sys · Understand the machine.">
<meta property="og:description" content="Curso de arquitetura de computadores grátis, do zero e jogando: do bit à CPU em 12 mundos de pixel art. Open source e bilíngue.">
<meta property="og:url" content="{URL}">
<meta property="og:image" content="https://yucavalcante.com/bison-sys/img/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="O bisão Bison em pixel art, de óculos de oficina, ao lado da máquina Sílex-8, com o nome Bison.sys.">
<meta property="og:locale" content="pt_BR">
<meta property="og:locale:alternate" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="../fontes/pixelify-sans-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../css/bison.css?v=1">
<script type="application/ld+json">
{json_ld()}
</script>
<script src="/code-fauna/js/medicao.js" defer></script>
</head>
<body>
<a class="pular" href="#principal" data-pt="Pular para o conteúdo" data-en="Skip to content">Pular para o conteúdo</a>
<header class="topo" id="topo">
  <div class="topo-in">
    <a class="voltar-cf" href="/code-fauna/" aria-label="Voltar para a Code Fauna" data-pt-aria-label="Voltar para a Code Fauna" data-en-aria-label="Back to Code Fauna"><span aria-hidden="true">&lt;</span><span class="vt" aria-hidden="true"> Code Fauna</span></a>
    <a class="marca-topo" href="../"><img src="../img/icone.svg" alt="" width="32" height="32"><span>Bison<em>.sys</em></span></a>
    <nav class="menu" aria-label="Seções" data-pt-aria-label="Seções" data-en-aria-label="Sections">
      <a href="#ementa" data-pt="Ementa" data-en="Syllabus">Ementa</a>
      <a href="#ciclo" data-pt="Como funciona" data-en="How it works">Como funciona</a>
      <a href="#personagens" data-pt="Personagens" data-en="Characters">Personagens</a>
      <a href="#projeto" data-pt="Projeto final" data-en="Final project">Projeto final</a>
    </nav>
    <div class="acoes-topo">
      <a class="b-jogar" href="../" data-pt="Jogar" data-en="Play">Jogar</a>
      <button type="button" class="b-topo b-idioma" id="b-idioma"><span id="b-idioma-rot" lang="en">EN</span><span class="so-leitor" id="b-idioma-dica" lang="en"> (Switch to English)</span></button>
    </div>
  </div>
</header>
<main id="principal">
  <section class="heroi" id="inicio" aria-labelledby="titulo">
    <div class="heroi-in">
      <div class="heroi-texto">
        <p class="sobretitulo"><span>Code Fauna</span><span>Nº 04</span><span data-pt="Arquitetura de computadores" data-en="Computer architecture">Arquitetura de computadores</span></p>
        <h1 id="titulo"><span class="marca">Bison<em>.sys</em></span> <span class="h1-busca" data-pt="Curso de arquitetura de computadores grátis, do zero" data-en="A free computer architecture course, from zero">Curso de arquitetura de computadores grátis, do zero</span></h1>
        <p class="lema" lang="en">Understand the machine.</p>
        <p class="lead" data-pt="A Oficina Sílex guarda uma máquina desmontada, a Sílex-8. Com o bisão Bison, você a reconstrói peça por peça: lâmpadas que contam, portas que decidem, fios que somam, luzes que lembram, até uma CPU que roda o seu programa. Só precisa da conta de mais da escola." data-en="The Flint Workshop keeps a machine in pieces, the Sílex-8. With Bison the bison, you rebuild it part by part: lamps that count, gates that decide, wires that add, lights that remember, all the way to a CPU that runs your program. All you need is school addition.">A Oficina Sílex guarda uma máquina desmontada, a Sílex-8. Com o bisão Bison, você a reconstrói peça por peça: lâmpadas que contam, portas que decidem, fios que somam, luzes que lembram, até uma CPU que roda o seu programa. Só precisa da conta de mais da escola.</p>
        <div class="heroi-acoes">
          <a class="cta" href="../"><span data-pt="Jogar os mundos 01 a 04" data-en="Play worlds 01 to 04">Jogar os mundos 01 a 04</span> <span aria-hidden="true">▸</span></a>
          <a class="cta fantasma" href="#ementa"><span data-pt="Ver os 12 mundos" data-en="See the 12 worlds">Ver os 12 mundos</span> <span aria-hidden="true">▾</span></a>
        </div>
        <p class="selo"><span class="ponto" aria-hidden="true"></span><span data-pt="Mundos 01 a 04 jogáveis · gratuito, open source, em português e inglês" data-en="Worlds 01 to 04 playable · free, open source, in Portuguese and English">Mundos 01 a 04 jogáveis · gratuito, open source, em português e inglês</span></p>
      </div>
      <figure class="heroi-arte" aria-hidden="true">
        <svg class="heroi-bison" viewBox="0 0 32 22" shape-rendering="crispEdges"><use href="../img/pixel.svg#bison"/></svg>
        <div class="heroi-leds"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
      </figure>
    </div>
  </section>
  <section class="faixa-numeros" aria-label="O jogo em números" data-pt-aria-label="O jogo em números" data-en-aria-label="The game in numbers">
    <ul>
      <li><strong>12</strong><span data-pt="mundos" data-en="worlds">mundos</span></li>
      <li><strong>4</strong><span data-pt="atos" data-en="acts">atos</span></li>
      <li><strong>12</strong><span data-pt="missões jogáveis" data-en="playable missions">missões jogáveis</span></li>
      <li><strong>0</strong><span data-pt="eletrônica exigida" data-en="electronics required">eletrônica exigida</span></li>
      <li><strong>R$ 0</strong><span data-pt="para sempre" data-en="forever">para sempre</span></li>
    </ul>
  </section>
  <section class="ementa" id="ementa" aria-labelledby="ementa-tit">
    <div class="wrap">
      <div class="secao-cab">
        <p class="rotulo" data-pt="Ementa" data-en="Syllabus">Ementa</p>
        <h2 id="ementa-tit" data-pt="Doze mundos em quatro atos" data-en="Twelve worlds in four acts">Doze mundos em quatro atos</h2>
        <p data-pt="Cada mundo devolve uma peça da Sílex-8, construída com as peças dos mundos anteriores. Cada missão tem lição curta, prática guiada, um caso novo e revisão espaçada. Um teste rápido (“Já sei um pouco”) libera os mundos que você já domina, sem bloquear nada." data-en="Each world gives back a part of the Sílex-8, built from the parts of the previous worlds. Each mission has a short lesson, guided practice, a new case and spaced review. A quick test (“I know a bit”) unlocks the worlds you already master, without blocking anything.">Cada mundo devolve uma peça da Sílex-8, construída com as peças dos mundos anteriores. Cada missão tem lição curta, prática guiada, um caso novo e revisão espaçada. Um teste rápido (“Já sei um pouco”) libera os mundos que você já domina, sem bloquear nada.</p>
      </div>
{atos}
    </div>
  </section>
  <section class="ciclo" id="ciclo" aria-labelledby="ciclo-tit">
    <div class="wrap">
      <div class="secao-cab">
        <p class="rotulo" data-pt="Como funciona" data-en="How it works">Como funciona</p>
        <h2 id="ciclo-tit" data-pt="Uma missão em seis etapas" data-en="A mission in six steps">Uma missão em seis etapas</h2>
        <p data-pt="A dificuldade sobe pela complexidade do problema, nunca pela velocidade: não há cronômetro, vidas nem ranking. XP registra atividade; domínio é resolver o caso novo sem o exemplo resolvido." data-en="Difficulty rises with the complexity of the problem, never with speed: no timer, lives or leaderboard. XP records activity; mastery is solving the new case without the worked example.">A dificuldade sobe pela complexidade do problema, nunca pela velocidade: não há cronômetro, vidas nem ranking. XP registra atividade; domínio é resolver o caso novo sem o exemplo resolvido.</p>
      </div>
      <ol class="etapas">
{ciclo}
      </ol>
    </div>
  </section>
  <section class="personagens" id="personagens" aria-labelledby="pers-tit">
    <div class="wrap">
      <div class="secao-cab">
        <p class="rotulo" data-pt="Personagens" data-en="Characters">Personagens</p>
        <h2 id="pers-tit" data-pt="Três vozes na oficina" data-en="Three voices in the workshop">Três vozes na oficina</h2>
      </div>
      <ul class="lista-pers">
{pers}
      </ul>
    </div>
  </section>
  <section class="projeto" id="projeto" aria-labelledby="projeto-tit">
    <div class="wrap projeto-in">
      <div>
        <p class="rotulo" data-pt="Projeto final" data-en="Final project">Projeto final</p>
        <h2 id="projeto-tit" data-pt="A Sílex-8 completa" data-en="The complete Sílex-8">A Sílex-8 completa</h2>
        <p data-pt="Construir a CPU didática com ALU, registradores, memória e conjunto de instruções, executar um programa e explicar as limitações do modelo." data-en="Build the teaching CPU with ALU, registers, memory and an instruction set, run a program and explain the model's limitations.">Construir a CPU didática com ALU, registradores, memória e conjunto de instruções, executar um programa e explicar as limitações do modelo.</p>
        <p class="conclusao" data-pt="Domínio com 80% ou mais na rubrica e todos os critérios essenciais. Erros críticos não são compensados por XP. Dá para refazer quantas vezes quiser. Certificado de curso livre, com código de validação." data-en="Mastery at 80% or more on the rubric with every essential criterion met. Critical errors aren't offset by XP. You can redo it as many times as you like. A free-course certificate with a validation code.">Domínio com 80% ou mais na rubrica e todos os critérios essenciais. Erros críticos não são compensados por XP. Dá para refazer quantas vezes quiser. Certificado de curso livre, com código de validação.</p>
      </div>
      <figure class="rubrica">
        <figcaption data-pt="Rubrica do GDD (peso de cada dimensão, total 100%)" data-en="GDD rubric (weight of each dimension, 100% total)">Rubrica do GDD (peso de cada dimensão, total 100%)</figcaption>
        <ul>
{rub}
        </ul>
      </figure>
    </div>
  </section>
  <section class="publico" aria-labelledby="publico-tit">
    <div class="wrap publico-in">
      <div>
        <p class="rotulo" data-pt="Para quem é" data-en="Who it is for">Para quem é</p>
        <h2 id="publico-tit" data-pt="Só precisa da conta de mais" data-en="All you need is addition">Só precisa da conta de mais</h2>
        <p data-pt="Para iniciantes curiosos, estudantes de computação e quem programa sem saber o que acontece dentro da máquina. Não exige eletrônica nem programação." data-en="For curious beginners, computing students and anyone who codes without knowing what happens inside the machine. No electronics or coding required.">Para iniciantes curiosos, estudantes de computação e quem programa sem saber o que acontece dentro da máquina. Não exige eletrônica nem programação.</p>
        <p data-pt="Acessível por princípio: tudo funciona com teclado, cor e som nunca são o único sinal, toda bancada tem texto, as animações param com “reduzir movimento” e não há cronômetro." data-en="Accessible by design: everything works with a keyboard, colour and sound are never the only signal, every bench has text, animations stop with “reduce motion” and there is no timer.">Acessível por princípio: tudo funciona com teclado, cor e som nunca são o único sinal, toda bancada tem texto, as animações param com “reduzir movimento” e não há cronômetro.</p>
      </div>
      <div>
        <h3 data-pt="Como ele conversa com os outros jogos" data-en="How it fits with the other games">Como ele conversa com os outros jogos</h3>
        <ul class="fronteiras">
{front}
        </ul>
      </div>
    </div>
  </section>
</main>
<footer class="rodape">
  <div class="wrap rodape-in">
    <div>
      <p class="marca-rodape"><img src="../img/icone.svg" alt="" width="36" height="36"><span>Bison<em>.sys</em></span></p>
      <p data-pt="Um jogo da Code Fauna, coleção gratuita e open source de jogos para aprender tecnologia. Projeto de Yury Cavalcante." data-en="A Code Fauna game, a free and open source collection of games to learn technology. A project by Yury Cavalcante.">Um jogo da Code Fauna, coleção gratuita e open source de jogos para aprender tecnologia. Projeto de Yury Cavalcante.</p>
      <p class="links-rodape"><a href="/code-fauna/" data-pt="Todos os jogos" data-en="All games">Todos os jogos</a> <a href="https://github.com/YUCAVALCANTE/bison-sys">GitHub</a> <a href="/code-fauna/privacidade/" data-pt="Privacidade" data-en="Privacy">Privacidade</a> <a href="/code-fauna/termos/" data-pt="Termos de uso" data-en="Terms of use">Termos de uso</a></p>
    </div>
    <div>
      <p class="mini-tit" data-pt="Referências do currículo" data-en="Curriculum references">Referências do currículo</p>
      <ul class="refs">
{refs}
      </ul>
    </div>
    <div>
      <p class="mini-tit" data-pt="Licenças" data-en="Licenses">Licenças</p>
      <p data-pt="Código sob AGPL-3.0. Textos e arte sob CC BY-NC-SA 4.0: use em aulas e projetos sem fins lucrativos, citando a fonte, mas não venda. Fontes sob SIL OFL." data-en="Code under AGPL-3.0. Text and art under CC BY-NC-SA 4.0: use them in classes and non-profit projects with credit, but don't sell them. Fonts under SIL OFL.">Código sob AGPL-3.0. Textos e arte sob CC BY-NC-SA 4.0: use em aulas e projetos sem fins lucrativos, citando a fonte, mas não venda. Fontes sob SIL OFL.</p>
      <p class="lema-rodape" lang="en">Different worlds. Different languages. One journey.</p>
    </div>
  </div>
</footer>
<script src="../js/bison.js"></script>
</body>
</html>
'''


def main():
    saida = pagina()
    alvo = os.path.join(RAIZ, "ementa", "index.html")
    if "--conferir" in sys.argv:
        atual = open(alvo, encoding="utf-8").read() if os.path.exists(alvo) else ""
        if atual != saida:
            print("ementa/index.html está desatualizado: rode python3 ferramentas/gerar_pagina.py")
            sys.exit(1)
        print("ementa/index.html em dia")
        return
    os.makedirs(os.path.dirname(alvo), exist_ok=True)
    with open(alvo, "w", encoding="utf-8") as f:
        f.write(saida)
    print("ementa/index.html gerado")


if __name__ == "__main__":
    main()
