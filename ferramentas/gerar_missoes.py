#!/usr/bin/env python3
"""Bison.sys · conteúdo das missões do MVP (mundos 01 a 04).

Fonte única do conteúdo do jogo: este arquivo gera conteudo/mundos.json e conteudo/missoes/<id>.json.
    python3 ferramentas/gerar_missoes.py            # grava os arquivos
    python3 ferramentas/gerar_missoes.py --conferir # só confere se os arquivos estão em dia (usado no CI)

Formato de uma etapa (lido por js/jogo/motor.js):
    pergunta   texto da personagem (pode ter **destaque**)
    dados      bancada só para ler (tabela ou lâmpadas fixas), mostrada junto (opcional)
    previsao   { pergunta, opcoes, certa, explica }: escolher e dizer a certeza ANTES de mexer na bancada
    bancada    { tipo, ... } uma das bancadas de js/jogo/bancadas.js (bits, porta, circuito, somador, memoria, classificar, tabela)
               ou de js/jogo/bancadas-maq.js (alu, maquina, cache, entrada, pipeline, nucleos); a máquina e a ALU são
               conferidas por ferramentas/silex.py (a meta precisa ser alcançável com o programa ou a solução escrita)
    resposta   { tipo: 'meta' } | { tipo: 'escolha', opcoes } | { tipo: 'numero', valor, erros } | { tipo: 'texto', aceitas, formato, erros }
    esperarMeta  com bancada de meta e resposta de escolha: a pergunta só aparece depois da meta
    pistas     degraus; o último é sempre um exemplo resolvido
    concluir   texto depois do acerto;  regra: frase para o diário da oficina
Circuitos: a ordem das linhas da tabela é a de logica.combinacoes (00, 01, 10, 11; a primeira entrada é o bit da esquerda).
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from missoes_mundos import MISSOES, MUNDOS  # noqa: E402
import silex  # noqa: E402

RAIZ = Path(__file__).resolve().parent.parent
DEST = RAIZ / "conteudo"


def combinacoes(n):
    return [[(k >> (n - 1 - i)) & 1 for i in range(n)] for k in range(2 ** n)]


PORTAS = {
    "AND": lambda e: int(all(e)), "OR": lambda e: int(any(e)), "NOT": lambda e: 1 - e[0],
    "NAND": lambda e: 1 - int(all(e)), "NOR": lambda e: 1 - int(any(e)), "XOR": lambda e: sum(e) % 2,
}


def validar_circuito(b, onde):
    """Confere que a solução esperada (campo 'solucao') bate com o alvo: evita circuito impossível no jogo."""
    sol = b.get("solucao")
    if not sol:
        return [f"{onde}: circuito sem 'solucao'"]
    erros = []
    for k, ent in enumerate(combinacoes(len(b["entradas"]))):
        v = dict(zip(b["entradas"], ent))
        for sl in b["slots"]:
            nome = sl.get("fixa") or sol[sl["id"]]
            if not sl.get("fixa") and nome not in sl["opcoes"]:
                erros.append(f"{onde}: a solução {nome} não está nas opções do espaço {sl['id']}")
            v[sl["id"]] = PORTAS[nome]([v[r] for r in sl["de"]])
        if v[b["saida"]] != b["alvo"][k]:
            erros.append(f"{onde}: linha {ent} dá {v[b['saida']]}, o alvo é {b['alvo'][k]}")
    return erros


def validar():
    erros = []
    ids = set()
    for m in MISSOES:
        if m["id"] in ids:
            erros.append(f"missão repetida: {m['id']}")
        ids.add(m["id"])
        for i, et in enumerate(m["etapas"] + [m["transferencia"]]):
            onde = f"{m['id']} etapa {i + 1}"
            if not et.get("pistas") or len(et["pistas"]) < 2:
                erros.append(f"{onde}: precisa de pelo menos 2 pistas (a última é o exemplo resolvido)")
            b = et.get("bancada")
            if b and b["tipo"] == "circuito":
                erros += validar_circuito(b, onde)
            if b and b["tipo"] == "maquina":
                erros += silex.conferir_maquina(b, onde)
            if b and b["tipo"] == "alu":
                erros += silex.conferir_alu(b, onde)
            if b and b["tipo"] in ("cache", "entrada", "pipeline", "nucleos"):
                ids_modos = {md["id"] for md in b["modos"]}
                erros += [f"{onde}: meta pede o modo {mt['modo']}, que não existe" for mt in b.get("metas", []) if mt["modo"] not in ids_modos]
            if r_ := et.get("resposta"):
                if r_["tipo"] != "meta" and et.get("esperarMeta") and not b:
                    erros.append(f"{onde}: esperarMeta sem bancada")
            r = et.get("resposta", {"tipo": "meta"})
            if r["tipo"] == "escolha" and sum(1 for o in r["opcoes"] if o["ok"]) != 1:
                erros.append(f"{onde}: a escolha precisa de exatamente uma opção certa")
            if r["tipo"] == "meta" and not b:
                erros.append(f"{onde}: resposta 'meta' sem bancada")
            p = et.get("previsao")
            if p and not (0 <= p["certa"] < len(p["opcoes"])):
                erros.append(f"{onde}: previsão com índice certo inválido")
    for mu in MUNDOS:
        for mid in mu["missoes"]:
            if mid not in ids:
                erros.append(f"mundo {mu['numero']}: missão {mid} não existe")
    return erros


def arquivos():
    out = {DEST / "mundos.json": {"versao": 1, "mundos": MUNDOS}}
    for m in MISSOES:
        out[DEST / "missoes" / f"{m['id']}.json"] = m
    return {p: json.dumps(d, ensure_ascii=False, indent=1) + "\n" for p, d in out.items()}


def main():
    conferir = "--conferir" in sys.argv
    ruins = validar()
    if ruins:
        print("Conteúdo com problema:", *ruins, sep="\n  ")
        sys.exit(1)
    for p, txt in arquivos().items():
        if conferir:
            if not p.exists() or p.read_text(encoding="utf-8") != txt:
                ruins.append(str(p.relative_to(RAIZ)))
        else:
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text(txt, encoding="utf-8")
    esquema = (RAIZ / "supabase" / "esquema.sql").read_text(encoding="utf-8")
    if f"'missoes', 'concluida', {len(MISSOES)})" not in esquema:
        ruins.append(f"supabase/esquema.sql (o mínimo do certificado deve ser {len(MISSOES)}, o número de missões)")
    if conferir:
        if ruins:
            print("Conteúdo desatualizado (rode python3 ferramentas/gerar_missoes.py):", *ruins, sep="\n  ")
            sys.exit(1)
        print("conteúdo do jogo em dia")
    else:
        print(f"{len(MISSOES)} missões gravadas em conteudo/")


if __name__ == "__main__":
    main()
