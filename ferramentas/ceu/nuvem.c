// Panorama de nuvens por ray marching: densidade 3D, luz do sol atenuada dentro da nuvem e luz do céu.
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#define N 128
static float A[N*N*N],B[N*N*N];
static unsigned h3(int x,int y,int z,int s){unsigned h=x*374761393u+y*668265263u+z*2147483647u+s*1274126177u;h=(h^(h>>13))*1274126177u;h^=h>>16;h*=2246822519u;return h^(h>>13);}
static float rnd(int x,int y,int z,int s){return (h3(x,y,z,s)&0xffffff)/16777215.f;}
static int md(int a,int n){a%=n;return a<0?a+n:a;}
static float worley(float x,float y,float z,int f,int s){x*=f;y*=f;z*=f;int X=floorf(x),Y=floorf(y),Z=floorf(z);float d=9;for(int k=-1;k<2;k++)for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){int a=md(X+i,f),b=md(Y+j,f),c=md(Z+k,f);float dx=X+i+rnd(a,b,c,s)-x,dy=Y+j+rnd(a,b,c,s+1)-y,dz=Z+k+rnd(a,b,c,s+2)-z;float q=dx*dx+dy*dy+dz*dz;if(q<d)d=q;}return 1-fminf(1,sqrtf(d));}
static float vn(float x,float y,float z,int f,int s){x*=f;y*=f;z*=f;int X=floorf(x),Y=floorf(y),Z=floorf(z);float u=x-X,v=y-Y,w=z-Z;u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10);w=w*w*w*(w*(w*6-15)+10);float r=0;for(int i=0;i<8;i++){int a=i&1,b=i>>1&1,c=i>>2;r+=rnd(md(X+a,f),md(Y+b,f),md(Z+c,f),s)*(a?u:1-u)*(b?v:1-v)*(c?w:1-w);}return r;}
static inline float sm(const float*T,float x,float y,float z){x*=N;y*=N;z*=N;int X=floorf(x),Y=floorf(y),Z=floorf(z);float u=x-X,v=y-Y,w=z-Z;int a=X&127,b=Y&127,c=Z&127,a1=(a+1)&127,b1=(b+1)&127,c1=(c+1)&127;
#define T3(i,j,k) T[((k)*N+(j))*N+(i)]
float p=T3(a,b,c)+(T3(a1,b,c)-T3(a,b,c))*u,q=T3(a,b1,c)+(T3(a1,b1,c)-T3(a,b1,c))*u,r=T3(a,b,c1)+(T3(a1,b,c1)-T3(a,b,c1))*u,s=T3(a,b1,c1)+(T3(a1,b1,c1)-T3(a,b1,c1))*u;p+=(q-p)*v;r+=(s-r)*v;return p+(r-p)*w;}
static float base,top_,cov,dens,seed,deck;
static inline float cl(float v){return v<0?0:v>1?1:v;}
static inline float sst(float a,float b,float x){x=cl((x-a)/(b-a));return x*x*(3-2*x);}
static float D(float x,float y,float z,int det){float h=(y-base)/(top_-base);if(h<=0||h>=1)return 0;
 float m=sm(A,x/21000+seed,.37f,z/21000+.2f)*.55f+sm(A,x/8200+.4f,.71f,z/8200+seed)*.45f; // onde há nuvem e até que altura ela cresce
 float c=sst(1-cov,1-cov+.2f,m);if(c<=0)return 0;
 float hg=sst(0,.06f,h)*(deck>0?1-sst(.5f,1,h):1-sst(.12f+.5f*c,.38f+.72f*c,h));
 float s=sm(A,x/4300+.1f,y/4300,z/4300+seed);float d=s-(1-hg*(.38f+.36f*c));if(d<=0)return 0;d/=.4f;
 if(det){float e=sm(B,x/1250,y/1250,z/1250)*.62f+sm(B,x/430,y/430+.3f,z/430)*.27f+sm(B,x/150,y/150,z/150)*.11f;d-=(1-e)*(1-cl(d*.9f))*.8f;}
 return d<=0?0:cl(d*2.4f)*dens;}
static float hgp(float c,float g){return (1-g*g)/powf(1+g*g-2*g*c,1.5f)*.0796f*4;}
int main(int c,char**v){ // W H base topo cobertura dens semente deck  elevSol azSol  graus elevMax  saida
 int W=atoi(v[1]),H=atoi(v[2]);base=atof(v[3]);top_=atof(v[4]);cov=atof(v[5]);dens=atof(v[6]);seed=atof(v[7]);deck=atof(v[8]);float se=atof(v[9])*M_PI/180,sa=atof(v[10])*M_PI/180,gr=atof(v[11])*M_PI/180,em=atof(v[12])*M_PI/180;
 #pragma omp parallel for schedule(dynamic)
 for(int k=0;k<N;k++)for(int j=0;j<N;j++)for(int i=0;i<N;i++){float x=(i+.5f)/N,y=(j+.5f)/N,z=(k+.5f)/N;float p=vn(x,y,z,4,1)*.53f+vn(x,y,z,8,2)*.27f+vn(x,y,z,16,3)*.13f+vn(x,y,z,32,4)*.07f,w=worley(x,y,z,5,20)*.6f+worley(x,y,z,10,30)*.27f+worley(x,y,z,20,40)*.13f;A[(k*N+j)*N+i]=cl(p*.55f+w*.62f-.04f);B[(k*N+j)*N+i]=cl((worley(x,y,z,4,50)*.55f+worley(x,y,z,8,60)*.3f+worley(x,y,z,16,70)*.15f)*1.15f);}
 float lx=cosf(se)*sinf(sa),ly=sinf(se),lz=cosf(se)*cosf(sa);float*O=calloc(W*H*4,4);
 #pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<H;y++){float e=(H-y-.5f)/H*em+.012f;for(int x=0;x<W;x++){float a=((x+.5f)/W-.5f)*gr,dx=cosf(e)*sinf(a),dy=sinf(e),dz=cosf(e)*cosf(a);float t0=base/dy,t1=fminf(top_/dy,34000);if(t0>=t1)continue;int S=t1-t0>9000?230:150;float st=(t1-t0)/S,t=t0+st*rnd(x,y,0,9),T=1,I=0,Am=0,Dd=0,cs=dx*lx+dy*ly+dz*lz;float ph=hgp(cs,.55f)*.45f+hgp(cs,-.15f)*.4f+.32f;
  for(int s=0;s<S&&T>.012f;s++,t+=st){float X=dx*t,Y=dy*t,Z=dz*t,d=D(X,Y,Z,1);if(d<=0)continue;float od=0,ls=70,q=0;for(int l=0;l<7;l++){q+=ls*.5f;od+=D(X+lx*q,Y+ly*q,Z+lz*q,l<3)*ls;q+=ls*.5f;ls*=1.55f;}
   float L=(expf(-od)+.42f*expf(-od*.28f)+.2f*expf(-od*.08f))*ph*(1-.55f*expf(-d*260));float h=(Y-base)/(top_-base),am=.3f+.7f*powf(h,.6f);float dT=expf(-d*st),w=T*(1-dT);I+=w*L;Am+=w*am;Dd+=w*t;T*=dT;}
  float al=1-T;float*o=O+(y*W+x)*4;if(al>0){o[0]=I/al;o[1]=Am/al;o[2]=Dd/al;}o[3]=al;}}
 FILE*f=fopen(v[13],"wb");fwrite(O,4,W*H*4,f);fclose(f);return 0;}
