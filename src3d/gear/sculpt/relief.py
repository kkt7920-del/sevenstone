# 부조 조각기: 앞에서 본 높이 지도로 무기를 새긴다 (그림 = 높이에서 직접 계산한 그늘·닳음·새김). 단위 = 게임 속 무기 좌표, 원점 = 쥐는 곳, +Y = 칼끝
import numpy as np, cv2, math
SS=2; TW,TH=1024,2048; S0=1560.; S=S0*SS; W,HH=TW*SS,TH*SS; X0=-TW/S0/2; Y1=1.105   # 그림 한 장이 덮는 범위
rng=np.random.default_rng(7)
px=lambda x:(x-X0)*S
py=lambda y:(Y1-y)*S
def fbm(h,w,cell,oct=4,ax=1.,seed=1):
    r=np.random.default_rng(seed); o=np.zeros((h,w),np.float32); a=1.; t=0
    for k in range(oct):
        c=max(1.5,cell/2**k); n=r.random((max(2,int(h/(c*ax))+2),max(2,int(w/c)+2)),dtype=np.float32); o+=a*cv2.resize(n,(w,h),interpolation=cv2.INTER_CUBIC); t+=a; a*=.5
    return o/t
def spline(P,n=26,closed=True):
    """(x,y) 부드럽게, (x,y,1) 꺾임"""
    P=[(p[0],p[1],p[2] if len(p)>2 else 0) for p in P]; N=len(P); out=[]
    for i in range(N if closed else N-1):
        a,b=P[i],P[(i+1)%N]; pa=P[(i-1)%N] if closed or i>0 else a; pb=P[(i+2)%N] if closed or i<N-2 else b
        m0=np.zeros(2) if False else (np.array(b[:2])-np.array(pa[:2]))*.5; m1=(np.array(pb[:2])-np.array(a[:2]))*.5
        if a[2]: m0=(np.array(b[:2])-np.array(a[:2]))*.9 if b[2] else (np.array(b[:2])-np.array(a[:2]))*1.0
        if b[2]: m1=(np.array(b[:2])-np.array(a[:2]))*1.0
        t=np.linspace(0,1,n,endpoint=False)[:,None]; out.append((2*t**3-3*t**2+1)*np.array(a[:2])+(t**3-2*t**2+t)*m0+(-2*t**3+3*t**2)*np.array(b[:2])+(t**3-t**2)*m1)
    if not closed: out.append(np.array([P[-1][:2]]))
    return np.concatenate(out)
class Relief:
    def __init__(s): s.H=np.zeros((HH,W),np.float32); s.C=np.zeros((HH,W,3),np.float32); s.M=np.zeros((HH,W),np.uint8); s.E=np.zeros((HH,W),np.float32)
    def roi(s,P,pad=.004):
        x0=int(max(0,px(P[:,0].min()-pad))); x1=int(min(W,px(P[:,0].max()+pad)+1)); y0=int(max(0,py(P[:,1].max()+pad))); y1=int(min(HH,py(P[:,1].min()-pad)+1)); return x0,x1,y0,y1
    def grid(s,r): x0,x1,y0,y1=r; return np.meshgrid((np.arange(x0,x1,dtype=np.float32)+.5)/S+X0, Y1-(np.arange(y0,y1,dtype=np.float32)+.5)/S)
    def put(s,r,m,h,col,glow=0.,force=False):
        x0,x1,y0,y1=r; H=s.H[y0:y1,x0:x1]; k=m&((h>H) if not force else True); H[k]=np.broadcast_to(h,H.shape)[k]; s.C[y0:y1,x0:x1][k]=np.broadcast_to(col,H.shape+(3,))[k]; s.E[y0:y1,x0:x1][k]=np.broadcast_to(np.float32(glow),H.shape)[k]
    def poly(s,P,hole=None,pad=.004):
        """바깥선 → (범위, 안쪽 여부, 가장자리까지 거리, X, Y)"""
        P=spline(P) if isinstance(P,list) else np.asarray(P); hole=[spline(q) if isinstance(q,list) else q for q in hole or []]; r=s.roi(P,pad); x0,x1,y0,y1=r; m=np.zeros((y1-y0,x1-x0),np.uint8); f=lambda Q:(np.stack([px(Q[:,0])-x0-.5,py(Q[:,1])-y0-.5],1)*16).round().astype(np.int32); cv2.fillPoly(m,[f(P)],255,shift=4)
        for q in hole or []: cv2.fillPoly(m,[f(np.asarray(q))],0,shift=4)
        d=cv2.distanceTransform(m,cv2.DIST_L2,5)/S; X,Y=s.grid(r); return r,m>0,d,X,Y
    def tube(s,P,rad,z=0.,n=30,flat=1.):
        """점들을 잇는 둥근 막대 → (범위, 안쪽, 높이, t 길이, u 옆자리 -1..1)"""
        Q=spline(P,n,False); L=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))]; T=L/L[-1]; R=np.array([rad(t) for t in T]) if callable(rad) else np.interp(T,np.linspace(0,1,len(rad)),rad); r=s.roi(Q,R.max()+.003); X,Y=s.grid(r); best=np.full(X.shape,1e9,np.float32); tt=np.zeros_like(X); uu=np.zeros_like(X); rr=np.ones_like(X)
        for i in range(len(Q)-1):
            a,b=Q[i],Q[i+1]; m=max(R[i],R[i+1])*1.05+.001; x0,x1,y0,y1=[int(v) for v in (px(min(a[0],b[0])-m)-r[0],px(max(a[0],b[0])+m)-r[0]+1,py(max(a[1],b[1])+m)-r[2],py(min(a[1],b[1])-m)-r[2]+1)]; x0=max(0,x0); y0=max(0,y0)
            if x1<=x0 or y1<=y0: continue
            sl=(slice(y0,y1),slice(x0,x1)); d=b-a; l2=float(d@d)+1e-12; qx,qy=X[sl]-a[0],Y[sl]-a[1]; k=np.clip((qx*d[0]+qy*d[1])/l2,0,1); ex,ey=qx-k*d[0],qy-k*d[1]; Rk=R[i]+(R[i+1]-R[i])*k; e=np.hypot(ex,ey)/Rk; w=e<best[sl]; best[sl][w]=e[w]; tt[sl][w]=(T[i]+(T[i+1]-T[i])*k)[w]; rr[sl][w]=Rk[w]; uu[sl][w]=(e*np.sign(d[0]*qy-d[1]*qx))[w]
        m=best<1; h=np.sqrt(np.clip(1-best**2,0,1))*rr*flat+z; return r,m,h,tt,uu,X,Y,rr,L[-1]
    def finish(s,relief=1.,ao=1.,light=.30):
        H=s.H; m=(H>0).astype(np.uint8); d=cv2.distanceTransform(m,cv2.DIST_L2,5)/S; H=np.minimum(H,1.7*d+.0004)*m; s.H=H; C=s.C
        n=lambda sg:cv2.GaussianBlur(H,(0,0),sg*SS)
        k1,k2,k3=n(1.6),n(5),n(16); cav=np.clip((k1-H)*420,0,.55)+np.clip((k2-H)*150,0,.5)+np.clip((k3-H)*46,0,.42); wear=np.clip((H-k1)*520,0,.32)+np.clip((H-k2)*110,0,.22); wear*=np.clip(cv2.GaussianBlur(m.astype(np.float32),(0,0),3*SS)*1.6-.5,0,1)
        k=cv2.GaussianBlur(H,(0,0),1.1*SS); gx=cv2.Sobel(k,cv2.CV_32F,1,0,ksize=3)*S/8; gy=cv2.Sobel(k,cv2.CV_32F,0,1,ksize=3)*S/8; nz=1/np.sqrt(1+gx*gx+gy*gy); L=(-gx*-.45-gy*-.62)*nz+nz*.64; sh=1+light*(L-.64)*1.5
        E=s.E[...,None]; gr=(fbm(HH,W,5,2,1,3)-.5)*.10; K=C*(1-cav*ao)[...,None]*sh[...,None]*(1+gr)[...,None]; K=K+(1-K)*(wear*relief)[...,None]*np.clip(K.max(2,keepdims=True)*1.5,.15,.8); K=K*(1-E)+C*E*(1-.25*np.clip(cav,0,1))[...,None]
        K=np.clip(K,0,1); a=m.astype(np.float32); s.K=K
        # 바깥으로 색을 번지게 해 테두리에 배경색이 비치지 않게 한다
        q=cv2.resize(K*a[...,None],(TW,TH),interpolation=cv2.INTER_AREA); w=cv2.resize(a,(TW,TH),interpolation=cv2.INTER_AREA); o=q/np.maximum(w,1e-3)[...,None]; o[w<.02]=0; f=(w>.02).astype(np.float32); acc=o.copy(); 
        for sg in (2,5,12,30): g=cv2.GaussianBlur(f,(0,0),sg); b=cv2.GaussianBlur(o*f[...,None],(0,0),sg)/np.maximum(g,1e-4)[...,None]; z=(acc.max(2)==0)&(g>1e-3); acc[z]=b[z]
        s.tex=(np.clip(acc,0,1)*255).round().astype(np.uint8); s.alpha=w; return s
    def look(s,path,bg=(58,66,78)):
        """빛을 비춰 본 모습 (확인용)"""
        H=cv2.resize(s.H,(TW,TH),interpolation=cv2.INTER_AREA); k=cv2.GaussianBlur(H,(0,0),1.); gx=cv2.Sobel(k,cv2.CV_32F,1,0,ksize=3)*S0/8; gy=cv2.Sobel(k,cv2.CV_32F,0,1,ksize=3)*S0/8; nz=1/np.sqrt(1+gx**2+gy**2); a=s.tex.astype(np.float32)/255; L=np.clip((gx*.5+gy*.6)*nz+nz*.62,0,1.4); sp=np.clip((gx*.33+gy*.4)*nz+nz*.86,0,1)**30
        E=cv2.resize(s.E,(TW,TH),interpolation=cv2.INTER_AREA)[...,None]; c=(a**1.8*(.35+1.3*L)[...,None]+(sp*.45)[...,None]*(1-E))**(1/1.8); c=c*(1-E)+np.clip(a*1.08,0,1)*E; A=s.alpha[...,None]; o=c*A+np.array(bg[::-1],np.float32)/255*(1-A); cv2.imwrite(path,(np.clip(o[...,::-1],0,1)*255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,93])
# ---- 재질: 넓이만큼의 색 ----
def col(*c): return np.array(c,np.float32)
def mixc(a,b,k): return a*(1-k[...,None])+b*k[...,None]
def steel(X,Y,base=(.60,.62,.65),sd=5,br=.16):
    h,w=X.shape; n=fbm(h,w,90,4,1,sd)-.5; st=fbm(h,w,3.2,2,26,sd+1)-.5; c=col(*base)[None,None]*(1+n*.42+st*br*2)[...,None]; return np.clip(c,0,1)
def gold(X,Y,base=(.80,.585,.27),sd=9):
    h,w=X.shape; n=fbm(h,w,60,4,1,sd)-.5; c=col(*base)*(1+n*.5)[...,None]; return np.clip(mixc(c,col(.40,.22,.07),np.clip(n*2.2-.35,0,.6)),0,1)
def dark(X,Y,base=(.165,.155,.165),sd=13):
    h,w=X.shape; n=fbm(h,w,70,5,1,sd)-.5; return np.clip(col(*base)*(1+n*1.1)[...,None],0,1)
def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def scales(X,Y,sz,up=1,sq=1.25):
    """겹친 비늘 (높이 0..1, 비늘마다 다른 값)"""
    best=np.zeros_like(X); idv=np.zeros_like(X); a=sz; b=sz*sq*.5
    j0=np.floor(Y*up/b)
    for dj in (2,1,0,-1,-2):
        j=j0+dj; ox=(np.mod(j,2))*.5; i=np.round(X/a-ox); cx=(i+ox)*a; cy=j*b; dx=(X-cx)/(a*.58); dy=(Y*up-cy)/(b*2.05); r=np.sqrt(dx*dx+np.where(dy>0,dy*dy,dy*dy*1.6)); k=(r<1)
        z=(1-r*r)*.55+.45*np.clip(-dy*.5+.5,0,1)+.0; z=np.where(k,z+(2-dj)*.0,0); new=k&(best==0); best[new]=z[new]; idv[new]=(np.mod(np.sin(i*12.9+j*78.2)*43758.5,1))[new]
    return best,idv
