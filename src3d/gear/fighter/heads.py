# 격투가 짐승 머리 글러브 → g_kg?(오른손) · g_kf?(왼손).  부호 거리장으로 조각 → 삼각형 줄이기 → 면마다 그림 굽기
# 조각 좌표(cm): x = 주먹이 나가는 앞, y = 엄지 쪽 옆, z = 손등 쪽 위
import sys,json,io,os,math,numpy as np,cv2
from PIL import Image
sys.path.insert(0,'/home/claude/deploy3'); sys.path.insert(0,'/home/claude/gear3d/sculpt'); from bundle import write_bin,bin_to_wasm; import mesh
from skimage.measure import marching_cubes
O='/home/claude/gear3d/out/'; A=lambda *v:np.array(v,np.float32); ln=lambda p:np.sqrt((p*p).sum(-1)); C=lambda *c:np.array(c,np.float32)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); mix=lambda a,b,t:a+(b-a)*t[...,None]
def su(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def ss(a,b,k): return -su(-a,b,k)   # a 에서 b 를 파낸다
def ell(p,c,r): q=(p-A(*c))/A(*r); k0=ln(q); k1=ln(q/A(*r)); return k0*(k0-1)/np.maximum(k1,1e-6)
def cap(p,a,b,r0,r1=None): a,b=A(*a),A(*b); d=b-a; t=np.clip(((p-a)@d)/(d@d),0,1); return ln(p-a-t[...,None]*d)-(r0+((r0 if r1 is None else r1)-r0)*t)
def path(p,P,R,k=.12):   # 이어진 뿔
    d=None
    for i in range(len(P)-1): q=cap(p,P[i],P[i+1],R[i],R[i+1]); d=q if d is None else su(d,q,k)
    return d
def rbox(p,c,h,r): q=np.abs(p-A(*c))-A(*h)+r; return ln(np.maximum(q,0))+np.minimum(q.max(-1),0)-r
def tor(p,x,R,r,sq=1.): h=np.hypot(p[...,1],p[...,2]*sq)-R; return np.hypot(h,p[...,0]-x)-r
def noise(p,s,sd):   # 3차원 매끈한 잡음 0..1
    rg=np.random.default_rng(sd); G=rg.random((17,17,17)).astype(np.float32); q=p/s; i=np.floor(q).astype(int); f=q-i; f=f*f*(3-2*f); i&=15; r=0
    for a in (0,1):
        for b in (0,1):
            for c in (0,1): r=r+G[i[...,0]+a,i[...,1]+b,i[...,2]+c]*(f[...,0] if a else 1-f[...,0])*(f[...,1] if b else 1-f[...,1])*(f[...,2] if c else 1-f[...,2])
    return r
fb=lambda p,s,sd:.55*noise(p,s,sd)+.3*noise(p,s*.5,sd+1)+.15*noise(p,s*.25,sd+2)
mir=lambda p:np.stack([p[...,0],np.abs(p[...,1]),p[...,2]],-1)
# ---- 짐승 머리: 부위마다 (거리, 재질 이름). 재질은 가장 가까운 부위를 따른다
def cuff(q,p):   # 손목 테: 나팔처럼 벌어진 두 겹 고리
    x=p[...,0]; h=np.hypot(p[...,1],p[...,2]); R=4.25+.10*np.maximum(0,-3.2-x)**1.5; d=np.maximum(np.abs(h-R)-.34,np.abs(x+4.3)-1.25)-.10; return np.minimum(d,np.minimum(tor(p,-3.1,4.30,.36),tor(p,-5.55,4.62,.34)))
def cat(k):
    def f(p):
        q=mir(p); D={}; big=k=='M'
        b=ell(p,(.3,0,.35),(4.9,5.0,4.7)); b=su(b,ell(q,(1.6,3.5,-.9),(2.9,1.9,2.9)),1.0)   # 두개골 + 볼
        b=su(b,cap(p,(2.6,0,2.9),(6.6,0,1.15),1.45,1.05),1.0)   # 콧대
        b=su(b,ell(q,(6.05,1.25,-.35),(2.0,1.55,1.45)),.55)   # 윗주둥이 두 덩이
        b=su(b,cap(q,(4.70,.80,2.55),(3.0,3.4,3.70),.78,.62),.85)   # 성난 눈썹
        b=su(b,cap(q,(4.2,3.4,.9),(1.4,4.6,1.4),.75,.6),.6)   # 광대
        b=ss(b,ell(q,(4.95,2.05,1.72),(1.05,1.0,.62)),.30)   # 눈구멍
        b=ss(b,ell(p,(6.6,0,-2.45),(3.9,2.35,1.05)),.25)   # 벌린 입
        n=fb(p*A(.55,1,1),.75,3)-.5; b=b-n*.20*sm(6.2,3.0,p[...,0])
        if k in 'LSW':   # 볼 갈기: 뒤로 누운 털 뭉치
            for i in range(5): a=-.95+i*.52; y,z=4.7*math.cos(a),4.7*math.sin(a)+.1; b=su(b,cap(q,(1.2,y*.88,z*.88),(-2.3,y*1.24,z*1.22),1.0,.10),.35)
        D['fur']=b
        jw=su(ell(p,(4.0,0,-3.75),(3.0,2.05,.95)),cap(q,(3.8,1.5,-3.5),(.4,3.4,-2.6),.95,1.2),.6); jw=su(jw,ell(p,(6.3,0,-3.95),(.95,1.15,.75)),.4); D['jaw']=jw-n*.10
        D['mouth']=ell(p,(4.0,0,-2.4),(2.6,2.2,1.2)); D['tong']=ell(p,(5.0,0,-2.95),(1.7,1.0,.36))
        D['nose']=su(ell(q,(7.75,.42,.62),(.55,.62,.48)),ell(p,(7.8,0,.30),(.5,.45,.55)),.2)
        D['eye']=ell(q,(4.55,2.10,1.72),(.95,.86,.62))
        t=cap(q,(7.05,1.28,-1.15),(7.25,1.22,-3.25 if not big else -3.7),.46,.05); t=np.minimum(t,cap(q,(6.65,.98,-3.45),(6.85,1.02,-1.9),.36,.05))
        for i in range(3): t=np.minimum(t,cap(q,(7.45-.02*i*i,.18+.30*i,-1.35),(7.50,.18+.30*i,-1.85),.17,.07))
        for i in range(3): t=np.minimum(t,cap(q,(6.0-.95*i,1.72+.10*i,-1.45),(6.0-.95*i,1.70+.10*i,-2.15),.32,.08)); t=np.minimum(t,cap(q,(5.6-.95*i,1.45+.12*i,-3.3),(5.6-.95*i,1.45+.12*i,-2.7),.28,.08))
        D['ivory']=t
        if k!='M':   # 귀
            e=su(cap(q,(-.7,3.15,3.7),(-1.15,4.15,6.0),1.45,.62 if k!='E' else .20),b,.4); e=ss(np.maximum(e,-(b-.0)),ell(q,(.35,3.75,5.05),(.85,.80,1.30)),.2); D['ear']=e; D['earin']=ell(q,(-.75,3.65,4.85),(.75,.80,1.10))
        if k=='E':   # 자수정 볏: 이마에서 뒤로 자란 수정
            c=None
            for a0,b0,r in (((1.7,0,4.3),(.2,0,8.0),.95),((.2,1.15,4.3),(-1.9,1.75,7.5),.80),((-1.3,0,4.5),(-3.6,0,7.6),.85)): d=cap(q,a0,b0,r,.04); c=d if c is None else np.minimum(c,d)
            for i in range(3): c=np.minimum(c,cap(q,(.8-1.0*i,4.5,-.4+.3*i),(-2.0-1.0*i,6.1-.3*i,.1+.8*i),.62,.04))
            D['cry']=c
        if k=='M':   # 뒤로 휜 뿔 두 쌍과 턱 가시
            h=path(q,[(.9,2.7,4.0),(-.4,4.2,5.9),(-2.4,4.7,7.2),(-4.5,4.1,7.6)],[1.25,1.0,.62,.06]); h=np.minimum(h,path(q,[(.2,4.5,1.2),(-1.8,5.9,1.7),(-4.0,6.2,2.8)],[.92,.62,.06])); s=q[...,0]*1.2-q[...,2]*.9; D['horn']=h-.07*np.sin(s*4.2); D['horn']=np.minimum(D['horn'],cap(p,(6.4,0,-4.4),(6.9,0,-5.9),.48,.04))
        if k in 'LSW':   # 이마 장식판과 보석
            D['gold']=np.minimum(rbox((p-A(3.0,0,4.05))@np.array([[.86,0,.5],[0,1,0],[-.5,0,.86]],np.float32).T,(0,0,0),(1.45,.75,.32),.25),cuff(q,p)); D['gem']=ell(p,(3.05,0,4.30),(.95,.56,.55))
        else: D['gold']=cuff(q,p)
        if k in 'EM': D['gem']=ell(p,(3.0,0,4.02),(.90,.55,.55))
        if k=='S':   # 금빛 갈기 고리
            for i in range(9): a=math.pi*(i/8)-math.pi/2; D['gold']=np.minimum(D['gold'],cap(p,(-1.5,5.0*math.cos(a+math.pi/2),5.0*math.sin(a+math.pi/2)*1.0+.2),(-4.3,6.7*math.cos(a+math.pi/2),6.6*math.sin(a+math.pi/2)+.2),.62,.05))
        return D
    return f
def eagle(p):
    q=mir(p); D={}
    b=ell(p,(.4,0,.45),(5.0,4.65,4.45)); b=su(b,ell(p,(3.0,0,1.2),(2.9,2.9,2.7)),.8); b=su(b,cap(q,(4.9,.75,2.95),(2.0,3.25,3.75),.62,.50),.35); b=ss(b,ell(q,(4.2,2.55,1.75),(1.15,.95,.66)),.25)
    for i in range(6):   # 뒤로 눕는 깃 볏
        a=-.35+i*.36; y,z=4.4*math.cos(a),4.3*math.sin(a)+.4; b=su(b,cap(q,(1.0,y*.86,z*.88),(-3.9,y*1.22,z*1.28),1.0,.08),.22)
    for i in range(3): b=su(b,cap(q,(1.4-1.0*i,.55,4.4),(-2.6-1.0*i,.9+.35*i,7.3-.9*i),.72,.06),.25)
    n=fb(p*A(.45,1,1),.6,3)-.5; D['fur']=b-n*.16*sm(5.2,3.2,p[...,0])
    bk=None
    for P,R in (([(3.6,0,1.35),(6.0,0,1.75),(7.7,0,1.15),(8.55,0,-.35),(8.35,0,-2.1)],[2.05,1.60,1.18,.72,.08]),): bk=path(p*A(1,1.18,1),P,R,.35)
    D['beak']=su(bk,cap(q,(4.0,1.35,-.2),(6.6,.75,-.35),.85,.45),.4); D['beak']=ss(D['beak'],ell(q,(6.2,1.05,1.95),(.42,.30,.22)),.1); D['jaw2']=path(p*A(1,1.05,1.),[(3.4,0,-2.0),(5.6,0,-2.35),(7.0,0,-2.2)],[1.5,.95,.12],.3); D['mouth']=ell(p,(4.0,0,-1.1),(2.7,1.45,.95)); D['tong']=ell(p,(5.4,0,-1.50),(1.5,.48,.26))
    D['eye']=ell(q,(3.85,2.55,1.75),(.95,.72,.60)); D['gold']=cuff(q,p); D['gem']=ell(p,(3.9,0,3.72),(.95,.60,.50)); D['gold']=np.minimum(D['gold'],ell(p,(3.75,0,3.45),(1.35,.92,.52)))
    return D
def glove(p):   # 일반: 손등을 두툼하게 덧댄 가죽 글러브
    q=mir(p); D={}; b=ell(p,(.9,0,0),(4.7,4.55,3.75)); b=su(b,rbox(p,(2.0,-.1,-.2),(2.75,4.0,3.1),1.6),.9)
    for i in range(4): b=su(b,ell(p,(4.0,-2.95+1.95*i,1.0),(1.35,1.12,1.75)),.28)
    b=su(b,path(p,[(-1.2,4.0,-1.0),(1.3,4.6,-1.6),(3.4,3.6,-2.2)],[1.35,1.30,1.10]),.35)   # 엄지
    for y in (-1.95,0,1.95): b=ss(b,cap(p,(3.3,y,2.6),(5.6,y,-1.4),.16),.22)
    D['fur']=b; pd=rbox(p,(-.2,-.1,3.35),(2.0,2.75,.62),.55); D['pad']=pd; D['stud']=np.minimum.reduce([ell(p,(5.35,-2.95+1.95*i,1.15),(.62,.62,.62)) for i in range(4)]+[ell(q,(x,2.0,4.0),(.32,.32,.30)) for x in (-1.6,1.1)])
    x=p[...,0]; h=np.hypot(p[...,1],p[...,2]); w=np.maximum(np.abs(h-4.05)-.42,np.abs(x+4.1)-1.35)-.12; D['wrap']=w+.07*np.sin(x*7.5); D['gold']=rbox(p,(-4.1,.2,4.35),(.62,.95,.30),.15); return D
def plate(k):   # 은색(A)·금색(B) 권갑: 겹쳐진 쇠판이 손등과 손가락을 감싼다
    def f(p):
        q=mir(p); D={}; x,y,z=p[...,0],p[...,1],p[...,2]; b=ell(p,(.6,0,-.1),(4.6,4.35,3.35)); b=su(b,rbox(p,(2.2,-.1,-.3),(2.5,3.75,2.8),1.5),.8); D['fur']=su(b,path(p,[(-1.2,3.8,-1.0),(1.2,4.4,-1.6),(3.2,3.5,-2.3)],[1.3,1.2,1.0]),.3)
        g=None
        for i in range(6):   # 손등을 덮는 겹판: 손목 쪽부터 차례로 겹친다
            c=-3.5+1.42*i; sh=np.abs(ell(p,(.7,0,.05),(5.75,4.86-.05*i,4.0+.09*i)))-.24; w=c+.22*np.abs(y)*(1 if i<4 else .35)-.45; d=np.maximum.reduce([sh,np.abs(x-w)-1.02,-(z-.2+.15*np.abs(y))]); d=d-.05-.10*sm(.72,1.02,x-w); g=d if g is None else np.minimum(g,d)
        for i in range(4):   # 손가락 마디판과 너클 가시
            yy=-2.95+1.95*i; g=np.minimum(g,rbox(p,(4.55,yy,.55),(.78,.86,1.30),.42)); g=np.minimum(g,rbox(p,(4.45,yy,-1.75),(.70,.80,.88),.36)); g=np.minimum(g,cap(p,(5.0,yy,1.15),(6.7 if k=='A' else 7.0,yy,1.30),.74,.07))
        g=np.minimum(g,path(p,[(-.6,4.15,-1.0),(1.2,4.75,-1.5)],[1.28,1.22],.1)); g=np.minimum(g,rbox(p,(2.75,4.2,-2.0),(.95,.85,.95),.6)); D['steel']=g
        h=np.hypot(y,z); R0=4.0+.15*np.maximum(0,-3.0-x)**1.3; cu=np.maximum(np.abs(h-R0)-.26,np.abs(x+4.6)-1.75)-.08; a=np.arctan2(y,z); D['steel']=np.minimum(D['steel'],cu+.05*np.cos(a*12)*sm(-4.0,-5.0,x))
        rim=np.minimum(tor(p,-2.95,4.15,.40),np.hypot(np.hypot(y,z)-(4.0+.15*3.35**1.3),x+6.3)-.34); D['trim']=rim
        if k=='B':
            D['trim']=np.minimum(rim,np.minimum(rbox(p,(.45,0,4.25),(1.6,1.15,.40),.30),cap(q,(-.8,.9,4.35),(-3.4,2.6,5.6),.55,.06))); D['trim']=np.minimum(D['trim'],cap(q,(-1.0,2.7,3.4),(-3.6,4.7,4.2),.50,.06)); D['gem']=ell(p,(.45,0,4.72),(1.05,.70,.55))
        else: D['trim']=np.minimum.reduce([rim]+[ell(q,(-1.9+1.6*i,2.9-.1*i,3.05+.12*i),(.30,.30,.30)) for i in range(3)]); D['trim']=np.minimum(D['trim'],rbox(p,(.4,0,4.15),(1.25,.42,.34),.2))
        return D
    return f
def scl(p,s):   # 용 비늘 (볼록한 정도 0..1)
    a=np.arctan2(p[...,1],p[...,2]); u=a*4.6/s; v=p[...,0]/s; r=np.floor(v); best=np.zeros(p.shape[:-1],np.float32)
    for j in (0,1): rr=r+j; uu=u+.5*np.mod(rr,2); c=np.floor(uu)+.5; d=np.hypot((uu-c)*1.05,(v-rr)*.95); best=np.maximum(best,np.clip(1-d/.62,0,1)*(1 if j==0 else .9))
    return best
def dragon(p):   # 청룡
    q=mir(p); D={}; x,y,z=p[...,0],q[...,1],p[...,2]
    b=ell(p,(.2,0,.3),(4.9,4.7,4.5)); b=su(b,ell(q,(1.6,3.3,-.6),(2.6,1.7,2.6)),.9); b=su(b,rbox(p,(5.4,0,.35),(3.1,1.75,1.15),1.0),1.0)   # 긴 주둥이
    b=su(b,ell(q,(8.0,1.05,1.05),(.95,.85,.85)),.45); b=su(b,cap(q,(5.0,.95,2.0),(2.4,3.3,3.8),.80,.75),.5); b=su(b,cap(q,(7.9,1.55,-.2),(3.2,2.75,-.2),.50,.62),.35)
    for i in range(4): b=su(b,ell(p,(6.7-1.25*i,0,1.75+.42*i),(.62,.42,.62)),.18)
    b=ss(b,ell(q,(4.35,2.45,1.75),(1.05,.90,.62)),.28); b=ss(b,ell(p,(6.9,0,-1.75),(4.3,2.05,.95)),.22); b=ss(b,ell(q,(8.75,1.05,1.15),(.40,.32,.28)),.12)
    sc=scl(p,1.05); D['fur']=b-.17*sc*sm(6.4,4.4,x)*sm(-.2,1.0,b+1.)
    for i in range(7):   # 뒤로 날리는 갈기
        a=-1.15+i*.44; yy,zz=4.4*math.cos(a),4.4*math.sin(a)+.2; e=path(q,[(.4,yy*.9,zz*.9),(-2.3,yy*1.22,zz*1.20+.3),(-4.9,yy*1.36,zz*1.36+(.9 if i%2 else .2))],[1.0,.72,.05],.3); D['mane']=e if i==0 else np.minimum(D['mane'],e)
    j=su(rbox(p,(5.0,0,-3.15),(2.9,1.45,.62),.55),cap(q,(4.2,1.4,-3.0),(.4,3.3,-2.0),.85,1.2),.6); D['jaw']=j; D['mouth']=ell(p,(4.2,0,-1.85),(2.7,1.9,1.15)); D['tong']=path(p,[(3.4,0,-2.35),(6.4,0,-2.25),(8.0,0,-1.75)],[.85,.62,.20],.2)
    D['eye']=ell(q,(3.95,2.50,1.75),(.95,.78,.60))
    t=cap(q,(8.0,1.25,-.75),(8.25,1.22,-2.7),.42,.05); t=np.minimum(t,cap(q,(7.3,.95,-2.7),(7.6,1.0,-1.15),.34,.05))
    for i in range(5): t=np.minimum(t,cap(q,(7.1-.85*i,1.55+.12*i,-.85),(7.1-.85*i,1.52+.12*i,-1.60),.29,.05)); t=np.minimum(t,cap(q,(6.5-.85*i,1.22+.14*i,-2.65),(6.5-.85*i,1.22+.14*i,-2.0),.25,.05))
    D['ivory']=t
    h=path(q,[(1.0,1.9,4.2),(-.7,2.7,6.0),(-3.0,3.2,7.2),(-5.2,3.0,8.3)],[.95,.74,.50,.06]); h=np.minimum(h,path(q,[(-.9,2.75,6.1),(-.6,3.6,7.7)],[.58,.05])); h=np.minimum(h,path(q,[(-2.8,3.15,7.1),(-3.1,4.4,8.3)],[.46,.05])); D['gold']=np.minimum(cuff(q,p),h)
    D['gold']=np.minimum(D['gold'],path(q,[(8.0,1.75,.35),(7.4,3.2,-.1),(5.2,4.6,-.9),(2.2,5.6,-.2)],[.32,.26,.20,.06],.2)); D['mane']=np.minimum(D['mane'],path(p,[(6.6,0,-3.6),(6.2,0,-5.0),(4.9,0,-6.1)],[.80,.55,.05],.3))
    D['gem']=ell(p,(2.5,0,4.55),(1.05,.75,.65)); D['gold']=np.minimum(D['gold'],ell(p,(2.35,0,4.30),(1.5,1.10,.55))); return D
FN={'A':plate('A'),'B':plate('B'),'D':dragon,'N':glove,'R':eagle,'E':cat('E'),'L':cat('L'),'M':cat('M'),'S':cat('S'),'W':cat('W')}
GL={'W':(.10,.62,1.),'A':(.5,.5,.5),'B':(1.,.14,.05),'D':(.05,.85,1.),'R':(.10,.55,1.),'E':(.80,.25,1.),'L':(1.,.55,.04),'M':(1.,.16,.03),'S':(.05,.95,.55),'N':(.5,.5,.5)}
def paint(k,m,p,D):
    q=mir(p); x,y,z=p[...,0],q[...,1],p[...,2]; n=fb(p,1.1,11); hr=fb(p*A(.35,1.6,1.6),.42,21); one=np.ones(x.shape+(3,),np.float32); g=C(*GL[k])
    if m in ('gold','stud'): c={'W':(.80,.83,.90),'D':(.90,.70,.32),'N':(.62,.60,.58),'R':(.80,.83,.88),'E':(.64,.56,.76),'L':(.88,.66,.30),'M':(.30,.25,.26),'S':(.90,.72,.38)}[k]; return one*C(*c)*(.72+.5*n)[...,None]
    if m=='gem': return mix(one*g*.9,one*1.,(sm(.62,.9,n)*.5))
    if m=='cry': return np.clip(one*C(.62,.24,.96)*(.55+.9*n)[...,None]+.35*sm(5.5,8.,z)[...,None],0,1)
    if m=='ivory': return one*C(.93,.89,.80)*(.82+.25*n)[...,None]
    if m=='horn': s=.5+.5*np.sin((x*1.2-z*.9)*4.2); return mix(one*C(.10,.075,.08),one*C(.46,.10,.07),sm(-1.5,-4.4,x)*.9)*(.6+.6*s)[...,None]
    if m=='mouth': return one*C(.16,.025,.03)
    if m=='tong': return one*C(.52,.16,.16)
    if m=='nose': return one*(C(.10,.075,.08) if k not in 'SW' else C(.38,.19,.18))
    if m=='earin': return one*C(.34,.18,.15)*(.7+.6*hr)[...,None] if k!='E' else one*C(.20,.09,.26)
    if m=='eye': r=np.hypot((y-2.35)/.55,(z-1.72)/.55) if k!='R' else np.hypot((x-4.35)/.60,(z-1.75)/.55); c=mix(one*np.clip(g*.6+.42,0,1),one*g,sm(.1,.8,r)); pu=np.abs(y-2.35)/.13 if k!='R' else np.hypot((x-4.40)/.26,(z-1.75)/.26); return c*(sm(.7,1.15,pu)*.95+.05)[...,None]
    if m in ('beak','jaw2'): c=mix(one*C(.86,.62,.24),one*C(.20,.17,.16),sm(7.0,8.6,x)*(m=='beak')); c=mix(c,one*C(.92,.76,.42),sm(4.4,3.6,x)); return c*(.75+.45*n)[...,None]
    if m=='wrap': return one*C(.72,.69,.62)*(.62+.38*(.5-.5*np.sin(x*7.5))+.2*(n-.5))[...,None]
    if m=='pad': e=np.maximum(np.abs(x+.2)/2.0,np.abs(p[...,1]+.1)/2.75); s=(np.abs(e-.80)<.022)&(np.mod((x+p[...,1])*2.2,1)<.62); return np.where(s[...,None],one*C(.70,.62,.48),one*C(.20,.105,.065)*(.75+.5*n)[...,None])
    if m in ('steel','trim'):
        c={'A':((.80,.82,.86),(.50,.53,.60)),'B':((.93,.70,.32),(.98,.84,.52))}[k][m=='trim']; sc_=sm(.62,.70,fb(p*A(.25,2.6,2.6),.5,61))*.16; en=np.zeros(x.shape,np.float32)
        if m=='steel' and k=='B': a=np.arctan2(y,z); en=sm(.10,.04,np.abs(np.sin(a*6+1.2*np.sin(x*2.0))))*sm(1.,1.6,z)*.45*(x<3.4)
        if m=='steel' and k=='A': en=sm(.07,.02,np.abs(np.mod(x*.645+.2*y,1)-.5)-.40)*.0
        return one*C(*c)*((.70+.5*n)*(1-en)-sc_)[...,None]
    if m=='mane': return mix(one*C(.10,.30,.78),one*C(.62,.86,.98),sm(-1.0,-4.6,x))*(.62+.7*hr)[...,None]
    if k in 'AB': return one*C(*((.17,.17,.20) if k=='A' else (.26,.085,.06)))*(.6+.55*n+.3*(hr-.5))[...,None]
    if k=='D':
        w=sm(-.9,-2.0,z)*sm(-2.,0.,x)*(m=='fur')+(m=='jaw')*sm(-2.7,-3.2,z); sc=scl(p,1.05); c=mix(one*C(.045,.20,.52),one*C(.16,.52,.88),sm(.10,.75,sc)); c=np.where((x>6.0)[...,None],mix(c,one*C(.10,.36,.72)*(.7+.5*n)[...,None],sm(6.0,6.8,x)),c); c=mix(c,one*C(.80,.86,.80)*(.72+.4*hr)[...,None],np.clip(w,0,1)); return c*(.80+.35*n)[...,None]
    # 털·가죽 (fur, jaw, ear)
    if k=='N': return one*C(.36,.175,.095)*(.62+.55*n+.35*(hr-.5))[...,None]
    fu={'R':(.075,.20,.50),'E':(.105,.085,.130),'L':(.94,.55,.20),'M':(.105,.080,.088),'S':(1.,.935,.745),'W':(1.,.955,.80)}[k]; c=one*C(*fu)*((.66+.62*hr) if k not in 'SW' else (.84+.30*hr))[...,None]
    if k=='R': c=mix(c,one*C(.86,.90,.96)*(.7+.5*hr)[...,None],np.clip(sm(1.6,3.4,x+.5*z*0+.25*np.sin(y*3))*(1-sm(2.9,3.6,z))+sm(-2.4,-3.8,x)*.8,0,1)); c=mix(c,one*C(.05,.06,.10),sm(.55,.15,np.abs(z-1.72+.20*(x-4)))*sm(1.8,2.2,y)*sm(1.0,2.0,x))
    if k in 'LEW':
        w=np.clip(sm(5.3,6.1,x)*sm(1.35,.5,z)+sm(-1.4,-2.3,z)*sm(-2.,0.,x)+sm(1.15,.6,np.hypot((x-4.7)/1.4,(z-3.35)/.8))*sm(1.2,1.7,y)+sm(1.2,.8,np.hypot((y-3.9)/1.2,(z+.4)/1.3))*sm(1.,2.4,x)*.9,0,1); c=mix(c,one*(C(1.,.92,.76) if k in 'LW' else C(.46,.40,.56))*(.80+.36*hr)[...,None],w*(1 if k in 'LW' else .75))
        u=x*1.05+.55*np.cos(y*1.2)+1.1*(fb(p,1.6,31)-.5); top=sm(1.8,3.0,z)*sm(5.4,4.4,x)*sm(.30,.62,np.abs(np.sin(u*1.75)))*sm(.25,.8,y+.4*np.abs(np.sin(u))); st=(np.abs(np.sin(u*1.75))<(.40 if k in 'LW' else .32)*sm(6.,1.5,x)+.05)&(z>1.9)&(x<5.0)&(y>.18+.12*np.sin(x*3)); a=np.arctan2(z-1.0,y-1.0)+.35*(fb(p,1.5,33)-.5)+.12*x; s2=(np.abs(np.sin(a*5.2))<.34*sm(1.8,4.2,y))&(y>2.1)&(x<4.4)&(z<=2.3); s3=(np.abs(np.sin(x*2.1+z*.8+2*(fb(p,1.7,35)-.5)))<.30)&(x<-.5); s=cv2.GaussianBlur((st|s2|s3).astype(np.float32),(0,0),.8) if x.ndim==2 else (st|s2|s3).astype(np.float32); c=mix(c,one*(C(.115,.055,.03) if k=='L' else C(.075,.075,.10) if k=='W' else C(.74,.62,.90)*(.85+.4*hr)[...,None]),s*(.96 if k=='L' else 1.))
        dots=(np.mod(y*2.6,1)<.35)&(np.abs(np.mod(z*2.4,1)-.5)<.17)&(x>6.2)&(z<.45)&(z>-1.1)&(y>.7); c=np.where(dots[...,None],one*C(.10,.07,.06),c)
    if k=='M': v=np.abs(fb(p,1.8,51)-.5); hot=sm(.030,.008,v)*sm(6.6,5.0,x); c=mix(c,one*C(1.,.30,.05),hot); c=mix(c,one*C(.42,.03,.02),sm(.075,.030,v)*(1-hot)*.7)
    if k=='S': c=mix(c,one*C(.88,.70,.38)*(.7+.5*hr)[...,None],np.clip(sm(-.6,-2.2,x)*.9+sm(4.9,5.3,np.hypot(y,z-.1))*.7,0,1)); c=mix(c,one*C(.80,.70,.56),sm(5.8,6.6,x)*sm(.9,.3,z)*.35)
    if m=='ear': c=c*(.65 if k!='S' else .92)
    return c
def build(k,tris=3000,st=.17,TX=1024):
    f=FN[k]; xs=np.arange(-6.6,9.4,st,np.float32); ys=np.arange(-7.6,7.7,st,np.float32); zs=np.arange(-6.8,9.0,st,np.float32); V=np.empty((len(xs),len(ys),len(zs)),np.float32); Y,Z=np.meshgrid(ys,zs,indexing='ij')
    def tot(p,D=None):
        D=D or f(p); hole=np.maximum(np.hypot(p[...,1],p[...,2])-3.15,p[...,0]+1.2); return np.maximum(np.minimum.reduce(list(D.values())),-hole)
    for i,x in enumerate(xs): V[i]=tot(np.stack([np.full_like(Y,x),Y,Z],-1))
    P,F,_,_=marching_cubes(V,0,spacing=(st,)*3); P=(P+[xs[0],ys[0],zs[0]]).astype(np.float32)
    def grad(p,e=.06): return np.stack([tot(p+A(e,0,0))-tot(p-A(e,0,0)),tot(p+A(0,e,0))-tot(p-A(0,e,0)),tot(p+A(0,0,e))-tot(p-A(0,0,e))],-1)
    nz=lambda n:n/np.maximum(ln(n),1e-6)[...,None]
    N=nz(grad(P)); t=P[F]; fn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); 
    if (fn*N[F[:,0]]).sum()<0: F=F[:,::-1]
    P,N,_,I=mesh.simp('hd'+k,P.astype(np.float32),N.astype(np.float32),P,F.astype(np.uint32),tris); I=I.astype(int); N=nz(grad(P,.10)).astype(np.float32)
    # 면마다 제 칸에 그림을 굽는다 (두 면이 한 칸)
    nf=len(I); side=math.ceil(math.sqrt(nf/2)); c=TX/side; tex=np.zeros((TX,TX,3),np.float32); VP=[];VN=[];UV=[]; yy,xx=np.mgrid[0:TX,0:TX].astype(np.float32); ci=np.minimum((xx/c).astype(int),side-1); cj=np.minimum((yy/c).astype(int),side-1); a=(xx+.5-ci*c)/c; b=(yy+.5-cj*c)/c; low=a+b>1; fi=(cj*side+ci)*2+low; ok=fi<nf; m=1.6/c
    # 위 삼각형 (m,m)(1-2m..,m)(m,1-2m) / 아래는 반대
    s=1-3.6*m; ua=np.where(low,(1-m-a)/s,(a-m)/s); ub=np.where(low,(1-m-b)/s,(b-m)/s); ua=np.clip(ua,-.12,1.12); ub=np.clip(ub,-.12,1.12); T=I[np.minimum(fi,nf-1)]; pt=P[T[...,0]]*(1-ua-ub)[...,None]+P[T[...,1]]*ua[...,None]+P[T[...,2]]*ub[...,None]
    q=np.arange(nf); cx=(q//2)%side; cy=(q//2)//side; lo=q%2; 
    for j,(u,v) in enumerate(((0,0),(1,0),(0,1))): uu=np.where(lo,1-m-u*s,m+u*s); vv=np.where(lo,1-m-v*s,m+v*s); UV.append(np.stack([(cx+uu)*c/TX,(cy+vv)*c/TX],1))
    for r in range(0,TX,64):
        p=pt[r:r+64]; D=f(p); d0=tot(p,D); g=nz(grad(p,.05)); p=p-g*np.clip(d0,-.3,.3)[...,None]; D=f(p); ks=list(D); L=np.stack([D[x] for x in ks],-1); w=L.argmin(-1); col=np.zeros(p.shape,np.float32)
        for i,x in enumerate(ks):
            if (w==i).any(): col=np.where((w==i)[...,None],paint(k,x,p,D),col)
        ao=np.ones(p.shape[:2],np.float32)
        for h,wt in ((.35,.9),(.8,.55),(1.6,.30)): ao-=wt*np.clip(h-tot(p+g*h),0,None)/h*.62
        lit=np.isin(w,[i for i,x in enumerate(ks) if x in ('eye','gem')]); ao=np.where(lit,np.maximum(ao,.85),np.clip(ao,.16,1)); ao=np.where(np.isin(w,[ks.index('fur')]),.55+.45*ao,ao) if k in 'SW' else ao; L2=np.sort(L,-1); seam=1-.45*sm(.10,.0,L2[...,1]-L2[...,0])*(~lit)
        tex[r:r+64]=np.clip(col*(ao*seam)[...,None],0,1)
    tex[~ok]=.2; VP=P[I].transpose(1,0,2).reshape(-1,3); VN=N[I].transpose(1,0,2).reshape(-1,3); UV=np.concatenate(UV); J=np.stack([q,q+nf,q+2*nf],1)
    b=io.BytesIO(); Image.fromarray((tex*255).astype(np.uint8)).save(b,'WEBP',quality=88); web=b.getvalue()
    for sd in 'RL':   # 손 좌표로: x 앞 · y 엄지 · z 는 손등(오른손 +, 왼손 -)
        zz=1. if sd=='R' else -1.; off=np.array([.0085,-.001,-.0015 if sd=='R' else -.0055]); S=np.array([1,1,zz]); r_=math.radians(ROLL if k not in 'NAB' else 12); Rx=np.array([[1,0,0],[0,math.cos(r_),math.sin(r_)],[0,-math.sin(r_),math.cos(r_)]]); W=VP@Rx.T*S*.01*SC+off; M=VN@Rx.T*S; JJ=J if zz>0 else J[:,::-1]; kq=float(np.abs(W).max()); n=len(W); pos=np.zeros((n,4),'<i2'); pos[:,:3]=np.round(W/kq*32767); nor=np.zeros((n,4),'i1'); nor[:,:3]=np.round(M*127); nm=('kg' if sd=='R' else 'kf')+k
        write_bin(O+'t.bin',{'pos':pos.tobytes(),'nor':nor.tobytes(),'uv':np.round(np.clip(UV,0,1)*65535).astype('<u2').tobytes(),'idx':JJ.astype('<u2').tobytes(),'webp':web,'man':json.dumps({'n':n,'q':kq,'ranges':[[0,int(JJ.size)]]}).encode()}); bin_to_wasm(O+'t.bin',O+f'g_{nm}.wasm'); os.remove(O+'t.bin')
    print(k,n,'점',nf,'면',os.path.getsize(O+f'g_kg{k}.wasm')//1024,'K',flush=True)
SC=1.0; ROLL=30
if __name__=='__main__':
    for k in sys.argv[1:] or 'NRELMS': build(k)
