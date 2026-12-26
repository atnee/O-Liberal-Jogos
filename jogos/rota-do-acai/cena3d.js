// Cena 3D da Rota do Açaí: pista, vegetação, veículos, luzes e partículas. As regras do jogo ficam em index.html.
// Unidades em metros. A câmera fica em x = 0, z = 0; a pista segue para -z.
const Cena=(()=>{const T=THREE,MP=7,PX=5.04; // meia pista; quanto a câmera acompanha o Buggy de lado
let R,cena,cam,F=1,pronta=false,relog=0;
const C=h=>new T.Color(h),mis=(a,b,t)=>a+(b-a)*t;
// Luz de cada fase: cor e força do sol, cor do céu, cor que vem do chão, força do ambiente, reflexo
const LUZ=[['#ffe0a8',2.3,'#dcefff','#7d8a58',1.55,.7],['#fff4e0',2.7,'#dff2ff','#74904f',1.6,.8],['#b8c8d2',.7,'#b4c4cc','#56655a',1.45,.5],['#ffa870',2.5,'#e0b0c8','#8a6a50',1.9,.55],['#8ea2ff',.5,'#5566ac','#1a2638',.85,.13],['#d8dbd8',.8,'#d5dad8','#7c8a7a',1.6,.5]].map(l=>({s:C(l[0]),i:l[1],c:C(l[2]),g:C(l[3]),h:l[4],e:l[5]}));

// ===== Texturas
function tela(w,h,f,rep){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t}
let semente=7;const al=()=>{semente=semente*16807%2147483647;return semente/2147483647};
const LU=1.4; // a textura cobre de -1,4 a 1,4 meias pistas e 48 m de comprimento
const texPista=()=>tela(1024,2048,(x,w,h)=>{const X=u=>(u/LU+1)/2*w,m=h/48,faixa=(c,a,b,y,l)=>{x.fillStyle=c;x.fillRect(X(a),y,X(b)-X(a),l)};
 for(const s of[-1,1]){x.fillStyle='#a06f48';x.beginPath();x.moveTo(X(s),0);for(let y=0;y<=h;y+=8)x.lineTo(X(s*(1.2+.025*Math.sin(y/h*Math.PI*14)+.018*Math.sin(y/h*Math.PI*46))),y);x.lineTo(X(s),h);x.fill()}
 for(let i=0;i<5200;i++){const s=al()<.5?-1:1,u=s*(1.06+al()*.1);x.fillStyle=['#83583a','#b98a62','#6f4c33','#6f8a45'][al()*4|0];x.globalAlpha=.5;x.fillRect(X(u),al()*h,1+al()*3,1+al()*4)}x.globalAlpha=1;
 faixa('#5d5963',-1,1,0,h);
 // desgaste, grão e remendos do asfalto
 for(let l=-.75;l<1;l+=.5)for(const d of[-.115,.115]){const q=x.createLinearGradient(X(l+d-.075),0,X(l+d+.075),0);q.addColorStop(0,'#2c293400');q.addColorStop(.5,'#2c293448');q.addColorStop(1,'#2c293400');x.fillStyle=q;x.fillRect(X(l+d-.075),0,X(.15)-X(0),h)}
 for(let i=0;i<30000;i++){x.fillStyle=al()<.5?'#ffffff':'#000000';x.globalAlpha=.03+al()*.085;x.fillRect(X(-1+al()*2),al()*h,1+al()*1.6,1+al()*3)}
 x.globalAlpha=.16;x.fillStyle='#1b1820';for(let i=0;i<7;i++){x.beginPath();x.roundRect(X(-.95+al()*1.6),al()*h*.9,30+al()*70,60+al()*150,6);x.fill()}
 x.globalAlpha=.35;x.strokeStyle='#26232c';x.lineWidth=1.6;for(let i=0;i<9;i++){let a=X(-.9+al()*1.8),b=al()*h*.85;x.beginPath();x.moveTo(a,b);for(let k=0;k<9;k++)x.lineTo(a+=(al()-.5)*16,b+=8+al()*14);x.stroke()}x.globalAlpha=1;
 for(const s of[-1,1])for(let i=0;i<6;i++){const a=s<0?-1.06:1,b=s<0?-1:1.06;faixa(i&1?'#f3ead2':'#d8442f',a,b,i*8*m,8*m)}
 faixa('#fff6dc',-.965,-.94,0,h);faixa('#fff6dc',.94,.965,0,h);for(const l of[-.5,0,.5])for(let i=0;i<4;i++)faixa('#fff6dc',l-.014,l+.014,(i*12+4)*m,4.4*m);
 x.globalAlpha=.3;x.fillStyle='#5d5963';for(let i=0;i<900;i++)x.fillRect(X([-.95,-.5,0,.5,.95][al()*5|0]+(al()-.5)*.03),al()*h,2+al()*3,2+al()*5);x.globalAlpha=1},true);
const texGrama=()=>tela(1024,1024,(x,w,h)=>{x.fillStyle='#4c9f45';x.fillRect(0,0,w,h);x.fillStyle='#43933f';x.fillRect(0,0,w,h/2);for(let i=0;i<26000;i++){x.fillStyle=['#2f7a35','#5fb04e','#3c8b3b','#74bd58','#8aa64a'][al()*5|0];x.globalAlpha=.22+al()*.3;x.fillRect(al()*w,al()*h,1.5+al()*2.5,3+al()*8)}for(let i=0;i<34;i++){x.globalAlpha=.1;x.fillStyle=al()<.5?'#24682f':'#8fc25f';x.beginPath();x.ellipse(al()*w,al()*h,30+al()*70,20+al()*46,0,0,7);x.fill()}},true);
const texBrilho=()=>tela(128,128,x=>{const q=x.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#fff');q.addColorStop(.22,'#ffffff77');q.addColorStop(1,'#ffffff00');x.fillStyle=q;x.fillRect(0,0,128,128)});
// sombra no chão: mancha suave do corpo e marcas escuras sob cada roda
const texSombra=(w,L,ex,xr)=>{const mw=w*2+1.6,ml=L+1.6,e=64;return{mw,ml,t:tela(Math.round(mw*e/2),Math.round(ml*e/2),(x,W,H)=>{x.scale(e/2,e/2);x.shadowColor='#000';const mancha=(a,b,c,d,s,o)=>{x.save();x.globalAlpha=o;x.shadowBlur=s*e/2;x.shadowOffsetX=2000;x.fillStyle='#000';x.fillRect(a-2000/(e/2),b,c,d);x.restore()};
 mancha(.8,.75,w*2,L,.75,.62);mancha(.95,1,w*2-.3,L-.5,.35,.5);for(const z of ex)for(const s of xr?[-1,1]:[0])mancha(mw/2+s*xr-.2,ml-.8+z-.32,.4,.64,.16,.75)})}};

// ===== Materiais: um para todos os veículos, com brilho e metal guardados em cada ponto
function matVeic(){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,side:T.DoubleSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 brilho;varying vec2 vB;').replace('#include <begin_vertex>','#include <begin_vertex>\nvB=brilho;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vB;').replace('#include <roughnessmap_fragment>','float roughnessFactor=vB.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vB.y;')};return m}
const uT={value:0};
function matPlanta(vento,cima){const m=new T.MeshLambertMaterial({color:'#ffffff',vertexColors:true,side:T.DoubleSide});m.color.setScalar(1.25);if(vento)m.onBeforeCompile=s=>{s.uniforms.uT=uT;if(cima)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;attribute float fase;').replace('#include <begin_vertex>',`#include <begin_vertex>\nfloat k=position.y*position.y*${vento.toFixed(5)};transformed.x+=k*(sin(uT*1.7+fase*6.)+.4*sin(uT*4.1+fase*11.+position.x));transformed.z+=k*.5*cos(uT*1.3+fase*9.);`)};m.customProgramCacheKey=()=>'planta'+vento+!!cima;return m}

// ===== Cenário
const {mat,add,caixa,tubo,junta}=Veic;
const solta=g=>{g.updateMatrixWorld(true);const L=[];g.traverse(o=>o.isMesh&&L.push([o,o.matrixWorld]));return junta(L)};
function folha(c,a,l,larg){const v=[],ix=[],n=7;for(let i=0;i<=n;i++){const t=i/n,r=l*t*(1-.12*t),y=l*(.42*t-.95*t*t),w=larg*Math.sin(Math.PI*Math.min(1,t*.92+.08))*(1-.25*t);for(const s of[-1,0,1])v.push(r,y-(s?w*.55:0),s*w)}
 for(let i=0;i<n;i++)for(let k=0;k<2;k++){const p=i*3+k;ix.push(p,p+3,p+1,p+1,p+3,p+4)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();g.rotateY(a);return g}
function palma(n){const g=new T.Group(),tr=mat('#9a876c'),VD=['#1f9450','#137a42','#2aa65c'];for(let t=0;t<n;t++){const a=t/n*6.28+.6,h=7.6-t*1.25,tx=Math.cos(a)*1.15,tz=Math.sin(a)*1.0;add(g,tubo([[Math.cos(a)*.22,0,Math.sin(a)*.22],[Math.cos(a)*.35,h*.5,Math.sin(a)*.3],[tx,h,tz]],.1,false,8),tr);add(g,new T.CylinderGeometry(.1,.13,.9,7),mat('#6fa04e'),tx,h+.2,tz);
  for(let i=0;i<11;i++)add(g,folha(0,i/11*6.283+t,2.3+(i%3)*.25,.3),mat(VD[i%3]),tx,h+.55,tz);for(const s of[0,2.1,4.2]){for(let k=0;k<4;k++)add(g,new T.IcosahedronGeometry(.17-.02*k,0),mat(k&1?'#5a2170':'#3a1048'),tx+Math.cos(s)*.32,h-.12-k*.2,tz+Math.sin(s)*.32)}}return solta(g)}
function bola(g,x,y,z,rx,ry,rz,c,d=2){const e=new T.IcosahedronGeometry(1,d),p=e.attributes.position,v=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const q=1+.09*Math.sin(v.x*7+x*3)+.09*Math.sin(v.y*8+z*2)+.08*Math.sin(v.z*7+y);p.setXYZ(i,v.x*q*rx,v.y*q*ry,v.z*q*rz)}e.computeVertexNormals();add(g,e,mat(c),x,y,z)}
function samauma(){const g=new T.Group(),t=mat('#8a7a68');add(g,new T.CylinderGeometry(.42,.8,8.6,10),t,0,4.3,0);for(let i=0;i<5;i++){const a=i*1.2566,s=new T.Shape();s.moveTo(0,0);s.lineTo(1.9,0);s.quadraticCurveTo(.7,.6,.35,3.6);s.lineTo(0,3.6);const e=new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:false});e.translate(0,0,-.08);add(g,e,mat('#75675a'),0,0,0,0,a,0)}
 for(const s of[-1,1])add(g,tubo([[0,7,0],[s*1.5,8.6,.3],[s*3,9.5,.5]],.2,false,6),t);for(const[x,y,z,a,b,c,k]of[[-3,10,0,2.7,1.5,2.4,'#15683b'],[3,10.1,.3,2.8,1.5,2.4,'#115c34'],[0,10.6,-1.4,3.3,1.8,2.4,'#1b7a45'],[-.6,11.5,.8,2.9,1.5,2.2,'#259253'],[1.5,12,-.2,2,1.1,1.8,'#33a55f']])bola(g,x,y,z,a,b,c,k);return solta(g)}
function moita(){const g=new T.Group();for(const[x,y,z,a,b,c]of[[-.9,.55,0,1,.75,'#167a43'],[.95,.5,.1,1,.7,'#126a3a'],[0,.8,-.2,1.1,.95,'#239452']])bola(g,x,y,z,a,b,a,c,1);for(const[x,y,z]of[[-.8,1.1,.55],[.2,1.35,.65],[.9,.95,.75],[-.2,.8,.95]])add(g,new T.IcosahedronGeometry(.13,0),mat('#ff5d7a'),x,y,z);return solta(g)}
function capim(){const g=new T.Group();for(let i=0;i<7;i++){const a=i*.9,e=new T.BufferGeometry(),c=Math.cos(a)*.07,s=Math.sin(a)*.07,o=.26+.1*(i%3);e.setAttribute('position',new T.Float32BufferAttribute([-c,0,-s,c,0,s,Math.sin(a*3)*o,.55+.13*(i%4),Math.cos(a*3)*o],3));e.setAttribute('normal',new T.Float32BufferAttribute([0,1,.1,0,1,.1,0,1,.1],3));add(g,e,mat(['#58a748','#489a43','#7fb050'][i%3]),Math.cos(a)*.16,0,Math.sin(a)*.16)}return solta(g)}
function barraca(){const g=new T.Group(),m=mat('#7a4e2c'),cx=(w,h,d)=>new T.BoxGeometry(w,h,d);for(const x of[-1.9,1.9])for(const z of[-.8,.8])add(g,cx(.13,2.7,.13),m,x,1.35,z);add(g,cx(4,1.05,1.5),mat('#a86a35'),0,.55,0);add(g,cx(4.3,.12,1.8),mat('#cf9250'),0,1.13,0);for(let i=0;i<8;i++){add(g,cx(.56,.07,2.5),mat(i&1?'#fff6dc':'#e5203a'),-1.96+i*.56,2.78,.05,.2);add(g,cx(.56,.34,.05),mat(i&1?'#fff6dc':'#e5203a'),-1.96+i*.56,2.42,1.28)}for(let i=0;i<4;i++){add(g,new T.CylinderGeometry(.24,.15,.2,12),mat('#7a4a28'),-1.3+i*.87,1.29,.45);add(g,new T.SphereGeometry(.2,12,6,0,6.3,0,1.6),mat(i&1?'#3a1048':'#ff8a2b'),-1.3+i*.87,1.36,.45)}return solta(g)}
function poste(){const g=new T.Group(),m=mat('#9aa4ab');add(g,new T.CylinderGeometry(.07,.12,8,8),m,0,4,0);add(g,tubo([[0,7.9,0],[.5,8.35,0],[2.1,8.5,0]],.055,false,8),m);add(g,new T.BoxGeometry(.75,.12,.3),mat('#dfe6ea'),2.3,8.47,0);add(g,new T.BoxGeometry(.6,.05,.22),mat('#fff3b8'),2.3,8.39,0);return solta(g)}
function baliza(){const g=new T.Group();add(g,new T.CylinderGeometry(.075,.09,1.05,8),mat('#f4f1e6'),0,.52,0);add(g,new T.CylinderGeometry(.082,.082,.2,8),mat('#e5203a'),0,.84,0);return solta(g)}
function estrutura(w,h,y){const g=new T.Group(),m=mat('#7d8790');for(const s of[-.32,.32])add(g,new T.BoxGeometry(.2,y,.2),m,w*s,y/2,-.12);add(g,new T.BoxGeometry(w+.25,h+.25,.18),mat('#22314d'),0,y+h/2,-.1);return solta(g)}
function losango(){const g=new T.Group();add(g,new T.CylinderGeometry(.045,.045,1.7,6),mat('#8a8f94'),0,.85,-.04);add(g,new T.BoxGeometry(1.05,1.05,.04),mat('#22162a'),0,2.1,-.03,0,0,Math.PI/4);add(g,new T.BoxGeometry(.92,.92,.05),mat('#ffc72e'),0,2.1,-.02,0,0,Math.PI/4);for(const s of[-1,1])add(g,new T.BoxGeometry(.5,.1,.03),mat('#22162a'),.06,2.1+s*.12,.02,0,0,s*-.75);return solta(g)}

// aberto direto do disco, o navegador não deixa usar imagens na cena 3D: o outdoor fica só com a cor
const podeUsar=i=>{const x=document.createElement('canvas').getContext('2d');x.drawImage(i,0,0,1,1);try{x.getImageData(0,0,1,1);return true}catch(e){return false}};
// instâncias: um único desenho para todas as cópias de cada objeto
const INST={};
function instancia(nome,geo,m,n){const g=geo;const f=new T.InstancedBufferAttribute(new Float32Array(n),1);f.setUsage(T.DynamicDrawUsage);g.setAttribute('fase',f);const o=new T.InstancedMesh(g,m,n);o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.count=0;cena.add(o);INST[nome]={o,f,n,m}}
const _m=typeof THREE!='undefined'&&new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_p=new T.Vector3(),_s=new T.Vector3();
function poe3(nome,x,y,z,s=1,ry=0,fase=0,sy=s){const k=INST[nome];if(k.o.count>=k.n)return;_q.setFromEuler(_e.set(0,ry,0));k.o.setMatrixAt(k.o.count,_m.compose(_p.set(x,y,z),_q,_s.set(s,sy,s)));k.f.array[k.o.count++]=fase}
const plano=(w,h,y)=>{const g=new T.PlaneGeometry(w,h);g.translate(0,y,0);return g},chao=(w,l)=>{const g=new T.PlaneGeometry(w,l);g.rotateX(-Math.PI/2);return g};

// ===== Pista: malha refeita a cada quadro seguindo as curvas e o relevo
// NA pontos ficam atrás da câmera: os veículos precisam deles até saírem da tela por completo
const NL=116,NA=5,XT=new Float32Array(NL+NA),YT=new Float32Array(NL+NA),HT=new Float32Array(NL+NA),XR=XT.subarray(NA),YR=YT.subarray(NA),HR=HT.subarray(NA);let d0=0,i00=0,pista,grama;
function malha(col,m){const n=NL,k=col.length,g=new T.BufferGeometry(),P=new Float32Array(n*k*3),N=new Float32Array(n*k*3),U=new Float32Array(n*k*2),I=[];for(let i=0;i<n*k;i++)N[i*3+1]=1;for(let j=0;j<n-1;j++)for(let i=0;i<k-1;i++){if(col[i+1]===null||col[i]===null)continue;const a=j*k+i;I.push(a,a+1,a+k,a+1,a+k+1,a+k)}
 g.setAttribute('position',new T.BufferAttribute(P,3).setUsage(T.DynamicDrawUsage));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(U,2).setUsage(T.DynamicDrawUsage));g.setIndex(I);const o=new T.Mesh(g,m);o.frustumCulled=false;cena.add(o);return{o,P,U,col,k,g}}
function estica(M,larg,met,base){for(let j=0;j<NL;j++){const d=j==NL-1?1500:d0+j*PASSO,n=i00+j;for(let i=0;i<M.k;i++){const u=M.col[i]??0,q=(j*M.k+i);M.P[q*3]=XR[j]+u*MP;M.P[q*3+1]=YR[j];M.P[q*3+2]=-d;M.U[q*2]=larg?(u/LU+1)/2:u*MP/24;M.U[q*2+1]=(n-base)*PASSO/met}}M.g.attributes.position.needsUpdate=M.g.attributes.uv.needsUpdate=true}
function tracado(){const g0=S.pos/PASSO,b=Math.floor(g0),f=g0-b,e0=mis(AL[(b+1)%NN],AL[(b+2)%NN],f),cx=S.px*PX;i00=b+1;d0=i00*PASSO-S.pos;let d=d0,k=CU[b%NN],h=k*d,x=k*d*d/2;for(let j=0;j<NL;j++){const n=(i00+j)%NN;XR[j]=x-cx;YR[j]=AL[n]-e0;HR[j]=h;k=CU[n];x+=h*PASSO+k*PASSO*PASSO/2;h+=k*PASSO;d+=PASSO}
 d=d0-PASSO;k=CU[b%NN];h=k*d;x=k*d*d/2;for(let j=NA-1;j>=0;j--){const n=(b-(NA-1-j)+NN)%NN;XT[j]=x-cx;YT[j]=AL[n]-e0;HT[j]=h;k=CU[(n-1+NN)%NN];x+=-h*PASSO+k*PASSO*PASSO/2;h-=k*PASSO}}
const Q={x:0,y:0,h:0,i:0};
const alt=f=>{const j=Math.max(0,Math.min(NL+NA-2,Math.floor(f)));return mis(YT[j],YT[j+1],f-j)};
function em(d){const f=(d-d0)/PASSO+NA,j=Math.max(0,Math.min(NL+NA-2,Math.floor(f))),t=f-j;Q.x=mis(XT[j],XT[j+1],t);Q.y=mis(YT[j],YT[j+1],t);Q.h=Math.atan(mis(HT[j],HT[j+1],t));Q.i=Math.atan((alt(f+.5)-alt(f-.5))/PASSO);return Q} // inclinação medida em 4 m: muda aos poucos

// ===== Veículos
let MV,MB,bug,luzF,SOL,CEUL,MOLDES=[],LIVRES=[],amb,texB,mPisca,mPocaF;
function monta(M,base,comSombra){const g=new T.Group(),c=new T.Group();g.add(c);c.add(new T.Mesh(M.corpo,MV));const ml=new T.MeshStandardMaterial({color:'#c01024',emissive:'#ff1530',emissiveIntensity:.1,roughness:.3});if(M.luz)c.add(new T.Mesh(M.luz,ml));
 const ex=M.eixos.map(e=>{const p=new T.Group(),o=new T.Mesh(e.g,MV);p.position.set(e.x,e.r,e.z);p.add(o);g.add(p);return{p,o,r:e.r}});
 if(M.placa){const p=new T.Mesh(M.placa.geometry,new T.MeshStandardMaterial({map:M.placa.userData.placa,roughness:.5}));p.position.copy(M.placa.position);p.rotation.copy(M.placa.rotation);c.add(p)}
 const s=new T.Mesh(base.gs,base.ms);s.position.set(0,.03,-base.L/2+base.dz);s.renderOrder=1;g.add(s);
 const mh=new T.MeshBasicMaterial({map:texB,color:'#ff2a3c',transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false}),hs=M.luzes.map(l=>{const o=new T.Mesh(base.gh,mh);o.position.set(l[0],l[1],l[2]+.12);c.add(o);return o});
 cena.add(g);return{g,c,ml,mh,hs,ex,giro:0,rol:0,frei:0}}
function preparaVeic(){MV=matVeic();const gh=new T.PlaneGeometry(1.5,1.5);const base=(L,w,ex,xr,dz=0)=>{const s=texSombra(w,L,ex,xr);return{L,dz,gh,gs:chao(s.mw,s.ml),ms:new T.MeshBasicMaterial({map:s.t,transparent:true,opacity:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})}};
 MOLDES=Veic.TIPOS.map(t=>({M:Veic.assa(t.f()),b:base(t.L,t.w,t.eixos,t.w>.6?t.w-.18:0),t}));LIVRES=MOLDES.map(()=>[]);
 bug=monta(Veic.assa(Veic.buggy()),base(3.9,1.2,[-.65,-2.95],.98,.65));const pl=Veic.assa(Veic.piloto());bug.pil=new T.Mesh(pl.corpo,MV);bug.pil.position.set(-.33,1.56,-.72);bug.c.add(bug.pil);
 bug.est=0;bug.gui=0;bug.arf=0;
 mPisca=new T.MeshBasicMaterial({color:'#ffb020',fog:false});for(const m of MOLDES)m.gp=new T.BoxGeometry(.2,.14,.08);
 // luz dos faróis do trânsito no chão, à noite
 mPocaF=new T.MeshBasicMaterial({map:texB,color:'#ffe2a0',transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false});for(const m of MOLDES)m.gf=chao(4.6,13)}
function pega(q){let v=LIVRES[q].pop();if(!v){const m=MOLDES[q];v=monta(m.M,m.b);v.q=q;v.w=m.t.w;v.L=m.t.L;const l=m.M.luzes[m.M.luzes.length-1];v.pis=[-1,1].map(s=>{const o=new T.Mesh(m.gp,mPisca);o.position.set(s*Math.max(.18,Math.abs(l[0])+.12),l[1]+.17,l[2]);o.visible=false;v.c.add(o);return o});v.far=new T.Mesh(m.gf,mPocaF);v.far.position.set(0,.05,-m.t.L-6);v.far.renderOrder=1;v.g.add(v.far)}cena.add(v.g);v.g.visible=true;return v}
// veículo guardado sai da cena: não custa nada enquanto espera a vez
function solta1(c){if(c.v){cena.remove(c.v.g);LIVRES[c.v.q].push(c.v);c.v=null}}
let usados=new Set();
function transito(dt){const vivos=new Set(S.carros);for(const c of usados)if(!vivos.has(c)){solta1(c);usados.delete(c)}
 for(const c of S.carros){const d=D0+c.z,longe=d>420||d+c.q.L<.5; // só some quando a frente também já passou da câmera
  if(longe){solta1(c);usados.delete(c);continue}if(!c.v){c.v=pega(c.q.t);usados.add(c);c.v.gy=0;c.v.rol=c.v.frei=0}
  const v=c.v,k=c.vis??=d,vel=c.fl.v/3.6,meio=em(d+v.L/2),yaw=-meio.h,px=meio.x+c.x*MP,py=meio.y,inc=meio.i;const lat=(c.vx||0)*MP;
  // a origem fica na traseira; gira em torno do meio para acompanhar a curva
  v.gy+=(Math.atan(lat/Math.max(8,vel))*1.15-v.gy)*Math.min(1,dt*7);const a=yaw-v.gy;v.g.position.set(px+Math.sin(a)*v.L/2,py-Math.sin(inc)*v.L/2,-(d+v.L/2)+Math.cos(a)*v.L/2);v.g.rotation.set(inc,a,0,'YXZ');
  // suspensão, inclinação e freio
  const f=c.f,moto=v.w<.6,fr=c.freia||0;v.rol+=((moto?-lat*.13-CU[Math.floor((S.pos+d)/PASSO)%NN]*22:lat*.018)-v.rol)*Math.min(1,dt*6);v.frei+=(fr-v.frei)*Math.min(1,dt*8);
  v.c.rotation.z=v.rol+Math.sin(f*2.3)*(v.L>5?.009:.006);v.c.rotation.x=-v.frei*.028+Math.sin(f*3.1+1)*.004;v.c.position.y=Math.sin(f*9)*.008+Math.sin(f*5.3)*.012;if(moto)for(const e of v.ex)e.p.rotation.z=v.rol;
  for(const e of v.ex)e.o.rotation.x-=vel/e.r*dt;
  const n=E.esc>.4||E.neb>.4?1:0;v.ml.emissiveIntensity=.08+n*.9+v.frei*1.6;v.mh.opacity=(n*.55+v.frei*.45)*(1-.65*E.neb*Math.min(1,d/120));v.far.visible=E.esc>.4&&d>14;
  // o que não se enxerga não é desenhado: brilhos apagados e rodas muito distantes
  const br=v.mh.opacity>.02;for(const h of v.hs)h.visible=br;for(const e of v.ex)e.p.visible=d<170;
  const pi=c.pisca&&Math.sin(f*17)>0;v.pis[0].visible=pi&&c.pisca<0;v.pis[1].visible=pi&&c.pisca>0;
  if(E.chuva>.4&&d<75&&!moto&&Math.random()<dt*26)solta2('agua',S.pos+d-.2,c.x*MP+(Math.random()-.5)*v.w*1.8,.25,vel*.8)}}

function buggy(tm,dt){const on=modo!='menu';bug.g.visible=on;if(!on){luzF.intensity=0;return}
 const v=S.v/3.6,p=em(D0+1.3),r=Math.min(1,S.v/150),dir=modo=='jogo'?entrada():{dir:0,f:0},fora=Math.abs(S.px)>1.02&&S.v>12;
 bug.gui+=(dir.dir*.42-bug.gui)*Math.min(1,dt*11);bug.arf+=((dir.f&&S.v>8?-1:S.v<100&&S.v>3?.75:.12)-bug.arf)*Math.min(1,dt*6);bug.est+=(S.vx-bug.est)*Math.min(1,dt*7);
 const susto=Math.max(0,S.bate-.9),des=S.derrapa||0,yaw=-p.h*.9-bug.est*.17+Math.sin(susto*13)*susto*.62+des*.3;
 const tre=fora?1:.18*r,alt=(Math.sin(tm*47)*.012+Math.sin(tm*31+1)*.016+Math.sin(tm*13)*.012)*tre*(fora?2.6:1);
 bug.g.position.set(p.x+S.px*MP,p.y,-D0);bug.g.rotation.set(p.i,yaw,0,'YXZ');
 bug.c.rotation.z=bug.est*.055*r+S.curva*.03*r+Math.sin(tm*23)*.01*tre*(fora?2.6:1);bug.c.rotation.x=bug.arf*.03+Math.sin(tm*19)*.006*tre+susto*.05;bug.c.position.y=alt;
 for(const e of bug.ex){if(e.p.position.z<-1)e.p.rotation.y=-bug.gui*(1-.55*r);e.o.rotation.x-=v/e.r*dt;e.p.position.y=e.r+(fora?Math.abs(Math.sin(tm*29+e.p.position.x*3+e.p.position.z))*.05:0)}
 bug.pil.rotation.z=-bug.est*.13;bug.pil.position.x=-.33+bug.est*.03;bug.pil.rotation.x=-bug.arf*.06;bug.pil.position.y=1.56+alt*.8;
 const n=E.esc>.4||E.neb>.4?1:0,fr=dir.f&&modo=='jogo'?1:0;bug.ml.emissiveIntensity=.08+n*.8+fr*2;bug.mh.opacity=n*.45+fr*.6;for(const h of bug.hs)h.visible=bug.mh.opacity>.02;
 luzF.intensity=90*Math.min(1,Math.max(0,E.esc-.3)*2.5);luzF.position.set(bug.g.position.x,p.y+5.2,-D0-1.5);luzF.target.position.set(bug.g.position.x+Math.sin(p.h)*30-bug.est*2,p.y+.2,-D0-32);
 // poeira fora da pista, água na chuva, fumaça ao bater ou virar forte
 if(modo!='jogo'||calmo)return;const x=S.px*MP,z=S.pos+D0;
 if(fora)for(const s of[-1,1])if(Math.random()<dt*46*r)solta2('po',z-.4,x+s*.98,.2,v*.72);
 if(E.chuva>.4&&S.v>50)for(const s of[-1,1])if(Math.random()<dt*42*r)solta2('agua',z-.4,x+s*.98,.2,v*.82);
 if(S.bate>1.05&&Math.random()<dt*50)solta2('fumaca',z+2.6,x+(Math.random()-.5),.9,v*.9);
 if(Math.abs(S.vx)>1.25&&S.v>130&&E.chuva<.3&&dir.dir&&Math.sign(dir.dir)!=Math.sign(bug.est)&&Math.random()<dt*50)solta2('fumaca',z-.2,x+(Math.random()<.5?-1:1),.1,v*.9);
 if(S.raspa>.25)for(let i=0;i<2;i++)solta2('faisca',z-1+Math.random()*2.4+.8,x+S.lado*1.2,.6+Math.random()*.4,v*.95)}

// ===== Partículas
const NP=200,PT=Array.from({length:NP},()=>({t:0}));let pp,ip=0;
const TP={po:['#c08e5c',.7,.5,2.6,.6],agua:['#e4f1f5',.42,.35,1.9,.45],fumaca:['#e6e2de',.9,.5,2.4,.6],faisca:['#ffc940',.32,.16,.05,1]};
function solta2(tipo,z,x,y,v){const [c,vida,t,cres,o]=TP[tipo],p=PT[ip=(ip+1)%NP],k=tipo=='faisca';Object.assign(p,{t:vida*(.7+Math.random()*.6),m:vida,z,x,y,vz:v,vx:(Math.random()-.5)*(k?7:1.6)+(k?-S.lado*4:0),vy:k?1+Math.random()*4:.5+Math.random()*1.3,s:t,cres,o,k,c:C(c)})}
function particulas(dt){const P=pp.geometry.attributes,esc=1-.72*E.esc;for(let i=0;i<NP;i++){const p=PT[i];let a=0;if(p.t>0){p.t-=dt;p.z+=p.vz*dt;p.x+=p.vx*dt;p.y=Math.max(.05,p.y+p.vy*dt);if(p.k)p.vy-=12*dt;const d=p.z-S.pos;if(d>4&&p.t>0){const q=em(d),u=p.t/p.m;a=p.o*Math.min(1,u*1.6);P.position.setXYZ(i,q.x+p.x,q.y+p.y,-d);P.tam.setX(i,p.s+p.cres*(1-u));const e=p.k?1:esc;P.cor.setXYZW(i,p.c.r*e,p.c.g*e,p.c.b*e,a)}}if(!a)P.cor.setW(i,0)}P.position.needsUpdate=P.tam.needsUpdate=P.cor.needsUpdate=true}
let chuva;const NC=320;
function chove(tm){chuva.visible=E.chuva>.05;if(!chuva.visible)return;chuva.material.opacity=.42*E.chuva;const P=chuva.geometry.attributes.position,vz=S.v/3.6*.35+4;for(let i=0;i<NC;i++){const a=hash(i),b=hash(i+400),k=hash(i+800),t=calmo?k:(tm*(1.5+k*.6)+k*9)%1,z=-5-b*26,y=cam.h*2.1*(1-t)-1,l=.5+k*.4,x=(a-.5)*(14+b*34);P.setXYZ(i*2,x,y,z+t*vz*.5);P.setXYZ(i*2+1,x+.05,y+l,z+t*vz*.5-l*.35)}P.needsUpdate=true}

// ===== Montagem
function inicia(canvas){R=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});R.setClearColor(0,0);R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1;cena=new T.Scene();cam=new T.Camera();cam.matrixAutoUpdate=true;cena.fog=new T.Fog('#ffffff',120,760);
 const pm=new T.PMREMGenerator(R);amb=pm.fromScene(new T.RoomEnvironment(),.04).texture;cena.environment=amb;pm.dispose();texB=texBrilho();
 SOL=new T.DirectionalLight('#fff',2);SOL.position.set(5,11,7);CEUL=new T.HemisphereLight('#fff','#666',1);luzF=new T.SpotLight('#ffe9b8',0,120,.55,.8,1);cena.add(SOL,CEUL,luzF,luzF.target);
 grama=malha([-75,-1.1,null,1.1,75],new T.MeshLambertMaterial({map:texGrama(),polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:4}));pista=malha([-1.4,-.7,0,.7,1.4],new T.MeshStandardMaterial({map:texPista(),roughness:.95,metalness:0,envMapIntensity:.4,alphaTest:.5}));
 const V1=matPlanta(.0022),V2=matPlanta(.0007),V3=matPlanta(.09,true),F0=matPlanta(0);
 instancia('palma3',palma(3),V1,26);instancia('palma2',palma(2),V1,18);instancia('samauma',samauma(),V2,18);instancia('moita',moita(),matPlanta(.02),30);instancia('capim',capim(),V3,260);instancia('barraca',barraca(),F0,14);instancia('losango',losango(),F0,12);instancia('poste',poste(),F0,14);instancia('baliza',baliza(),F0,30);instancia('outdoor',estrutura(9,4,2.4),F0,6);
 const letra=tela(512,128,x=>{x.fillStyle='#a86a35';x.fillRect(0,0,512,128);x.fillStyle='#fff6dc';x.font='400 84px "Lilita One",Impact,sans-serif';x.textAlign='center';x.fillText('TAPIOCA',256,96)});instancia('tapioca',plano(3.3,.82,.55),new T.MeshLambertMaterial({map:letra}),14);
 const mk=(cor,pinta)=>{const c=document.createElement('canvas');c.width=1024;c.height=455;const x=c.getContext('2d');x.scale(1024/226,1024/226);x.fillStyle=cor;x.fillRect(0,0,226,101);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;Promise.all(['oliberal.png','80anos.png','libbot.webp'].map(n=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src='../../comum/marca/'+n}))).then(m=>{if(m.every(Boolean)&&podeUsar(m[0])){x.imageSmoothingQuality='high';pinta(x,...m);t.needsUpdate=true}});return new T.MeshLambertMaterial({map:t})};
 instancia('out0',plano(9,4,4.4),mk('#ffd23f',(x,l,a,b)=>{x.drawImage(b,119,4,102,93.3);x.drawImage(l,8,22,108,12.5);x.fillStyle='#013a82';x.font='400 21px "Lilita One",Impact,sans-serif';x.textAlign='center';x.fillText('Bora jogar?',62,68)}),4);instancia('out1',plano(9,4,4.4),mk('#ffffff',(x,l,a)=>{x.drawImage(l,12,14,202,23.5);x.drawImage(a,77,43,72,53.6)}),4);
 const ad=c=>new T.MeshBasicMaterial({map:texB,color:c,transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false,fog:false});instancia('lampada',plano(3.4,3.4,0),ad('#ffe6a0'),14);instancia('poca',chao(11,15),ad('#8a7440'),14);for(const n of['lampada','poca'])INST[n].o.renderOrder=2;
 const gs=chao(1,1);instancia('sombra',gs,new T.MeshBasicMaterial({map:tela(128,128,x=>{const q=x.createRadialGradient(64,64,6,64,64,64);q.addColorStop(0,'#000');q.addColorStop(.5,'#000a');q.addColorStop(1,'#0000');x.fillStyle=q;x.fillRect(0,0,128,128)}),transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),70);INST.sombra.o.renderOrder=1;
 preparaVeic();
 const g=new T.BufferGeometry();for(const[n,k]of[['position',3],['tam',1],['cor',4]])g.setAttribute(n,new T.BufferAttribute(new Float32Array(NP*k),k).setUsage(T.DynamicDrawUsage));
 pp=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{f:{value:1}},vertexShader:'attribute float tam;attribute vec4 cor;varying vec4 c;uniform float f;void main(){c=cor;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=tam*f/max(1.,-p.z);}',fragmentShader:'varying vec4 c;void main(){float r=length(gl_PointCoord-.5)*2.;float a=c.a*smoothstep(1.,.15,r);if(a<.01)discard;gl_FragColor=vec4(c.rgb,a);\n#include <colorspace_fragment>\n}'}));pp.frustumCulled=false;pp.renderOrder=4;cena.add(pp);
 const gc=new T.BufferGeometry();gc.setAttribute('position',new T.BufferAttribute(new Float32Array(NC*6),3).setUsage(T.DynamicDrawUsage));chuva=new T.LineSegments(gc,new T.LineBasicMaterial({color:'#e2f1f4',transparent:true,opacity:.4,fog:false}));chuva.frustumCulled=false;chuva.renderOrder=5;cena.add(chuva);pronta=true}
// Desenha uma vez cada modelo antes da partida, na fase que estiver em E. index.html chama em todas as fases:
// assim a chuva, as luzes da noite e os veículos já estão prontos quando aparecem e o jogo não engasga.
function aquece(){const L=[];MOLDES.forEach((m,q)=>{for(let i=0;i<6;i++){const v=pega(q);v.g.position.set((q-4)*3,0,-40-i*12);v.pis.forEach(p=>p.visible=true);v.far.visible=true;for(const h of v.hs)h.visible=true;L.push(v)}});bug.g.visible=true;luzF.intensity=1;R.compile(cena,cam);R.render(cena,cam);const gl=R.getContext();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4)); // espera a placa de vídeo terminar
 for(const v of L){cena.remove(v.g);v.pis.forEach(p=>p.visible=false);LIVRES[v.q].push(v)}}
// mesma perspectiva do céu: horizonte em HZ, V pontos por metro no pé da tela
function tamanho(w,h,hz,v,d){if(!pronta)return;R.setPixelRatio(d);R.setSize(w,h,false);F=K*v;cam.h=(h-hz)/v;const c=1-2*hz/h,n=1,f=1600;cam.projectionMatrix.set(2*F/w,0,0,0, 0,2*F/h,-c,0, 0,0,-(f+n)/(f-n),-2*f*n/(f-n), 0,0,-1,0);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();pp.material.uniforms.f.value=F*d}
const corA=new T.Color(),corB=new T.Color();
function ambienteLuz(){const a=LUZ[E.pr],b=LUZ[E.i],k=E.k;SOL.color.lerpColors(a.s,b.s,k);SOL.intensity=mis(a.i,b.i,k);CEUL.color.lerpColors(a.c,b.c,k);CEUL.groundColor.lerpColors(a.g,b.g,k);CEUL.intensity=mis(a.h,b.h,k);cena.environmentIntensity=mis(a.e,b.e,k);
 corA.setStyle(E.horiz);corB.set(E.chuva>.3?'#aabcba':'#d6dbd9');cena.fog.color.lerpColors(corA,corB,Math.min(1,E.neb));cena.fog.near=mis(130,14,E.neb);cena.fog.far=mis(760,150,Math.pow(E.neb,.6));
 pista.o.material.roughness=mis(.95,.3,E.chuva);pista.o.material.envMapIntensity=mis(.35,1.4,E.chuva);const m=mis(.8,.62,E.chuva);pista.o.material.color.setRGB(m,m,m);
 const s=(1-.55*E.chuva)*(1-.5*E.neb)*(1-.35*E.esc);for(const q of MOLDES)q.b.ms.opacity=.95*s;INST.sombra.m.opacity=.45*s;mPocaF.opacity=.16*Math.max(0,E.esc-.3)*2.5}
function cenario(){for(const k in INST)INST[k].o.count=0;const pos=S.pos,ini=d=>Math.ceil((pos+3)/d);
 for(let i=ini(9),e=i+46;i<e;i++){const h=hash(i),l=i&1?1:-1,d=i*9-pos,q=em(d),tipo=['palma3','moita','samauma','palma2','moita','barraca','palma3','losango'][Math.floor(h*8)],s=.85+hash(i+.3)*.4,af=hash(i+.5)*8.5,larg={samauma:11,barraca:3.6,losango:1.8,moita:2.6}[tipo]??3.6,x=q.x+l*(MP+larg+af*(tipo=='losango'||tipo=='barraca'?.35:1));
  const fixo=tipo=='barraca'||tipo=='losango';poe3(tipo,x,q.y,-d,fixo?1:s,fixo?-l*.22-q.h:hash(i+.7)*6.28,h*7);if(tipo=='barraca'){const r=-l*.22-q.h;poe3('tapioca',x+Math.sin(r)*.77,q.y,-d+Math.cos(r)*.77,1,r)}
  if(d<240&&tipo!='losango')poe3('sombra',x,q.y+.02,-d,{samauma:12,barraca:5.4,moita:4}[tipo]??6)}
 for(let i=ini(1.6),e=i+130;i<e;i++)for(const l of[-1,1]){const h=hash(i*l+.13);if(h<.25)continue;const d=(i+h)*1.6-pos,q=em(d);poe3('capim',q.x+l*(MP*1.24+h*h*9),q.y,-d,.6+hash(i+l)*.6,h*6,h*5)}
 const noite=E.esc>.4;for(let i=ini(40),e=i+10;i<e;i++){const l=i&1?1:-1,d=i*40-pos,q=em(d),x=q.x+l*(MP*1.2+.2),r=l>0?Math.PI:0;poe3('poste',x,q.y,-d,1,r);if(noite){poe3('lampada',x-l*2.3,q.y+8.35,-d+.3,1);poe3('poca',x-l*3,q.y+.06,-d,1)}}
 for(let i=ini(130),e=i+3;i<e;i++){const l=i>>1&1?1:-1,d=i*130-pos,q=em(d),x=q.x+l*(MP+7.6),r=-l*.18-q.h;poe3('outdoor',x,q.y,-d,1,r);poe3('out'+(i&1),x+Math.sin(r)*.02,q.y,-d+Math.cos(r)*.02,1,r)}
 for(let i=ini(16),e=i+12;i<e;i++)for(const l of[-1,1]){const d=i*16-pos,q=em(d);poe3('baliza',q.x+l*MP*1.13,q.y,-d,1)}
 for(const k in INST){const o=INST[k];o.o.instanceMatrix.needsUpdate=true;o.f.needsUpdate=true}}
function desenha(tm,dt){if(!pronta)return;relog=tm;if(!calmo)uT.value=tm;tracado();const base=Math.floor(i00/12)*12;estica(grama,0,24,base);estica(pista,1,48,base);ambienteLuz();cenario();transito(dt);buggy(tm,dt);particulas(dt);chove(tm);
 const t=calmo||modo!='jogo'?0:S.tremor;cam.position.set((Math.random()-.5)*t*.35,cam.h+(Math.random()-.5)*t*.35,0);R.render(cena,cam)}
return{inicia,aquece,tamanho,desenha,info:()=>R.info,get pronta(){return pronta}}})();
