import asyncio,base64,io,json,numpy as np
from playwright.async_api import async_playwright
from PIL import Image
OUT='/home/claude/jogos-do-jornal/jogos/rota-do-acai/img/'
T=[('carro','#2f7fd1'),('carro','#f4f2ec'),('carro','#e04a30'),('carro','#1fa58c'),('caminhao',0),('onibus',0),('moto',0)]
DIST=[(12.8,90),(20,58),(34,34),(75,16)];LADO=[0,2.2,4.6,7.6,11]
def monta(fr,larg,nome):
    ordem=sorted(range(len(fr)),key=lambda i:-fr[i][0].height);x=y=mh=0
    for i in ordem:
        im,m=fr[i]
        if x+im.width+2>larg:x=0;y+=mh+2;mh=0
        m+=[0,0];m[-2:]=[x,y];x+=im.width+2;mh=max(mh,im.height)
    a=Image.new('RGBA',(larg,y+mh))
    for im,m in fr:a.paste(im,(m[-2],m[-1]))
    a.save(OUT+nome+'.webp',quality=82,alpha_quality=90,method=6);print(nome,a.size)
    return [[m[-2],m[-1],im.width,im.height,m[0],m[1],m[2],m[3]] for im,m in fr] # x y w h ox oy ppm luzes
async def main():
 meta={}
 async with async_playwright() as p:
  b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=await b.new_page();g.on('pageerror',lambda e:print('ERR',e));await g.goto('http://localhost:8124/render.html');await g.wait_for_function('window.ok')
  async def q(t,a,**c):
   r=await g.evaluate('([t,a,c])=>quadro(t,a,c)',[t,a,c]);return Image.open(io.BytesIO(base64.b64decode(r['url'].split(',')[1]))).convert('RGBA'),[r['ox'],r['oy'],c['ppm'],r['l']]
  for nome,h,pb,ft in[('alto',9.3,90,.76),('baixo',4.8,112,.92)]:
   bg=[await q('buggy',f*.5,h=h,dist=12.83,lado=0,giro=(i-4)*.13,ppm=pb) for f in(0,1) for i in range(9)]
   tr=[await q(t,a,h=h,dist=d,lado=l,giro=0,ppm=round(pm*ft)) for t,a in T for d,pm in DIST for l in LADO]
   meta[nome]={'buggy':monta(bg,2048,'buggy-'+nome),'transito':monta(tr,2048,'transito-'+nome)}
  await b.close()
 open(OUT+'veiculos.js','w').write('// Gerado por ferramentas/veiculos/atlas.py. Cada quadro: x, y, largura, altura, origem x e y, pixels por metro, lanternas\nconst VEIC='+json.dumps(meta,separators=(',',':'))+';\n')
asyncio.run(main())
