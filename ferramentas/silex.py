"""Bison.sys · cópia em Python da lógica da Sílex-8 (js/jogo/logica.js), usada só para conferir o conteúdo:
cada bancada da máquina, da ALU e das outras peças precisa ter a meta alcançável com a solução escrita na missão."""
import re

OPCODES = {"NOP": 0, "LDA": 1, "ADD": 2, "SUB": 3, "STA": 4, "LDI": 5, "JMP": 6, "JZ": 7, "JN": 8, "PUSH": 9, "POP": 10, "CALL": 11, "RET": 12, "OUT": 14, "HLT": 15}
SEM_OPERANDO = {0, 9, 10, 12, 14, 15}
TAM = 16


def alu(a, b, op, n=4):
    m, topo = 2 ** n - 1, 2 ** (n - 1)
    a &= m
    b &= m
    c = v = 0
    if op in ("ADD", "SUB"):
        bb = (~b & m) if op == "SUB" else b
        t = a + bb + (1 if op == "SUB" else 0)
        r = t & m
        c = int(t > m)
        v = int((a & topo) == (bb & topo) and (r & topo) != (a & topo))
    else:
        r = a & b if op == "AND" else a | b
    return {"r": r, "z": int(r == 0), "n": int(bool(r & topo)), "c": c, "v": v}


def montar(texto):
    itens, rotulos, erros = [], {}, []
    ad = 0
    for i, bruta in enumerate(str(texto).split("\n")):
        l = re.sub(r";.*", "", bruta).strip()
        mr = re.match(r"^([A-Za-z_]\w*)\s*:\s*(.*)$", l)
        if mr:
            rotulos[mr.group(1).upper()] = ad
            l = mr.group(2).strip()
        if not l:
            continue
        partes = re.split(r"[\s,]+", l)
        m, arg = partes[0].upper(), " ".join(partes[1:]).upper()
        if m == "ORG":
            ad = int(arg)
            continue
        if ad >= TAM:
            erros.append(f"linha {i + 1}: memória cheia")
            continue
        itens.append((i + 1, m, arg, ad))
        ad += 1
    mem = [0] * TAM

    def valor(arg):
        if arg == "":
            erros.append("falta operando")
            return 0
        if arg.isdigit():
            return int(arg)
        if arg in rotulos:
            return rotulos[arg]
        erros.append(f"rótulo desconhecido {arg}")
        return 0

    for linha, m, arg, k in itens:
        if m == "DB":
            mem[k] = valor(arg) & 255
            continue
        if m not in OPCODES:
            erros.append(f"linha {linha}: instrução {m}")
            continue
        op = OPCODES[m]
        a = 0 if op in SEM_OPERANDO else valor(arg)
        if op in SEM_OPERANDO and arg:
            erros.append(f"linha {linha}: {m} não leva operando")
        if a > 15:
            erros.append(f"linha {linha}: operando > 15")
        mem[k] = (op << 4) | (a & 15)
    return mem, erros, rotulos, {k for _, m, _, k in itens if m != "DB"}


def nova(mem):
    return {"mem": [(mem[i] if i < len(mem) else 0) & 255 for i in range(TAM)], "pc": 0, "ir": 0, "acc": 0, "sp": TAM, "z": 1, "n": 0,
            "fase": "busca", "parada": False, "ciclos": 0, "saida": [], "erro": None}


def fase(m):
    if m["parada"]:
        return m
    if m["fase"] == "busca":
        m["ir"] = m["mem"][m["pc"]]
        m["pc"] = (m["pc"] + 1) & 15
        m["fase"] = "decodifica"
        return m
    if m["fase"] == "decodifica":
        m["fase"] = "executa"
        return m
    op, a = m["ir"] >> 4, m["ir"] & 15

    def flags():
        m["z"] = int(m["acc"] == 0)
        m["n"] = int(bool(m["acc"] & 128))

    def empilhar(v):
        if m["sp"] <= 0:
            m["erro"], m["parada"] = "pilha", True
            return
        m["sp"] -= 1
        m["mem"][m["sp"]] = v & 255

    def desempilhar():
        if m["sp"] >= TAM:
            m["erro"], m["parada"] = "pilhaVazia", True
            return 0
        v = m["mem"][m["sp"]]
        m["sp"] += 1
        return v

    if op == 1:
        m["acc"] = m["mem"][a]; flags()
    elif op == 2:
        m["acc"] = (m["acc"] + m["mem"][a]) & 255; flags()
    elif op == 3:
        m["acc"] = (m["acc"] - m["mem"][a] + 256) & 255; flags()
    elif op == 4:
        m["mem"][a] = m["acc"]
    elif op == 5:
        m["acc"] = a; flags()
    elif op == 6:
        m["pc"] = a
    elif op == 7:
        if m["z"]:
            m["pc"] = a
    elif op == 8:
        if m["n"]:
            m["pc"] = a
    elif op == 9:
        empilhar(m["acc"])
    elif op == 10:
        m["acc"] = desempilhar(); flags()
    elif op == 11:
        empilhar(m["pc"]); m["pc"] = a
    elif op == 12:
        m["pc"] = desempilhar() & 15
    elif op == 14:
        m["saida"].append(m["acc"])
    elif op == 15:
        m["parada"] = True
    m["ciclos"] += 1
    if not m["parada"]:
        m["fase"] = "busca"
    return m


def meta(c, m):
    for k in ("acc", "pc", "fase", "ciclos", "parada", "sp"):
        if c.get(k) is not None and m[k] != c[k]:
            return False
    if c.get("saida") is not None and m["saida"] != c["saida"]:
        return False
    if c.get("mem") and any(m["mem"][int(k)] != v for k, v in c["mem"].items()):
        return False
    return True


def passa(mem, conds, limite=400):
    """Roda a máquina fase a fase; devolve (cumpriu as condições em ordem, máquina no fim)."""
    m, feitas = nova(mem), 0
    for _ in range(limite * 3 + 1):
        while feitas < len(conds) and meta(conds[feitas], m):
            feitas += 1
        if feitas >= len(conds):
            return True, m
        if m["parada"]:
            break
        fase(m)
    return False, m


def testar_caso(mem, rotulos, instrs, caso):
    """Mesma regra de testarCaso() em js/jogo/logica.js."""
    ldi = {int(k): v for k, v in (caso.get("ldi") or {}).items()}
    mem = [(5 << 4) | ldi[v & 15] if i in instrs and v >> 4 == 5 and (v & 15) in ldi else v for i, v in enumerate(mem)]
    for k, v in (caso.get("dados") or {}).items():
        ad = int(k) if k.isdigit() else rotulos.get(k.upper())
        if ad is None:
            return False
        mem[ad] = v
    return passa(mem, caso["conds"])[0]


def conferir_casos(b, onde):
    """Todo programa editável é testado com mais de uma entrada. A solução passa em todas, e um programa que só imprime
    a resposta pronta (LDI x / OUT ... ou LDI x / STA painel ...) não passa."""
    casos = b.get("casos") or []
    if len(casos) < 2:
        return [f"{onde}: programa editável precisa de pelo menos 2 casos de teste"]
    def roda(texto, caso):
        mem, _, rot, ins = montar(texto)
        for k, v in (b.get("teclas") or {}).items():
            mem[int(k)] = v
        return testar_caso(mem, rot, ins, caso)
    erros = [f"{onde}: a solução não passa no caso {c.get('dados') or c.get('ldi')}" for c in casos if not roda(b["solucao"], c)]
    metas = [mt["cond"] for mt in b["metas"]]
    if metas[-1].get("saida"):
        pronta = [linha for v in metas[-1]["saida"] for linha in (f"LDI {v}", "OUT")]
    else:
        pronta = [linha for c in metas for k, v in c["mem"].items() for linha in (f"LDI {v}", f"STA {k}")]
    # só as linhas de dados com rótulo do programa inicial ficam, para o teste não reprovar por falta de rótulo
    rot = [l for l in b["asm"].split("\n") if re.match(r"^\w+:\s+DB", l.strip())]
    pronta = "\n".join(pronta + ["HLT"] + rot)
    if not montar(pronta)[1] and all(roda(pronta, c) for c in casos):
        erros.append(f"{onde}: a resposta pronta passa em todos os casos")
    return erros


def conferir_maquina(b, onde):
    """Roda a máquina fase a fase e confere que todas as metas são cumpridas em ordem."""
    erros = []
    if b.get("editavel"):
        texto = b.get("solucao")
        if not texto:
            return [f"{onde}: máquina editável sem 'solucao'"]
        mem, e, _, _ = montar(texto)
        erros += [f"{onde}: solução: {x}" for x in e]
        if not e:
            erros += conferir_casos(b, onde)
        _, e0, _, _ = montar(b.get("asm", ""))
        erros += [f"{onde}: programa inicial: {x}" for x in e0]
    elif b.get("asm") is not None:
        mem, e, _, _ = montar(b["asm"])
        erros += [f"{onde}: {x}" for x in e]
    else:
        mem = b.get("programa", [])
    for k, v in (b.get("teclas") or {}).items():
        mem[int(k)] = v
    m = nova(mem)
    metas = b.get("metas", [])
    feitas = 0
    for _ in range(1500):
        if feitas < len(metas) and meta(metas[feitas]["cond"], m):
            feitas += 1
            continue
        if m["parada"] or feitas >= len(metas):
            break
        fase(m)
    while feitas < len(metas) and meta(metas[feitas]["cond"], m):
        feitas += 1
    if feitas < len(metas):
        erros.append(f"{onde}: a meta {feitas + 1} nunca é cumprida (saída {m['saida']}, acc {m['acc']}, pc {m['pc']})")
    return erros


def conferir_alu(b, onde):
    erros = []
    for i, mt in enumerate(b.get("metas", [])):
        sol = mt.get("sol")
        if not sol:
            erros.append(f"{onde}: meta {i + 1} da ALU sem 'sol'")
            continue
        r = alu(sol["a"], sol["b"], sol["op"], b.get("n", 4))
        c = mt["cond"]
        ok = all(sol.get(k) == c[k] for k in ("a", "b", "op") if k in c) and all(r[k] == c[k] for k in ("r", "z", "n", "c", "v") if k in c)
        if not ok:
            erros.append(f"{onde}: meta {i + 1} da ALU não bate com a solução ({r})")
    return erros


def combinacoes(n):
    """Mesma ordem do jogo e de gerar_missoes: a primeira entrada é o bit mais à esquerda."""
    return [[(k >> (n - 1 - i)) & 1 for i in range(n)] for k in range(2 ** n)]
