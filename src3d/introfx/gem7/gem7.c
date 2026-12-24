// 보석이 갈라지는 장면: 볼록 다면체 유리의 굴절·분산·금(공기 틈)·조각 분리를 광선으로 추적
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <pthread.h>
typedef struct{float x,y,z;}V; static inline V v(float a,float b,float c){V r={a,b,c};return r;} static inline V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);} static inline V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);} static inline V mul(V a,float s){return v(a.x*s,a.y*s,a.z*s);} static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline V nrm(V a){return mul(a,1.f/sqrtf(dot(a,a)+1e-20f));} static inline V cr(V a,V b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);} static inline float len(V a){return sqrtf(dot(a,a));}
#define MP 200
#define MF 48
typedef struct{V n;float d;int nb;}Pl;           // nb: -1 겉면, 그 밖은 이웃 조각
typedef struct{Pl f[MF];int n;V c;float r;V vel,ax;float w,t0;int chip; V off;float M[9];}Pc;
static Pl G[96];static int ng; static Pc P[MP];static int np,nbig; static V p0; static float T,SEP; static int W,H,SPP; static float *img; static float AB[3],GL0[3],GL1[3]; static int whole; static float glow,front; static float yaw,pitch; static float CM[9]; static int SCN;
static unsigned rs(unsigned*s){unsigned x=*s;*s=x*747796405u+2891336453u;unsigned w=((x>>((x>>28)+4))^x)*277803737u;return (w>>22)^w;} static float R(unsigned*s){return (rs(s)>>8)*(1.f/16777216.f);}
static float sm(float a,float b,float x){x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x);}
static void addp(V n,float d){G[ng].n=n;G[ng].d=d;G[ng++].nb=-1;}
static void ring(int k,float off,float deg,float r,float y,int up){float a=deg*M_PI/180;for(int i=0;i<k;i++){float t=(i+off)*2*M_PI/k;V n=v(sinf(a)*cosf(t),up?cosf(a):-cosf(a),sinf(a)*sinf(t));addp(n,sinf(a)*r+n.y*y);}}
static void gem(){ng=0;addp(v(0,1,0),.36f);ring(8,0,35,1.f,.035f,1);ring(8,.5f,24,.665f,.300f,1);ring(16,.5f,42,.992f,.035f,1);ring(8,0,41.5f,1.f,-.035f,0);ring(16,.5f,43.6f,.990f,-.035f,0);ring(24,.5f,90,.995f,0,1);addp(v(0,-1,0),.86f);}
static int inG(V p){for(int i=0;i<ng;i++)if(dot(G[i].n,p)>G[i].d)return 0;return 1;}
static float conv(const Pl*f,int n,V o,V d,int*hi){float t=1e9f;for(int i=0;i<n;i++){float b=dot(f[i].n,d);if(b>1e-7f){float q=(f[i].d-dot(f[i].n,o))/b;if(q<t){t=q;*hi=i;}}}return t;}
static void build(unsigned sd){unsigned s=sd;gem();static V S[MP];int n=0;nbig=26;while(n<nbig){V p=v(R(&s)*2-1,R(&s)*1.3f-.9f,R(&s)*2-1);if(!inG(p))continue;float d=len(sub(p,p0));if(R(&s)>exp(-d*1.15f)*1.5f+.12f)continue;int ok=1;for(int i=0;i<n;i++)if(len(sub(p,S[i]))<.13f+.10f*d)ok=0;if(ok)S[n++]=p;}
 for(int i=0;i<nbig;i++){static Pl A[MP+96];int k=0;for(int j=0;j<ng;j++)A[k++]=G[j];for(int j=0;j<nbig;j++)if(j!=i){V e=sub(S[j],S[i]);float l=len(e);e=mul(e,1/l);A[k].n=e;A[k].d=dot(e,mul(add(S[i],S[j]),.5f));A[k++].nb=j;}
  char use[MP+96]={0};V c=v(0,0,0);float R2=0;int m=6000;static V pt[6000];for(int q=0;q<m;q++){V d=nrm(v(R(&s)-.5f,R(&s)-.5f,R(&s)-.5f));int h=0;float t=conv(A,k,S[i],d,&h);use[h]++;if(use[h]<0)use[h]=100;pt[q]=add(S[i],mul(d,t));c=add(c,pt[q]);}c=mul(c,1.f/m);for(int q=0;q<m;q++){float r=len(sub(pt[q],c));if(r>R2)R2=r;}
  Pc*o=&P[i];o->n=0;for(int j=0;j<k&&o->n<MF;j++)if(use[j]>0)o->f[o->n++]=A[j];o->c=c;o->r=R2*1.04f;V dir=sub(c,p0);float l=len(dir);dir=add(mul(dir,1/(l+.12f)),mul(c,.55f));dir=add(dir,mul(v(R(&s)-.5f,R(&s)-.5f,R(&s)-.5f),.35f));o->vel=mul(dir,.75f/(.55f+R2));o->ax=nrm(v(R(&s)-.5f,R(&s)-.5f,R(&s)-.5f));o->w=(.5f+R(&s)*1.6f)/(.5f+R2*1.8f);o->t0=l*.05f;o->chip=0;}
 np=nbig;for(int i=0;i<90;i++){Pc*o=&P[np];V c;int g=0;do{c=add(p0,mul(nrm(v(R(&s)-.5f,R(&s)-.5f,R(&s)-.5f)),R(&s)*(i<50?.5f:1.2f)));}while(!inG(c)&&g++<50);float r=.010f+.032f*R(&s)*R(&s);o->n=0;for(int k=0;k<6;k++){V n=nrm(v(R(&s)-.5f,R(&s)-.5f,R(&s)-.5f));o->f[o->n].n=n;o->f[o->n].d=dot(n,c)+r*(.35f+.6f*R(&s));o->f[o->n++].nb=999;}static const V bx[6]={{1,0,0},{-1,0,0},{0,1,0},{0,-1,0},{0,0,1},{0,0,-1}};for(int k=0;k<6;k++){o->f[o->n].n=bx[k];o->f[o->n].d=dot(bx[k],c)+r;o->f[o->n++].nb=999;}o->c=c;o->r=r*1.75f;V d=nrm(add(sub(p0,mul(v(0,-.1f,0),1)),mul(v(R(&s)-.5f,R(&s)-.5f,R(&s)-.5f),1.9f)));if(i>=50)d=nrm(add(c,mul(v(R(&s)-.5f,R(&s)-.5f,R(&s)-.5f),1.4f)));o->vel=mul(d,.6f+2.6f*R(&s)*R(&s));o->ax=nrm(v(R(&s)-.5f,R(&s)-.5f,R(&s)-.5f));o->w=2+7*R(&s);o->t0=i<50?-1.5f+R(&s)*1.4f:R(&s)*.2f;o->chip=1;np++;}}
static V mv(const float*m,V a){return v(m[0]*a.x+m[1]*a.y+m[2]*a.z,m[3]*a.x+m[4]*a.y+m[5]*a.z,m[6]*a.x+m[7]*a.y+m[8]*a.z);} static V tv(const float*m,V a){return v(m[0]*a.x+m[3]*a.y+m[6]*a.z,m[1]*a.x+m[4]*a.y+m[7]*a.z,m[2]*a.x+m[5]*a.y+m[8]*a.z);}
static void rot(float*m,V a,float t){float c=cosf(t),s=sinf(t),k=1-c;m[0]=c+a.x*a.x*k;m[1]=a.x*a.y*k-a.z*s;m[2]=a.x*a.z*k+a.y*s;m[3]=a.y*a.x*k+a.z*s;m[4]=c+a.y*a.y*k;m[5]=a.y*a.z*k-a.x*s;m[6]=a.z*a.x*k-a.y*s;m[7]=a.z*a.y*k+a.x*s;m[8]=c+a.z*a.z*k;}
static void mm(float*o,const float*a,const float*b){float r[9];for(int i=0;i<3;i++)for(int j=0;j<3;j++)r[i*3+j]=a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j];memcpy(o,r,36);}
// 시간에 따른 상태. T0 갈라지기 시작, TS 조각이 떨어지기 시작
static float T0=1000.f,TS=1003.f;
static void state(float t){float a=t-T0;front=a<0?-1:.34f*sm(0,.07f,a)+.10f*sm(.07f,.6f,a)+.42f*sm(.62f,.72f,a)+.12f*sm(.72f,1.15f,a)+.55f*sm(1.17f,1.27f,a)+1.6f*sm(1.42f,1.62f,a);
 float u=t-TS;whole=u<=0;float fl=1+.10f*sinf(t*7.1f)+.06f*sinf(t*17.3f+1);glow=(1-.45f*sm(.0f,1.7f,a))*fl*(u>0?expf(-u*4.f):1);if(a>1.42f&&a<1.75f)glow+=1.3f*sm(1.42f,1.5f,a)*(1-sm(1.52f,1.75f,a));
 yaw=.35f+t*.16f;pitch=1.02f-.035f*t;float A[9],B[9];rot(A,v(1,0,0),pitch);rot(B,v(0,1,0),yaw);mm(CM,A,B);
 for(int i=0;i<np;i++){Pc*p=&P[i];float q=p->chip?(p->t0<0?t-(TS+p->t0):u-p->t0):u-p->t0;if(q<0)q=0;float e=p->chip?.55f*(1-expf(-q*1.6f))/1.6f*2.2f:(q<.0001f?0:.022f*sm(0,.05f,q)+1.15f*(1-expf(-q*1.0f))*sm(0,.35f,q));V o=mul(p->vel,e*(p->chip?1.f:1.05f));V g=tv(CM,v(0,-.03f*q*q,0));p->off=add(o,g);rot(p->M,p->ax,p->w*(p->chip?q*.8f:e*1.25f));}}
static float n3(V p){return sinf(p.x*7.1f+1.3f*sinf(p.y*5.3f))*sinf(p.y*8.7f+1.1f*sinf(p.z*6.1f))*sinf(p.z*7.9f+1.2f*sinf(p.x*4.7f));}
static V rough(V n,V p,float k){float e=.01f;k*=.55f;V q=mul(p,1.f);float a=n3(q)+.45f*n3(mul(q,3.1f));V g=v(n3(add(q,v(e,0,0)))+.45f*n3(mul(add(q,v(e,0,0)),3.1f))-a,n3(add(q,v(0,e,0)))+.45f*n3(mul(add(q,v(0,e,0)),3.1f))-a,n3(add(q,v(0,0,e)))+.45f*n3(mul(add(q,v(0,0,e)),3.1f))-a);return nrm(sub(n,mul(g,k/e)));}
static float box(V d,V c,V u,V w,float a,float b,float s){float z=dot(d,c);if(z<=.02f)return 0;float x=fabsf(dot(d,u)/z),y=fabsf(dot(d,w)/z);return (1-sm(a-s,a+s,x))*(1-sm(b-s,b+s,y));}
static V L[8][3];static void lights(){static const float c[8][3]={{-.75f,.85f,.55f},{.95f,.25f,.45f},{-.95f,-.05f,.25f},{.25f,.95f,-.5f},{.1f,-.8f,.55f},{.55f,.55f,.9f},{-.35f,.25f,1.f},{.75f,-.15f,-.75f}};for(int i=0;i<8;i++){L[i][0]=nrm(v(c[i][0],c[i][1],c[i][2]));L[i][1]=nrm(cr(fabsf(L[i][0].y)>.9f?v(1,0,0):v(0,1,0),L[i][0]));L[i][2]=cr(L[i][0],L[i][1]);}}
static V env(V d){float y=d.y;V c=v(.030f+.05f*sm(-.3f,1,y),.032f+.055f*sm(-.3f,1,y),.05f+.08f*sm(-.3f,1,y));
#define B(i,a,b,s,r,g,bb,k) {float q=box(d,L[i][0],L[i][1],L[i][2],a,b,s)*k;c=add(c,v(r*q,g*q,bb*q));}
 B(0,.40f,.13f,.05f,1.f,.97f,.92f,4.5f) B(1,.07f,.62f,.03f,1.f,.82f,.62f,8.f) B(2,.10f,.55f,.04f,.62f,.78f,1.f,5.f) B(3,.60f,.07f,.03f,1.f,.95f,1.f,9.f) B(4,.5f,.12f,.08f,.55f,.45f,1.f,1.6f) B(5,.05f,.05f,.02f,1.f,1.f,1.f,26.f) B(6,.035f,.20f,.015f,1.f,.98f,.95f,12.f) B(7,.12f,.40f,.05f,.8f,.5f,1.f,3.5f) return c;}
static float *PA,*PB;static V nz,nx,ny;static float pw,pg;
static float pic(const float*P,float u,float w,int c){u=(u*.5f+.5f)*479;w=(.5f-w*.5f)*269;if(u<0)u=0;if(w<0)w=0;if(u>477)u=477;if(w>267)w=267;int i=u,j=w;float a=u-i,b=w-j;const float*q=P+(j*480+i)*3+c;return (q[0]*(1-a)+q[3]*a)*(1-b)+(q[1440]*(1-a)+q[1443]*a)*b;}
static float comp(V a,int c){return c==0?a.x:c==1?a.y:a.z;}
static float fres(float ci,float e,float*ct){float s2=e*e*(1-ci*ci);if(s2>=1){*ct=0;return 1;}float c=sqrtf(1-s2);*ct=c;float a=(e*ci-c)/(e*ci+c),b=(ci*e*0+ci-e*c)/(ci+e*c);return .5f*(a*a+b*b);}
static float SX[MP],SY[MP],SZ[MP],SR[MP];static int SI[MP],sn;static unsigned char MK[200*120];
static void bounds(){sn=0;for(int i=0;i<np;i++){Pc*p=&P[i];if(p->chip&&p->t0<0&&T<TS+p->t0)continue;if(p->chip&&p->t0>=0&&whole)continue;if(whole&&!p->chip)continue;V c=add(p->c,p->off);SX[sn]=c.x;SY[sn]=c.y;SZ[sn]=c.z;SR[sn]=p->r;SI[sn++]=i;}}
static float airhit(V o,V d,int*pi,int*fi,V*lo,V*ld){float best=1e9f;float Q[MP];
 for(int k=0;k<sn;k++){float x=SX[k]-o.x,y=SY[k]-o.y,z=SZ[k]-o.z,b=x*d.x+y*d.y+z*d.z,q=x*x+y*y+z*z-b*b,r2=SR[k]*SR[k];Q[k]=(q<r2&&b>-SR[k])?b-SR[k]:1e9f;}
 for(int k=0;k<sn;k++){if(Q[k]>=best)continue;int i=SI[k];Pc*p=&P[i];V c=v(SX[k],SY[k],SZ[k]);V l=add(tv(p->M,sub(o,c)),p->c),e=tv(p->M,d);float a=-1e9f,z=1e9f;int h=-1;for(int j=0;j<p->n;j++){float dn=dot(p->f[j].n,e),t=p->f[j].d-dot(p->f[j].n,l);if(dn<-1e-7f){t/=dn;if(t>a){a=t;h=j;}}else if(dn>1e-7f){t/=dn;if(t<z)z=t;}else if(t<0){a=1e9f;break;}if(a>z)break;}if(a<z&&a>1e-4f&&a<best&&h>=0){best=a;*pi=i;*fi=h;*lo=add(l,mul(e,a));*ld=e;}}return best;}
static float wholehit(V o,V d,int*hi){float a=-1e9f,z=1e9f;int h=-1;for(int j=0;j<ng;j++){float dn=dot(G[j].n,d),t=G[j].d-dot(G[j].n,o);if(dn<-1e-7f){t/=dn;if(t>a){a=t;h=j;}}else if(dn>1e-7f){t/=dn;if(t<z)z=t;}}if(a<z&&a>1e-4f){*hi=h;return a;}return 1e9f;}
static int cell(V p){int b=0;float m=1e9f;for(int i=0;i<nbig;i++){float w=-1e9f;for(int j=0;j<P[i].n;j++){float q=dot(P[i].f[j].n,p)-P[i].f[j].d;if(q>w)w=q;}if(w<m){m=w;b=i;}}return b;}
static float IOR[3]={1.605f,1.62f,1.645f};
static float trace(V o,V d,int ch,unsigned*s,int fc,float*wt){float th=1,acc=0;*wt=1;int in=-1;const float n=IOR[ch];int first=1;V lo=o,ld=d;
 for(int b=0;b<18;b++){
  if(in<0){int pi=-1,fi=-1;V hp,hd;float t=airhit(lo,ld,&pi,&fi,&hp,&hd),tw=1e9f;int hw=-1;if(whole){tw=wholehit(lo,ld,&hw);}
   if(whole&&tw<t){V p=add(lo,mul(ld,tw)),N=G[hw].n;float ci=-dot(ld,N),ct,F=fres(ci,1/n,&ct);int go;if(first){*wt=fc?1-F:F;go=!fc;}else go=R(s)<F;first=0;if(go){ld=add(ld,mul(N,2*ci));lo=add(p,mul(N,1e-4f));}else{ld=nrm(add(mul(ld,1/n),mul(N,ci/n-ct)));lo=sub(p,mul(N,1e-4f));in=cell(lo);}continue;}
   if(pi<0||t>1e8f){if(first){*wt=0;return 0;}return acc+th*comp(env(ld),ch);}
   Pc*P_=&P[pi];V N=P_->f[fi].n;if(P_->f[fi].nb>=0)N=rough(N,hp,P_->chip?.0f:.012f);float ci=-dot(hd,N);if(ci<.02f)ci=.02f;float ct,F=fres(ci,1/n,&ct);V c=add(P_->c,P_->off);int go;if(first){*wt=fc?1-F:F;go=!fc;}else go=R(s)<F;first=0;
   if(go){V r=nrm(add(hd,mul(N,2*ci)));V w=add(hp,mul(P_->f[fi].n,2e-4f));lo=add(mv(P_->M,sub(w,P_->c)),c);ld=mv(P_->M,r);}
   else{ld=nrm(add(mul(hd,1/n),mul(N,ci/n-ct)));lo=sub(hp,mul(P_->f[fi].n,1e-4f));in=pi;}continue;}
  Pc*p=&P[in];int h=0;float t=conv(p->f,p->n,lo,ld,&h);if(t<0)t=0;
  // 보석 속 풍경: 가운데 막에 비친 그림. 조각이 나뉘면 풍경도 조각조각 따라간다
  if(!p->chip&&pg>0){float dn=dot(ld,nz);if(fabsf(dn)>1e-4f){float q=(-.04f-dot(lo,nz))/dn;if(q>0&&q<t){V y=add(lo,mul(ld,q));float u=dot(y,nx)/.80f,w=(dot(y,ny)+.03f)/.56f,m=1-sm(.72f,1.10f,sqrtf(u*u*.8f+w*w*.8f));if(m>0){float C=pic(PA,u,w,ch)*(1-pw)+pic(PB,u,w,ch)*pw;acc+=th*expf(-AB[ch]*q*.35f)*C*m*pg;th*=1-.55f*m;}}}}
  // 속빛: 가운데에서 은은히
  if(glow>.001f&&!p->chip){float e=0;for(int k=0;k<3;k++){V q=add(lo,mul(ld,t*(k+R(s))/3));q.y+=.08f;float r2=dot(q,q);e+=expf(-r2*7.f)*.55f;}float w=sm(0,1.7f,T-T0);acc+=th*glow*e*t/3*(GL0[ch]*(1-w)+GL1[ch]*w);}
  th*=expf(-AB[ch]*t);V q=add(lo,mul(ld,t));Pl f=p->f[h];
  if(whole&&f.nb>=0&&f.nb<900){V r=sub(q,p0);V u=nrm(r);float D=len(r)*(1+.34f*n3(mul(u,1.5f))+.12f*n3(mul(u,2.9f)));if(D>front){in=f.nb;lo=add(q,mul(f.n,2e-5f));continue;}
   float edge=expf(-(front-D)*(front-D)*420.f)*sm(T0,T0+.05f,T)*expf(-(T-T0)*.5f);acc+=th*edge*glow*.05f*GL0[ch];V N=rough(f.n,q,.012f);float ci=dot(ld,N);if(ci<.02f)ci=.02f;float ct,F=fres(ci,n,&ct);if(R(s)<F*.93f){ld=nrm(sub(ld,mul(N,2*ci)));if(dot(ld,f.n)>0)ld=sub(ld,mul(f.n,2*dot(ld,f.n)));lo=sub(q,mul(f.n,2e-5f));}else{in=f.nb;lo=add(q,mul(f.n,2e-5f));}continue;}
  V N=f.nb>=0?rough(f.n,q,p->chip?0:.012f):f.n;float ci=dot(ld,N);if(ci<.02f)ci=.02f;float ct,F=fres(ci,n,&ct);
  if(R(s)<F){ld=nrm(sub(ld,mul(N,2*ci)));float z=dot(ld,f.n);if(z>0)ld=sub(ld,mul(f.n,2*z));lo=sub(q,mul(f.n,1e-4f));}
  else{V r=nrm(add(mul(ld,n),mul(N,ct-ci*n)));V w=add(q,mul(f.n,2e-4f));if(whole&&!p->chip){lo=w;ld=r;}else{lo=add(mv(p->M,sub(w,p->c)),add(p->c,p->off));ld=mv(p->M,r);}in=-1;}
  if(b>6){float k=th<.6f?th:.95f;if(k<.03f)k=.03f;if(R(s)>k)return acc;th/=k;}}
 return acc;}
typedef struct{int a,b,spi;}J; static int row;static pthread_mutex_t mx=PTHREAD_MUTEX_INITIALIZER; static int cur;static int FR;
static V camo;static float fov,ap,fdist;static V off;
static void mask(){memset(MK,0,sizeof MK);int n=sn+(whole?1:0);for(int k=0;k<n;k++){V c;float r;if(k<sn){c=v(SX[k],SY[k],SZ[k]);r=SR[k];}else{c=v(0,-.2f,0);r=1.25f;}c=add(mv(CM,c),off);float z=camo.z-c.z;float x=(c.x-camo.x)/z/(fov*W/H),y=(c.y-camo.y)/z/fov,rr=(r+.05f)/z/fov*1.05f+.02f;int x0=(x+1)*100-rr*H/W*100-1,x1=(x+1)*100+rr*H/W*100+1,y0=(1-y)*60-rr*60-1,y1=(1-y)*60+rr*60+1;for(int j=y0<0?0:y0;j<=y1&&j<120;j++)for(int i=x0<0?0:x0;i<=x1&&i<200;i++)MK[j*200+i]=1;}}
static void*work(void*u){for(;;){pthread_mutex_lock(&mx);int y=row;row+=8;pthread_mutex_unlock(&mx);if(y>=H)return 0;for(int j=y;j<y+8&&j<H;j++)for(int i=0;i<W;i++){if(!MK[(j*120/H)*200+i*200/W])continue;unsigned s=(unsigned)i*1973u+(unsigned)j*9277u*4099u+(unsigned)(cur/3)*26699u*65537u+(unsigned)(FR)*7919u*31u;for(int z=0;z<3;z++){s=rs(&s);}float x=((i+R(&s))/W*2-1)*fov*W/H,yy=(1-(j+R(&s))/H*2)*fov;V d=nrm(v(x,yy,-1));V o=camo;V fp=add(o,mul(d,fdist/-d.z));float a=R(&s)*6.2832f,r=ap*sqrtf(R(&s));o=add(o,v(r*cosf(a),r*sinf(a),0));d=nrm(sub(fp,o));o=sub(o,off);
  float b=dot(o,d),c=dot(o,o)-(whole&&T<TS-1.6f?1.35f:12.f);if(b*b-c<0)continue;V lo=tv(CM,o),ld=tv(CM,d);int ch=cur%3;float w1,w0=0,q=trace(lo,ld,ch,&s,1,&w1);if(w1<=0)continue;if(q>9)q=9;float q0=trace(lo,ld,ch,&s,0,&w0);if(q0>40)q0=40;q=q*w1+q0*w0;img[(j*W+i)*3+ch]+=q;}}}
// 환경은 카메라 기준: 추적은 보석 좌표에서 하므로 빛의 방향을 보석 좌표로 돌려 둔다
static V L0[8][3];static void turn(){nx=tv(CM,v(1,0,0));ny=tv(CM,v(0,1,0));nz=tv(CM,v(0,0,1));pw=sm(T0+.45f,TS-.1f,T);pg=1.05f*(1+.45f*sm(TS-.6f,TS+.6f,T))*(1+.6f*sm(.0f,.9f,T)*(1-sm(.9f,1.6f,T))*.3f);for(int i=0;i<8;i++)for(int k=0;k<3;k++)L[i][k]=tv(CM,L0[i][k]);}
int main(int c,char**a){W=atoi(a[1]);H=atoi(a[2]);SPP=atoi(a[3]);float f0=atof(a[4]),f1=atof(a[5]),fps=atof(a[6]);const char*col=a[7];p0=v(.50f,.22f,.42f);sscanf(col,"%f,%f,%f",&AB[0],&AB[1],&AB[2]);sscanf(a[8],"%f,%f,%f",&GL0[0],&GL0[1],&GL0[2]);sscanf(a[9],"%f,%f,%f",&GL1[0],&GL1[1],&GL1[2]);build(c>10?atoi(a[10]):7);PA=malloc(480*270*12);PB=malloc(480*270*12);{FILE*z=fopen("pa.raw","rb");fread(PA,4,480*270*3,z);fclose(z);z=fopen("pb.raw","rb");fread(PB,4,480*270*3,z);fclose(z);}lights();memcpy(L0,L,sizeof L);img=malloc(W*H*12);
 for(float f=f0;f<f1;f+=1){memset(img,0,W*H*12);FR=(int)f;for(cur=0;cur<SPP;cur++){T=(f+(((cur/3)*7)%(SPP/3))/(float)(SPP/3)*.5f)/fps;state(T);turn();bounds();float k=sm(0,5.5f,T);camo=v(0,.02f,6.2f-.7f*k+.55f*sm(TS,TS+1.6f,T));fov=.225f+.030f*sm(TS-.2f,TS+1.4f,T);ap=.045f;fdist=camo.z-.55f;float sh=T>T0?.010f*expf(-(T-T0)*9)+(T>TS-.3f?.012f*expf(-fabsf(T-TS+.1f)*7):0):0;off=v(sh*sinf(T*90),.07f+sh*cosf(T*73),0);mask();row=0;pthread_t th[4];for(int i=0;i<2;i++)pthread_create(&th[i],0,work,0);for(int i=0;i<2;i++)pthread_join(th[i],0);}
  for(int i=0;i<W*H*3;i++)img[i]*=3.f/SPP;fwrite(img,4,W*H*3,stdout);fflush(stdout);}
 return 0;}
