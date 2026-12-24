// 드래곤 슬래시용 용: 머리(여러 방향)와 몸통 띠를 광선으로 그린다. 푸른 기운으로 이루어진 반투명한 몸
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <pthread.h>
typedef struct{float x,y,z;}V;
#define F static inline
F V v(float a,float b,float c){V r={a,b,c};return r;} F V ad(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);} F V sb(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);} F V mu(V a,float k){return v(a.x*k,a.y*k,a.z*k);} F float dt(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} F float ln(V a){return sqrtf(dt(a,a));} F V nm(V a){return mu(a,1/(ln(a)+1e-9f));} F V cr(V a,V b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
F float cl(float x,float a,float b){return x<a?a:x>b?b:x;} F float sm(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);} F float mx(float a,float b){return a>b?a:b;} F float mn(float a,float b){return a<b?a:b;}
F float su(float a,float b,float k){float h=mx(k-fabsf(a-b),0)/k;return mn(a,b)-h*h*k*.25f;} F float ss(float a,float b,float k){float h=mx(k-fabsf(-b-a),0)/k;return mx(a,-b)+h*h*k*.25f;}
F float cone(V p,V a,V b,float ra,float rb){V d=sb(b,a),q=sb(p,a);float t=cl(dt(q,d)/dt(d,d),0,1);return ln(sb(q,mu(d,t)))-(ra+(rb-ra)*t);}
F float ell(V p,V c,V r){V q=sb(p,c);V a=v(q.x/r.x,q.y/r.y,q.z/r.z);float k=ln(a);return (k-1)*mn(r.x,mn(r.y,r.z))*(k>1?1:.9f);}
F float hash(float x,float y){float s=sinf(x*127.1f+y*311.7f)*43758.5453f;return s-floorf(s);}
F float n2(float x,float y){float ix=floorf(x),iy=floorf(y),fx=x-ix,fy=y-iy;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);return (hash(ix,iy)*(1-fx)+hash(ix+1,iy)*fx)*(1-fy)+(hash(ix,iy+1)*(1-fx)+hash(ix+1,iy+1)*fx)*fy;}
// 비늘: 지붕 기와처럼 겹친 무늬. 반환 0(골)~1(비늘 가운데)
F float scale(float u,float w){float r=floorf(w),fu=u+.5f*(((int)r)&1),fw=w-r;fu-=floorf(fu);float d=sqrtf((fu-.5f)*(fu-.5f)*1.15f+(fw-.12f)*(fw-.12f)*.62f);return 1-sm(.30f,.60f,d);}
static int MODE; static float PER=1.6f;
static float teeth(V p,float x0,float x1,int n,float y0,float y1,float z0,float z1,float up,float h){float best=9;for(int i=0;i<n;i++){float t=(i+.5f)/n,k=(i==1||i==0&&up<0)?1.55f:.8f+.35f*((i*7)%3)/2;V a=v(x1+(x0-x1)*t,y1+(y0-y1)*t,z1+(z0-z1)*t);V b=ad(a,v(-.012f*k,-.004f,up*h*k));float d=cone(p,a,b,.0145f,.001f);if(d<best)best=d;}return best;}
static float bez(V p,V a,V b,V c,float ra,float rb,int n,float rid){float best=9;V q=a;float r0=ra;for(int i=1;i<=n;i++){float t=(float)i/n,s=1-t;V w=ad(ad(mu(a,s*s),mu(b,2*s*t)),mu(c,t*t));float r1=ra+(rb-ra)*powf(t,.85f);float d=cone(p,q,w,r0*(1+rid*((i&1)?.12f:-.04f)),r1);if(d<best)best=d;q=w;r0=r1;}return best;}
static float head(V p,int*id){V o=p;p.y=fabsf(p.y);*id=0;
 float d=ell(p,v(0,0,.05f),v(.30f,.185f,.175f));
 d=su(d,cone(p,v(.12f,0,.035f),v(.70f,0,-.02f),.150f,.068f),.10f);                       // 주둥이
 d=su(d,cone(p,v(.10f,.085f,.10f),v(.62f,.032f,.035f),.050f,.026f),.05f);                // 콧등 능선
 d=su(d,ell(p,v(.685f,.042f,.030f),v(.050f,.034f,.032f)),.035f);                          // 콧방울
 d=ss(d,ell(p,v(.725f,.050f,.038f),v(.022f,.012f,.013f)),.012f);
 d=su(d,cone(p,v(-.06f,.150f,.170f),v(.31f,.105f,.112f),.052f,.026f),.040f);              // 눈썹뼈
 d=su(d,ell(p,v(.02f,.165f,-.035f),v(.17f,.065f,.085f)),.06f);                            // 뺨
 d=ss(d,ell(p,v(.205f,.158f,.066f),v(.075f,.040f,.034f)),.022f);                          // 눈구멍
 float jaw=cone(p,v(-.06f,.055f,-.135f),v(.55f,.018f,-.285f),.080f,.040f);jaw=su(jaw,ell(p,v(.54f,0,-.290f),v(.075f,.050f,.042f)),.05f);jaw=su(jaw,cone(p,v(-.10f,.12f,-.06f),v(.12f,.10f,-.165f),.070f,.050f),.07f);
 d=mn(d,su(d,jaw,.035f));
 float t=mn(teeth(p,.18f,.665f,8,.105f,.030f,-.075f,-.068f,-1,.060f),teeth(p,.20f,.575f,7,.085f,.030f,-.165f,-.262f,1,.055f)); if(t<d){d=t;*id=2;}
 float h=bez(p,v(-.06f,.115f,.175f),v(-.42f,.17f,.33f),v(-.86f,.30f,.40f),.062f,.006f,16,1);h=mn(h,bez(p,v(-.12f,.165f,.06f),v(-.36f,.30f,.09f),v(-.60f,.42f,.02f),.040f,.004f,10,1));
 h=mn(h,bez(p,v(-.05f,.170f,-.09f),v(-.20f,.27f,-.13f),v(-.36f,.33f,-.24f),.030f,.003f,8,0));h=mn(h,bez(p,v(.05f,.130f,-.175f),v(-.06f,.20f,-.25f),v(-.17f,.23f,-.36f),.024f,.003f,7,0));h=mn(h,bez(p,v(.16f,.095f,.165f),v(.10f,.12f,.24f),v(-.02f,.13f,.285f),.022f,.003f,6,0));
 h=mn(h,bez(p,v(.50f,.0f,-.32f),v(.44f,.0f,-.40f),v(.33f,.0f,-.45f),.020f,.003f,6,0)); if(h<d){d=su(d,h,.02f);*id=1;}
 // 목: 뒤로 갈수록 몸통으로 이어진다
 float nk=cone(p,v(-.12f,0,-.01f),v(-1.15f,0,-.02f),.165f,.205f);d=su(d,nk,.09f);
 for(int i=0;i<6;i++){float x=-.20f-i*.17f;float s=bez(o,v(x,0,.15f+.006f*i),v(x-.08f,0,.29f),v(x-.21f,0,.335f-.01f*i),.030f,.002f,5,0);if(s<d){d=su(d,s,.03f);*id=1;}}
 float e=ln(sb(p,v(.205f,.132f,.066f)))-.030f;if(e<d){d=e;*id=3;}
 return d;}
static float body(V p,int*id){*id=0;p.x=p.x-PER*floorf(p.x/PER);float d=sqrtf(p.y*p.y+p.z*p.z*1.05f)-.205f; float c=PER/8;for(int k=-1;k<=1;k++){float x=(floorf(p.x/c)+k+.5f)*c;float s=bez(p,v(x+.07f,0,.17f),v(x-.02f,0,.31f),v(x-.17f,0,.37f),.034f,.002f,5,0);if(s<d){d=su(d,s,.035f);*id=1;}} return d;}
static float map(V p,int*id){return MODE?body(p,id):head(p,id);}
static V grad(V p){int i;float e=.0016f,d=map(p,&i);return nm(v(map(v(p.x+e,p.y,p.z),&i)-d,map(v(p.x,p.y+e,p.z),&i)-d,map(v(p.x,p.y,p.z+e),&i)-d));}
static int W,H,SS;static float *img;static float yaw,EL,SC,CX,CY;
static void shade(V p,V rd,int id,float*o){V n=grad(p);float ang=atan2f(p.y,p.z),sc=0;
 if(id==0){float r=sqrtf(p.y*p.y+p.z*p.z)+.02f,u,w; if(MODE||p.x<-.05f){u=p.x*10.f;w=ang*22/(2*M_PI)+11;float b=scale(w+0,u*-1.f+100);sc=b;}
  else{u=p.x*17.f;w=ang*r*30.f+40;sc=scale(w,-u+100)*.8f;} 
  // 비늘의 결을 법선에 더한다
  float e=.004f;V px=ad(p,v(e,0,0));float a2=atan2f(p.y+e,p.z);float s1,s2;if(MODE||p.x<-.05f){s1=scale(w,-px.x*10.f+100);s2=scale(a2*22/(2*M_PI)+11,-u+100);}else{s1=scale(w,-px.x*17.f+100)*.8f;s2=scale(a2*r*30.f+40,-u+100)*.8f;}
  float k=.013f*(1-.75f*sm(.30f,.65f,p.x)*(MODE?0:1));n=nm(sb(n,ad(mu(v(1,0,0),cl((s1-sc)/e,-34,34)*k),mu(nm(v(0,p.z,-p.y)),cl((s2-sc)/e,-34,34)*k))));}
 float nv=mx(0,-dt(n,rd));V cam=v(-rd.x,-rd.y,-rd.z),up=v(0,0,1),L1=nm(ad(ad(mu(up,1.1f),mu(cam,.55f)),mu(nm(cr(up,rd)),-.75f))),L2=nm(ad(mu(nm(cr(up,rd)),.9f),mu(up,-.15f)));
 float df=mx(0,dt(n,L1)),bk=mx(0,dt(n,L2)),fr=powf(1-nv,3.1f);V hv=nm(ad(L1,cam));float sp=powf(mx(0,dt(n,hv)),id==1?70:46),ao=1;{int q;float s=0;for(int i=1;i<=5;i++){float h=.022f*i*i*.5f;s+=mx(0,h-map(ad(p,mu(n,h)),&q))/h*powf(.75f,i);}ao=cl(1-s*.85f,0.06f,1);}
 float vein=n2(p.x*6.f,ang*3.f)*.6f+n2(p.x*15.f,ang*7.f)*.4f;vein=sm(.52f,.80f,vein);
 float R,G,B;if(id==3){o[0]=5.5f;o[1]=6.3f;o[2]=6.0f;o[3]=1;return;}
 float t=(.03f+.97f*powf(df,1.25f))*ao;R=.004f+.012f*t+.085f*t*t;G=.014f+.085f*t+.30f*t*t;B=.050f+.26f*t+.52f*t*t;
 if(id==0){float g=(1-sc)*ao;R+=.02f*g;G+=.20f*g*(.10f+1.1f*vein);B+=.34f*g*(.10f+1.1f*vein);} // 비늘 틈에서 새는 빛
 if(id==1){R=R*.8f+.10f*df;G=G*.9f+.12f*df;B=B*.95f+.10f*df;}
 if(id==2){R=.45f+.6f*df;G=.62f+.6f*df;B=.75f+.6f*df;}
 float mouth=MODE?0:sm(.30f,-.02f,ln(sb(v(p.x,p.y*.6f,p.z),v(.20f,0,-.13f))));if(p.z<.02f&&mouth>0){R+=.25f*mouth;G+=.75f*mouth;B+=1.15f*mouth;}
 R+=bk*.05f+fr*(.35f+.45f*ao)*.46f;G+=bk*.20f+fr*(.35f+.45f*ao)*1.05f;B+=bk*.34f+fr*(.35f+.45f*ao)*1.45f; R+=sp*.95f*ao;G+=sp*1.15f*ao;B+=sp*1.25f*ao;
 o[0]=R;o[1]=G;o[2]=B;o[3]=1;}
static void*work(void*a){int t=(int)(size_t)a;float ce=cosf(EL),se=sinf(EL),cy=cosf(yaw),sy=sinf(yaw);V rt=v(-sy,cy,0),fw=v(-cy*ce,-sy*ce,-se);V up=cr(rt,fw);up=mu(up,up.z<0?-1:1);
 for(int j=t;j<H;j+=2)for(int i=0;i<W;i++){float o[4]={0,0,0,0},gl=0;for(int s=0;s<SS*SS;s++){float x=(i+(s%SS+.5f)/SS-W*.5f)/SC+CX,y=(H*.5f-j-(s/SS+.5f)/SS)/SC+CY;V ro=ad(ad(mu(rt,x),mu(up,y)),mu(fw,-2.5f));float T=0,md=9;int id=0,hit=0;for(int k=0;k<150&&T<5;k++){V p=ad(ro,mu(fw,T));float d=map(p,&id);if(d<md)md=d;if(d<.0009f){hit=1;float c[4];shade(p,fw,id,c);float fade=1;if(!MODE)fade=sm(-1.02f,-.62f,p.x);for(int q=0;q<3;q++)o[q]+=c[q]*fade;o[3]+=fade;break;}T+=d*.62f;}
   if(!hit){float g=expf(-md*30.f)*.26f+expf(-md*9.f)*.10f;gl+=g;}}
  int n=SS*SS;float*q=img+(j*W+i)*4;gl/=n;for(int c=0;c<4;c++)q[c]=o[c]/n;float a=q[3];q[0]+=gl*.10f*(1-a);q[1]+=gl*.48f*(1-a);q[2]+=gl*1.0f*(1-a);q[3]=a+gl*.55f*(1-a);}
 return 0;}
int main(int c,char**a){MODE=atoi(a[1]);W=atoi(a[2]);H=atoi(a[3]);SS=atoi(a[4]);yaw=atof(a[5])*M_PI/180;EL=atof(a[6])*M_PI/180;SC=atof(a[7]);CX=atof(a[8]);CY=atof(a[9]);img=calloc(W*H*4,4);pthread_t h[2];for(int i=0;i<2;i++)pthread_create(h+i,0,work,(void*)(size_t)i);for(int i=0;i<2;i++)pthread_join(h[i],0);fwrite(img,4,W*H*4,stdout);return 0;}
