# 각진 기계 조각을 수식으로 만드는 도구. 좌표: x 왼쪽(+), y 위, z 앞
import numpy as np, math
PAINT,ALT,FRAME,METAL,TRIM,RUB,GLOW,GLASS,HOT=range(9)
def rot(ax=0,ay=0,az=0):
    cx,sx,cy,sy,cz,sz=math.cos(ax),math.sin(ax),math.cos(ay),math.sin(ay),math.cos(az),math.sin(az)
    X=np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]]);Y=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]);Z=np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]]); return Z@Y@X
class Mesh:
    def __init__(s): s.P=[];s.N=[];s.M=[];s.E=[];s.G=[];s.n=0; s.st=[(np.eye(3),np.zeros(3))]; s.g=0
    def mark(s,n,p): R,t=s.st[-1]; s.mk=getattr(s,'mk',{}); s.mk[n]=[round(float(v),4) for v in R@np.array(p,float)+t]
    # 자리 옮기기
    def at(s,p=(0,0,0),r=(0,0,0),k=1.): return _Ctx(s,np.array(p,float),rot(*r)*(np.array(k,float) if np.ndim(k)==0 else np.array(k,float)))
    def tri(s,V,mat,N=None,edge=0.):   # V: (k,3,3)
        V=np.asarray(V,float).reshape(-1,3,3); R,t=s.st[-1]; W=V@R.T+t
        if N is None:
            f=np.cross(W[:,1]-W[:,0],W[:,2]-W[:,0]); l=np.linalg.norm(f,axis=1); ok=l>1e-9; W=W[ok]; f=f[ok]/l[ok][:,None]; n=np.repeat(f[:,None],3,1); mt=mat[ok] if np.ndim(mat) else mat
        else:
            Q=np.linalg.inv(R); n=np.asarray(N,float).reshape(-1,3,3)@Q; n/=np.linalg.norm(n,axis=2,keepdims=True)+1e-12; mt=mat
        if np.linalg.det(R)<0: W=W[:,::-1]; n=n[:,::-1] if N is not None else -n[:,::-1]*1; 
        if np.linalg.det(R)<0 and N is None: f=np.cross(W[:,1]-W[:,0],W[:,2]-W[:,0]); f/=np.linalg.norm(f,axis=1,keepdims=True)+1e-12; n=np.repeat(f[:,None],3,1)
        k=len(W); s.P.append(W); s.N.append(n); s.M.append(np.broadcast_to(np.asarray(mt),(k,)).copy()); s.E.append(np.full(k,edge)); s.G.append(np.full(k,s.g))
    def quad(s,q,mat,edge=0.,N=None):
        q=np.asarray(q,float).reshape(-1,4,3); T=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]); 
        if N is not None: N=np.asarray(N,float).reshape(-1,4,3); N=np.concatenate([N[:,[0,1,2]],N[:,[0,2,3]]])
        s.tri(T,mat,N,edge)
    # 다각형을 두께만큼 뽑고 모서리를 깎는다. pts는 (x,y) 반시계, 두께는 z 방향 ±d/2
    def prism(s,pts,d,mat,b=.008,side=None,taper=1.,back=1):
        p=np.asarray(pts,float); a=np.roll(p,-1,0)-p
        if np.sum(p[:,0]*np.roll(p[:,1],-1)-np.roll(p[:,0],-1)*p[:,1])<0: p=p[::-1]; a=np.roll(p,-1,0)-p
        n=len(p); a/=np.linalg.norm(a,axis=1,keepdims=True)+1e-12; nr=np.c_[a[:,1],-a[:,0]]; pv=np.roll(nr,1,0); bi=nr+pv; bi/=np.maximum(.35,np.sum(bi*nr,1))[:,None]   # 꼭짓점 안쪽으로 밀기
        c0=p.mean(0); inn=p-bi*b; h=d/2; F=(p-c0)*taper+c0; Fi=(inn-c0)*taper+c0
        o3=lambda q,z:np.c_[q,np.full(n,z)]; A,B,C,D=o3(F,h-b),o3(Fi,h),o3(p,-h+b),o3(inn,-h); j=np.roll(np.arange(n),-1)
        side=mat if side is None else side
        s.quad(np.stack([C,C[j],A[j],A],1),side); s.quad(np.stack([A,A[j],B[j],B],1),mat,1.); s.quad(np.stack([D,D[j],C[j],C],1),mat,1.)
        for Q,sg in ((Fi,1),(inn,-1)):
            for t in ears(Q): v=np.c_[Q[list(t)],np.full(3,sg*h)]; s.tri(v if sg>0 else v[::-1],mat)
    def lbox(s,c,sz,mat,t=.86):   # 궤도 판처럼 많이 쓰는 가벼운 상자 (바닥 없음)
        x,y,z=np.array(sz)/2; c=np.array(c,float); B=[(-x,-y,-z),(x,-y,-z),(x,-y,z),(-x,-y,z)]; T=[(a*1.,y,d*t) for a,_,d in B]; q=[[T[3],T[2],T[1],T[0]]]+[[B[(i+1)%4],B[i],T[i],T[(i+1)%4]] for i in range(4)]; s.quad(np.array(q)+c,mat)
    # 깎은 상자. 위쪽 줄임(tx,tz)과 위쪽 밀림(sx,sz)
    def box(s,c,sz,mat,b=.01,tx=1.,tz=1.,shx=0.,shz=0.,r=(0,0,0),bx=1.,bz=1.):
        b=min(b,min(sz)*.42); h=np.array(sz,float)/2
        with s.at(c,r):
            def cr(sx,sy,szz,k):   # k: 어느 축 면에 놓인 꼭짓점인가
                v=np.array([sx*h[0],sy*h[1],szz*h[2]]); i=np.array([sx*b,sy*b,szz*b]); i[k]=0; v=v-i; u=(v[1]/h[1]+1)/2; kx=bx+(tx-bx)*u; kz=bz+(tz-bz)*u; return np.array([v[0]*kx+shx*(u-.5)*2,v[1],v[2]*kz+shz*(u-.5)*2])
            S=(-1,1); fc=[];ed=[];co=[]
            for k in range(3):
                i,j=(k+1)%3,(k+2)%3
                for q in S:
                    v=[]
                    for a_,b_ in ((-1,-1),(1,-1),(1,1),(-1,1)):
                        t=[0,0,0]; t[k]=q; t[i]=a_; t[j]=b_; v.append(cr(*t,k))
                    fc.append(v if q>0 else v[::-1])
                for a_ in S:
                    for b_ in S:   # k축을 따라가는 모서리
                        t0=[0,0,0]; t0[i]=a_; t0[j]=b_; t1=list(t0); t0[k]=-1; t1[k]=1
                        v=[cr(*t0,i),cr(*t1,i),cr(*t1,j),cr(*t0,j)]; ed.append(v if a_*b_<0 else v[::-1])
            for a_ in S:
                for b_ in S:
                    for c_ in S: v=[cr(a_,b_,c_,k) for k in range(3)]; co.append(v if a_*b_*c_>0 else v[::-1])
            s.quad(fc,mat); s.quad(ed,mat,1.); s.tri(co,mat,None,1.)
    # 돌려 깎기: 축은 z, prof=[(r,z,재질)…]
    def lathe(s,prof,n=20,c=(0,0,0),r=(0,0,0),fl=0,a0=0.):
        an=a0+np.arange(n+1)*2*math.pi/n; ca,sa=np.cos(an),np.sin(an)
        with s.at(c,r):
            for (r0,z0,*_),(r1,z1,*m) in zip(prof[:-1],prof[1:]):
                m=m[0] if m else METAL; dl=math.hypot(r1-r0,z1-z0)
                if dl<1e-9: continue
                nr,nz=(z0-z1)/dl*-1,(r0-r1)/dl*1; 
                P=lambda R,z,i:np.stack([R*ca[i],R*sa[i],np.full(len(i),z)],1); i=np.arange(n); j=i+1; q=np.stack([P(r0,z0,i),P(r0,z0,j),P(r1,z1,j),P(r1,z1,i)],1)
                Nn=lambda i:np.stack([nr*ca[i],nr*sa[i],np.full(len(i),nz)],1); N=np.stack([Nn(i),Nn(j),Nn(j),Nn(i)],1); e=1. if dl<.016 and abs(r0-r1)>1e-6 and abs(z0-z1)>1e-6 else 0.
                if fl: s.quad(q,m,e)
                else: s.quad(q,m,e,N)
    def cyl(s,c,r0,l,mat,n=18,r=(0,0,0),b=.006,r1=None,cap=None,fl=0):   # 가운데가 c, 축 z
        r1=r0 if r1 is None else r1; cap=mat if cap is None else cap; h=l/2; b=min(b,l*.4,r0*.5,r1*.5)
        s.lathe([(0,-h),(r0-b,-h,cap),(r0,-h+b,mat),(r1,h-b,mat),(r1-b,h,mat),(0,h,cap)],n,c,r,fl)
    def tube(s,c,ro,ri,l,mat,n=18,r=(0,0,0),b=.006,deep=None,hole=FRAME,end=FRAME):   # 앞(+z)이 뚫린 관
        h=l/2; d=deep or min(l*.6,ri*2.2); s.lathe([(0,-h),(ro-b,-h,mat),(ro,-h+b,mat),(ro,h-b,mat),(ro-b,h,mat),(ri+b*.6,h,mat),(ri,h-b,mat),(ri,h-d,hole),(0,h-d,end)],n,c,r)
    def ball(s,c,r0,mat,n=16,k=(1,1,1)):
        a=np.linspace(-math.pi/2,math.pi/2,9)
        with s.at(c,(0,0,0)):
            R,t=s.st[-1]; s.st.append((R*np.array(k),t)); pr=[(r0*math.cos(q),r0*math.sin(q),mat) for q in a]; an=np.arange(n+1)*2*math.pi/n
            for (r1,z1,_),(r2,z2,_) in zip(pr[:-1],pr[1:]):
                P=lambda R_,z,i:np.stack([R_*np.cos(an[i]),R_*np.sin(an[i]),np.full(len(i),z)],1); i=np.arange(n); j=i+1; q=np.stack([P(r1,z1,i),P(r1,z1,j),P(r2,z2,j),P(r2,z2,i)],1); s.quad(q,mat,0.,q.copy())
            s.st.pop()
    def bolt(s,pts,r=.008,mat=METAL,rr=(0,0,0)):
        for p in pts: s.lathe([(r,0),(r,r*.5,mat),(r*.6,r*.8,mat),(0,r*.8,mat)],6,p,rr)
    # 무한궤도: 옆모습 고리(z,y)를 따라 판을 늘어놓는다. ph는 0~1 한 칸 움직임
    def track(s,loop,x,w,ph=0.,pitch=.045,th=.022,grip=.012,mat=RUB,pad=None):
        L=np.asarray(loop,float); Q=np.r_[L,L[:1]]; seg=np.linalg.norm(np.diff(Q,axis=0),axis=1); T=seg.sum(); n=int(round(T/pitch)); cum=np.r_[0,np.cumsum(seg)]
        def pos(u):
            u=u%T; i=min(len(seg)-1,np.searchsorted(cum,u,side='right')-1); return Q[i]+(Q[i+1]-Q[i])*((u-cum[i])/max(seg[i],1e-9))
        ar=np.sum(L[:,0]*np.roll(L[:,1],-1)-np.roll(L[:,0],-1)*L[:,1])
        for k in range(n):
            u=(k+ph)*T/n; a,b=pos(u-T/n*.5),pos(u+T/n*.5); m=(a+b)/2; d=b-a; l=np.linalg.norm(d); d/=l; nn=np.array([d[1],-d[0]])*(1 if ar>0 else -1)
            R=np.array([[1,0,0],[0,nn[1],d[1]],[0,nn[0],d[0]]]); 
            if np.linalg.det(R)<0: R[:,2]*=-1
            R0,t0=s.st[-1]; s.st.append((R0@R,R0@np.array([x,m[1],m[0]])+t0)); s.lbox((0,0,0),(w,th,l*.90),mat); s.lbox((0,th*.5+grip*.5,0),(w*.94,grip,l*.34),pad if pad is not None else mat,.7); s.st.pop()
    def done(s): return np.concatenate(s.P),np.concatenate(s.N),np.concatenate(s.M),np.concatenate(s.E),np.concatenate(s.G)
class _Ctx:
    def __init__(c,s,p,R): c.s,c.p,c.R=s,p,R
    def __enter__(c): R,t=c.s.st[-1]; c.s.st.append((R@c.R,R@c.p+t)); return c.s
    def __exit__(c,*a): c.s.st.pop()
def ears(p):   # 다각형을 세모로 나누기
    I=list(range(len(p))); o=[]; cr=lambda a,b,c:(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]); g=0
    while len(I)>3 and g<200:
        g+=1; done=0
        for k in range(len(I)):
            a,b,c=I[k-1],I[k],I[(k+1)%len(I)]
            if cr(p[a],p[b],p[c])<=1e-12: continue
            if any(cr(p[a],p[b],p[q])>=-1e-12 and cr(p[b],p[c],p[q])>=-1e-12 and cr(p[c],p[a],p[q])>=-1e-12 for q in I if q not in(a,b,c)): continue
            o.append((a,b,c)); I.pop(k); done=1; break
        if not done: break
    if len(I)==3: o.append(tuple(I))
    return o
def stadium(L,H,r0=None,n=7,top=None):   # 무한궤도 고리: 앞뒤 바퀴 둘레. (z,y) 반시계
    r=H/2 if r0 is None else r0; o=[]; T=L if top is None else top
    for i in range(n): a=-math.pi/2+math.pi*i/(n-1); o.append((L/2-r+r*math.cos(a),r+r*math.sin(a)))
    for i in range(n): a=math.pi/2+math.pi*i/(n-1); o.append((-L/2+r+r*math.cos(a),r+r*math.sin(a)))
    return o
