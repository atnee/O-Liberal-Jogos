"""Cria as expressões do LibBot (festa, triste, pensando) a partir de comum/marca/libbot*.webp.
Apaga olhos e boca do visor azul e desenha outros no lugar. Rodar na raiz do site: python ferramentas/libbot/expressoes.py"""
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

M = 'comum/marca/'
def tracos(im):
    """Acha as três formas brancas do visor: olho esquerdo, olho direito e boca (x0, y0, x1, y1)."""
    a = np.array(im).astype(float); br = (a[..., :3].min(2) > 200) & (a[..., 3] > 200)
    azul = (a[..., 2] > a[..., 0] + 40) & (a[..., 3] > 200)
    l, n = nd.label(br); out = []
    for i, s in enumerate(nd.find_objects(l), 1):
        m = l[s] == i; h, w = m.shape
        if not (.03 * REF < w < .4 * REF and .03 * REF < h < .3 * REF): continue
        g = tuple(slice(max(0, q.start - 5), q.stop + 5) for q in s); d = nd.binary_dilation(l[g] == i, iterations=4) & ~nd.binary_dilation(l[g] == i, iterations=3)
        if azul[g][d].mean() > .9 and m.mean() > .55: out.append((s[1].start, s[0].start, s[1].stop, s[0].stop))
    return out

def limpa(im, caixas):
    """Preenche as formas com o azul em volta, em gradiente suave."""
    a = np.array(im).astype(float); m = np.zeros(a.shape[:2], bool); f = max(3, round(REF * .017))
    for x0, y0, x1, y1 in caixas: m[y0 - f:y1 + f, x0 - f:x1 + f] = True
    l, n = nd.label(m)
    for s in nd.find_objects(l):
        s = tuple(slice(q.start - 1, q.stop + 1) for q in s); r = a[s][..., :3]; k = m[s]
        r[k] = r[~k].mean(0)
        for _ in range(6000): r[k] = nd.convolve(r, np.array([[0, 1, 0], [1, 0, 1], [0, 1, 0]])[..., None] / 4)[k]
        a[s][..., :3] = r
    return Image.fromarray(a.clip(0, 255).astype('u1'))

def desenha(im, caixas, tipo):
    e, d, b = caixas; Q = 6
    cx = (e[0] + e[2] + d[0] + d[2]) / 4; cy = (e[1] + e[3] + d[1] + d[3]) / 4; u = ((d[0] + d[2]) - (e[0] + e[2])) / 180  # olhos a 90 unidades
    cap = Image.new('L', (im.width * Q, im.height * Q)); g = ImageDraw.Draw(cap)
    P = lambda x, y: ((cx + x * u) * Q, (cy + y * u) * Q)
    def linha(pts, w):
        for x, y in pts: X, Y = P(x, y); r = w * u * Q / 2; g.ellipse((X - r, Y - r, X + r, Y + r), fill=255)
    arco = lambda x, y, rx, ry, a0, a1, n=240: [(x + rx * math.cos(math.radians(a0 + (a1 - a0) * i / n)), y + ry * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
    reta = lambda a, b, n=160: [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n + 1)]
    olho = lambda x, y, rx, ry: g.polygon([P(*p) for p in arco(x, y, rx, ry, 0, 360)], fill=255)
    lagrima = None
    if tipo == 'festa':
        for s in (-1, 1): linha(arco(s * 45, 7, 17, 19, 190, 350), 9)
        g.polygon([P(*p) for p in arco(2, 37, 44, 42, 0, 180)], fill=255); linha(reta((-42, 38), (46, 38)), 5)
    if tipo == 'triste':
        for s in (-1, 1): olho(s * 45, 6, 12.5, 17); linha(reta((s * 60, -21), (s * 32, -31)), 6.5)
        linha(arco(2, 72, 27, 20, 205, 335), 9)
        lagrima = (-45, 38)
    if tipo == 'pensando':
        olho(-41, -4, 13, 18); olho(49, -4, 13, 18); linha(arco(-43, -22, 18, 11, 205, 335), 6.5); linha(reta((33, -30), (64, -36)), 6.5)
        linha(reta((-12, 56), (22, 50)), 9)
    cap = cap.resize(im.size, Image.LANCZOS); o = im.copy()
    if tipo == 'pensando':  # pupilas olhando para cima
        pu = Image.new('L', (im.width * Q, im.height * Q)); h = ImageDraw.Draw(pu)
        for x in (-36, 54): h.ellipse((*P(x - 6, -17), *P(x + 6, -4)), fill=255)
        cap = Image.fromarray((np.array(cap) * (1 - np.array(pu.resize(im.size, Image.LANCZOS)) / 255.)).astype('u1'))
    sombra = cap.filter(ImageFilter.GaussianBlur(1.6 * u)).point(lambda v: int(v * .55)); o.paste((3, 18, 50, 255), (0, 0), sombra)
    o.paste((252, 252, 252, 255), (0, 0), cap)
    if lagrima:
        t = Image.new('L', (im.width * Q, im.height * Q)); h = ImageDraw.Draw(t); x, y = lagrima
        h.ellipse((*P(x - 6, y - 5), *P(x + 6, y + 8)), fill=255); h.polygon([P(x, y - 14), P(x - 5.6, y - 1), P(x + 5.6, y - 1)], fill=255)
        o.paste((120, 205, 255, 255), (0, 0), t.resize(im.size, Image.LANCZOS))
    o.putalpha(im.getchannel('A')); return o

for nome, ref, tipos in (('libbot-rosto', 300, ('festa', 'triste', 'pensando')), ('libbot', 350, ('festa',))):
    REF = ref; im = Image.open(M + nome + '.webp').convert('RGBA'); c = tracos(im)
    c = [q for q in c if q[1] < im.height * (1 if ref == 300 else .5)]; assert len(c) == 3, c
    boca = max(c, key=lambda q: q[2] - q[0]); olhos = sorted(q for q in c if q != boca); print(nome, im.size, olhos, boca)
    base = limpa(im, c)
    for t in tipos: desenha(base, (*olhos, boca), t).save(f'{M}{nome}-{t}.webp', quality=90, method=6)
