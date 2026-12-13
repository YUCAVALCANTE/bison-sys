"""Bison.sys · ajudantes para escrever as missões (texto bilíngue, opções e termos)."""


def P(pt, en):
    return {"pt": pt, "en": en}


def op(pt, en, ok=False, fb_pt="", fb_en=""):
    o = {"texto": P(pt, en), "ok": ok}
    if fb_pt:
        o["fb"] = P(fb_pt, fb_en)
    return o


def termo(t_pt, t_en, d_pt, d_en, dia_pt="", dia_en="", maq_pt="", maq_en=""):
    tm = {"termo": P(t_pt, t_en), "def": P(d_pt, d_en)}
    if dia_pt:
        tm["dia"] = P(dia_pt, dia_en)
    if maq_pt:
        tm["maquina"] = P(maq_pt, maq_en)
    return tm


def escolha(*opcoes, pergunta=None):
    r = {"tipo": "escolha", "opcoes": list(opcoes)}
    if pergunta:
        r["pergunta"] = pergunta
    return r


def numero(valor, pergunta=None, erros=(), unidade=None):
    r = {"tipo": "numero", "valor": valor, "tol": 0, "erros": [{"valor": v, "fb": fb} for v, fb in erros]}
    if pergunta:
        r["pergunta"] = pergunta
    if unidade:
        r["unidade"] = unidade
    return r


def texto(aceitas, pergunta=None, erros=(), formato=None):
    r = {"tipo": "texto", "aceitas": list(aceitas), "erros": [{"valor": v, "fb": fb} for v, fb in erros]}
    if pergunta:
        r["pergunta"] = pergunta
    if formato:
        r["formato"] = formato
    return r


def previsao(pergunta, opcoes, certa, explica):
    return {"pergunta": pergunta, "opcoes": opcoes, "certa": certa, "explica": explica}


META = {"tipo": "meta"}
