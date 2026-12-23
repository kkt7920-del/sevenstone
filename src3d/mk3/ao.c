#include <math.h>
#include <stdlib.h>
// 점마다 반구로 빛줄기를 쏘아 가려진 정도를 잰다. 칸 격자로 빨리 찾는다
void ao(const float*T,int nt,const float*P,const float*N,int np,int R,float mx,float gy,float*out){
 float lo[3]={1e9,1e9,1e9},hi[3]={-1e9,-1e9,-1e9}; for(int i=0;i<nt*3;i++)for(int k=0;k<3;k++){float v=T[i*3+k];if(v<lo[k])lo[k]=v;if(v>hi[k])hi[k]=v;}
 int G=40; float cs=0; for(int k=0;k<3;k++){lo[k]-=1e-3;hi[k]+=1e-3;if(hi[k]-lo[k]>cs)cs=hi[k]-lo[k];} cs/=G; int n[3];for(int k=0;k<3;k++)n[k]=(int)((hi[k]-lo[k])/cs)+1; int nc=n[0]*n[1]*n[2];
 int*cnt=calloc(nc+1,4),*lst=0; for(int pass=0;pass<2;pass++){ for(int t=0;t<nt;t++){int a[3],b[3];for(int k=0;k<3;k++){float mi=1e9,ma=-1e9;for(int v=0;v<3;v++){float q=T[t*9+v*3+k];if(q<mi)mi=q;if(q>ma)ma=q;}a[k]=(int)((mi-lo[k])/cs);b[k]=(int)((ma-lo[k])/cs);if(b[k]>=n[k])b[k]=n[k]-1;}
   for(int x=a[0];x<=b[0];x++)for(int y=a[1];y<=b[1];y++)for(int z=a[2];z<=b[2];z++){int c=(x*n[1]+y)*n[2]+z; if(!pass)cnt[c+1]++; else lst[cnt[c]++]=t;}}
   if(!pass){for(int i=0;i<nc;i++)cnt[i+1]+=cnt[i];lst=malloc(4*(cnt[nc]+1));} else {for(int i=nc;i>0;i--)cnt[i]=cnt[i-1];cnt[0]=0;}}
 for(int i=0;i<np;i++){ const float*nn=N+i*3; float o[3]; for(int k=0;k<3;k++)o[k]=P[i*3+k]+nn[k]*2e-3f; float s=0,w=0; float t1[3],t2[3]; float ax=fabsf(nn[0])<.9?1:0,ay=1-ax; t1[0]=ay*nn[2];t1[1]=-ax*nn[2];t1[2]=ax*nn[1]-ay*nn[0]; float l=sqrtf(t1[0]*t1[0]+t1[1]*t1[1]+t1[2]*t1[2]); for(int k=0;k<3;k++)t1[k]/=l; t2[0]=nn[1]*t1[2]-nn[2]*t1[1];t2[1]=nn[2]*t1[0]-nn[0]*t1[2];t2[2]=nn[0]*t1[1]-nn[1]*t1[0];
  for(int r=0;r<R;r++){ float u=(r+.5f)/R,ph=r*2.399963f+i*.7f,sr=sqrtf(u),cz=sqrtf(1-u); float d[3]; for(int k=0;k<3;k++)d[k]=t1[k]*sr*cosf(ph)+t2[k]*sr*sinf(ph)+nn[k]*cz; float best=mx; if(gy>-50&&d[1]<-1e-4){float t=(gy-o[1])/d[1]; if(t>0&&t<best)best=t;}
   int c[3],st[3]; float tm[3],td[3]; int ok=1; for(int k=0;k<3;k++){c[k]=(int)((o[k]-lo[k])/cs); if(o[k]<lo[k]||c[k]<0||c[k]>=n[k])ok=0; if(d[k]>1e-9){st[k]=1;tm[k]=(lo[k]+(c[k]+1)*cs-o[k])/d[k];td[k]=cs/d[k];}else if(d[k]<-1e-9){st[k]=-1;tm[k]=(lo[k]+c[k]*cs-o[k])/d[k];td[k]=-cs/d[k];}else{st[k]=0;tm[k]=1e9;td[k]=1e9;}}
   float t0=0; while(ok&&t0<best){ int ci=(c[0]*n[1]+c[1])*n[2]+c[2]; for(int q=cnt[ci];q<cnt[ci+1];q++){const float*V=T+lst[q]*9; float e1[3],e2[3],p[3],tv[3],qv[3]; for(int k=0;k<3;k++){e1[k]=V[3+k]-V[k];e2[k]=V[6+k]-V[k];tv[k]=o[k]-V[k];} p[0]=d[1]*e2[2]-d[2]*e2[1];p[1]=d[2]*e2[0]-d[0]*e2[2];p[2]=d[0]*e2[1]-d[1]*e2[0]; float de=e1[0]*p[0]+e1[1]*p[1]+e1[2]*p[2]; if(fabsf(de)<1e-12)continue; de=1/de; float uu=(tv[0]*p[0]+tv[1]*p[1]+tv[2]*p[2])*de; if(uu<0||uu>1)continue; qv[0]=tv[1]*e1[2]-tv[2]*e1[1];qv[1]=tv[2]*e1[0]-tv[0]*e1[2];qv[2]=tv[0]*e1[1]-tv[1]*e1[0]; float vv=(d[0]*qv[0]+d[1]*qv[1]+d[2]*qv[2])*de; if(vv<0||uu+vv>1)continue; float t=(e2[0]*qv[0]+e2[1]*qv[1]+e2[2]*qv[2])*de; if(t>1e-4&&t<best)best=t;}
     int k=tm[0]<tm[1]?(tm[0]<tm[2]?0:2):(tm[1]<tm[2]?1:2); t0=tm[k]; tm[k]+=td[k]; c[k]+=st[k]; if(c[k]<0||c[k]>=n[k]||!st[k])break; }
   s+=best>=mx?1:sqrtf(best/mx)*.8f; w+=1; }
  out[i]=s/w; }
 free(cnt);free(lst); }
