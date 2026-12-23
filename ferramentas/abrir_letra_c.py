"""Bison.sys · abre o "C" e o "c" da Pixelify Sans, que em tamanho de botão se confundia com "G" e "O".
Uso (uma vez por troca de fonte): pip install fonttools brotli && python3 ferramentas/abrir_letra_c.py
A licença OFL da fonte permite a mudança; a licença segue em fontes/LICENSE-pixelify-sans.txt."""
from pathlib import Path
from fontTools.ttLib import TTFont

for arq in (Path(__file__).resolve().parent.parent / 'fontes').glob('pixelify-sans-*.woff2'):
    fonte = TTFont(arq); mapa = fonte.getBestCmap()
    for letra in 'CÇ':
        g = fonte['glyf'][mapa[ord(letra)]]
        if g.isComposite(): continue
        pts = g.coordinates; direita = max(x for x, _ in pts)
        ys = sorted({y for x, y in pts if x == direita})
        # as duas pontas da direita: a de cima sobe e a de baixo desce, e o vão fica do tamanho de dois pixels
        meio = [y for y in ys if 200 < y < 400]
        if len(meio) != 2 or meio[1] - meio[0] > 100: continue
        for i, (x, y) in enumerate(pts):
            if y == meio[0]: pts[i] = (x, y - 98)
            elif y == meio[1]: pts[i] = (x, y + 98)
        g.recalcBounds(fonte['glyf'])
    # o "c" minúsculo tem vão ainda menor
    pts = fonte['glyf'][mapa[ord('c')]].coordinates; x1 = max(x for x, _ in pts)
    baixo, alto = sorted(y for x, y in pts if x == x1)[1:3]
    if alto - baixo < 80:
        for i, (x, y) in enumerate(pts):
            if y == baixo: pts[i] = (x, y - 46)
            elif y == alto: pts[i] = (x, y + 50)
    fonte.flavor = 'woff2'; fonte.save(arq); print(arq.name)
