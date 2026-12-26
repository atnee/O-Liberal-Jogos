// Veículos da Rota do Açaí em 3D. Cada modelo é montado com peças simples e depois juntado em poucas malhas:
// corpo, eixos (que giram), lanternas (que acendem ao frear) e placa.
// Eixos: x direita, y cima, frente = -z. Origem no chão, sob o eixo traseiro (buggy) ou na traseira (trânsito).
const Veic=(()=>{const T=THREE,RB=T.RoundedBoxGeometry;
const mat=(c,r=.45,m=0)=>({c:new T.Color(c),r,m});
const add=(g,geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo);o.userData.m=m;o.position.set(x,y,z);o.rotation.set(rx,ry,rz);g.add(o);return o};
const caixa=(w,h,d,r=.05)=>new RB(w,h,d,2,Math.min(r,w/2.01,h/2.01,d/2.01));
const tubo=(p,r=.04,f=false,n=26)=>new T.TubeGeometry(new T.CatmullRomCurve3(p.map(v=>new T.Vector3(...v)),f,'catmullrom',.15),n,r,7,f);
// sólido por seções (z, y0, y1, meia-largura embaixo, meia-largura em cima)
function lofte(sec,tampa=true){const v=[],ix=[];sec.forEach(([z,a,b,p,q])=>v.push(-p,a,z,p,a,z,q,b,z,-q,b,z));for(let i=0;i+1<sec.length;i++)for(let k=0;k<4;k++){const a=i*4+k,b=i*4+(k+1)%4;ix.push(a,a+4,b,b,a+4,b+4)}if(tampa){const n=(sec.length-1)*4;ix.push(0,1,2,0,2,3,n,n+2,n+1,n,n+3,n+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);const h=g.toNonIndexed();h.computeVertexNormals();return h}
const PNEU=mat('#37343c',.92,0,.35),PRETO=mat('#1f1d22',.55),TUBO=mat('#2b2a30',.38,.25),CROMO=mat('#b9bec4',.28,.85,1.2),VIDRO=mat('#1d2c3a',.12,.2,1.3),VERM={...mat('#e0162c',.3),luz:1},LAR=mat('#ff8a1c',.3),BRA=mat('#e9e6df',.35);
function roda(g,x,z,r,l,aro,fase=0,cravo=true,dirige=false){const G=new T.Group();G.userData.roda={x:dirige?x:0,z,r};G.position.set(x,r,z);
 const perfil=[[r*.5,-l/2],[r*.86,-l/2],[r*.96,-l*.4],[r*.965,l*.4],[r*.86,l/2],[r*.5,l/2]].map(p=>new T.Vector2(...p));
 add(G,new T.LatheGeometry(perfil,28),PNEU,0,0,0,0,0,Math.PI/2);
 if(cravo){const n=16;for(let i=0;i<n;i++)for(const s of[-1,1]){const a=(i+(s>0?.5:0)+fase)*Math.PI*2/n,c=add(G,new T.BoxGeometry(l*.5,r*.11,r*.2),PNEU,s*l*.235,Math.cos(a)*r*.965,Math.sin(a)*r*.965);c.rotation.set(a,0,0);c.rotateY(s*.45)}}
 for(const s of[-1,1]){add(G,new T.CylinderGeometry(r*.56,r*.56,.02,28),aro,s*l*.4,0,0,0,0,Math.PI/2);add(G,new T.TorusGeometry(r*.55,r*.05,6,22),aro,s*l*.47,0,0,0,Math.PI/2,0);add(G,new T.CylinderGeometry(r*.13,r*.13,.05,14),PRETO,s*l*.43,0,0,0,0,Math.PI/2);for(let i=0;i<5;i++){const a=(i+fase)*1.2566;add(G,new T.CylinderGeometry(r*.045,r*.045,.04,8),CROMO,s*l*.43,Math.cos(a)*r*.27,Math.sin(a)*r*.27,0,0,Math.PI/2)}}
 g.add(G)}
function placa(txt,w,h){const c=document.createElement('canvas');c.width=640;c.height=Math.round(640*h/w);const x=c.getContext('2d');x.fillStyle='#dfe3e6';x.fillRect(0,0,640,c.height);x.fillStyle='#141216';x.beginPath();x.roundRect(14,14,612,c.height-28,20);x.fill();x.fillStyle='#fff';x.font=`italic 900 ${c.height*.58}px "Open Sans","DejaVu Sans",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(txt,320,c.height*.54,560);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
// ---------- Buggy, inspirado no da Equipe Açaí
function buggy(fase=0){const g=new T.Group(),AM=mat('#ffc800',.3,.0,.8),AE=mat('#eab000',.4);
 roda(g,-.98,0,.52,.52,AM,fase);roda(g,.98,0,.52,.52,AM,fase);roda(g,-.92,-2.3,.46,.38,AM,fase,true,true);roda(g,.92,-2.3,.46,.38,AM,fase,true,true);
 // assoalho e banheira
 add(g,caixa(1.3,.12,2.7,.04),PRETO,0,.5,-1.2);
 for(const s of[-1,1]){
  // paredes laterais com curva
  const w=new T.Shape();w.moveTo(.5,.55);w.lineTo(.5,1.04);w.bezierCurveTo(.2,1.12,-.1,1.08,-.4,.98);w.bezierCurveTo(-.8,.78,-1.2,.8,-1.55,.98);w.lineTo(-2.0,1.05);w.lineTo(-2.0,.5);w.lineTo(-.3,.45);w.closePath();
  const e=new T.ExtrudeGeometry(w,{depth:.09,bevelEnabled:true,bevelSize:.035,bevelThickness:.035,bevelSegments:4,curveSegments:16});e.rotateY(-Math.PI/2);add(g,e,AM,s*.68+.045,0,0)}
 // capô
 add(g,lofte([[-1.75,.55,1.1,.72,.62],[-2.1,.52,1.06,.6,.52],[-2.7,.5,.92,.52,.42],[-3.05,.52,.72,.42,.32]]),AM);add(g,caixa(.42,.05,.95,.025),AE,0,1.04,-2.3,.16);
 // para-lamas arredondados, com aba
 const lama=(s,z,y,rx,ry,rz)=>{const G=new T.Group();G.position.set(s*1.04,y,z);G.rotation.z=s*-.1;const e=new T.SphereGeometry(1,40,20,0,Math.PI*2,0,Math.PI*.5),p=e.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),q=v=>Math.sign(v)*Math.pow(Math.abs(v),.74);p.setXYZ(i,q(X)*rx,Math.pow(Math.max(Y,0),.8)*ry,q(Z)*rz)}e.computeVertexNormals();add(G,e,AM);
  const v=[];for(let i=0;i<40;i++){const a=i/40*Math.PI*2,q=v=>Math.sign(v)*Math.pow(Math.abs(v),.74);v.push([q(Math.cos(a))*rx,0,q(Math.sin(a))*rz])}add(G,tubo(v,.035,true,90),AM);g.add(G)};
 for(const s of[-1,1]){lama(s,-.02,.74,.37,.42,.72);lama(s,-2.32,.66,.31,.36,.62)}
 // traseira
 add(g,lofte([[.56,.72,1.02,.62,.74],[.42,.68,1.1,.68,.78],[.2,.7,1.12,.7,.78]]),AM);add(g,caixa(1.62,.1,.34,.05),AM,0,1.09,.33);add(g,caixa(1.5,.36,.1,.045),AM,0,.9,.54,-.16);
 for(const s of[-1,1]){add(g,caixa(.3,.36,.08,.03),PRETO,s*.66,.92,.575,-.16);add(g,caixa(.25,.13,.05,.015),VERM,s*.66,1.015,.605,-.16);add(g,caixa(.25,.1,.05,.012),LAR,s*.66,.9,.625,-.16);add(g,caixa(.25,.07,.05,.012),BRA,s*.66,.81,.64,-.16);for(const y of[1.04,.985])add(g,caixa(.24,.022,.03,.01),PRETO,s*.31,y,.585+(1.04-y)*.16,-.16)}
 const p=new T.Mesh(new T.PlaneGeometry(.82,.2));p.userData.placa=placa('Equipe Açaí',.82,.2);p.position.set(0,.85,.625);p.rotation.x=-.16;g.add(p);
 // motor
 add(g,caixa(.9,.3,.36,.05),mat('#3a3a40',.5,.5),0,.5,.42);add(g,new T.CylinderGeometry(.15,.15,.12,26),CROMO,0,.5,.64,Math.PI/2);add(g,new T.CylinderGeometry(.07,.07,.14,18),PRETO,0,.5,.65,Math.PI/2);for(const x of[-.36,-.24,.24,.36])add(g,new T.CylinderGeometry(.045,.045,.3,12),CROMO,x,.52,.6,.25);
 for(const d of[0,.06])add(g,tubo([[-.3+d,.42,.66],[-.27+d,.58,.7],[-.1+d,.68,.62]],.014),AM);
 add(g,tubo([[-.62,.68,.5],[-.6,.66,.72],[0,.67,.79],[.6,.66,.72],[.62,.68,.5]],.045),TUBO);add(g,tubo([[-.6,.66,.72],[-.63,.4,.72],[-.4,.37,.8],[.4,.37,.8],[.63,.4,.72],[.6,.66,.72]],.045),TUBO);add(g,new T.CylinderGeometry(.075,.06,.3,18),CROMO,.32,.36,.8,Math.PI/2-.12);add(g,new T.CylinderGeometry(.058,.058,.02,16),PRETO,.32,.342,.952,Math.PI/2-.12);
 add(g,new T.CylinderGeometry(.05,.05,1.6,10),PRETO,0,.52,0,0,0,Math.PI/2);for(const s of[-1,1]){add(g,new T.CylinderGeometry(.055,.055,.42,12),PRETO,s*.64,.74,.12,0,0,s*.18);add(g,new T.CylinderGeometry(.04,.04,1,10),PRETO,s*.45,.46,-2.3,0,0,Math.PI/2)}
 // bancos, painel e volante
 for(const s of[-1,1]){const b=mat('#26242a',.7);add(g,caixa(.5,.16,.55,.07),b,s*.33,.68,-.75);add(g,caixa(.5,.74,.15,.08),b,s*.33,1.05,-.38,.2);add(g,caixa(.32,.2,.13,.06),b,s*.33,1.42,-.29,.2)}
 add(g,caixa(1.24,.2,.16,.05),AE,0,1.04,-1.72);for(const x of[-.02,.14,.3])add(g,new T.CylinderGeometry(.055,.055,.03,18),PRETO,x,1.06,-1.63,Math.PI/2);add(g,new T.TorusGeometry(.19,.026,10,30),PRETO,-.33,1.12,-1.36,-.5);add(g,new T.CylinderGeometry(.02,.02,.34,8),PRETO,-.33,1.06,-1.52,Math.PI/2-.5);
 // santantônio
 for(const[z,zt,h]of[[.22,-.05,1.86],[-1.62,-1.2,1.84]])add(g,tubo([[-.72,1.05,z],[-.64,1.6,(z+zt*2)/3],[-.52,h,zt],[0,h+.02,zt],[.52,h,zt],[.64,1.6,(z+zt*2)/3],[.72,1.05,z]],.052,false,80),TUBO);for(const s of[-1,1])add(g,tubo([[s*.54,1.86,-.05],[s*.54,1.85,-1.2]],.048),TUBO);add(g,caixa(.3,.09,.04,.03),PRETO,.05,1.74,-1.18);
 g.userData.luzes=[[-.66,1.0,.64],[.66,1.0,.64]];return g}
// ---------- Trânsito
// TINTA recebe a cor sorteada para cada veículo (veja material(), no fim). O resto tem cor fixa.
const TINTA={...mat('#ffffff',.26,.08),tinta:1},FOSCO=mat('#2a292f',.75),PRATA=mat('#c3c8cd',.3,.75),BRANCO=mat('#f1efe8',.35),PLACA=mat('#e4e6e4',.5),MAD=mat('#b87a42',.8),MAD2=mat('#8f5a2c',.85),CESTO=mat('#c99a55',.85),ROXO=mat('#3b1748',.4);
// peça fina vira caixa simples: de longe não se nota e o jogo fica mais leve
const cx=(w,h,d,r)=>Math.min(w,h,d)<.075?new T.BoxGeometry(w,h,d):new RB(w,h,d,Math.max(w,h,d)>.7||Math.min(w,h,d)>.2?2:1,Math.min(r,w/2.01,h/2.01,d/2.01));
const cil=(a,b,h,n=20)=>new T.CylinderGeometry(a,b,h,n),elip=(g,m,x,y,z,a,b,c,n=22)=>{const o=add(g,new T.SphereGeometry(1,n,Math.round(n*.7)),m,x,y,z);o.scale.set(a,b,c);return o};
const membro=(g,a,b,r,m)=>{const v=new T.Vector3(...b).sub(new T.Vector3(...a)),o=add(g,new T.CapsuleGeometry(r,v.length(),5,12),m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o};
// curva suave que passa pelos pontos [distância da traseira, valor], sem ondular entre eles
function curva(p){if(typeof p=='number')return()=>p;const n=p.length,d=[],m=[];for(let i=0;i<n-1;i++)d[i]=(p[i+1][1]-p[i][1])/(p[i+1][0]-p[i][0]);m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);
 return s=>{if(s<=p[0][0])return p[0][1];if(s>=p[n-1][0])return p[n-1][1];let i=0;while(s>p[i+1][0])i++;const h=p[i+1][0]-p[i][0],t=(s-p[i][0])/h,u=t*t,w=u*t;return(2*w-3*u+1)*p[i][1]+(w-2*u+t)*h*m[i]+(3*u-2*w)*p[i+1][1]+(w-u)*h*m[i+1]}}
// Carroceria curva, feita de fatias da traseira (s = 0) até a frente (s = L):
// topo = altura do teto e do capô; cint = linha da cintura, onde começam os vidros; larg e teto = meia-largura do corpo e do teto;
// rodas = centros das caixas de roda; vid = vidros laterais; para = vidros da frente e de trás; R = quanto as pontas são arredondadas.
function casca(g,o){const{L,z0=0,chao=.3,rodas=[],raio=.34,arco=.4,vid=[],para=[],R=.16,m=TINTA,saia=null,faixa=null}=o,topo=curva(o.topo),cint=curva(o.cint),larg=curva(o.larg),teto=curva(o.teto),dentro=(l,s)=>l.some(([a,b])=>s>a&&s<b);
 let ss=[0,L];for(const k of[.012,.045,.1,.17,.27,.4,.6,.82])ss.push(k*R/.82,L-k*R/.82);for(let s=.16;s<L;s+=.16)ss.push(s);for(const[a,b]of[...vid,...para])ss.push(a,b);
 for(const c of rodas){ss=ss.filter(s=>Math.abs(s-c)>arco+.02);ss.push(c-arco-.004,c+arco+.004);for(let k=0;k<=12;k++)ss.push(c-arco*Math.cos(k/12*Math.PI))}
 ss=ss.filter(s=>s>=0&&s<=L).sort((a,b)=>a-b).filter((s,i,v)=>!i||s-v[i-1]>.003);
 const N=16,J=2*N-1,P=[],lado=y=>y<.62?1-.075*((.62-y)/.35)**2:1-.045*Math.min(1,(y-.62)/.4)**2;
 for(const s of ss){const d=Math.min(s,L-s),e=d<R?(1-Math.sqrt(1-(1-d/R)**2))*R:0,w=larg(s)-e,yt=topo(s)-e*.7,c=Math.min(cint(s)-e*.2,yt-.05),h=yt-c,q=Math.min(1,h/.35),M=[];
  let yb=chao+e*.4;for(const c of rodas){const x=Math.abs(s-c);if(x<=arco+.001)yb=Math.max(yb,raio+Math.sqrt(Math.max(0,arco*arco-x*x)))}yb=Math.min(yb,c-.04);
  for(let i=0;i<6;i++){const y=yb+(c-yb)*i/5;M.push([w*lado(y),y])}
  const xa=w*(.955-.045*q),xr=(w*.9)*(1-q)+Math.min(teto(s),w*.94)*q,yr=c+h*.8;for(const t of[.05,.35,.7,1])M.push([xa+(xr-xa)*(t*.75+t*t*.25),c+(yr-c)*t]);
  for(const k of[.965,.88,.72,.48,.24,0])M.push([xr*k,yr+(yt-yr)*(1-k**3.4)]);
  for(let j=0;j<J;j++){const a=M[j<N?j:J-1-j];P.push(j<N?a[0]:-a[0],a[1],-s-z0)}}
 const I=[],LB=[];for(let i=0;i<ss.length-1;i++){const s=(ss[i]+ss[i+1])/2;for(let j=0;j<J-1;j++){const r=Math.min(j,J-2-j),a=i*J+j;I.push(a,a+J,a+1,a+1,a+J,a+J+1);LB.push(r>=6&&r<9&&dentro(vid,s)||r>=10&&dentro(para,s)?VIDRO:r==0&&saia||(faixa&&r>=faixa[0]&&r<faixa[1]?faixa[2]:m))}}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setIndex(I);G.computeVertexNormals();const Nn=G.attributes.normal.array;
 for(const mt of new Set(LB)){const mp=new Map(),p=[],n=[],ix=[];LB.forEach((l,q)=>{if(l!=mt)return;for(let k=q*6;k<q*6+6;k++){const a=I[k];if(!mp.has(a)){mp.set(a,p.length/3);p.push(P[a*3],P[a*3+1],P[a*3+2]);n.push(Nn[a*3],Nn[a*3+1],Nn[a*3+2])}ix.push(mp.get(a))}});const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(p,3));e.setAttribute('normal',new T.Float32BufferAttribute(n,3));e.setIndex(ix);add(g,e,mt)}
 // fecha as pontas
 for(const[i,sg]of[[0,1],[ss.length-1,-1]]){const p=[],n=[],ix=[];for(let j=0;j<J;j++){const a=(i*J+j)*3;p.push(P[a],P[a+1],P[a+2]);n.push(0,0,sg)}for(let j=0;j<N-1;j++){const a=j,b=j+1,c=J-1-j,d=J-2-j;sg>0?ix.push(a,b,c,b,d,c):ix.push(a,c,b,b,c,d)}const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(p,3));e.setAttribute('normal',new T.Float32BufferAttribute(n,3));e.setIndex(ix);add(g,e,m)}}
// roda do trânsito: pneu de ombro redondo e aro voltado para fora
function rodaT(g,x,z,r,l,est='liga'){const G=new T.Group(),s=Math.sign(x)||1;G.userData.roda={x:0,z,r};G.position.set(x,r,z);const k=est=='carga'?.6:.64,perfil=[[r*k,-l/2],[r*.88,-l/2],[r*.97,-l*.42],[r,-l*.28],[r,l*.28],[r*.97,l*.42],[r*.88,l/2],[r*k,l/2]].map(p=>new T.Vector2(...p));
 add(G,new T.LatheGeometry(perfil,26),PNEU,0,0,0,0,0,Math.PI/2);const f=s*l*.36,A=est=='calota'?mat('#aeb4ba',.4,.5):PRATA;
 if(est=='liga'){add(G,cil(r*.64,r*.64,.02,24),mat('#26262b',.6),f-s*.05,0,0,0,0,Math.PI/2);for(let i=0;i<5;i++){const a=i*1.2566,o=add(G,cx(.05,r*.56,r*.17,.02),A,f,Math.cos(a)*r*.33,Math.sin(a)*r*.33);o.rotation.x=a}}
 else{add(G,cil(r*k,r*k,.02,24),A,f-s*.03,0,0,0,0,Math.PI/2);for(let i=0;i<(est=='carga'?8:6);i++){const a=i*Math.PI*2/(est=='carga'?8:6);add(G,cil(r*.07,r*.07,.03,8),PRETO,f-s*.022,Math.cos(a)*r*.42,Math.sin(a)*r*.42,0,0,Math.PI/2)}}
 add(G,new T.TorusGeometry(r*k,r*.045,6,24),A,f+s*l*.08,0,0,0,Math.PI/2,0);add(G,cil(r*.15,r*.18,.05,14),A,f+s*.012,0,0,0,0,-s*Math.PI/2);g.add(G)}
const eixosT=(g,E,x,r,l,est)=>{for(const z of E)for(const s of[-1,1])rodaT(g,s*x,-z,r,l,est)};
// traseira de carro: lanternas, para-choque, placa, vinco da tampa, escapamento e retrovisores
function traseira(g,o){const{w,y,lz,pc=.42,cor=TINTA,re=1.1,rs=2.75}=o,L=[];
 add(g,cx(w*2-.04,.24,.26,.11),cor,0,pc,-.07);add(g,cx(w*1.5,.11,.05,.02),FOSCO,0,pc-.07,.055);for(const s of[-1,1])add(g,cx(.14,.035,.03,.012),VERM,s*(w-.24),pc+.03,.062);
 add(g,cx(.5,.13,.025,.012),PLACA,0,o.yp??y-.16,.018);add(g,cx(.42,.075,.03,.008),mat('#3a4654',.6),0,o.yp??y-.16,.02);
 for(const s of[-1,1]){if(lz=='alta'){add(g,cx(.17,.46,.13,.06),VERM,s*(w-.12),y,-.05);add(g,cx(.12,.1,.14,.03),LAR,s*(w-.13),y-.02,-.043);add(g,cx(.12,.08,.14,.03),BRA,s*(w-.13),y-.14,-.043);L.push([s*(w-.12),y+.12,.03])}
  if(lz=='larga'){add(g,cx(.46,.17,.14,.065),VERM,s*(w-.26),y,-.05);add(g,cx(.15,.075,.145,.03),BRA,s*(w-.36),y-.02,-.042);add(g,cx(.13,.1,.15,.03),LAR,s*(w-.1),y,-.055);L.push([s*(w-.24),y,.03])}
  if(lz=='barra'){add(g,cx(.3,.2,.14,.06),VERM,s*(w-.18),y,-.05);add(g,cx(.12,.07,.145,.03),BRA,s*(w-.2),y-.03,-.04);L.push([s*(w-.18),y,.03])}
  if(lz=='redonda'){add(g,cil(.085,.085,.08,20),PRATA,s*(w-.15),y,-.0,Math.PI/2);add(g,cil(.07,.075,.1,20),VERM,s*(w-.15),y,.0,Math.PI/2);add(g,cil(.05,.055,.1,16),LAR,s*(w-.15),y-.17,-.01,Math.PI/2);L.push([s*(w-.15),y,.06])}
  // retrovisor e maçanetas
  elip(g,cor,s*(w+.07),o.ym??.98,-rs,.1,.075,.06,14);for(const z of[re,re+.95])add(g,cx(.03,.03,.17,.012),PRATA,s*(w*.985),(o.ym??.98)-.12,-z)}
 if(lz=='barra')add(g,cx(w*1.4,.045,.05,.02),VERM,0,y+.03,.005);
 add(g,cil(.035,.035,.14,12),PRATA,-w*.55,pc-.13,.03,Math.PI/2);g.userData.luzes=L}
const miolo=(g,a,b,y0,y1,w)=>add(g,new T.BoxGeometry(w*2,y1-y0,b-a),FOSCO,0,(y0+y1)/2,-(a+b)/2); // assoalho escuro, visto pelas caixas de roda
function hatch(){const g=new T.Group();casca(g,{L:3.9,topo:[[0,.96],[.06,1],[.42,1.42],[.95,1.5],[1.85,1.47],[2.72,1.0],[3.2,.92],[3.7,.8],[3.9,.68]],cint:[[0,.93],[2.6,.88],[3.9,.7]],larg:[[0,.87],[.6,.92],[2.6,.92],[3.4,.89],[3.9,.8]],teto:.7,chao:.27,rodas:[.72,3.12],raio:.31,arco:.385,vid:[[.62,1.17],[1.26,2.3]],para:[[.1,.42],[1.93,2.66]]});miolo(g,.2,3.6,.26,.75,.6);eixosT(g,[.72,3.12],.79,.31,.21,'calota');
 traseira(g,{w:.87,y:.84,lz:'alta',yp:.7,re:1.0,rs:2.45});add(g,cx(1.2,.05,.16,.02),TINTA,0,1.47,-.45,.12);add(g,cx(.34,.03,.04,.012),VERM,0,1.44,-.37);add(g,tubo([[-.05,1.02,-.09],[.2,1.12,-.17],[.38,1.13,-.18]],.012,false,6),PRETO);return g}
function sedan(){const g=new T.Group();casca(g,{L:4.5,topo:[[0,.93],[.1,.99],[.62,1.03],[1.3,1.38],[1.85,1.44],[2.5,1.41],[3.3,.99],[3.8,.91],[4.3,.8],[4.5,.68]],cint:[[0,.92],[3.2,.87],[4.5,.7]],larg:[[0,.86],[.7,.93],[3.1,.93],[4,.89],[4.5,.79]],teto:.69,chao:.26,rodas:[.92,3.6],raio:.33,arco:.4,vid:[[.95,1.68],[1.77,2.85]],para:[[.72,1.27],[2.56,3.24]]});miolo(g,.2,4.1,.26,.75,.6);eixosT(g,[.92,3.6],.8,.33,.22);
 traseira(g,{w:.87,y:.8,lz:'larga',yp:.64,re:1.35,rs:2.95});add(g,cx(.7,.028,.03,.01),PRATA,0,.9,.012);add(g,cx(1.35,.03,.09,.014),TINTA,0,1.0,-.06);add(g,cx(.3,.03,.05,.012),VERM,0,1.06,-.72);return g}
function suv(){const g=new T.Group();casca(g,{L:4.4,topo:[[0,1.12],[.07,1.18],[.4,1.6],[1,1.7],[2.1,1.66],[2.95,1.18],[3.6,1.09],[4.2,.98],[4.4,.84]],cint:[[0,1.08],[2.9,1.04],[4.4,.86]],larg:[[0,.92],[.6,.98],[3,.98],[3.8,.95],[4.4,.86]],teto:.76,chao:.38,rodas:[.85,3.5],raio:.38,arco:.455,vid:[[.55,1.0],[1.08,1.75],[1.83,2.6]],para:[[.12,.4],[2.17,2.88]],saia:FOSCO});miolo(g,.2,4,.36,.9,.66);eixosT(g,[.85,3.5],.84,.38,.25);
 traseira(g,{w:.93,y:.98,lz:'barra',yp:.8,pc:.52,cor:FOSCO,re:1.25,rs:2.75,ym:1.16});for(const s of[-1,1]){add(g,tubo([[s*.68,1.56,-.62],[s*.68,1.69,-.8],[s*.68,1.69,-1.8],[s*.68,1.56,-2.05]],.022,false,14),PRATA);add(g,new T.TorusGeometry(.455,.03,6,20,Math.PI),FOSCO,s*.955,.38,-.85,0,Math.PI/2,0);add(g,new T.TorusGeometry(.455,.03,6,20,Math.PI),FOSCO,s*.955,.38,-3.5,0,Math.PI/2,0)}add(g,cx(1.3,.05,.2,.02),TINTA,0,1.66,-.44,.1);add(g,cx(.36,.03,.04,.012),VERM,0,1.62,-.34);add(g,cx(.8,.05,.04,.015),PRATA,0,.45,.07);return g}
// paneiro de açaí: cesto trançado cheio de frutos
function paneiro(g,x,y,z,k=1){add(g,new T.LatheGeometry([[.13,0],[.2,.12],[.235,.27],[.245,.33],[.225,.34]].map(p=>new T.Vector2(p[0]*k,p[1]*k)),14),CESTO,x,y,z);for(const h of[.1,.22])add(g,new T.TorusGeometry((.19+h*.17)*k,.014*k,5,14),MAD2,x,y+h*k,z,Math.PI/2);elip(g,ROXO,x,y+.31*k,z,.215*k,.1*k,.215*k,12)}
function picape(carga){const g=new T.Group();casca(g,{L:5.2,topo:[[0,1.08],[1.6,1.1],[1.66,1.13],[1.82,1.62],[2.25,1.72],[3,1.68],[3.72,1.18],[4.3,1.1],[5,.98],[5.2,.84]],cint:[[0,1.02],[3.6,1.03],[5.2,.86]],larg:[[0,.94],[.5,.97],[3.7,.97],[4.6,.94],[5.2,.86]],teto:.75,chao:.42,rodas:[1.0,4.25],raio:.39,arco:.47,vid:[[1.88,2.42],[2.5,3.4]],para:[[1.68,1.81],[3.07,3.66]],R:.1});miolo(g,.2,4.8,.4,.9,.66);eixosT(g,[1.0,4.25],.83,.39,.26);
 traseira(g,{w:.97,y:.88,lz:'alta',yp:.56,pc:.52,cor:FOSCO,re:2.05,rs:3.35,ym:1.18});add(g,cx(1.2,.035,.03,.012),FOSCO,0,.96,.012);add(g,cx(.26,.06,.04,.015),FOSCO,0,.93,.015);
 add(g,cx(1.66,.05,1.46,.02),FOSCO,0,1.085,-.82);for(const s of[-1,1])add(g,tubo([[s*.72,1.1,-1.42],[s*.68,1.6,-1.6],[s*.4,1.74,-1.64],[0,1.75,-1.64]],.035,false,16),carga?FOSCO:PRATA);
 if(carga){for(let i=0;i<9;i++)paneiro(g,-.5+(i%3)*.5,1.1,-.34-(i/3|0)*.47,1.08);for(const s of[-1,1])add(g,tubo([[s*.86,1.12,-.1],[s*.86,1.36,-.1],[s*.86,1.36,-1.5]],.022,false,14),PRATA);add(g,tubo([[-.86,1.36,-.1],[.86,1.36,-.1]],.022,false,4),PRATA)}else for(let i=0;i<4;i++)add(g,cx(1.6,.02,.03,.008),PRETO,0,1.115,-.3-i*.34);return g}
function van(){const g=new T.Group();casca(g,{L:4.8,topo:[[0,1.93],[.5,2],[3.2,2.0],[3.65,1.88],[4.3,1.2],[4.6,1.08],[4.8,.88]],cint:[[0,1.16],[4,1.12],[4.8,.92]],larg:[[0,.95],[.6,.98],[3.8,.98],[4.4,.95],[4.8,.86]],teto:.86,chao:.3,rodas:[.95,3.85],raio:.34,arco:.41,vid:[[.4,1.3],[1.4,2.35],[2.45,3.15],[3.24,3.85]],para:[[3.68,4.25]],R:.2});miolo(g,.2,4.4,.28,.9,.66);eixosT(g,[.95,3.85],.84,.34,.23,'calota');
 traseira(g,{w:.95,y:1.0,lz:'alta',yp:.72,re:1.9,rs:3.8,ym:1.24});add(g,cx(1.3,.56,.04,.12),VIDRO,0,1.5,.0);add(g,cx(.02,1.25,.02,.006),FOSCO,0,1.15,.012);add(g,cx(.4,.035,.04,.012),VERM,0,1.85,-.02);for(const s of[-1,1])add(g,cx(.05,.02,2.6,.008),PRATA,s*.7,2.0,-1.8);return g}
function classico(){const g=new T.Group();casca(g,{L:4,topo:[[0,.66],[.22,.88],[.75,1.2],[1.4,1.46],[1.95,1.5],[2.4,1.4],[2.72,1.06],[3.3,.94],[3.8,.7],[4,.52]],cint:[[0,.62],[.5,.86],[2.8,.9],[4,.5]],larg:[[0,.5],[.35,.66],[1,.76],[2.6,.76],[3.4,.62],[4,.36]],teto:.62,chao:.32,vid:[[1.05,1.6],[1.7,2.42]],para:[[.88,1.25],[2.43,2.68]],R:.22});miolo(g,.3,3.6,.26,.5,.6);eixosT(g,[.8,3.15],.74,.33,.18,'calota');
 for(const s of[-1,1]){for(const[z,a,c]of[[.78,.25,.56],[3.17,.24,.54]]){const o=add(g,new T.SphereGeometry(1,24,14,0,Math.PI*2,0,Math.PI*.56),TINTA,s*.74,.42,-z);o.scale.set(a,.4,c)}add(g,cx(.24,.06,1.5,.03),FOSCO,s*.8,.36,-1.97);elip(g,PRATA,s*.86,1.04,-2.35,.05,.05,.03,12);add(g,cil(.075,.085,.1,18),PRATA,s*.74,.62,-.27,Math.PI/2+.3);add(g,cil(.062,.07,.12,18),VERM,s*.74,.625,-.262,Math.PI/2+.3)}
 add(g,tubo([[-.86,.42,-.2],[-.7,.42,.04],[0,.42,.1],[.7,.42,.04],[.86,.42,-.2]],.045,false,24),PRATA);for(const s of[-1,1]){add(g,cx(.05,.16,.05,.02),PRATA,s*.42,.45,.12);add(g,cil(.025,.025,.2,10),PRATA,s*.2,.3,.02,Math.PI/2)}add(g,cx(.42,.13,.025,.012),PLACA,0,.62,.04,-.35);for(let i=0;i<5;i++)add(g,cx(.42,.018,.02,.006),FOSCO,0,.93+i*.032,-.31-i*.052);g.userData.luzes=[[-.74,.63,-.18],[.74,.63,-.18]];return g}
// cabine de caminhão; z0 = onde ela começa
function cabine(g,z0,h=2.75){casca(g,{L:1.95,z0,topo:[[0,h],[.9,h+.05],[1.3,h-.06],[1.72,1.75],[1.95,1.4]],cint:[[0,1.66],[1.95,1.5]],larg:[[0,1.13],[1.4,1.13],[1.95,1.04]],teto:1.0,chao:.55,rodas:[1.1],raio:.5,arco:.58,vid:[[.55,1.42]],para:[[1.32,1.7]],R:.14});for(const s of[-1,1]){add(g,tubo([[s*1.1,2.3,-z0-1.35],[s*1.3,2.3,-z0-1.42],[s*1.3,1.8,-z0-1.42]],.02,false,8),FOSCO);add(g,cx(.07,.46,.2,.03),FOSCO,s*1.27,2.05,-z0-1.42);add(g,cil(.26,.26,.9,18),PRATA,s*.88,.75,-z0+.75,Math.PI/2)}}
// chassi, para-choque com faixa refletiva, lanternas e para-barros
function chassi(g,L,E){add(g,cx(.85,.2,L-.4,.04),FOSCO,0,.82,-L/2);eixosT(g,E,.98,.5,.44,'carga');add(g,cx(2.36,.16,.1,.03),PRATA,0,.6,-.02);for(let i=0;i<8;i++)add(g,cx(.27,.12,.03,.01),i%2?BRANCO:VERM,-1.0+i*.286,.6,.04);for(const s of[-1,1]){add(g,cx(.42,.17,.1,.05),VERM,s*.93,.86,-.02);add(g,cx(.12,.12,.11,.04),LAR,s*1.06,.86,-.015);add(g,cx(.1,.1,.11,.04),BRA,s*.79,.86,-.015);add(g,cx(.52,.5,.03,.01),FOSCO,s*.97,.4,-.42);add(g,tubo([[s*1.12,.95,-E[1]-.7],[s*1.12,.55,-E[1]-.75],[s*1.12,.55,-L+2.9],[s*1.12,.95,-L+2.85]],.03,false,14),PRATA)}add(g,cx(.5,.14,.03,.012),PLACA,0,.8,.03);g.userData.luzes=[[-.93,.86,.05],[.93,.86,.05]]}
function bau(){const g=new T.Group(),L=6.9;chassi(g,L,[1,2.12,5.85]);cabine(g,4.95);add(g,cx(2.5,2.5,4.75,.07),BRANCO,0,2.27,-2.4);for(const s of[-1,1]){add(g,cx(.03,.62,4.5,.012),TINTA,s*1.25,1.75,-2.4);add(g,cx(.035,.1,4.5,.012),mat('#ffc72e',.4),s*1.25,2.16,-2.4);for(const y of[1.04,3.5])add(g,cx(.1,.1,4.8,.03),PRATA,s*1.22,y,-2.4);add(g,cx(.1,2.5,.1,.03),PRATA,s*1.21,2.27,-.03);
  add(g,cil(.022,.022,2.2,10),PRATA,s*.16,2.25,.05);add(g,cil(.022,.022,2.2,10),PRATA,s*.85,2.25,.05);for(const y of[1.45,3])add(g,cx(.12,.09,.05,.015),PRATA,s*1.13,y,.03);add(g,cx(.26,.05,.05,.015),PRATA,s*.27,1.75,.06);add(g,cx(.16,.06,.05,.02),VERM,s*1.0,3.42,.02)}
 add(g,cx(2.3,.55,.02,.01),TINTA,0,2.35,-.015);add(g,cx(2.4,.1,.08,.03),PRATA,0,3.5,-.03);add(g,cx(.025,2.35,.02,.006),FOSCO,0,2.25,.0);return g}
function madeira(){const g=new T.Group(),L=6.9;chassi(g,L,[1,2.12,5.85]);cabine(g,4.95,2.6);add(g,cx(2.5,.14,4.75,.03),MAD2,0,1.08,-2.4);for(let i=0;i<4;i++){const y=1.32+i*.27;for(const s of[-1,1])add(g,cx(.05,.2,4.7,.02),i%2?MAD:TINTA,s*1.22,y,-2.4);for(const z of[-.05,-4.72])add(g,cx(2.46,.2,.05,.02),i%2?MAD:TINTA,0,y,z)}
 for(const s of[-1,1])for(let i=0;i<5;i++)add(g,cx(.05,1.2,.09,.015),MAD2,s*1.26,1.68,-.15-i*1.12);for(const x of[-.78,0,.78])add(g,cx(.09,1.2,.05,.015),MAD2,x,1.68,-.0);for(const s of[-1,1])add(g,cx(.05,.3,.04,.012),PRATA,s*1.12,1.7,.02);
 add(g,cx(2.3,.72,4.5,.04),MAD2,0,1.5,-2.4);for(let c=1;c<2;c++)for(let i=0;i<20;i++)paneiro(g,-.84+(i%4)*.56+(c?.28*(i%3-1)*.6:0),(c?1.86:1.16)+(c?0:.24),-.5-(i/4|0)*.94,1.45);return g}
function tanque(){const g=new T.Group(),L=6.9;chassi(g,L,[1,2.12,5.85]);cabine(g,4.95,2.6);const t=add(g,new T.CapsuleGeometry(1,3.4,10,34),BRANCO,0,2.02,-2.45,Math.PI/2);t.scale.set(1.18,.72,.98);
 for(const z of[-.95,-2.45,-3.95]){const o=add(g,new T.TorusGeometry(1,.03,6,40),PRATA,0,2.02,z);o.scale.set(1.185,.985,1)}for(const s of[-1,1]){add(g,cx(.03,.3,2.7,.012),TINTA,s*1.18,2.02,-2.45);add(g,cx(.5,.14,4.1,.04),FOSCO,s*.5,1.02,-2.45);for(let i=0;i<1;i++)add(g,tubo([[s*.2,1.15,-.02],[s*.2,2.7,-.1],[s*.2,3.08,-.55]],.024,false,16),PRATA)}for(let i=0;i<6;i++)add(g,cil(.018,.018,.4,8),PRATA,0,1.35+i*.25,-.02-i*.012,0,0,Math.PI/2);
 for(const z of[-1.7,-3.2]){add(g,cil(.26,.26,.12,22),PRATA,0,3.03,z);add(g,cil(.2,.2,.06,22),FOSCO,0,3.1,z)}const p=add(g,cx(.42,.42,.03,.012),mat('#ff8a1c',.4),.62,1.55,-.06);p.rotation.z=0;add(g,cx(.34,.05,.035,.01),PRETO,.62,1.55,-.055);return g}
function onibus(viagem){const g=new T.Group(),h=viagem?3.45:3.08,c=viagem?1.95:1.62,v=[];for(let i=0;i<6;i++)v.push([.55+i*1.33,1.8+i*1.33]);if(viagem)for(let i=0;i<5;i++)v[i][1]+=.05;
 casca(g,{L:9,topo:[[0,h-.08],[.5,h],[8,h],[8.6,h-.12],[9,h-.5]],cint:c,larg:[[0,1.2],[.5,1.24],[8.4,1.24],[9,1.14]],teto:1.13,chao:.36,rodas:[2.05,7.0],raio:.48,arco:.56,vid:v.concat([[8.42,8.8]]),R:.26,m:viagem?TINTA:BRANCO,faixa:viagem?[0,2,BRANCO]:[0,3,TINTA]});miolo(g,.3,8.6,.34,1.1,.8);eixosT(g,[2.05,7.0],1.0,.48,.34,'carga');
 add(g,cx(1.9,viagem?.75:.86,.05,.16),VIDRO,0,c+(viagem?.72:.52),.0);if(!viagem){add(g,cx(1.2,.24,.06,.06),PRETO,0,h-.22,-.02);add(g,cx(.8,.09,.065,.02),mat('#ffb52e',.4),0,h-.22,-.018)}
 add(g,cx(1.5,.5,.04,.05),FOSCO,0,1.12,.0);for(let i=0;i<5;i++)add(g,cx(1.4,.03,.05,.01),PRETO,0,.95+i*.085,.008);add(g,cx(2.3,.22,.22,.09),FOSCO,0,.52,-.06);add(g,cx(.5,.13,.03,.012),PLACA,0,.72,.02);
 for(const s of[-1,1]){if(viagem){add(g,cx(.16,.62,.13,.06),VERM,s*1.05,1.3,-.05);add(g,cx(.13,.14,.135,.05),LAR,s*1.05,.92,-.045)}else{for(const[y,m]of[[1.3,VERM],[1.08,VERM],[.88,LAR]])add(g,cil(.085,.09,.08,18),m,s*1.0,y,.0,Math.PI/2)}add(g,cx(.12,.05,.05,.02),VERM,s*.9,h-.16,-.04);add(g,tubo([[s*1.1,h-.45,-8.75],[s*1.36,h-.5,-9],[s*1.36,h-.8,-9.02]],.025,false,8),FOSCO);add(g,cx(.08,.36,.16,.03),FOSCO,s*1.35,h-.95,-9)}
 add(g,cx(1.5,.2,2.4,.09),viagem?BRANCO:mat('#dcd8cc',.5),0,h+.06,-4.4);for(let i=0;i<5;i++)add(g,cx(1.2,.02,.05,.006),FOSCO,0,h+.165,-3.6-i*.4);g.userData.luzes=[[-1.02,1.25,.05],[1.02,1.25,.05]];return g}
// quem pilota a moto: k inclina o tronco para a frente
function motoqueiro(g,{jaq,calca,cap,z=-.78,y=.98,k=.14,pe=[.38,-1.0],mao=[1.12,-1.42]}){const o=[0,y+.5,z-k*1.2],s1=[0,y+.03,z];const t=membro(g,s1,[0,o[1]-.04,o[2]],.165,jaq);t.scale.set(1.22,1,.9);const omb=add(g,new T.CapsuleGeometry(.1,.26,5,12),jaq,0,o[1]+.02,o[2],0,0,Math.PI/2);omb.scale.set(1,1,1.05);elip(g,calca,0,y,z+.02,.2,.14,.2,16);membro(g,[0,o[1]+.08,o[2]],[0,o[1]+.18,o[2]-.03],.06,mat('#c98f68',.8));
 for(const s of[-1,1]){const c=[s*.37,o[1]-.2,o[2]-.14],j=[s*.25,y-.12,z-.44];membro(g,[s*.21,o[1],o[2]],c,.07,jaq);membro(g,c,[s*.36,mao[0],mao[1]],.055,jaq);elip(g,FOSCO,s*.36,mao[0],mao[1],.055,.05,.07,10);membro(g,[s*.11,y,z-.04],j,.095,calca);membro(g,j,[s*.2,pe[0]+.1,pe[1]+.06],.07,calca);add(g,cx(.11,.1,.27,.045),FOSCO,s*.2,pe[0],pe[1])}
 elip(g,cap,0,o[1]+.33,o[2]-.06,.165,.18,.195,24);add(g,new T.TorusGeometry(.15,.02,6,24),FOSCO,0,o[1]+.21,o[2]-.06,Math.PI/2);elip(g,VIDRO,0,o[1]+.33,o[2]-.145,.135,.09,.13,16)}
function moto(tipo){const g=new T.Group(),aro=mat('#a9afb5',.35,.6),esp=tipo=='esporte',sc=tipo=='scooter',r=sc?.27:.33,za=-.42,zf=sc?-1.62:-1.72;roda(g,0,za,r,esp?.2:.14,aro,0,false);roda(g,0,zf,r,.12,aro,0,false);
 const paralama=(z,a0,rr=r+.05)=>{const o=add(g,new T.TorusGeometry(rr,.055,6,16,Math.PI*.55),esp?TINTA:FOSCO,0,r,z,0,Math.PI/2,0);o.rotation.set(0,Math.PI/2,a0);o.scale.set(1,1,1.3)};paralama(za,.12);paralama(zf,1.15);
 for(const s of[-1,1]){add(g,tubo([[s*.09,r,zf],[s*.09,.95,zf+.3]],.026,false,4),PRATA);add(g,tubo([[s*.1,r,za],[s*.1,.62,-.95]],.028,false,4),FOSCO);add(g,tubo([[s*.13,.42,za],[s*.14,.8,za-.12]],.03,false,4),PRATA)}
 if(sc){elip(g,TINTA,0,.62,-.5,.17,.24,.46);add(g,cx(.3,.07,.55,.03),FOSCO,0,.33,-1.0);const e=elip(g,TINTA,0,.72,-1.42,.24,.42,.09);e.rotation.x=-.28;elip(g,TINTA,0,1.03,-1.5,.14,.1,.12,16);add(g,cx(.28,.11,.72,.05),FOSCO,0,.86,-.55)}
 else{const tq=elip(g,TINTA,0,.86,-1.18,.17,.17,.34);tq.rotation.x=-.12;add(g,cx(.26,.1,.66,.045),FOSCO,0,.84,-.66,esp?.14:.02);elip(g,TINTA,0,esp?.95:.8,-.34,.1,.085,.3,16).rotation.x=esp?.28:.05;add(g,cx(.24,.32,.42,.08),mat('#5a5b62',.45,.6),0,.48,-1.08);for(let i=0;i<4;i++)add(g,cx(.28,.018,.24,.006),PRATA,0,.56+i*.045,-1.16);elip(g,esp?TINTA:PRATA,0,1.0,-1.62,.12,.13,.12,16);if(esp)elip(g,TINTA,0,.72,-1.42,.2,.3,.3,18)}
 add(g,tubo([[.15,.32,-1.1],[.17,.3,-.75],[.18,.42,-.35]],.032,false,10),PRATA);add(g,cil(.05,.06,.42,14),PRATA,.18,.44,-.36,Math.PI/2-.2);
 add(g,tubo([[-.37,1.12,-1.38],[-.2,1.1,-1.5],[.2,1.1,-1.5],[.37,1.12,-1.38]],.02,false,14),FOSCO);for(const s of[-1,1]){add(g,tubo([[s*.28,1.1,-1.48],[s*.36,1.3,-1.52]],.01,false,4),FOSCO);elip(g,FOSCO,s*.38,1.33,-1.52,.065,.045,.02,12);add(g,cil(.03,.03,.05,10),LAR,s*.17,.74,-.13,Math.PI/2)}
 const yl=esp?.98:.8;elip(g,VERM,0,yl,-.1,.085,.05,.05,14);add(g,cx(.19,.14,.02,.01),PLACA,0,.58,-.07,-.25);
 if(tipo=='entrega'){add(g,cx(.34,.05,.42,.02),PRATA,0,.89,-.27);add(g,cx(.46,.44,.44,.06),TINTA,0,1.13,-.24);add(g,cx(.47,.05,.45,.02),FOSCO,0,1.27,-.24);add(g,cx(.3,.12,.02,.01),BRANCO,0,1.09,-.015);motoqueiro(g,{jaq:mat('#e8531f',.7),calca:mat('#2a3f6b',.85),cap:mat('#f4f1e8',.25)})}
 else if(esp)motoqueiro(g,{jaq:mat('#26262c',.55),calca:mat('#26262c',.6),cap:TINTA,k:.36,y:.96,z:-.62,pe:[.42,-.82]});else motoqueiro(g,{jaq:mat('#3f8f6b',.8),calca:mat('#4a5568',.85),cap:mat('#ffc72e',.3),k:.02,z:-.6,y:.98,pe:[.4,-1.02]});
 g.userData.luzes=[[0,yl,-.05]];return g}

// Quem dirige o Buggy: capacete, tronco e braços no volante
function piloto(){const g=new T.Group(),R=mat('#013a82',.7),P=mat('#e0a57c',.8);const cap=(a,b,r,m)=>{const v=new T.Vector3(...b).sub(new T.Vector3(...a)),o=add(g,new T.CapsuleGeometry(r,v.length(),5,12),m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())};
 cap([0,-.72,.06],[0,-.34,.04],.18,R);for(const s of[-1,1]){cap([s*.2,-.33,.02],[s*.29,-.52,-.3],.07,R);cap([s*.29,-.52,-.3],[s*.16,-.42,-.68],.055,P)}
 add(g,new T.SphereGeometry(.2,24,18),mat('#f6f3ea',.2),0,0,0);add(g,new T.TorusGeometry(.196,.022,6,28,Math.PI),mat('#013a82',.3),0,.01,0,0,Math.PI/2,0);add(g,caixa(.3,.11,.12,.04),VIDRO,0,-.02,-.14);return g}
// Junta as peças em uma malha só, guardando cor, brilho e metal em cada ponto
function junta(L){let nv=0,ni=0;for(const[o]of L){nv+=o.geometry.attributes.position.count;ni+=o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count}
 const P=new Float32Array(nv*3),N=new Float32Array(nv*3),C=new Float32Array(nv*3),B=new Float32Array(nv*3),I=new Uint32Array(ni),v=new T.Vector3(),nm=new T.Matrix4();let a=0,b=0;
 for(const[o,M]of L){const g=o.geometry,p=g.attributes.position,n=g.attributes.normal,m=o.userData.m;nm.copy(M).invert().transpose();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M).toArray(P,(a+i)*3);v.fromBufferAttribute(n,i).transformDirection(nm).toArray(N,(a+i)*3);C.set([m.c.r,m.c.g,m.c.b],(a+i)*3);B[(a+i)*3]=m.r;B[(a+i)*3+1]=m.m;B[(a+i)*3+2]=m.tinta?1:0}
  const q=g.index?g.index.count:p.count;for(let i=0;i<q;i++)I[b+i]=a+(g.index?g.index.getX(i):i);a+=p.count;b+=q}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('brilho',new T.BufferAttribute(B,3));g.setIndex(new T.BufferAttribute(I,1));g.computeBoundingSphere();return g}
function assa(g){g.updateMatrixWorld(true);const corpo=[],luz=[],eixos=new Map();let placa=null;
 g.traverse(o=>{if(!o.isMesh)return;if(o.userData.placa){placa=o;return}let p=o.parent,r=null;while(p){if(p.userData.roda){r=p.userData.roda;break}p=p.parent}
  if(r){const k=r.x+':'+r.z;if(!eixos.has(k))eixos.set(k,{...r,L:[]});eixos.get(k).L.push([o,new T.Matrix4().makeTranslation(-r.x,-r.r,-r.z).multiply(o.matrixWorld)])}else(o.userData.m.luz?luz:corpo).push([o,o.matrixWorld])});
 return{corpo:junta(corpo),luz:luz.length?junta(luz):null,eixos:[...eixos.values()].map(e=>({x:e.x,z:e.z,r:e.r,g:junta(e.L)})),placa,luzes:g.userData.luzes}}
// L = comprimento e w = meia-largura, em metros: usados no desenho da sombra e na colisão
const TIPOS=[['hatch',hatch,3.9,1,[-.72,-3.12],3],['sedan',sedan,4.5,1.01,[-.92,-3.6],3],['suv',suv,4.4,1.06,[-.85,-3.5],2],['picape',()=>picape(0),5.2,1.05,[-1,-4.25],1],['picape com açaí',()=>picape(1),5.2,1.05,[-1,-4.25],1],['van',van,4.8,1.05,[-.95,-3.85],1],['clássico',classico,4,.98,[-.8,-3.15],1],
 ['baú',bau,6.9,1.28,[-1,-2.12,-5.85],1],['caminhão de madeira',madeira,6.9,1.3,[-1,-2.12,-5.85],1],['tanque',tanque,6.9,1.25,[-1,-2.12,-5.85],1],['ônibus urbano',()=>onibus(0),9,1.29,[-2.05,-7],1],['ônibus de viagem',()=>onibus(1),9,1.29,[-2.05,-7],1],
 ['moto de entrega',()=>moto('entrega'),2.1,.42,[-.42,-1.72],1],['moto esportiva',()=>moto('esporte'),2.1,.42,[-.42,-1.72],1],['scooter',()=>moto('scooter'),2.1,.42,[-.42,-1.62],1]].map(([n,f,L,w,eixos,vezes])=>({n,f,L,w,eixos,vezes}));
// Cores sorteadas para a lataria
const CORES3=['#f4f2ec','#2f7fd1','#d8362b','#aab2ba','#1fa58c','#2b2f3a','#e8a13a','#5b2a6e','#7a1f2b','#4d7a45','#cdbb98','#f3d23c'];
// Material dos veículos: cor, brilho e metal vêm de cada ponto; onde há TINTA, entra a cor sorteada. Todos usam o mesmo programa de vídeo.
function material(cor){const u={value:new T.Color(cor)},m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,side:T.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.uCor=u;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 brilho;varying vec3 vB;').replace('#include <begin_vertex>','#include <begin_vertex>\nvB=brilho;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vB;uniform vec3 uCor;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(vec3(1.),uCor,vB.z);').replace('#include <roughnessmap_fragment>','float roughnessFactor=vB.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vB.y;')};return m}
return{TIPOS,CORES:CORES3,material,assa,junta,buggy,piloto,mat,add,caixa,tubo}})();
