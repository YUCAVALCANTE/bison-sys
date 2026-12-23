"""Bison.sys · o bisão-americano (Bison bison) grande, em pixel art, para a cena de entrada.
Desenha a 1x, sem suavizar, e tinge cada parte com tons contados. Uso: python3 ferramentas/gerar_bisao.py
Saída: img/bisao.png (124×92, fundo transparente), olhando para a direita."""
import math, random
from pathlib import Path
from PIL import Image, ImageDraw

L, A = 124, 92
PELO = ['#5A3219', '#7A4722', '#9C612D', '#BF8240']      # garupa, pelo curto
MANTO = ['#24130D', '#38200F', '#50301A', '#6E4527']     # capa lanuda da corcova, da cabeça e das pernas
CHIFRE = ['#4A4038', '#8C7F6C', '#D8CBB0']
rgb = lambda c: tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
sorte = random.Random(8)
img = Image.new('RGBA', (L, A), (0, 0, 0, 0))


def curva(pts, n=10):
    """Catmull-Rom fechada: os pontos são os de um contorno observado de perfil."""
    out, m = [], len(pts)
    for i in range(m):
        p0, p1, p2, p3 = (pts[(i + k - 1) % m] for k in range(4))
        for k in range(n):
            t = k / n
            out.append(tuple(.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t ** 3) for j in (0, 1)))
    return out


def mascara(pts, reta=False):
    m = Image.new('1', (L, A), 0)
    ImageDraw.Draw(m).polygon(pts if reta else curva(pts), fill=1)
    return {(x, y) for x in range(L) for y in range(A) if m.getpixel((x, y))}


def pintar(alvo, tons, tufo=0, recuo=0, queda=0.0, apoio=frozenset()):
    """Volume: claro onde a borda olha para a luz (alto, à direita), escuro embaixo; tufo = mechas do pelo lanudo."""
    ys = [y for _, y in alvo]; y0, y1 = min(ys), max(ys)
    for x, y in alvo:
        fundo = next((k for k in range(1, 14) if (x, y - k) not in alvo and (x, y - k) not in apoio), 14)      # distância até a borda de cima
        base = next((k for k in range(1, 8) if (x, y + k) not in alvo and (x, y + k) not in apoio), 8)
        v = 2.7 - fundo * .16 - (y - y0) / max(1, y1 - y0) * queda - (1.1 if base < 4 else 0) - recuo
        if tufo:
            v += sorte.uniform(-.2, .2) - .25
        else:
            v += .3 * math.sin(x * .9 + y * .5) + sorte.uniform(-.4, .4)
        img.putpixel((x, y), rgb(tons[max(0, min(len(tons) - 1, round(v)))]))


def mechas(alvo, tons, quantas, sentido, clareia=0):
    """Pelo lanudo: mechas curtas e curvas, claras na raiz e escuras na ponta, de tamanhos desiguais."""
    pontos = sorted(sorte.sample(sorted(alvo), min(quantas, len(alvo))), key=lambda p: p[1])
    y0, y1 = pontos[0][1], pontos[-1][1]
    for x, y in pontos:
        dx, comp = sentido(x, y), sorte.randint(3, 7)
        luz = 2.5 + clareia - 1.5 * (y - y0) / max(1, y1 - y0) + sorte.uniform(-.5, .4)
        for k in range(comp):
            px, py = round(x + dx * k * .5 + math.sin(k * .8) * .6), y + k
            for lado, menos in ((0, 0), (1, .8)):
                if (px + lado, py) in alvo:
                    t = luz - k * .42 - menos
                    img.putpixel((px + lado, py), rgb(tons[max(0, min(len(tons) - 1, round(t)))]))


def contorno(alvo, c='#160B08'):
    for x, y in alvo:
        for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + i, y + j)
            if q not in alvo and 0 <= q[0] < L and 0 <= q[1] < A and img.getpixel(q)[3] == 0:
                img.putpixel(q, rgb(c))


# pernas do lado de lá
longe = mascara([(33, 56), (43, 56), (40, 68), (37, 74), (38, 86), (31, 86), (31, 74), (31, 66)])
longe2 = mascara([(70, 58), (81, 58), (79, 72), (77, 78), (78, 86), (71, 86), (71, 76)])
pintar(longe, PELO, recuo=1.7); pintar(longe2, MANTO, recuo=1.7)
# rabo com a ponta em tufo
rabo = mascara([(13, 34), (9, 37), (6, 46), (5, 56), (2, 63), (5, 70), (8, 63), (8, 54), (10, 46), (15, 40)])
pintar(rabo, PELO, recuo=.8)
for x, y in rabo:
    if y > 56: img.putpixel((x, y), rgb(MANTO[1 if x % 3 else 0]))
# garupa, dorso e barriga
corpo = mascara([(12, 38), (18, 31), (30, 29), (44, 26), (58, 18), (74, 20), (82, 40), (76, 58), (62, 63), (48, 62), (38, 58), (26, 59), (15, 54), (11, 46)])
pintar(corpo, PELO, queda=1.2)
# perna de trás: coxa larga, jarrete para trás, canela fina e casco
tras = mascara([(13, 42), (30, 42), (33, 54), (29, 64), (25, 70), (26, 80), (27, 87), (18, 87), (19, 78), (16, 70), (15, 60), (11, 52)])
pintar(tras, PELO, queda=1.2, apoio=corpo)
# dobra da coxa: só uma sombra curva na frente dela
for k in range(16): img.putpixel((31 + round(1.6 * math.sin(k / 5)), 44 + k), rgb('#46250F'))
# perna da frente: culote lanudo até o joelho
frente = mascara([(56, 50), (72, 50), (72, 62), (69, 70), (67, 74), (67, 87), (58, 87), (59, 76), (57, 68), (54, 60)])
pintar(frente, MANTO, tufo=.6, queda=.6); mechas(frente, MANTO, 26, lambda x, y: -.3, -.6)
for perna, c0 in ((longe, 83), (longe2, 83), (tras, 84), (frente, 84)):
    for x, y in perna:
        if y >= c0: img.putpixel((x, y), rgb('#17100D' if y > c0 else '#3A2A22'))
# capa: corcova alta, ombro e peito
capa = mascara([(45, 25), (54, 13), (64, 6), (76, 6), (87, 14), (95, 25), (97, 42), (91, 58), (82, 66), (73, 62), (62, 60), (55, 53), (52, 43), (46, 35)])
pintar(capa, MANTO, tufo=1, queda=.7); mechas(capa, MANTO, 150, lambda x, y: (x - 74) / 26 - .5)
# a borda da capa se desfia sobre o lombo
borda = [(x, y) for x, y in capa if x < 60 and (x - 2, y) in corpo - capa]
for x, y in borda:
    n = sorte.choice((0, 2, 3, 5, 7))
    for k in range(n):
        q = (x - k, y + k // 2 + 1)
        if q in corpo: img.putpixel(q, rgb(MANTO[2 if k < n - 2 else 3]))
# a franja da capa cai em mechas sobre o corpo
for i, x in enumerate(range(52, 88, 4)):
    y = [54, 58, 62, 61, 64, 66, 67, 65, 60][i]
    m = mascara([(x - 3, y - 5), (x + 3, y - 5), (x + (i % 2) * 2 - 1, y + 4 + i % 3)], True); pintar(m, MANTO, recuo=.7)
# cabeça baixa, maior que o pescoço, com focinho largo
cab = mascara([(84, 24), (94, 19), (104, 22), (110, 31), (113, 42), (117, 51), (117, 58), (111, 61), (104, 60), (97, 57), (89, 51), (83, 40)])
pintar(cab, MANTO, tufo=.7, queda=.4, recuo=-.35); mechas(cab, MANTO, 60, lambda x, y: .5, .35)
barba = mascara([(90, 50), (100, 57), (107, 60), (105, 67), (102, 76), (99, 70), (96, 74), (93, 66), (89, 60)])
pintar(barba, MANTO, tufo=.9, recuo=1.1); mechas(barba, MANTO, 16, lambda x, y: -.2, -.9)
# topete lanudo entre os chifres
topo = mascara([(88, 20), (95, 14), (104, 16), (110, 25), (109, 34), (102, 31), (95, 33), (89, 28)])
pintar(topo, MANTO, tufo=1.2, recuo=-.35); mechas(topo, MANTO, 34, lambda x, y: .8, .5)
# focinho nu, narina, boca
foc = mascara([(110, 49), (116, 49), (119, 54), (117, 60), (111, 60), (108, 55)])
pintar(foc, ['#1B1310', '#2C211C', '#4A3A31'], recuo=.4)
for p in ((115, 53), (116, 53), (115, 54)): img.putpixel(p, rgb('#050303'))
for p in ((109, 59), (110, 59), (111, 59), (112, 58), (113, 58)): img.putpixel(p, rgb('#0B0605'))
# olho pequeno, de lado, com brilho e pálpebra
olho = ["..kkkk.", ".kccckk", "kcaabbk", "kcabwbk", ".kaabk.", "..kkk.."]
for j, linha in enumerate(olho):
    for i, ch in enumerate(linha):
        if ch != '.': img.putpixel((98 + i, 36 + j), rgb({'k': '#160B08', 'c': '#8A5A34', 'a': '#7A3E16', 'b': '#0A0504', 'w': '#FFF6E6'}[ch]))
for i in range(6): img.putpixel((98 + i, 34 + (i > 3)), rgb('#8A5A34')); img.putpixel((99 + i % 5, 43), rgb('#6E4527'))
# orelha
ore = mascara([(82, 30), (89, 30), (91, 35), (85, 38), (80, 35)]); pintar(ore, MANTO, recuo=.2); contorno(ore)
for p in ((84, 34), (85, 34), (86, 34), (85, 35)): img.putpixel(p, rgb('#8A5A3C'))
# chifre curto: sai de lado, sobe e fecha para dentro
chi = mascara([(91, 27), (96, 27), (101, 22), (103, 15), (102, 8), (100, 14), (97, 19), (92, 22)])
for x, y in chi:
    t = 0 if y > 23 or x < 93 else 1 if y > 18 or (x, y - 1) in chi and (x + 1, y) in chi else 2
    img.putpixel((x, y), rgb(['#5A4A3C', '#94846C', '#C9B898'][t if y > 10 else 1]))
contorno(chi)
# mechas do topete por cima da raiz do chifre
mechas({(x, y) for x, y in topo | cab if x < 95 and 22 < y < 32}, MANTO, 16, lambda x, y: .4, .6)
tudo = {(x, y) for x in range(L) for y in range(A) if img.getpixel((x, y))[3]}
contorno(tudo)
# luz quente da oficina na borda de cima
for x in range(L):
    for y in range(A - 1):
        if (x, y) in tudo and (x, y - 1) not in tudo and (x, y) not in chi and 40 < x < 112 and y < 36:
            r, g, b, _ = img.getpixel((x, y)); img.putpixel((x, y), (min(255, r + 70), min(255, g + 42), min(255, b + 14), 255))
img.save(Path(__file__).resolve().parent.parent / 'img' / 'bisao.png')
