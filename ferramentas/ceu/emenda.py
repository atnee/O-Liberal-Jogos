"""Refaz a borda das nuvens no ponto em que o panorama se emenda (0 a 200 px): em vez de sumir em linha reta, a nuvem termina em contorno irregular.
Já aplicado às imagens do site. Uso, depois de gerar céus novos: python emenda.py pasta_das_imagens (rodar uma vez só por imagem)."""
import sys, numpy as np
from PIL import Image
D, SEAM = sys.argv[1], 200
sst = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def ruido(h, w, sem):
    r, t = np.random.default_rng(sem), np.zeros((h, w), np.float32)
    for lado, p in ((70, .5), (34, .27), (16, .15), (8, .08)):
        t += p * np.asarray(Image.fromarray(r.random((h // lado + 3, w // lado + 3), np.float32)).resize((w, h), Image.BICUBIC))
    return t
# lado de onde a nuvem vem (1 = direita da emenda, -1 = esquerda) e altura até onde só existe essa nuvem
for nome, lado, ate, sem in (('dia', -1, 318, 5), ('tarde', 1, 262, 3), ('noite', -1, 292, 8)):
    arq = f'{D}/ceu-{nome}.webp'; im = np.asarray(Image.open(arq).convert('RGBA')).astype(np.float32); h = im.shape[0]
    x = np.arange(SEAM, dtype=np.float32) / (SEAM - 1); u = np.tile(x if lado > 0 else 1 - x, (h, 1))
    a = im[:, :SEAM, 3] / 255; cheia = np.clip(a / np.maximum(u, .12), 0, 1)
    nova = cheia * sst(.40, .62, u + (ruido(h, SEAM, sem) - .5) * .75)
    y = 1 - sst(ate, ate + 26, np.arange(h, dtype=np.float32))[:, None]
    im[:, :SEAM, 3] = (nova * y + a * (1 - y)) * 255
    if nome == 'tarde':  # pequeno corte reto em x = 972
        y0, y1, x0, w = 296, 366, 968, 62; u = np.tile(np.arange(w, dtype=np.float32) / w, (y1 - y0, 1))
        im[y0:y1, x0:x0 + w, 3] *= sst(.25, .6, u + (ruido(y1 - y0, w, 4) - .5) * .8)
    Image.fromarray(np.clip(im, 0, 255).astype(np.uint8), 'RGBA').save(arq, quality=88, alpha_quality=90, method=6)
