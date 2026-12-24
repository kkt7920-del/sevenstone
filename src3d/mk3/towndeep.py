# 지하 던전에서 나온 장비에 덧붙는 것: 장마다 다르다
from town import *
from townbuild import packt
from export import save
def shard(m,c,L,w,d,mat=GLOW,n=5):   # 수정 한 자루
    d=np.array(d,float); d/=np.linalg.norm(d); ax=math.acos(max(-1,min(1,d[1]))); ay=math.atan2(d[0],d[2])
    with m.at(c,(0,ay,0)):
        with m.at((0,0,0),(ax,0,0)): m.lathe([(0,-.12*L),(w*.75,0,mat),(w,L*.55,mat),(0,L,mat)],n,(0,0,0),(-pi/2,0,0),1)
def cluster(m,c,L,w,d,n,seed=1,mat=GLOW,sp=.7):
    g=np.random.RandomState(seed); d=np.array(d,float); d/=np.linalg.norm(d)
    for i in range(n): e=d+sp*(g.rand(3)-.5)*2*(i>0); shard(m,tuple(np.array(c)+w*1.2*(g.rand(3)-.5)*(i>0)),L*(1 if i==0 else .45+.4*g.rand()),w*(1 if i==0 else .6+.3*g.rand()),e,mat)
def chain(m,P,r,mat=METAL):
    P=np.array(P,float); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; n=max(2,int(d[-1]/(r*2.3)))
    for i in range(n):
        s=(i+.5)/n*d[-1]; j=min(len(P)-2,np.searchsorted(d,s,side='right')-1); t=(P[j+1]-P[j])/(d[j+1]-d[j]+1e-9); c=P[j]+t*(s-d[j]); up=np.array([0,1,0]) if abs(t[1])<.8 else np.array([0,0,1.]); a=np.cross(up,t); a/=np.linalg.norm(a); b=np.cross(t,a); u=a if i%2 else b
        cord(m,[c+t*r*1.5*math.cos(q)+u*r*.85*math.sin(q) for q in np.arange(8)*pi/4],r*.32,mat,4,True)
def root(m,P,r,seed=1):
    P=np.array(P,float); n=len(P); K=[(P[i],r*(1-.75*i/(n-1))) for i in range(n)]
    for (a,ra),(b,rb) in zip(K[:-1],K[1:]): cord(m,[a,(a+b)/2,b],(ra+rb)/2,RUB,6)
    spike(m,tuple(P[-1]),r*.28,r*2.2,P[-1]-P[-2],RUB,5)
def bone(m,a,b,r,mat=METAL): a,b=np.array(a,float),np.array(b,float); cord(m,[a,(a+b)/2,b],r,mat,6); [m.ball(tuple(p),r*1.55,mat,7) for p in (a,b)]
def deep(t,k):
    m=Mesh(); arc=lambda r,y,a0,a1,n,kz=1.0:[(r*math.cos(a),y,r*kz*math.sin(a)) for a in np.linspace(a0,a1,n)]
    if t=='H':
        if k=='h': [root(m,[(s*.70,.85,.30),(s*1.05,1.25,.15),(s*1.10,1.70,-.10),(s*1.55,2.05,-.05)],.13) for s in (1,-1)]; [root(m,[(s*1.02,1.35,.12),(s*1.50,1.50,.35),(s*1.75,1.40,.55)],.08) for s in (1,-1)]; skull(m,(0,.62,1.30),.26,(.1,0,0),0)
        if k=='p': skull(m,(1.25,.55,.35),.50,(0,.9,-.1),0); root(m,[(-.2,1.1,-.9),(.7,1.35,-.5),(1.2,1.25,.0),(1.5,1.55,-.5)],.14); root(m,[(.2,1.05,1.0),(.9,1.15,.9),(1.35,.4,.95)],.11)
        if k=='c': [cord(m,[(s*(.10+.95*math.sin(q)),.42-.30*i+.10*math.cos(q),1.30*math.cos(q*.86)+.02) for q in np.linspace(.05,1.25,7)],.075,METAL,6) for s in (1,-1) for i in range(4)]; cord(m,[(0,.62,1.30),(0,.0,1.38),(0,-.62,1.30)],.10,METAL,6)
        if k=='w': [bone(m,(1.36*math.cos(a),-.12,1.40*math.sin(a)),(1.52*math.cos(a+.08),-.72,1.58*math.sin(a+.08)),.055) for a in np.arange(7)*2*pi/7+.4]; root(m,arc(1.32,-.05,0,3.0,9,1.04),.09)
        if k=='g': root(m,[(1.62*math.cos(q*5),-.12-.72*q,1.62*math.sin(q*5)) for q in np.linspace(0,1,14)],.17); [spike(m,(1.5,-.2-.25*i,.3),.18,.75,(1,.5,.2),METAL,5) for i in range(2)]
        if k=='f': root(m,[(1.58*math.cos(q*6+1),-.18-.72*q,1.62*math.sin(q*6+1)) for q in np.linspace(0,1,15)],.17)
        if k=='b': [root(m,[(s*.15,.55,-.12),(s*.70,.95,-.35),(s*1.15,1.45,-.40),(s*1.35,2.0,-.25)],.13) for s in (1,-1)]; [cord(m,[(0,.7-.32*i,-.30),(s*.45,.62-.32*i,-.26),(s*.70,.45-.32*i,-.10)],.06,METAL,5) for s in (1,-1) for i in range(4)]
    if t=='A':
        if k=='h': [spike(m,(s*.80,.80,.10),.30,2.3,(s*.9,.75,-.35),METAL,9,-1.9) for s in (1,-1)]; shard(m,(0,.60,1.32),.62,.14,(0,1,.25))
        if k=='p': cluster(m,(.75,.95,0),1.35,.24,(.55,1,0),6,2); [spike(m,(1.35,.1,q),.17,.8,(1,.25,q*.4),METAL,6) for q in (-.6,.6)]
        if k=='c': shard(m,(0,.0,1.30),.60,.20,(0,1,.15)); shard(m,(0,.10,1.30),.62,.20,(0,-1,.15)); [cord(m,[(s*.12,.12,1.36),(s*.45,.35+.1*i,1.28),(s*.80,.20+.28*i,1.02)],.035,GLOW,5) for s in (1,-1) for i in (-1,0,1)]
        if k=='w': [shard(m,(1.42*math.cos(a),-.55,1.46*math.sin(a)),.55,.11,(.15*math.cos(a),-1,.15*math.sin(a))) for a in np.arange(8)*pi/4+.2]
        if k=='g': 
            with m.at((0,0,0),(0,0,0),(1,.27,1)): cluster(m,(1.45,-1.6,0),2.0,.34,(1,.7,0),4,5)
        if k=='f': 
            with m.at((0,0,0),(0,0,0),(1,.24,1)): cluster(m,(0,.2,1.55),1.7,.32,(0,1,.8),4,7)
        if k=='b': [shard(m,(s*(.18+.30*i),.62-.18*i,-.18),1.5-.25*i,.13,(s*(.45+.35*i),1,-.35)) for s in (1,-1) for i in range(3)]
    if t=='C':
        if k=='h': [cord(m,[(s*(.10+.30*i),.45,1.30-.10*i-.05*i*i),(s*(.12+.32*i),-.10,1.42-.12*i-.05*i*i),(s*(.10+.28*i),-.80,1.18-.10*i-.05*i*i)],.055,METAL,5) for s in (1,-1) for i in range(3)]; [cord(m,arc(1.24,y,.55,2.59,12,1.12),.06,METAL,5) for y in (.10,-.42)]; [spike(m,(s*1.12,.35,.1),.16,.75,(s,.5,0),METAL,7) for s in (1,-1)]
        if k=='p': [spike(m,(.95*math.cos(a)+.2,1.05,.95*math.sin(a)),.22,1.25,(.7*math.cos(a)+.4,1,.8*math.sin(a)),METAL,8) for a in (-1.0,0,1.0)]; chain(m,[(-.4,1.2,.9),(.5,.9,1.35),(1.3,.0,1.0),(1.45,-.7,.4)],.13)
        if k=='c': [chain(m,[(s*.85,.80,.75),(s*.35,.30,1.34),(-s*.30,-.30,1.36),(-s*.85,-.80,.95)],.12) for s in (1,-1)]; m.lathe([(0,.10,METAL),(.24,.08,METAL),(.28,0,TRIM)],8,(0,.02,1.36)); gem(m,(0,.02,1.46),.12,(0,0,1),GLOW,TRIM)
        if k=='w': chain(m,arc(1.42,-.25,0,2*pi,26,1.05),.11); [chain(m,[(1.40*math.cos(a),-.3,1.44*math.sin(a)),(1.52*math.cos(a),-.95,1.58*math.sin(a))],.10) for a in (.7,2.5,4.4)]; m.ball((1.55*math.cos(.7),-1.15,1.62*math.sin(.7)),.20,METAL,9)
        if k=='g': 
            patch(m,cylp(1.85,1.85,-pi,pi,-.64,-.86),14,1,.18,METAL); 
            with m.at((0,0,0),(0,0,0),(1,.27,1)): chain(m,[(1.9,-2.8,0),(2.3,-3.8,.3),(2.2,-5.0,.2)],.26); [spike(m,(1.9*math.cos(a),-2.8,1.9*math.sin(a)),.24,.9,(math.cos(a),0,math.sin(a)),METAL,6) for a in (-.8,.8)]
        if k=='f': 
            patch(m,cylp(1.75,1.75,-pi,pi,-.70,-.90,(1.05,1.12)),14,1,.18,METAL)
            with m.at((0,0,0),(0,0,0),(1,.24,1)): chain(m,[(1.8,-3.4,.2),(2.3,-4.2,.0),(2.4,-4.7,-.8)],.26)
        if k=='b': [chain(m,[(s*.80,.80,-.05),(s*.45,.10,-.30),(-s*.30,-.75,-.42)],.12) for s in (1,-1)]; [spike(m,(0,.65-.38*i,-.25-.05*i),.13,.70-.08*i,(0,.4,-1),METAL,6) for i in range(4)]
    if t=='T':
        if k=='h':   # 우상의 금 가면 반쪽
            patch(m,sph(1.24,pi/2-.04,pi/2+1.15,-.80,.34,(1,1.02,1.12),(0,.04,0),lambda u,v:.05*math.exp(-((u)/.16)**2)),10,8,.06,TRIM); m.box((-.42,.10,1.30),(.36,.10,.10),GLOW,.02,r=(0,-.35,.05)); cord(m,[(-.62,-.38,1.22),(-.40,-.46,1.32),(-.08,-.44,1.38)],.03,FRAME,5); [plate(m,(1.45*math.cos(a),.95+.12*i,1.0*math.sin(a)-.2),[(-.16,-.10),(.12,-.16),(.18,.20),(.02,.62),(-.14,.30)],.06,METAL,.02,(.1*i,pi/2-a,.25*(i-1))) for i,a in enumerate((.5,1.1,2.0,2.7))]
        if k=='p': [plate(m,(1.35*math.cos(a)+.2,.85+.22*(i%2),1.35*math.sin(a)),[(-.30,-.30),(.22,-.42),(.36,.18),(.05,.85),(-.26,.42)],.08,METAL,.03,(.1,pi/2-a,.3*(-1)**i)) for i,a in enumerate((-1.2,-.4,.4,1.2))]; [plate(m,(1.7*math.cos(a)+.2,1.45+.2*(i%2),1.6*math.sin(a)),[(-.14,-.16),(.12,-.12),(.03,.40)],.06,GLOW,.02,(0,pi/2-a,.4*(i-1))) for i,a in enumerate((-.9,0,.9))]
        if k=='c': [plate(m,(0,.02,1.36),q,.07,METAL,.015,(0,0,0)) for q in ([(-.04,.60),(-.40,.30),(-.46,-.10),(-.08,.02)],[(.04,.60),(.44,.26),(.40,-.06),(.05,.06)],[(-.44,-.18),(-.06,-.06),(-.10,-.58)],[(.02,-.02),(.38,-.14),(.10,-.62),(-.03,-.50)])]; cord(m,[(-.03,.60,1.40),(.01,.02,1.42),(-.06,-.60,1.40)],.022,GLOW,4); cord(m,[(-.45,-.14,1.38),(.0,.01,1.42),(.42,-.10,1.38)],.022,GLOW,4)
        if k=='w': [plate(m,(1.50*math.cos(a),-.55-.10*(i%2),1.54*math.sin(a)),[(-.18,.24),(.16,.30),(.14,-.18),(-.02,-.50),(-.16,-.10)],.06,METAL if i%2 else GLOW,.02,(0,pi/2-a,.1*(-1)**i)) for i,a in enumerate(np.arange(9)*2*pi/9+.35)]
        if k=='g': 
            with m.at((1.75,-.42,0),(0,0,0),(1,.27,1)): [plate(m,(0,.6-.9*i,.25*(-1)**i),[(-.45,-.35),(.40,-.45),(.55,.25),(.05,.95),(-.40,.45)],.12,METAL if i%2==0 else GLOW,.03,(0,pi/2,.3*i)) for i in range(3)]
        if k=='f': 
            with m.at((0,-.45,1.72),(0,0,0),(1,.24,1)): [plate(m,(.25*(-1)**i,.7-1.0*i,0),[(-.45,-.35),(.40,-.45),(.55,.25),(.05,.95),(-.40,.45)],.12,METAL if i%2==0 else GLOW,.03,(0,0,.3*i)) for i in range(3)]
        if k=='b': [plate(m,(s*(.55+.42*i),.55+.35*i-.18*i*i,-.45),[(-.18,-.45),(.20,-.35),(.16,.45),(-.04,.95),(-.20,.30)],.06,METAL if i%2==0 else GLOW,.02,(0,0,-s*(.35+.35*i))) for s in (1,-1) for i in range(3)]
    if t=='G':
        if k=='h': [shard(m,(1.12*math.cos(a),.72,1.18*math.sin(a)),(1.05 if i%2==0 else .62),.17,(.35*math.cos(a),1,.35*math.sin(a))) for i,a in enumerate(np.arange(9)*2*pi/9+pi/2)]
        if k=='p': cluster(m,(.55,1.15,-.1),1.5,.26,(.5,1,-.1),7,3); [shard(m,(1.30*math.cos(a),-.35,1.35*math.sin(a)),.62,.10,(.2*math.cos(a),-1,.2*math.sin(a))) for a in np.linspace(-1.3,1.3,6)]
        if k=='c': cluster(m,(0,.05,1.30),.62,.14,(0,.9,.8),5,4); cluster(m,(.45,-.35,1.15),.40,.10,(.5,-.2,1),3,6); cluster(m,(-.5,.40,1.08),.40,.10,(-.5,.4,1),3,8)
        if k=='w': [shard(m,(1.48*math.cos(a),-.70,1.52*math.sin(a)),.45+.35*(i%2),.095,(.12*math.cos(a),-1,.12*math.sin(a))) for i,a in enumerate(np.arange(13)*2*pi/13)]
        if k=='g': 
            with m.at((0,0,0),(0,0,0),(1,.27,1)): [shard(m,(1.5,-.5-1.0*i,.2*(-1)**i),1.9-.4*i,.32,(1,.9,0)) for i in range(3)]
        if k=='f': 
            with m.at((0,0,0),(0,0,0),(1,.24,1)): cluster(m,(0,.3,1.5),1.7,.32,(0,1,.6),5,9)
        if k=='b': [shard(m,(s*(.14+.26*i),.70-.22*i,-.28),1.35-.22*i,.13,(s*(.35+.35*i),1,-.55)) for s in (1,-1) for i in range(4)]
    if t=='N':
        ten=lambda P,r:(root(m,P,r),[m.ball(tuple(np.array(p)+[0,0,r*.9]),r*.38,METAL,6,(1,1,.5)) for p in P[:-1]])
        cube=lambda c,s,g:m.box(c,(s,s,s),METAL if g else GLOW,s*.12,r=(.4*g+.3,.6,.2))
        if k=='h': [ten([(s*.75,.55,.75),(s*1.25,.35,.55),(s*1.45,-.25,.45),(s*1.25,-.85,.65)],.15) for s in (1,-1)]; [ten([(s*.55,.95,-.5),(s*1.0,1.35,-.7),(s*1.45,1.25,-.8)],.13) for s in (1,-1)]; gem(m,(0,.55,1.36),.20,(0,.1,1),GLOW,METAL)
        if k=='p': [cube((.55+.45*math.cos(a),1.10+.12*i,.55*math.sin(a)),.52-.07*i,i%3) for i,a in enumerate((0,1.6,3.0,4.4))]; ten([(.9,.6,.7),(1.55,.4,.6),(1.75,-.3,.4),(1.45,-.9,.5)],.17)
        if k=='c': [cube((x,y,1.28-abs(x)*.25),s,g) for x,y,s,g in ((0,.05,.36,0),(.30,-.12,.24,1),(-.28,.24,.26,1),(-.16,-.28,.20,0),(.22,.34,.18,1))]; [ten([(s*.95,.65,.55),(s*.75,.15,1.12),(s*.35,-.40,1.34)],.10) for s in (1,-1)]
        if k=='w': [ten([(1.36*math.cos(a),-.10,1.40*math.sin(a)),(1.55*math.cos(a+.12),-.60,1.60*math.sin(a+.12)),(1.70*math.cos(a+.05),-1.15,1.75*math.sin(a+.05))],.12) for a in np.arange(6)*pi/3+.2]
        if k=='g': ten([(1.62*math.cos(q*5),-.10-.74*q,1.62*math.sin(q*5)) for q in np.linspace(0,1,13)],.19)
        if k=='f': 
            with m.at((0,0,0),(0,0,0),(1,.24,1)): [m.box((.75*math.cos(a),-.1+.3*(i%2),1.45+.2*math.sin(a)),(.62,.62,.62),METAL if i%2 else GLOW,.07,r=(.4,.6*i,.2)) for i,a in enumerate((0,2.1,4.2))]
        if k=='b': [ten([(s*.12,.55,-.15),(s*.70,.85,-.45),(s*1.25,.65,-.55),(s*1.50,1.10,-.40)],.13) for s in (1,-1)]; [ten([(s*.10,.05,-.25),(s*.62,-.15,-.52),(s*1.05,-.65,-.50)],.11) for s in (1,-1)]
    return m
if __name__=='__main__':
    tot=0
    for t in 'HACTGN':
        it={};man={}
        for k in PC: it[k],it[k+'i'],man[k]=packt(deep(t,k))
        z=save('tx'+t,it,man); tot+=z; print(t,z//1024,{k:man[k]['n'] for k in man},flush=True)
    print(tot//1024)
