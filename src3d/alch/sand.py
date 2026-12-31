# 연금술사 모래 효과 그림: 직접 계산해 그린 3D 모래 (크레딧 0)
import numpy as np, cv2, math, sys
from numba import njit, prange
C30,S30=math.cos(math.radians(30)),math.sin(math.radians(30))
@njit(cache=True,fastmath=True)
def hsh(i,j,k):
    n=(i*374761393+j*668265263+k*1274126177)&0xffffffff; n=((n^(n>>13))*1274126177)&0xffffffff; return ((n^(n>>16))&0xffff)/65535.0
@njit(cache=True,fastmath=True)
def vn(x,y,z):
    i=math.floor(x);j=math.floor(y);k=math.floor(z); a=x-i;b=y-j;c=z-k; a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c); i=int(i);j=int(j);k=int(k); s=0.0
    for q in range(8):
        u=q&1;v=(q>>1)&1;w=(q>>2)&1; s+=hsh(i+u,j+v,k+w)*(a if u else 1-a)*(b if v else 1-b)*(c if w else 1-c)
    return s
@njit(cache=True,fastmath=True)
def fbm(x,y,z,o):
    s=0.0;a=.5
    for _ in range(o): s+=a*(vn(x,y,z)-.5); x=x*2.03+7.1;y=y*2.01+3.7;z=z*2.02+1.9;a*=.52
    return s
# ---- 가시
@njit(cache=True,fastmath=True)
def sdSp(x,y,z,S):
    best=9.0
    for q in range(S.shape[0]):
        bx,by,tx,ty,tz,r0,sd=S[q]; dx=tx-bx;dy=ty-by;dz=tz+.25; L=math.sqrt(dx*dx+dy*dy+dz*dz); ux=dx/L;uy=dy/L;uz=dz/L
        px=x-bx;py=y-by;pz=z+.25; t=px*ux+py*uy+pz*uz; tt=min(max(t,0.0),L); qx=px-ux*tt;qy=py-uy*tt;qz=pz-uz*tt; d=math.sqrt(qx*qx+qy*qy+qz*qz); f=tt/L; r=r0*(1-f)**.86*(1+.75*fbm(x*3.1+sd,y*3.1+sd,z*.8,3)+.06*math.sin(z*7+sd*4)); d=d-r
        if d<best: best=d
    m=(math.sqrt((x*x+y*y)*.30+(z+.30)**2)-.46)*.8+.12*fbm(x*3,y*3,z*3,3); h=max(.16-abs(best-m),0.0)/.16; best=min(best,m)-h*h*.04
    return best+.085*fbm(x*4.2,y*4.2,z*2.6,4)+.02*fbm(x*17,y*17,z*17,2)
@njit(cache=True,fastmath=True)
def sdBall(x,y,z,ca,sa,cb,sb):
    y1=y*ca-z*sa; z1=y*sa+z*ca; x1=x*cb-z1*sb; z2=x*sb+z1*cb; r=math.sqrt(x*x+y*y+z*z)
    cell=vn(x1*2.6+5,y1*2.6+9,z2*2.6+3); lump=abs(cell-.5)*2
    return r-1+.20*(.45-lump)*.9+.16*fbm(x1*3.4+2,y1*3.4,z2*3.4,4)+.035*fbm(x1*15,y1*15,z2*15,2)
@njit(cache=True,parallel=True,fastmath=True)
def march(W,H,sc,cx,cy,mode,S,ca,sa,cb,sb,wet):
    im=np.zeros((H,W,4),np.float32); lx,ly,lz=-.52,-.42,.74; n=math.sqrt(lx*lx+ly*ly+lz*lz); lx/=n;ly/=n;lz/=n
    def_=0
    for j in prange(H):
        for i in range(W):
            acc=0.0;r=0.0;g=0.0;b=0.0
            for ss in range(4):
                sx=(i+.25+.5*(ss&1)-cx)/sc; sy=(cy-(j+.25+.5*(ss>>1)))/sc
                # 화면(sx,sy) → 광선
                ox=sx; oy=sy*S30-4*C30; oz=sy*C30+4*S30; t=0.0; hit=False
                for _ in range(110):
                    x=ox;y=oy+t*C30;z=oz-t*S30
                    d=sdSp(x,y,z,S) if mode==0 else sdBall(x,y,z,ca,sa,cb,sb)
                    if d<.004: hit=True;break
                    t+=d*.55
                    if t>8: break
                if not hit or (mode==0 and z<-.02): continue
                e=.012
                if mode==0:
                    nx=sdSp(x+e,y,z,S)-sdSp(x-e,y,z,S);ny=sdSp(x,y+e,z,S)-sdSp(x,y-e,z,S);nz=sdSp(x,y,z+e,S)-sdSp(x,y,z-e,S)
                else:
                    nx=sdBall(x+e,y,z,ca,sa,cb,sb)-sdBall(x-e,y,z,ca,sa,cb,sb);ny=sdBall(x,y+e,z,ca,sa,cb,sb)-sdBall(x,y-e,z,ca,sa,cb,sb);nz=sdBall(x,y,z+e,ca,sa,cb,sb)-sdBall(x,y,z-e,ca,sa,cb,sb)
                l=math.sqrt(nx*nx+ny*ny+nz*nz)+1e-9; nx/=l;ny/=l;nz/=l
                sh=1.0; q=.05
                for _ in range(22):
                    d=sdSp(x+lx*q,y+ly*q,z+lz*q,S) if mode==0 else sdBall(x+lx*q,y+ly*q,z+lz*q,ca,sa,cb,sb)
                    sh=min(sh,9*d/q); q+=max(d*.8,.03)
                    if sh<.02 or q>2.2: break
                sh=max(sh,0.0); ao=0.0
                for k in range(1,4):
                    d=sdSp(x+nx*.09*k,y+ny*.09*k,z+nz*.09*k,S) if mode==0 else sdBall(x+nx*.09*k,y+ny*.09*k,z+nz*.09*k,ca,sa,cb,sb); ao+=(.09*k-d)/(1.6**k)
                ao=min(max(1-2.6*ao,0.25),1.0)
                df=max(nx*lx+ny*ly+nz*lz,0.0)*sh; am=(.42+.22*nz)*ao; bo=max(-nz*.4+.12,0)*.35
                if mode==0: st=.5+.5*math.sin(z*19+5*fbm(x*2,y*2,z*2,3)); gr=vn(x*60,y*60,z*60)
                else: st=vn(x*3+7,y*3,z*3); gr=vn(x*60,y*60,z*60)
                v=.80+.16*st+.22*(gr-.5)+.35*fbm(x*6,y*6,z*6,3)
                L=1.25*df+am+bo
                r+=.80*v*L*1.02; g+=.62*v*(1.18*df+am*1.02+bo*.8); b+=.395*v*(1.02*df+am*1.12+bo*.55); acc+=1
            if acc>0: im[j,i,0]=b/acc;im[j,i,1]=g/acc;im[j,i,2]=r/acc;im[j,i,3]=acc/4
    return im
def out(im): c=np.clip(im[...,:3],0,1.6); c=c/(1+.18*c)*1.08; c=np.clip(c,0,1)**(1/1.12); return (np.dstack([c,np.clip(im[...,3:4],0,1)])*255).astype(np.uint8)
def sheet(L,cols): 
    while len(L)%cols: L.append(L[0]*0)
    return np.vstack([np.hstack(L[i:i+cols]) for i in range(0,len(L),cols)])

# ---- 바닥이 움직이는 모래 (높이판): 비스듬히 내려다본 그림
@njit(cache=True,parallel=True,fastmath=True)
def hfield(N,ph,mode,B):
    h=np.zeros((N,N),np.float32); tx=np.zeros((N,N),np.float32); al=np.zeros((N,N),np.float32)
    for j in prange(N):
        for i in range(N):
            x=(i+.5)/N*2-1; y=1-(j+.5)/N*2; r=math.sqrt(x*x+y*y)+1e-6; a=math.atan2(y,x); ed=r+.16*fbm(x*3.2+3,y*3.2,1.5,4)
            if mode==0:
                lr=math.log(r+.03); th=a+2.3*lr+ph; c3=math.cos(3*th);s3=math.sin(3*th); c1=math.cos(6*th+1.3);s1=math.sin(6*th+1.3)
                arm=fbm(c3*1.5+5,s3*1.5+5,lr*2.0,4); fine=fbm(c1*3.2+9,s1*3.2+2,lr*7.5+3,4); dep=1/(1+(r/.33)**2.4)
                h[j,i]=-.74*dep+.07*math.exp(-((r-.80)/.13)**2)+(.17*arm+.075*fine)*min(1.0,r*2.6)*(1-min(1,max(0,(r-.8)/.2))*.6); tx[j,i]=.80+.62*arm+.55*fine-.42*dep*min(1,(.42-min(r,.42))*3.2); al[j,i]=min(1,max(0,(1.0-ed)/.13))
            else:
                v=0.0; w=0.0
                for q in range(B.shape[0]):
                    bx,by,br,b0=B[q]; u=(ph+b0)%1.0; d=math.sqrt((x-bx)**2+(y-by)**2)
                    if u<.7:
                        g=u/.7; R=br*(.35+.65*g); 
                        if d<R: v+=.8*math.sqrt(R*R-d*d)*g
                    else:
                        g=(u-.7)/.3; R=br*(1+1.6*g); v+=.05*(1-g)*math.exp(-((d-R)/.035)**2)-.09*(1-g)*math.exp(-(d/(br*.8))**2)
                    v+=.012*math.sin(d*42-6.28318*ph*2+b0*9)*math.exp(-d*3.4)
                n=fbm(x*3+.25*math.cos(6.28318*ph),y*3+.25*math.sin(6.28318*ph),2.2,5); m=fbm(x*9+.3*math.sin(6.28318*ph),y*9,4.4+.2*math.cos(6.28318*ph),3)
                h[j,i]=v+.16*n+.05*m-.10*math.exp(-(r/.8)**4); tx[j,i]=.60+.42*n+.28*m; al[j,i]=min(1,max(0,(1.0-ed)/.10))
    return h,tx,al
def view(h,tx,al,W,wet=0,grain=1):   # 높이판 → 화면 (가로 W, 세로 W/2 + 여유)
    N=h.shape[0]; k=2/N; gy,gx=np.gradient(h,k); nx,ny=-gx,gy; l=np.sqrt(nx*nx+ny*ny+1); nx,ny,nz=nx/l,ny/l,1/l; L=np.array([-.52,-.42,.74]); L/=np.linalg.norm(L)
    df=np.clip(nx*L[0]+ny*L[1]+nz*L[2],0,1); sh=np.ones_like(h)   # 부드러운 그림자
    for s in range(1,26):
        d=s*N/150; M=np.float32([[1,0,-L[0]/L[2]*0],[0,1,0]]); ox,oy=L[0]*d,-L[1]*d; H=cv2.warpAffine(h,np.float32([[1,0,-ox],[0,1,-oy]]),(N,N),borderMode=cv2.BORDER_REPLICATE); sh=np.minimum(sh,1-np.clip((H-h-d*k*L[2])*9,0,1))
    ao=np.clip(1-3.2*np.clip(cv2.GaussianBlur(h,(0,0),N/28)-h,0,1),.28,1); rng=np.random.default_rng(1); g=1+.16*(rng.random(h.shape)-.5)*grain
    v=np.clip(tx,.15,1.5)*g; lum=1.30*df*sh+.34*ao; col=np.stack([.395*v*(1.05*df*sh+.40*ao),.62*v*(1.22*df*sh+.36*ao),.80*v*lum],-1)
    if wet: hv=np.array([L[0],L[1]-.87,L[2]+.5]); hv/=np.linalg.norm(hv); sp=np.clip(nx*hv[0]+ny*hv[1]+nz*hv[2],0,1)**60*sh; col=col*.80+sp[...,None]*np.array([.42,.52,.58])*wet
    Hh=int(W*.5+W*.26); base=int(W*.13); out_=np.zeros((Hh,W,4),np.float32); yy,xx=np.mgrid[0:N,0:N]; sc=W/N
    # 뒤에서 앞으로 채우기 (화면 세로로 촘촘히)
    sx=np.clip((xx*sc).astype(int),0,W-1); sy=(yy+.5)*sc*.5+base-h*(W/2)*C30
    big=np.zeros((Hh,W,4),np.float32)
    for j in range(N):
        y0=sy[j]; y1=sy[j+1] if j+1<N else y0+1; a=np.floor(np.minimum(y0,y1)).astype(int); b=np.ceil(np.maximum(y0,y1)).astype(int)
        for q in range(int((b-a).max())+1):
            m=(a+q<=b)&(a+q>=0)&(a+q<Hh); big[a[m]+q,sx[j][m],:3]=col[j][m]; big[a[m]+q,sx[j][m],3]=al[j][m]
    return big
# ---- 모래 폭발: 알갱이 수만 개를 날려 그림
@njit(cache=True,fastmath=True)
def burst(M,T,W,H,sd,R0,up,out,cx,cy,sc):
    np.random.seed(sd); P=np.zeros((M,3));V=np.zeros((M,3));S=np.zeros(M);D=np.zeros(M); J=120; A=np.zeros((J,6))
    for q in range(J):
        el=np.random.random(); A[q]=np.array([np.random.random()*6.28318,(.25+.95*np.random.random())*(1-.5*el),(.35+.75*el)*(1.15 if np.random.random()<.25 else .8),.05+.10*np.random.random(),.7+.6*np.random.random(),np.random.random()**.5*R0*.8])
    for i in range(M):
        g=int(np.random.random()*J); an,o,u,w,tn,r=A[g]; f=.30+.70*math.sqrt(np.random.random()); n1=(np.random.random()+np.random.random()-1)*w*2.4; n2=(np.random.random()+np.random.random()-1)*w*2.4; n3=(np.random.random()+np.random.random()-1)*w*2.0
        P[i,0]=r*math.cos(an)+n1*.6; P[i,1]=r*math.sin(an)+n2*.6; V[i,0]=(math.cos(an)*o*out+n1*2.2)*f; V[i,1]=(math.sin(an)*o*out+n2*2.2)*f; V[i,2]=(u*up+n3*2.2)*f; S[i]=np.random.random(); D[i]=tn*(.8+.4*np.random.random())
    F=np.zeros((T,H,W,2),np.float32); dt=1/60
    for t in range(T):
        for _ in range(3):
            for i in range(M):
                k=.35+1.5*S[i]*S[i]
                for q in range(3): V[i,q]-=V[i,q]*k*dt
                V[i,2]-=11.5*dt
                P[i]+=V[i]*dt
        for i in range(M):
            if P[i,2]<=0 and t>1: continue
            x=P[i,0]*sc+cx; y=cy-(P[i,1]*S30+P[i,2]*C30)*sc; ix=int(x);iy=int(y); rr=0 if S[i]<.45 else 1 if S[i]<.985 else 3
            for b in range(-rr,rr+1):
                for a in range(-rr,rr+1):
                    if a*a+b*b>rr*rr+1: continue
                    u=ix+a;w=iy+b
                    if 0<=u<W and 0<=w<H: g=1.0 if rr==0 else (.45 if rr==1 else 1.6); F[t,w,u,0]+=g; F[t,w,u,1]+=g*D[i]*(1.0 if rr<3 else (1.15 if a+b<0 else .62))
    return F
def bshade(F,k):
    d=F[...,0]; tone=F[...,1]/np.maximum(d,1e-3); s=cv2.GaussianBlur(d,(0,0),4); gy,gx=np.gradient(s); lit=np.clip(.92+(gx*.55+gy*.55)*1.8/(1+.25*s),.30,1.55); a=1-np.exp(-d*k); hz=1-np.exp(-cv2.GaussianBlur(d,(0,0),6)*k*.30); A=np.clip(a+hz*.35*(1-a),0,1); v=np.where(d>.05,tone,.9)*lit
    return np.dstack([.395*v,.62*v,.80*v,A]).astype(np.float32)
if __name__=='__main__':
    which=sys.argv[1]; rng=np.random.default_rng(int(sys.argv[2]) if len(sys.argv)>2 else 4); Z=np.zeros((1,7))
    if which=='spike':
        L=[]
        for v in range(5):
            S=[]; n=[3,4,2,4,3][v]
            for k in range(n):
                big=k==0; an=rng.uniform(0,6.28); R=0 if big else rng.uniform(.28,.5); h=rng.uniform(1.9,2.5) if big else rng.uniform(.8,1.45); bx,by=math.cos(an)*R,math.sin(an)*R*.8
                S.append([bx,by,bx*1.7+rng.uniform(-.28,.28),by*1.5+rng.uniform(-.15,.2),h,rng.uniform(.36,.44) if big else rng.uniform(.22,.30),rng.uniform(0,6)])
            L.append(out(march(300,440,150,150,392,0,np.array(S),0,0,0,0,0)))
        cv2.imwrite('fx/spike.png',sheet(L,5))
    if which=='ball':
        L=[]
        for k in range(20): a=k/20*2*math.pi; L.append(out(march(280,280,116,140,140,1,Z,math.cos(a),math.sin(a),math.cos(.35),math.sin(.35),0)))
        cv2.imwrite('fx/ball.png',sheet(L,5))
    if which in('vortex','swamp'):
        L=[]; B=np.array([[rng.uniform(-.62,.62),rng.uniform(-.62,.62),rng.uniform(.07,.16),rng.random()] for _ in range(9)]); n=24 if which=='vortex' else 20
        for k in range(n):
            h,tx,al=hfield(1100,k/n*2*math.pi/3 if which=='vortex' else k/n,0 if which=='vortex' else 1,B); im=view(h,tx,al,880,0 if which=='vortex' else .8); im[...,:3]=np.where(im[...,3:]>0,im[...,:3],0); yy,xx=np.mgrid[0:im.shape[0],0:880]; cy0=int(880*.13)+220; e=((xx-440)/440)**2+((yy-cy0-8)/232)**2; im[...,3]*=np.where(yy>cy0,np.clip((1.02-e)*14,0,1),1); p=im.copy(); p[...,:3]*=p[...,3:]; p=cv2.resize(p,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA); p[...,:3]/=np.maximum(p[...,3:],1e-4); L.append(out(p))
        cv2.imwrite(f'fx/{which}.png',sheet(L,4)); print(L[0].shape)
    if which=='burst':
        F=burst(70000,22,560,520,5,.60,9.4,4.6,280,420,84); L=[out(bshade(F[t],.55)) for t in range(22)]; cv2.imwrite('fx/burst.png',sheet(L,6))
