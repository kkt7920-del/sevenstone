// 어둠 → 첫 빛 → 은하 → 행성 (한 번에 좁혀 들어간다)
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <pthread.h>
typedef struct{float x,y,z;}V; static inline V v(float a,float b,float c){V r={a,b,c};return r;} static inline V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);} static inline V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);} static inline V mul(V a,float s){return v(a.x*s,a.y*s,a.z*s);} static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline V nrm(V a){return mul(a,1.f/sqrtf(dot(a,a)+1e-20f));} static inline V cr(V a,V b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static inline float sm(float a,float b,float x){x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x);} static inline float mix(float a,float b,float t){return a+(b-a)*t;} static inline V mx(V a,V b,float t){return add(mul(a,1-t),mul(b,t));}
static inline float h3(int x,int y,int z){unsigned n=x*374761393u+y*668265263u+z*2147483647u*3u+z*1274126177u;n=(n^(n>>13))*1274126177u;n^=n>>16;return (n&0xffffff)*(1.f/16777216.f);}
static float ns(V p){int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);float a=p.x-x,b=p.y-y,c=p.z-z;a=a*a*a*(a*(a*6-15)+10);b=b*b*b*(b*(b*6-15)+10);c=c*c*c*(c*(c*6-15)+10);
 #define L(q,r) mix(mix(h3(x,y+q,z+r),h3(x+1,y+q,z+r),a),0,0)
 return mix(mix(L(0,0),L(1,0),b),mix(L(0,1),L(1,1),b),c);}
static float fbm(V p,int o,float g){float s=0,a=.5f,t=0;for(int i=0;i<o;i++){s+=a*ns(p);t+=a;a*=g;p=v(p.x*2.03f+17.1f,p.y*2.03f-9.7f,p.z*2.03f+4.3f);}return s/t;}
static float ridge(V p,int o){float s=0,a=.5f,t=0;for(int i=0;i<o;i++){float n=1-fabsf(ns(p)*2-1);s+=a*n*n;t+=a;a*=.52f;p=v(p.x*2.1f+3.1f,p.y*2.1f+7.7f,p.z*2.1f-5.3f);}return s/t;}
static int W,H;static float T;static float*img;static V cam,cx,cy,cz;static float fov;static int mode;static int row;static pthread_mutex_t mt=PTHREAD_MUTEX_INITIALIZER;
// 별밭
static V stars(V d,float br){V c=v(0,0,0);for(int l=0;l<4;l++){float S=38*powf(1.9f,l);V p=mul(d,S);int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);for(int i=0;i<8;i++){int a=x+(p.x-x>.5f?(i&1):-(i&1)),b=y+(p.y-y>.5f?((i>>1)&1):-((i>>1)&1)),e=z+(p.z-z>.5f?((i>>2)&1):-((i>>2)&1));float r=h3(a,b,e);if(r<.982f)continue;V q=v(a+h3(b,e,a+7),b+h3(e,a,b+3),e+h3(a,e,b+11));q=nrm(q);V m=sub(d,q);float w=dot(m,m),px=fov*2/H;float sz=px*(.42f+.9f*powf(h3(a+5,b,e),18));float k=expf(-w/(sz*sz));float m_=(.10f+4.5f*powf(h3(a,b+9,e),16))*(l==3?.5f:1);float hu=h3(a,b,e+77);c=add(c,mul(hu<.3f?v(1,.78f,.58f):hu>.7f?v(.66f,.80f,1):v(1,.97f,.93f),k*m_*br));}}return c;}
// 은하: 나선 원반을 뚫고 적분
static V galaxy(V o,V d,float jit,float*tr){V c=v(0,0,0);float t0=0,t1=9;*tr=1;float R=2.2f;float b=dot(o,d),q=dot(o,o)-R*R*1.15f;float D=b*b-q;if(D<0)return c;D=sqrtf(D);t0=-b-D;t1=-b+D;if(t1<0)return c;if(t0<0)t0=0;
 // 얇은 원반 둘레만
 float hh=.34f;if(fabsf(d.y)>1e-4f){float a=(-hh-o.y)/d.y,e=(hh-o.y)/d.y;if(a>e){float z=a;a=e;e=z;}if(a>t0)t0=a;if(e<t1)t1=e;}else if(fabsf(o.y)>hh)return c;if(t1<=t0)return c;int n=52;float dt=(t1-t0)/n;for(int i=0;i<n;i++){float t=t0+(i+jit)*dt;V p=add(o,mul(d,t));float r=sqrtf(p.x*p.x+p.z*p.z);if(r>2.3f)continue;float a=atan2f(p.z,p.x);float th=.045f+.13f*expf(-r*r*9);float h=expf(-p.y*p.y/(2*th*th));if(h<.004f)continue;float sp=cosf(2*(a+2.55f*logf(r+.10f)+T*.05f));float arm=powf(.5f+.5f*sp,2.6f)+.45f*powf(.5f+.5f*cosf(4*(a+2.55f*logf(r+.10f)+T*.05f)+2.2f),4.f)*sm(.5f,1.1f,r);V w=v(p.x*3.2f,p.y*9,p.z*3.2f);float f=fbm(w,5,.55f);float disk=expf(-r*1.55f)*sm(2.25f,1.4f,r);float den=disk*(.05f+2.5f*arm*powf(sm(.30f,.78f,f),1.5f))*h;float core=expf(-(r*r+p.y*p.y*3)*34)*2.0f+expf(-(r*r+p.y*p.y*5)*9)*.22f;
  float dust=disk*h*sm(.50f,.78f,fbm(add(mul(w,1.35f),v(9,3,5)),5,.56f))*powf(.5f+.5f*cosf(2*(a+2.55f*logf(r+.10f)+T*.05f)+.75f),1.6f)*9.f;float hii=arm*sm(.66f,.80f,ns(mul(w,2.2f)))*disk*h*1.6f;
  V e=add(mul(mx(v(1,.80f,.56f),v(.42f,.60f,1.f),sm(.12f,.95f,r)),den*3.0f),add(mul(v(1,.83f,.60f),core*2.4f),mul(v(1,.30f,.44f),hii)));float k=*tr;c=add(c,mul(e,k*dt*2.1f));*tr*=expf(-(dust*1.8f+den*.5f)*dt*2.4f);if(*tr<.02f)break;}return c;}
static V sun={-.80f,.34f,.50f};static float land,atm,cld,SI=1,PI_=0;static V PL;
static float height(V p,int o){float c=fbm(add(mul(p,1.55f),v(4.2f,1.7f,8.3f)),o,.52f);float m=ridge(add(mul(p,4.3f),v(2,5,1)),o-1);return c+.10f*(m-.45f)*sm(.44f,.56f,c);}
static float cloud(V p,int o){float a=.10f*T*.12f;p=v(p.x*cosf(a)-p.z*sinf(a),p.y,p.x*sinf(a)+p.z*cosf(a));V q=mul(p,2.1f);V w=v(fbm(add(q,v(1,2,3)),4,.5f),fbm(add(q,v(7,1,5)),4,.5f),fbm(add(q,v(3,9,2)),4,.5f));float c=fbm(add(mul(v(p.x,p.y*1.7f,p.z),3.1f),mul(w,2.3f)),o,.56f);return sm(.53f,.76f,c);}
static V planet(V o,V d,float px,V bg){float b=dot(o,d),c=dot(o,o),D=b*b-c+1;V col=bg;float ds=c-b*b;/*시선과 중심의 거리^2*/ V S=sun;
 if(D>0&&b<0){float t=-b-sqrtf(D);V p=add(o,mul(d,t)),n=p;float foot=px*t;int oc=(int)(log2f(1/(foot*2.2f+1e-5f)));if(oc<4)oc=4;if(oc>11)oc=11;float h=height(p,oc);float sea=mix(.86f,.505f,land);float e=.0022f+foot*1.2f;V tx=nrm(cr(fabsf(n.y)>.9f?v(1,0,0):v(0,1,0),n)),ty=cr(n,tx);float mu=dot(n,S);float is=sm(sea-.0025f,sea+.0025f,h);V N=n;
  if(is>0){float hx=height(add(p,mul(tx,e)),oc),hy=height(add(p,mul(ty,e)),oc);N=nrm(sub(n,add(mul(tx,(hx-h)/e*.13f),mul(ty,(hy-h)/e*.13f))));}
  float lat=fabsf(p.y),el=(h-sea);float wet=fbm(add(mul(p,3.7f),v(5,8,2)),5,.5f);V g=mx(v(.045f,.085f,.028f),v(.20f,.155f,.085f),sm(.45f,.62f,wet+.10f*(1-lat*2)));g=mx(g,v(.115f,.10f,.085f),sm(.045f,.10f,el));g=mx(g,v(.72f,.76f,.82f),sm(.11f,.15f,el)+sm(.80f,.90f,lat+.12f*(wet-.5f)));g=mx(v(.21f,.18f,.115f),g,sm(0,.008f,el));
  float dep=sm(0,.10f,sea-h);V w=mx(v(.018f,.085f,.115f),v(.004f,.018f,.050f),dep);V hv=nrm(sub(S,d));float sp=powf(fmaxf(0,dot(n,hv)),420)*.55f+powf(fmaxf(0,dot(n,hv)),60)*.03f;float day=sm(-.10f,.22f,mu),li=fmaxf(0,dot(N,S))*1.0f;float warm=1-sm(.0f,.32f,mu);V sc=v(1,1-.42f*warm,1-.68f*warm);V L=mul(sc,li*3.1f*day);
  V s1=v(g.x*(L.x+.02f),g.y*(L.y+.025f),g.z*(L.z+.04f));V s2=add(v(w.x*(fmaxf(mu,0)*3.f*sc.x+.01f),w.y*(fmaxf(mu,0)*3.f*sc.y+.012f),w.z*(fmaxf(mu,0)*3.f*sc.z+.02f)),mul(sc,sp*day));col=mx(s2,s1,is);
  if(cld>0){float C=cloud(p,oc>9?9:oc)*cld;V ps=nrm(add(p,mul(S,.018f)));float shd=cloud(ps,5)*cld;col=mul(col,1-.55f*shd*(1-C)*day);float lit=fmaxf(0,mu)*(1-.45f*sm(.2f,1,cloud(nrm(add(p,mul(S,.012f))),6)*C));V cc=v(sc.x*(lit*2.5f+.012f),sc.y*(lit*2.5f+.015f),sc.z*(lit*2.5f+.024f));col=mx(col,cc,C*.95f);}
  float vz=fmaxf(0,-dot(n,d));float lim=powf(1-vz,3.2f);V ac=mx(v(.70f,.34f,.20f),v(.24f,.50f,1.f),sm(-.04f,.16f,mu));col=mx(col,mul(ac,.95f*sm(-.10f,.40f,mu)),(.10f+.80f*lim)*atm);float aa=sm(1.f,1.f-2.5f*px*sqrtf(c),sqrtf(ds));col=mul(col,SI);if(PI_>0){V q=sub(p,PL);float w=dot(q,q);float C2=cloud(p,6)*cld*.40f;float tx_=.10f+.34f*powf(fbm(add(mul(p,9.f),v(2,6,1)),6,.55f),1.6f)*mix(.45f,1,is)+.10f*C2;V al=v(tx_,tx_,tx_);float f=expf(-w*34)*.55f+expf(-w*300)*2.6f;col=add(col,mul(v(al.x*1.f,al.y*.74f,al.z*.44f),f*PI_*.85f));col=add(col,mul(v(1,.86f,.62f),(expf(-w*9000)*14.f+expf(-w*1100)*.8f)*PI_));}col=mx(bg,col,aa);}
 if((b<0?ds:c)>=.985f){float r=sqrtf(b<0?ds:c)-1;V n=b<0?nrm(sub(o,mul(d,b))):nrm(o);float mu=dot(n,S);float k=expf(-fmaxf(r,0)*62)*.95f+expf(-fmaxf(r,0)*19)*.18f;if(r<0)k*=sm(-.015f,0,r);V ac=mx(v(1.f,.40f,.16f),v(.25f,.53f,1.f),sm(-.05f,.28f,mu));col=add(col,mul(ac,k*1.5f*sm(-.30f,.45f,mu)*atm*SI));if(PI_>0){float vis=0;}}
 return col;}
static V shade(float x,float y,float jit){V d=nrm(add(add(mul(cx,x),mul(cy,y)),cz));float px=2*fov/H;
 if(mode==0){float a=T-1.1f;V c=v(0,0,0);if(a>0){float r=sqrtf(x*x+y*y)/fov;float R=.02f+2.6f*sm(0,1.5f,a)*(.4f+a);float f=expf(-a*1.15f)*(1-sm(1.3f,2.8f,a));c=mul(v(1,.94f,.82f),(.020f/(r*r+.0015f))*sm(0,.12f,a)*f+1.6f*expf(-r*r/(R*R*.30f))*sm(0,.5f,a)*f);float an=atan2f(y,x);float ray=powf(fbm(v(cosf(an)*5,sinf(an)*5,a*.25f),4,.6f),3.f)*5;c=add(c,mul(v(1,.86f,.66f),ray*expf(-r/(R*.6f+.02f))*.9f*f*sm(0,.2f,a)));}
  float g=sm(1.7f,3.6f,T);if(g>0){float tr;V G=galaxy(cam,d,jit,&tr);V s=stars(d,g*.9f);c=add(c,add(mul(G,g),mul(s,.35f+.65f*tr)));}return c;}
 V bg=stars(d,.8f*(.10f+.90f*SI));{V p=mul(d,2.2f);float m=expf(-powf(dot(d,nrm(v(.25f,.9f,.2f))),2)*14);float f=fbm(add(p,v(3,1,4)),5,.55f);bg=add(bg,mul(v(.30f,.34f,.55f),m*f*f*.10f*SI));}
 V c=planet(cam,d,px,bg);return c;}
static float AZ=1.9f,EL=.3f;static int AA;static void*work(void*u){for(;;){pthread_mutex_lock(&mt);int y=row;row+=6;pthread_mutex_unlock(&mt);if(y>=H)return 0;for(int j=y;j<y+6&&j<H;j++)for(int i=0;i<W;i++){V c=v(0,0,0);for(int k=0;k<AA;k++){float a=(k*.7548777f+.5f)-floorf(k*.7548777f+.5f),b=(k*.5698403f+.5f)-floorf(k*.5698403f+.5f);float jj=h3(i,j,k*91+(int)(T*30));V q=shade(((i+a)/W*2-1)*fov*W/H,(1-(j+b)/H*2)*fov,jj);c=add(c,v(fminf(q.x,14),fminf(q.y,14),fminf(q.z,14)));}img[(j*W+i)*3]=c.x/AA;img[(j*W+i)*3+1]=c.y/AA;img[(j*W+i)*3+2]=c.z/AA;}}}
static void look(V o,V t,float roll){cam=o;cz=nrm(sub(t,o));cx=nrm(cr(cz,v(sinf(roll),cosf(roll),0)));cy=cr(cx,cz);}

static V dir(float a,float e){return v(cosf(a)*cosf(e),sinf(e),sinf(a)*cosf(e));}
int main(int c,char**a){W=atoi(a[1]);H=atoi(a[2]);AA=atoi(a[3]);float f0=atof(a[4]),f1=atof(a[5]),st=c>6?atof(a[6]):1;img=malloc(W*H*12);mode=1;fov=.42f;atm=1;cld=.96f;land=1;PL=nrm(dir(1.40f,.10f));
 for(float f=f0;f<f1;f+=st){T=f/30;float k=sm(0,7.6f,T),q=sm(7.2f,12.4f,T);
  float az=mix(.95f,1.30f,k)+.10f*q,el=mix(.24f,.10f,k);float d=mix(3.15f,4.3f,k)-2.0f*q*q;
  V o=mul(dir(az,el),d);V C=nrm(o);V S0=nrm(v(-.80f,.34f,.50f)),S1=nrm(add(mul(C,-1),mul(v(-.30f,.75f,.0f),.16f)));float r=sm(.4f,6.2f,T);
  float w=acosf(dot(S0,S1)),sw=sinf(w);sun=add(mul(S0,sinf((1-r)*w)/sw),mul(S1,sinf(r*w)/sw));SI=1-sm(5.3f,7.3f,T);PI_=sm(8.0f,9.6f,T)*(1+.12f*sinf(T*5.f)*sm(9.f,10.f,T))*(1+.9f*q);
  look(o,mul(PL,.55f*q),-.06f+.06f*k);row=0;pthread_t th[2];for(int i=0;i<2;i++)pthread_create(&th[i],0,work,0);for(int i=0;i<2;i++)pthread_join(th[i],0);fwrite(img,4,W*H*3,stdout);fflush(stdout);}return 0;}
