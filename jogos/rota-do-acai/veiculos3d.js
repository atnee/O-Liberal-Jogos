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
function rodasT(g,L,eixos,x,r,l){const c=mat('#b7bcc2',.35,.6);for(const z of eixos)for(const s of[-1,1])roda(g,s*x,z,r,l,c,0,false)}
function carro(cor){const g=new T.Group(),P=mat(cor,.28,.05,1);rodasT(g,4,[-.75,-3.3],.86,.36,.28);
 add(g,caixa(2.04,.5,4.15,.17),P,0,.66,-2.08);add(g,caixa(2.0,.22,4.2,.09),PRETO,0,.42,-2.08);
 add(g,lofte([[-.62,.86,.9,.9,.88],[-1.2,.86,1.4,.92,.72],[-2.35,.86,1.44,.92,.72],[-3.05,.86,.9,.9,.86]]),VIDRO);add(g,caixa(1.46,.07,1.32,.035),P,0,1.44,-1.78);
 for(const s of[-1,1])for(const[a,b]of[[[s*.9,.9,-.62],[s*.72,1.42,-1.2]],[[s*.9,.9,-3.05],[s*.72,1.44,-2.35]],[[s*.93,.88,-1.95],[s*.74,1.42,-1.9]]])add(g,tubo([a,b],.04,false,4),P);
 for(const s of[-1,1]){add(g,caixa(.44,.17,.06,.03),VERM,s*.74,.76,.0);add(g,caixa(.13,.17,.065,.03),BRA,s*.47,.76,-.002);add(g,caixa(.16,.1,.2,.04),P,s*1.05,.98,-2.7)}
 add(g,caixa(.5,.14,.03,.01),BRA,0,.62,.0);add(g,caixa(2.06,.16,.2,.07),mat('#3b3940',.6),0,.44,-.02);add(g,caixa(1.2,.03,.04,.01),CROMO,0,.86,.0);g.userData.luzes=[[-.74,.76,.04],[.74,.76,.04]];return g}
function caminhao(){const g=new T.Group(),M=mat('#c4823f',.75),M2=mat('#a3652c',.8),C=mat('#e8e4da',.35,.05,1);rodasT(g,8,[-1.0,-2.1,-6.2],1.0,.5,.46);add(g,caixa(.9,.22,7,.05),PRETO,0,.8,-3.6);
 add(g,caixa(2.5,2.35,4.7,.04),M,0,2.2,-2.4);for(let i=0;i<7;i++){const y=1.2+i*.34;add(g,caixa(2.56,.24,4.76,.03),i%2?M:M2,0,y,-2.4)}for(const x of[-1.22,0,1.22])add(g,caixa(.1,2.42,.06,.02),PRETO,x,2.2,.0);for(const y of[1.02,3.4])add(g,caixa(2.6,.09,4.82,.03),mat('#54331a',.8),0,y,-2.4);for(const x of[-.18,.18])add(g,caixa(.05,.5,.05,.02),CROMO,x,2.1,.05);
 add(g,caixa(2.4,2.1,1.6,.22),C,0,1.75,-5.9);add(g,caixa(2.44,.7,1.1,.08),VIDRO,0,2.2,-6.0);
 add(g,caixa(2.5,.18,.12,.03),BRA,0,.66,.02);for(let i=0;i<6;i++)add(g,caixa(.21,.18,.13,.01),VERM,-1.05+i*.42,.66,.022);for(const s of[-1,1]){add(g,caixa(.34,.17,.08,.02),VERM,s*1.02,.88,.0);add(g,caixa(.5,.42,.03,.01),PRETO,s*.98,.36,-.42)}g.userData.luzes=[[-1.02,.88,.05],[1.02,.88,.05]];return g}
function onibus(){const g=new T.Group(),B=mat('#f3efe2',.3,.03,1),V=mat('#138a58',.35,.03,1),A=mat('#ffcf33',.35);rodasT(g,9,[-2.0,-6.9],1.0,.48,.36);
 add(g,caixa(2.5,2.6,8.9,.24),B,0,1.85,-4.45);add(g,caixa(2.53,.72,8.93,.2),V,0,.98,-4.45);add(g,caixa(2.54,.09,8.94,.04),A,0,1.4,-4.45);add(g,caixa(2.1,.95,.06,.12),VIDRO,0,2.2,-.01);for(const s of[-1,1]){for(let i=0;i<6;i++)add(g,caixa(.05,.8,1.16,.05),VIDRO,s*1.25,2.2,-1.1-i*1.32);add(g,caixa(.3,.4,.07,.05),VERM,s*.98,1.1,.0);add(g,caixa(.3,.12,.07,.03),LAR,s*.98,1.37,.0)}
 add(g,caixa(1.1,.22,.05,.05),PRETO,0,2.88,-.02);add(g,caixa(.6,.16,.04,.01),BRA,0,.88,.01);add(g,caixa(2.5,.24,.2,.08),PRETO,0,.58,-.05);add(g,caixa(1.5,.22,3,.09),mat('#d9d5c8',.5),0,3.22,-4.2);g.userData.luzes=[[-.98,1.12,.05],[.98,1.12,.05]];return g}
function moto(){const g=new T.Group(),C=mat('#d6312b',.3,.05,1),J=mat('#ff7a2e',.7),D=mat('#2a3f6b',.8),c=mat('#9aa0a6',.4,.6);roda(g,0,-.36,.36,.2,c,0,true);roda(g,0,-1.72,.36,.15,c,0,false);
 add(g,caixa(.3,.32,.8,.1),C,0,.82,-1.15);add(g,caixa(.3,.12,.75,.05),PRETO,0,.92,-.6);add(g,caixa(.34,.36,.42,.06),mat('#e9e6df',.4),0,1.15,-.22);add(g,caixa(.26,.1,.06,.02),VERM,0,.82,-.16);add(g,caixa(.22,.16,.03,.01),BRA,0,.64,-.12);add(g,caixa(.22,.3,.5,.06),mat('#55565c',.4,.6),0,.5,-1.05);add(g,new T.CylinderGeometry(.045,.06,.6,12),CROMO,.19,.42,-.5,Math.PI/2);
 add(g,tubo([[-.42,1.18,-1.5],[-.2,1.16,-1.58],[.2,1.16,-1.58],[.42,1.18,-1.5]],.025),PRETO);
 const cap=(a,b,r,m)=>{const v=new T.Vector3(...b).sub(new T.Vector3(...a)),o=add(g,new T.CapsuleGeometry(r,v.length(),6,14),m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())};
 cap([0,1.05,-.72],[0,1.48,-.86],.2,J);for(const s of[-1,1]){cap([s*.2,1.46,-.86],[s*.38,1.26,-1.12],.075,J);cap([s*.38,1.26,-1.12],[s*.38,1.2,-1.42],.065,J);cap([s*.13,1.0,-.74],[s*.26,.86,-1.12],.1,D);cap([s*.26,.84,-1.12],[s*.24,.48,-.92],.08,D);add(g,caixa(.12,.1,.28,.04),PRETO,s*.24,.4,-.98)}
 add(g,new T.SphereGeometry(.185,26,20),mat('#f4f1e8',.25,.05,1),0,1.86,-.92);add(g,caixa(.1,.05,.12,.02),C,0,2.03,-.86);g.userData.luzes=[[0,.82,-.12]];return g}

// Quem dirige o Buggy: capacete, tronco e braços no volante
function piloto(){const g=new T.Group(),R=mat('#013a82',.7),P=mat('#e0a57c',.8);const cap=(a,b,r,m)=>{const v=new T.Vector3(...b).sub(new T.Vector3(...a)),o=add(g,new T.CapsuleGeometry(r,v.length(),5,12),m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())};
 cap([0,-.72,.06],[0,-.34,.04],.18,R);for(const s of[-1,1]){cap([s*.2,-.33,.02],[s*.29,-.52,-.3],.07,R);cap([s*.29,-.52,-.3],[s*.16,-.42,-.68],.055,P)}
 add(g,new T.SphereGeometry(.2,24,18),mat('#f6f3ea',.2),0,0,0);add(g,new T.TorusGeometry(.196,.022,6,28,Math.PI),mat('#013a82',.3),0,.01,0,0,Math.PI/2,0);add(g,caixa(.3,.11,.12,.04),VIDRO,0,-.02,-.14);return g}
// Junta as peças em uma malha só, guardando cor, brilho e metal em cada ponto
function junta(L){let nv=0,ni=0;for(const[o]of L){nv+=o.geometry.attributes.position.count;ni+=o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count}
 const P=new Float32Array(nv*3),N=new Float32Array(nv*3),C=new Float32Array(nv*3),B=new Float32Array(nv*2),I=new Uint32Array(ni),v=new T.Vector3(),nm=new T.Matrix4();let a=0,b=0;
 for(const[o,M]of L){const g=o.geometry,p=g.attributes.position,n=g.attributes.normal,m=o.userData.m;nm.copy(M).invert().transpose();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M).toArray(P,(a+i)*3);v.fromBufferAttribute(n,i).transformDirection(nm).toArray(N,(a+i)*3);C.set([m.c.r,m.c.g,m.c.b],(a+i)*3);B[(a+i)*2]=m.r;B[(a+i)*2+1]=m.m}
  const q=g.index?g.index.count:p.count;for(let i=0;i<q;i++)I[b+i]=a+(g.index?g.index.getX(i):i);a+=p.count;b+=q}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('brilho',new T.BufferAttribute(B,2));g.setIndex(new T.BufferAttribute(I,1));g.computeBoundingSphere();return g}
function assa(g){g.updateMatrixWorld(true);const corpo=[],luz=[],eixos=new Map();let placa=null;
 g.traverse(o=>{if(!o.isMesh)return;if(o.userData.placa){placa=o;return}let p=o.parent,r=null;while(p){if(p.userData.roda){r=p.userData.roda;break}p=p.parent}
  if(r){const k=r.x+':'+r.z;if(!eixos.has(k))eixos.set(k,{...r,L:[]});eixos.get(k).L.push([o,new T.Matrix4().makeTranslation(-r.x,-r.r,-r.z).multiply(o.matrixWorld)])}else(o.userData.m.luz?luz:corpo).push([o,o.matrixWorld])});
 return{corpo:junta(corpo),luz:luz.length?junta(luz):null,eixos:[...eixos.values()].map(e=>({x:e.x,z:e.z,r:e.r,g:junta(e.L)})),placa,luzes:g.userData.luzes}}
// L = comprimento e w = meia-largura, em metros: usados no desenho da sombra e na colisão
const TIPOS=[...['#2f7fd1','#f4f2ec','#e04a30','#1fa58c','#30343f','#9aa5b1'].map(c=>({f:()=>carro(c),L:4.2,w:1.05,eixos:[-.75,-3.3]})),{f:caminhao,L:6.9,w:1.3,eixos:[-1,-2.1,-6.2]},{f:onibus,L:9,w:1.29,eixos:[-2,-6.9]},{f:moto,L:2.1,w:.42,eixos:[-.36,-1.72]}];
return{TIPOS,assa,junta,buggy,piloto,mat,add,caixa,tubo}})();
