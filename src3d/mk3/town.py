# 마을 여섯 곳의 재료와 모양을 닮은 방어구. 단계 lv 0(노말·희귀) 1(에픽·전설) 2(신화·세트)
from gearkit import *
def cord(m,P,r,mat,n=6,close=False,mat2=None,tw=0):   # 길을 따라 도는 끈
    P=np.array(P,float); K=len(P); T=np.gradient(P,axis=0) if not close else np.roll(P,-1,0)-np.roll(P,1,0); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9; R=[]; up=np.array([0,1.,0]) if abs(T[0][1])<.8 else np.array([1.,0,0])
    for i in range(K):
        s=np.cross(up,T[i]); s/=np.linalg.norm(s)+1e-9; u=np.cross(T[i],s); up=u; a=np.arange(n+1)*2*math.pi/n+i*tw; R.append([(P[i]+r*(s*math.cos(q)+u*math.sin(q)),s*math.cos(q)+u*math.sin(q)) for q in a])
    A=np.array([[q[0] for q in r_] for r_ in R]); N=np.array([[q[1] for q in r_] for r_ in R]); J=range(K if close else K-1)
    for i in J:
        j=(i+1)%K; Q=np.stack([A[i,:-1],A[j,:-1],A[j,1:],A[i,1:]],1); M_=np.stack([N[i,:-1],N[j,:-1],N[j,1:],N[i,1:]],1); c=np.cross(Q[:,1]-Q[:,0],Q[:,2]-Q[:,0]); f=np.sum(c*M_[:,0],1).mean()<0
        if f: Q=Q[:,::-1]; M_=M_[:,::-1]
        m.quad(Q,mat if mat2 is None or i%2 else mat2,0.,M_)
def ringc(m,y,r,k,w,mat,mat2=None,n=28,c=(0,0,0)): cord(m,[(c[0]+r*k[0]*math.cos(a),c[1]+y,c[2]+r*k[1]*math.sin(a)) for a in np.arange(n)*2*pi/n],w,mat,6,True,mat2)
def flame(m,c,s): 
    with m.at(c,(0,0,0),s): m.lathe([(0,0),(.36,.30,GLOW),(.30,.60,GLOW),(0,1.35,GLOW)],7,(0,0,0),(-pi/2,0,0))
def candle(m,c,h,r,s=1.):
    with m.at(c): m.cyl((0,.03,0),r*1.9,.07,TRIM,10,(pi/2,0,0),.02); m.cyl((0,h/2,0),r,h,GLASS,9,(pi/2,0,0),.02); flame(m,(0,h,0),r*1.35*s)
def blocks(m,fn,nu,nv,w,h,d,mats,seed=1,skip=0.):   # 굽은 면을 따라 쌓은 돌
    g=np.random.RandomState(seed)
    for j in range(nv):
        for i in range(nu+(j%2)):
            u=(i+(0 if j%2 else .5))/nu; v=(j+.5)/nv
            if g.rand()<skip: continue
            p,n=[np.array(q,float) for q in fn(min(max(u,.02),.98),v)]; n/=np.linalg.norm(n); ry=math.atan2(n[0],n[2]); q=1+.10*(g.rand()-.5); m.box(tuple(p),(w*q*(.55 if (j%2 and i in(0,nu)) else .94),h*.92,d*(1+.35*(g.rand()-.4))),mats[g.randint(len(mats))],.045,r=(-math.asin(max(-1,min(1,n[1])))*.6,ry,.03*(g.rand()-.5)))
def leaf(m,c,L,w,r,mat,droop=.6,n=5):   # 늘어진 잎 한 장 (아래·바깥으로)
    with m.at(c,r):
        patch(m,lambda u,v:((u-.5)*w*2*math.sin(pi*min(1,.12+v*.88))**.7,-L*v,.0+droop*L*(math.sin(v*2.0)*.55)-.22*w*abs(u-.5)*2),2,n,.025,mat)
def tag(m,c,s,mat,r=(0,0,0)):   # 야자 잎 문장
    with m.at(c,r,s): [m.prism([(-.07,0),(.07,0),(.13,.45),(0,.95),(-.13,.45)],.08,mat,.02) if a==0 else plate(m,(0,0,0),[(-.06,0),(.06,0),(.12,.38),(0,.80),(-.12,.38)],.08,mat,.02,(0,0,a)) for a in (0,.62,-.62,1.2,-1.2)]
def anchor(m,c,s,mat,r=(0,0,0)):
    with m.at(c,r,s):
        m.box((0,.05,0),(.13,1.5,.13),mat,.03); m.box((0,.55,0),(.72,.12,.12),mat,.03); cord(m,[(.15*math.cos(a),.95+.15*math.sin(a),0) for a in np.arange(12)*2*pi/12],.05,mat,6,True)
        cord(m,[(.72*math.sin(a),-.12-.62*math.cos(a),0) for a in np.linspace(-1.25,1.25,11)],.085,mat); [plate(m,(sx*.70,-.32,0),[(-.18,-.05),(.18,-.05),(sx*.10,.34)],.12,mat,.02,(0,0,-sx*.25)) for sx in (1,-1)]
def lantern(m,c,s):
    with m.at(c,(0,0,0),s):
        m.cyl((0,-.42,0),.34,.12,TRIM,8,(pi/2,0,0),.03); m.cyl((0,0,0),.24,.72,GLOW,8,(pi/2,0,0),.02); [m.box((.31*math.cos(a),0,.31*math.sin(a)),(.05,.76,.05),FRAME,.01) for a in np.arange(4)*pi/2+pi/4]; m.lathe([(.42,.36,TRIM),(.40,.42,TRIM),(.12,.74,TRIM),(0,.80,TRIM)],8,(0,0,0),(-pi/2,0,0)); cord(m,[(.11*math.cos(a),.90+.11*math.sin(a),0) for a in np.arange(10)*2*pi/10],.03,TRIM,5,True)
Z3=(.92,1.05,1.16)
CH=lambda r,a0,a1,b0,b1,d=None:sph(r,a0,a1,b0,b1,(1.02,.98,1.12),(0,.02,0),d)
def armlets(m,mats,r=1.42,ys=(-.14,-.38,-.62,-.86)): [patch(m,cylp(r-.06*i,r-.08-.06*i,-pi,pi,y+.09,y-.09),16,1,.10,mats[i%len(mats)]) for i,y in enumerate(ys)]
def sole(m,mat,cap=None):
    with m.at((0,-1.14,.7),(0,0,0),(1,.20,1)): m.box((0,.1,-.2),(1.75,1.2,2.2),mat,.3); m.box((0,-.05,1.5),(1.55,.95,1.7),cap if cap is not None else mat,.32,tx=.8,tz=.6)
# 1 하울: 푸른 슬레이트 지붕 · 회색 석재 단 · 놋쇠 띠 · 촛불
def haul(k,lv):
    m=Mesh(); z=Z3[lv]; S,G,B,C=PAINT,ALT,TRIM,HOT
    if k=='h':
        patch(m,sph(1.13,-pi,pi,.0,.95,(1,1.04,1.06),(0,.04,-.02)),26,4,.05,G); h=1.45+.25*lv   # 종탑 지붕 모양 투구
        with m.at((0,.62,-.02),(-.06,0,0)): patch(m,cylp(1.14,.10,-pi,pi,0,h,(1,1.06),lambda u,v:-.10*math.sin(v*pi)),12,6,.05,S); [ringc(m,h*q,(1.14+(.10-1.14)*q)*(1-.10*math.sin(q*pi))+.02,(1,1.06),.055,B,None,24) for q in (.02,.36,.70)]; m.lathe([(.13,h-.05,B),(.17,h+.06,B),(.07,h+.18,B),(.10,h+.26,B),(0,h+.52,B)],10,(0,0,0),(-pi/2,0,0))
        scales(m,lambda u,v:((lambda a,r,y:((r*math.cos(a),y,r*1.06*math.sin(a)),(math.cos(a),.75,math.sin(a)),(0,-1,0)))(-pi+u*2*pi,1.16-.62*(1-v)*.98,.66+(h*.60)*(1-v))),12,3,.52,S,G,.6)
        patch(m,cylp(1.18,1.19,-pi,pi,.40,.62,(1,1.08)),28,1,.08,B); patch(m,sph(1.16,2.75,6.67,-.95,.10,(1,1.05,1.05),(0,.05,-.02)),18,4,.06,G,B); m.box((0,.0,1.27),(.18,.85,.09),B,.03)
        if lv>=1: gem(m,(0,.52,1.30),.13,(0,.1,1),GLOW,B)
    if k=='p':   # 광장처럼 단을 쌓은 돌 어깨
        with m.at((.10,.18,0),(0,0,-.38),z):
            for i,(r,y) in enumerate(((1.62,-.10),(1.30,.18),(.98,.46))): m.lathe([(0,y-.14,G),(r,y-.14,G),(r+.03,y-.10,B),(r+.03,y-.04,B),(r,y,G),(r-.05,y+.12,G),(0,y+.12,G)],22,(0,0,0),(-pi/2,0,0))
            scales(m,lambda u,v:((1.50*math.cos(-1.7+3.4*u),-.25-.55*v,1.55*math.sin(-1.7+3.4*u)),(math.cos(-1.7+3.4*u),.2,math.sin(-1.7+3.4*u)),(0,-1,0)),7,2,.60,S,S,.7)
            if lv>=1: candle(m,(0,.58,0),.55,.17)
            if lv>=2: [candle(m,(.80*math.cos(a),.30,.80*math.sin(a)),.36,.12) for a in (-1.1,0.,1.1)]
    if k=='c':
        patch(m,CH(1.10,.30,2.84,-.85,.78),20,8,.07,G,B); patch(m,CH(1.17,.62,2.52,-.98,-.40),14,3,.06,S,B); patch(m,cylp(.74,.92,.1,3.04,.66,.94,(1,1.2)),16,2,.06,G,B)
        P=[(-.40,-.55),(.40,-.55),(.40,.10),(.28,.36),(0,.56),(-.28,.36),(-.40,.10)]; plate(m,(0,.12,1.22),[(x*1.16,y*1.10) for x,y in P],.08,B,.02,(-.05,0,0)); plate(m,(0,.12,1.27),P,.08,FRAME,.02,(-.05,0,0)); m.box((0,.05,1.31),(.05,.95,.05),B,.01)   # 예배당 문 모양 문장
        if lv>=1: candle(m,(0,-.28,1.38),.34,.10)
        if lv>=2: [m.box((s*.72,.30,1.02),(.10,.95,.10),B,.03,r=(0,s*.6,s*.12)) for s in (1,-1)]
    if k=='w':
        scales(m,cfn(1.16,1.44,-pi,pi,-.08,-1.0,(1,1.03)),14,4,.46,S,G,.7); patch(m,cylp(1.19,1.19,0,2*pi,-.10,.14,(1,1.04)),28,1,.09,RUB); [patch(m,cylp(1.23,1.23,0,2*pi,y,y+.05,(1,1.04)),28,1,.06,B) for y in (-.10,.10)]; m.lathe([(0,.10,B),(.24,.10,B),(.26,.0,B),(0,-.05,B)],12,(0,.02,1.24))
        patch(m,lambda u,v:((.62+.12*v)*(u-.5)*1.2,.0-(1.35+.12*lv)*v,1.34+.42*v),7,5,.05,C,B)
    if k=='g':
        patch(m,cylp(1.40,1.20,-pi,pi,.0,-.92),18,4,.09,G); [patch(m,cylp(1.52,1.50,-pi,pi,y,y-.07),18,1,.10,B) for y in (-.06,-.46,-.82)]; scales(m,lambda u,v:(((1.55)*math.cos(-1.2+2.4*u),-.14-.26*v,(1.55)*math.sin(-1.2+2.4*u)),(math.cos(-1.2+2.4*u),.05,math.sin(-1.2+2.4*u)),(0,-.26,0)),4,2,.75,S,S,.35) if 0 else patch(m,cylp(1.60,1.42,-1.3,1.3,-.14,-.44),10,2,.12,S,B)
        if lv>=1: gem(m,(1.62,-.30,0),.30,(1,0,0),GLOW,B)
        if lv>=2: patch(m,cylp(2.05,1.70,-1.4,1.4,.16,-.14),12,2,.12,S,B)
    if k=='f':
        patch(m,cylp(1.40,1.14,-pi,pi,-.10,-1.02,(1.05,1.12)),18,4,.09,G); [patch(m,cylp(r,r,-pi,pi,y,y-.05,(1.05,1.12)),18,1,.10,B) for r,y in ((1.50,-.16),(1.38,-.54),(1.28,-.88))]; patch(m,cylp(1.55,1.38,.5,2.64,-.24,-.80,(1.05,1.14)),10,3,.10,S,B)
        with m.at((0,.02,0),(0,0,0),(1,.17,1)): [m.lathe([(0,y-.1,G),(r,y-.1,G),(r,y+.35,G),(r-.08,y+.42,B),(0,y+.42,G)],16,(0,0,.35),(-pi/2,0,0)) for r,y in ((1.62,-.6),(1.28,-.1),(.9,.4))]
        sole(m,RUB,G)
    if k=='b' and lv>=1:
        L=1.75+.35*lv; patch(m,lambda u,v:((u-.5)*(1.7+.75*v),.80-L*v,-.06-.42*v-.09*math.sin(u*13)*(.2+v)),20,8,.04,C,B); [m.lathe([(0,.08,B),(.17,.06,B),(.17,-.04,B)],10,(s*.80,.80,.06)) for s in (1,-1)]
        if lv>=2: plate(m,(0,-.05,-.36),[(-.34,-.5),(.34,-.5),(.34,.10),(0,.55),(-.34,.10)],.05,B,.02,(.22,0,0))
    return m
# 2 아인샘: 사암 · 청동 · 두건 · 야자 섬유 · 샘물빛
def ain(k,lv):
    m=Mesh(); z=Z3[lv]; S,L_,B,C=PAINT,GLASS,TRIM,HOT
    if k=='h':
        patch(m,sph(1.17,-pi,pi,.05,1.57,(1,1.0,1.06),(0,.06,-.03),lambda u,v:.030*math.sin(u*31+v*5)*(1-v)),30,7,.06,L_)   # 머리 두건
        patch(m,lambda u,v:((lambda a,r:(r*math.cos(a),.12-1.55*v,-.02+r*1.02*math.sin(a)))(2.72+u*3.98,1.18+.22*v+.05*math.sin(u*24)*(.3+v))),26,7,.05,L_,C)
        for y,q in ((.40,0),(.56,.03)): ringc(m,y,1.22-q,(1,1.07),.075,C,FRAME,34)
        patch(m,cylp(1.24,1.24,.9,2.24,.36,.62,(1,1.08)),10,1,.07,B); gem(m,(0,.49,1.38),.16,(0,.1,1),GLOW,B)
        if lv>=1: tag(m,(0,.62,1.30),.72+.22*lv,B,(-.22,0,0))
        if lv>=2: [tag(m,(s*.72,.60,1.04),.72,B,(-.12,s*.62,0)) for s in (1,-1)]; [m.lathe([(0,-.12,B),(.09,0,GLOW),(0,.14,B)],6,(s*1.24,-.25,.42),(pi/2,0,0)) for s in (1,-1)]
    if k=='p':
        with m.at((.06,.12,0),(0,0,-.20),z):
            for j,(n,L,y,r) in enumerate(((9,1.55,.35,.75),(8,1.20,.62,.45))): [leaf(m,(r*math.cos(a),y,r*math.sin(a)),L*(1-.12*abs(i-(n-1)/2)/(n/2)),.25,(-.95,pi/2-a,0),(ALT if i%2 else HOT) if j==0 else ALT) for i,a in enumerate(np.linspace(-1.75,1.75,n))]   # 야자 잎
            m.lathe([(0,.40,B),(.30,.38,B),(.42,.22,S),(.72,.12,B),(.80,.0,B),(.78,-.12,B)],18,(.10,.66,0),(-pi/2,0,-.35)); 
            if lv>=1: gem(m,(.24,1.06,0),.20,(.35,1,0),GLOW,B)
    if k=='c':
        patch(m,CH(1.09,.25,2.89,-.92,.78),20,8,.05,L_); [patch(m,lambda u,v,s=s,q=q:((lambda a,b:((1.15+.02*q)*1.02*math.cos(b)*math.cos(a),.02+1.15*.98*math.sin(b),(1.15+.02*q)*1.12*math.cos(b)*math.sin(a)))(1.57+s*(-1.10+2.2*u),-.86+1.25*u+.20*v+q*.27)),12,1,.05,S if q%2 else L_) for s in (1,-1) for q in range(2)]   # 엇갈려 감은 천
        for i,(r0,r1,mt) in enumerate(((.62,.80,B),(.82,.98,S),(1.0,1.16,B))[:2+(lv>0)]): patch(m,lambda u,v,r0=r0,r1=r1:((lambda a,r:(r*math.cos(a)*1.0,.86-r*.62*abs(math.sin(a))**1.0,.30+.96*(1-(r*math.cos(a)*.72)**2)**.5+.02*i+.02))(pi*.04+u*pi*.92,r0+(r1-r0)*v)),20,1,.06,mt)   # 넓은 목걸이
        gem(m,(0,.22,1.34),.16+.03*lv,(0,.1,1),GLOW,B)
        if lv>=2: tag(m,(0,-.80,1.20),.62,B)
    if k=='w':
        patch(m,cylp(1.18,1.20,0,2*pi,-.16,.16,(1,1.05),lambda u,v:.03*math.sin(u*40+v*9)),40,3,.08,C); n=11
        for i in range(n): a=i*2*pi/n+pi/2; leaf(m,(1.20*math.cos(a),-.06,1.23*math.sin(a)),1.0+.08*lv+.14*(i%2),.27,(0,pi/2-a,0),ALT if i%2 else S,.30)
        patch(m,lambda u,v:((.56+.10*v)*(u-.5)*1.3,.04-(1.45+.15*lv)*v,1.32+.46*v+.03*math.sin(u*9)),6,6,.05,L_,C); [m.box((0,-.55-.34*i,1.62+.10*i),(.52,.07,.05),C,.01) for i in range(2+lv)]; m.lathe([(0,.10,B),(.22,.08,B),(.24,.0,B)],14,(0,.02,1.27)); gem(m,(0,.02,1.34),.11,(0,0,1),GLOW,B)
    if k=='g':
        armlets(m,(L_,S,L_,S),1.36,(-.24,-.42,-.60,-.78)); patch(m,cylp(1.62,1.46,-pi,pi,.06,-.12),18,1,.12,B); patch(m,cylp(1.50,1.44,-pi,pi,-.84,-.96),18,1,.12,B)
        if lv>=1: gem(m,(1.60,-.03,0),.30,(1,0,0),GLOW,B)
        if lv>=2: 
            with m.at((1.50,-.30,0),(0,0,0),(1,.27,1)): tag(m,(0,.2,0),1.7,B,(0,pi/2,-.25))
    if k=='f':
        armlets(m,(L_,S,L_,S,L_),1.36,(-.22,-.38,-.54,-.70,-.86)); patch(m,cylp(1.56,1.44,-pi,pi,.04,-.12,(1.05,1.10)),18,1,.12,B)
        if lv>=1: gem(m,(0,-.04,1.68),.28,(0,0,1),GLOW,B)
        with m.at((0,-1.14,.7),(0,0,0),(1,.20,1)): m.box((0,-.45,.35),(1.65,.30,3.5),RUB,.1); m.box((0,.15,-.55),(1.55,1.2,1.4),RUB,.25); [m.box((0,.10-.14*i,.35+.75*i),(1.72,.62,.34),B if lv and i==0 else RUB,.12) for i in range(3)]
    if k=='b' and lv>=1:
        L=1.9+.35*lv; patch(m,lambda u,v:((u-.5)*(1.75+.7*v),.84-L*v,-.06-.36*v-.12*math.sin(u*16+v)*(.25+v*.8)),24,9,.035,L_,C); [m.box((0,.84-L*(.70+.11*i),-.43-.03*i),(1.5,.06,.05),C,.01) for i in range(2)] if 0 else None
    return m
# 3 카르세드: 붉은 기와지붕 · 목조 골조 · 크림색 회벽 천 · 무쇠
def tiles(m,fn,nu,nv,w,mat,mat2):   # 반원통 기와를 겹겹이
    for j in range(nv):
        for i in range(nu):
            u=(i+.5)/nu; p,n,d=[np.array(q,float) for q in fn(u,(j+.5)/nv)]; n/=np.linalg.norm(n); d=d-n*np.dot(d,n); d/=np.linalg.norm(d); x=np.cross(-d,n); R=np.stack([x,-d,n],1); R0,t0=m.st[-1]; th=.16; c,s=math.cos(th),math.sin(th); R=R@np.array([[1,0,0],[0,c,-s],[0,s,c]]).T; m.st.append((R0@R,R0@p+t0)); ww=w(j) if callable(w) else w
            patch(m,lambda a,b,ww=ww:(-ww*.50*math.cos(a*pi),ww*(.62-1.30*b),ww*.34*math.sin(a*pi)),5,1,ww*.10,mat if (i*7+j*3)%4 else mat2); m.st.pop()
def beam(m,a,b,w,mat=FRAME,d=None):
    a,b=np.array(a,float),np.array(b,float); v=b-a; L=np.linalg.norm(v); v/=L; ry=math.atan2(v[0],v[2]); c=(a+b)/2
    with m.at(tuple(c),(0,ry,0)):
        with m.at((0,0,0),(-math.asin(v[1]),0,0)): m.box((0,0,0),(w,d or w,L),mat,w*.18)
def kar(k,lv):
    m=Mesh(); z=Z3[lv]; T,W,CR,I,C=PAINT,ALT,GLASS,METAL,HOT
    if k=='h':   # 맞배지붕 투구: 가운데 용마루 양쪽으로 기와가 흘러내린다
        patch(m,sph(1.13,-pi,pi,-.02,1.57,(1,1.02,1.08),(0,.05,-.02)),26,7,.05,I)
        for s in (1,-1): tiles(m,lambda u,v,s=s:((lambda b,q:((s*1.17*math.sin(b)*math.cos(q),.05+1.20*math.cos(b),-.02+1.24*math.sin(q)*math.sin(max(.55,b))),(s*math.sin(b)*math.cos(q),math.cos(b),math.sin(q)*.7),(s*math.cos(b),-math.sin(b),0)))(.36+1.02*v,-1.0+2.0*u)),5,3,lambda j:.46,T,C)
        cord(m,[(0,.05+1.27*math.sin(q),-.02+1.34*math.cos(q)) for q in np.linspace(.22,pi-.25,13)],.13,W,6); [m.lathe([(0,.18,I),(.09,.15,I),(.12,.06,I)],8,(0,.05+1.27*math.sin(q),-.02+1.34*math.cos(q)),(-q,0,0)) for q in (.5,1.1,1.7,2.3)]
        patch(m,cylp(1.18,1.20,-pi,pi,.02,.20,(1,1.10)),28,1,.09,W); patch(m,lambda u,v:((lambda a,r:(r*math.cos(a),.14-.10*v,r*1.10*math.sin(a)))(pi*.12+u*pi*.76,1.18+.30*v)),14,2,.05,I,W)
        for s in (1,-1): patch(m,cylp(1.17,1.08,pi/2-s*.62 if s>0 else pi/2+.62,pi/2-s*1.75 if s>0 else pi/2+1.75,.04,-.82,(1,1.06)),6,4,.06,CR,W); beam(m,(s*.98,-.02,.68),(s*1.16,-.72,-.10),.12,W); beam(m,(s*1.17,-.02,-.10),(s*.90,-.72,.66),.12,W)
        if lv>=1: m.box((.42,1.42,-.30),(.34,.72,.34),I if 0 else CR,.04); m.box((.42,1.80,-.30),(.44,.12,.44),T,.03)   # 굴뚝
        if lv>=1: gem(m,(0,.12,1.42),.13,(0,.1,1),GLOW,I)
        if lv>=2: [plate(m,(-.30-.10*i,1.10,-.45-.10*i),[(0,0),(.14,.05),(.10,.95-.12*i),(-.14,1.25-.12*i),(-.26,.80)],.05,C if i%2 else CR,.02,(-.35,.5,.25+.18*i)) for i in range(3)]
    if k=='p':   # 부푼 소매에 나무 띠, 위에는 처마 한 줄
        with m.at((.05,.08,0),(0,0,-.12),z):
            patch(m,sph(1.42,-1.9,1.9,-.95,1.35,(1,.98,1.05),(.05,0,0),lambda u,v:.05*math.sin(u*26)*math.cos((v-.4)*2.2)),30,8,.07,CR)
            q=lambda a,b,o=1.50:(.05+o*math.cos(b)*math.cos(a),o*.98*math.sin(b),o*1.05*math.cos(b)*math.sin(a))
            for a in (-1.15,-.05,1.05): cord(m,[q(a,b) for b in np.linspace(-.85,.55,7)],.075,W,5)
            for a in (-.60,.50): cord(m,[q(a-.50+1.0*t,-.70+1.05*t) for t in np.linspace(0,1,7)],.065,W,5); cord(m,[q(a+.50-1.0*t,-.70+1.05*t) for t in np.linspace(0,1,7)],.065,W,5)
            cord(m,[q(a,-.88) for a in np.linspace(-1.85,1.85,18)],.11,W,6)
            f=lambda u,v:((lambda a:(q(a,.95-.34*v,1.56),(math.cos(a)*.7,.8,math.sin(a)*.7),(math.cos(a),-.9,math.sin(a))))(-1.6+3.2*u)); tiles(m,f,6,1+(lv>0),.52,T,C); patch(m,sph(1.52,-pi,pi,1.05,1.57,(1,.98,1.05),(.05,0,0)),14,2,.06,I)
            if lv>=2: [spike(m,q(a,1.15,1.52),.16,.50,(math.cos(a)*.5,1,math.sin(a)*.5),I,6) for a in (-.9,0,.9)]
    if k=='c':
        patch(m,CH(1.10,.25,2.89,-.90,.78,lambda u,v:.02*math.sin(v*24)),20,10,.06,CR)   # 회벽 같은 누비 옷 위에 목조 골조
        q=lambda a,b,o=1.17:(o*1.02*math.cos(b)*math.cos(a),.02+o*.98*math.sin(b),o*1.12*math.cos(b)*math.sin(a))
        for s in (1,-1): [beam(m,q(1.57+s*a0,b0),q(1.57+s*a1,b1),.15,W,.10) for a0,b0,a1,b1 in ((.0,.55,.55,.10),(.55,.10,.05,-.35),(.62,.60,.62,-.20),(.62,-.20,.55,-.78),(.0,-.38,.55,-.78),(1.08,.50,.62,.05))]
        [beam(m,q(1.57,b0),q(1.57,b1),.17,W,.12) for b0,b1 in ((.62,.10),(.10,-.35),(-.35,-.85))]; [m.lathe([(0,.09,I),(.07,.07,I),(.09,0,I)],8,q(1.57+a,b,1.24),(0,-a,0)) for a,b in ((0,.56),(0,-.36),(.6,.10),(-.6,.10),(.58,-.74),(-.58,-.74))]
        patch(m,cylp(.74,.94,.1,3.04,.66,.96,(1,1.2)),16,2,.07,T,W)
        if lv>=1: gem(m,(0,.10,1.38),.15,(0,0,1),GLOW,I)
    if k=='w':
        n=10; L=1.05+.10*lv; r=lambda v:1.16+.34*v; patch(m,lambda u,v:((r(v)+.045*math.sin(u*2*pi*n)*v)*math.cos(-pi+u*2*pi),-.02-L*v,1.03*(r(v)+.045*math.sin(u*2*pi*n)*v)*math.sin(-pi+u*2*pi)),50,4,.06,CR,W)
        for i in range(n): a0=i*2*pi/n+pi/2; cord(m,[(1.02*(r(t)+.07)*math.cos(a0+.31*t*0),-.08-(L-.08)*t,1.05*(r(t)+.07)*math.sin(a0)) for t in (0,.5,1)],.055,W,5); a1=a0+2*pi/n; cord(m,[(1.03*(r(t)+.06)*math.cos(a0+(a1-a0)*t),-.35-(L-.42)*t,1.06*(r(t)+.06)*math.sin(a0+(a1-a0)*t)) for t in np.linspace(0,1,4)],.045,W,5)
        f=cfn(1.26,1.36,-pi,pi,-.16,-.36,(1,1.03)); tiles(m,lambda u,v:f(u,v),13,1,.44,T,C); patch(m,cylp(1.24,1.24,0,2*pi,-.10,.12,(1,1.04)),28,1,.10,W); m.box((0,0,1.36),(.40,.30,.10),I,.04); m.box((0,0,1.41),(.18,.12,.08),W,.02)
    if k=='g':
        patch(m,cylp(1.32,1.16,-pi,pi,.02,-.92),16,4,.08,CR); [beam(m,(1.40*math.cos(a),-.14,1.40*math.sin(a)),(1.28*math.cos(a+.55),-.78,1.28*math.sin(a+.55)),.18,W,.12) for a in (-.9,-.1,.7)] if 0 else None
        [patch(m,lambda u,v,s=s:((lambda a,y:((1.46-.16*u)*math.cos(a),y,(1.46-.16*u)*math.sin(a)))(s*(-1.2+2.4*u),-.14-.64*u-.07*(v-.5)*2)),12,1,.10,W) for s in (1,-1)]; [patch(m,cylp(1.48,1.46,-pi,pi,y,y-.08),16,1,.12,W) for y in (-.04,-.84)]; m.lathe([(0,.16,I),(.18,.12,I),(.22,0,I)],8,(1.44,-.46,0),(0,pi/2,0))
        if lv>=1: patch(m,cylp(1.95,1.66,-1.5,1.5,.16,-.14),12,2,.12,T,W)
        if lv>=2: patch(m,cylp(1.74,1.62,-1.2,1.2,-.12,-.30),12,1,.12,T,W)
    if k=='f':
        patch(m,cylp(1.32,1.10,-pi,pi,-.08,-1.02,(1.05,1.12)),16,4,.08,CR); [patch(m,lambda u,v,s=s:((lambda a,y:((1.48-.20*u)*1.05*math.cos(a),y,(1.48-.20*u)*1.14*math.sin(a)))(pi/2+s*(-1.1+2.2*u),-.26-.60*u-.06*(v-.5)*2)),12,1,.10,W) for s in (1,-1)]; [patch(m,cylp(r,r,-pi,pi,y,y-.06,(1.05,1.12)),16,1,.12,W) for r,y in ((1.50,-.16),(1.30,-.90))]
        patch(m,sph(1.0,.1,3.04,-.9,.9,(1.42,.20,1.60)),12,5,.12,T,W); sole(m,RUB,I)
    if k=='b' and lv>=1:
        L=1.8+.35*lv; g=lambda u,v:((u-.5)*(1.7+.7*v),.82-L*v,-.06-.40*v-.08*math.sin(u*12)*(.2+v)); patch(m,g,20,8,.04,T,CR); patch(m,lambda u,v:(lambda p:(p[0],p[1],p[2]-.05))(g(.40+.20*u,v)),4,8,.03,CR); beam(m,(-.92,.86,.04),(.92,.86,.04),.13,W)
    return m
# 4 바못: 흰 석회암 기둥 · 금 월계관 · 순례자 천
def flute(n): return lambda u,v:.05*abs(math.sin(u*n*pi))-.03
def laurel(m,s,c,R,k,n,mat,L=.42,y=0.,a0=.15,a1=1.45,tilt=.55):   # 월계 가지: 앞 가운데로 모인다
    for i in range(n):
        a=pi/2+s*(a0+(a1-a0)*i/(n-1)); p=(c[0]+R*k[0]*math.cos(a),c[1]+y+.10*math.sin(i*.9)*0,c[2]+R*k[1]*math.sin(a))
        for q in (1,-1):
            with m.at(p,(0,pi/2-a,0)): plate(m,(0,0,.04),[(0,0),(s*-L*.45,q*.13),(s*-L,q*.10+.03),(s*-L*.5,q*-.02)] if 0 else [(0,-.03),(-s*L*.5,-.10+q*.14),(-s*L,q*.20),(-s*L*.45,.10+q*.14)],.05,mat,.015,(0,0,0))
def bam(k,lv):
    m=Mesh(); z=Z3[lv]; S,A,B,C=PAINT,ALT,TRIM,GLASS
    if k=='h':
        patch(m,sph(1.18,2.70,6.72,-.80,1.45,(1,1.04,1.05),(0,.04,-.04),lambda u,v:.02*math.sin(u*22)),22,8,.06,C,B); patch(m,lambda u,v:((lambda a,r:(r*math.cos(a),-.45-.95*v,-.04+r*math.sin(a)))(2.85+u*3.72,1.12+.35*v)),18,3,.05,C,B)   # 순례자 두건
        ringc(m,.44,1.21,(1,1.08),.055,B,None,30); [laurel(m,s,(0,.50,0),1.23,(1,1.08),7+lv,B,.40+.05*lv) for s in (1,-1)]; gem(m,(0,.52,1.38),.15,(0,.1,1),GLOW,B)
        if lv>=1: [plate(m,(0,.78+.02*abs(i),1.24),[(-.07,0),(.07,0),(.04,.62+.20*lv-.10*abs(i)),(0,.74+.20*lv-.10*abs(i)),(-.04,.62+.20*lv-.10*abs(i))],.06,B,.015,(-.15,0,-.26*i)) for i in range(-3,4)]
        if lv>=2: m.lathe([(1.45,-.04,B),(1.62,-.03,B),(1.62,.03,B),(1.45,.04,B),(1.42,0,GLOW),(1.45,-.04,GLOW)],40,(0,.55,-1.15),(-.08,0,0))
    if k=='p':   # 기둥머리
        with m.at((.08,.10,0),(0,0,-.42),z):
            m.box((0,.86,0),(1.95,.20,2.05),S,.05); m.lathe([(1.18,.76,S),(1.14,.60,B),(.98,.50,S),(1.02,.44,B),(.94,.38,S)],22,(0,0,0),(-pi/2,0,0)); [ [m.lathe([(0,.12,B),(.10,.12,B),(.14,.06,S),(.30,.10,S),(.36,.05,B),(.36,-.05,B)],14,(q*.92,.62,s*1.0),(0 if s>0 else pi,0,0))] for q in (1,-1) for s in (1,-1)]
            patch(m,cylp(1.02,1.30,-pi,pi,.40,-.55,(1,1.05),flute(16)),48,2,.07,S); patch(m,cylp(1.36,1.40,-pi,pi,-.52,-.66,(1,1.05)),24,1,.09,B)
            if lv>=1: gem(m,(1.12,.62,0),.17,(1,0,0),GLOW,B)
    if k=='c':
        patch(m,CH(1.10,.28,2.86,-.88,.78,lambda u,v:.05*(math.exp(-((u-.28)/.14)**2)+math.exp(-((u-.72)/.14)**2))*math.exp(-((v-.68)/.22)**2)),22,9,.07,S,B); [patch(m,lambda u,v,s=s:(s*(.52-.30*v+.17*(u-.5)*1.6),.92-1.75*v,1.02+.30*math.sin(min(1,v*1.4)*pi*.62)-.12*v),3,8,.05,C if 0 else HOT,B) for s in (1,-1)]   # 노란 영대
        [laurel(m,s,(0,-.50,0),1.24,(.98,1.10),4+lv,B,.34,0,.12,.85) for s in (1,-1)]; gem(m,(0,.36,1.34),.15,(0,.1,1),GLOW,B); patch(m,cylp(.74,.90,.1,3.04,.66,.92,(1,1.2)),16,2,.06,S,B)
        if lv>=2: [m.box((.62*math.cos(a),.36+.62*math.sin(a),1.24),(.26,.045,.05),B,.01,r=(0,0,a)) for a in np.arange(12)*pi/6+.26]
    if k=='w':
        n=12; L=1.25+.14*lv; patch(m,cylp(1.12,1.52,-pi,pi,-.02,-L,(1,1.03),lambda u,v:.07*math.sin(u*2*pi*n)*v),60,4,.05,C,B); patch(m,cylp(1.18,1.18,0,2*pi,-.12,.14,(1,1.04)),28,1,.09,B); [patch(m,lambda u,v,s=s:(s*.24+(.26+.05*v)*(u-.5),.02-(1.45+.15*lv)*v,1.36+.44*v),3,5,.05,HOT,B) for s in (1,-1)]; gem(m,(0,.02,1.28),.14,(0,0,1),GLOW,B)
    if k=='g':
        patch(m,cylp(1.42,1.20,-pi,pi,-.10,-.82,(1,1),flute(12)),40,2,.09,S); [patch(m,cylp(r,r-.06,-pi,pi,y,y-.10),20,1,.12,B) for r,y in ((1.62,.02),(1.40,-.82))]
        if lv>=1: 
            with m.at((1.55,-.45,0),(0,0,0),(1,.27,1)): [plate(m,(0,.45-.42*i,0),[(0,0),(s*.62,.30),(s*.95,.70),(s*.40,.62)],.10,B,.02,(0,pi/2,0)) for s in (1,-1) for i in range(2+lv)]
        if lv>=2: m.box((0,.08,0),(3.5,.10,3.5),S,.03)
    if k=='f':
        patch(m,cylp(1.42,1.14,-pi,pi,-.18,-.92,(1.05,1.10),flute(12)),40,2,.09,S); [patch(m,cylp(r,r-.05,-pi,pi,y,y-.08,(1.05,1.10)),20,1,.12,B) for r,y in ((1.60,-.10),(1.30,-.92))]; patch(m,sph(1.0,.1,3.04,-.9,.9,(1.36,.18,1.58)),12,5,.12,S,B); gem(m,(0,0,1.64),.26,(0,0,1),GLOW,B) if lv else None; sole(m,C,B)
    if k=='b' and lv>=1:
        L=2.1+.30*lv; patch(m,lambda u,v:((u-.5)*(1.75+.9*v),.82-L*v,-.07-.46*v-.11*math.sin(u*18)*(.2+v)),28,8,.035,C,B); [m.lathe([(0,.10,B),(.17,.07,B),(.18,-.04,B)],12,(s*.80,.82,.06)) for s in (1,-1)]
        if lv>=2: [laurel(m,s,(0,.10,-.32),.62,(1,.30),6,B,.30,0,pi+.2,pi+1.3) for s in (1,-1)] if 0 else None
    return m
# 5 미그달: 쌓은 돌 · 청회색 슬레이트 · 털가죽 · 이끼 · 모닥불
def moss(m,P,s,seed=3):
    g=np.random.RandomState(seed)
    for p in P: [m.ball((p[0]+s*(g.rand()-.5)*1.5,p[1]+s*.2*g.rand(),p[2]+s*(g.rand()-.5)*1.5),s*(.45+.35*g.rand()),HOT,6,(1,.55,1)) for _ in range(3)]
def mig(k,lv):
    m=Mesh(); z=Z3[lv]; ST=(PAINT,ALT,PAINT); F=RUB; B=TRIM
    if k=='h':
        patch(m,sph(1.17,2.60,6.82,-.80,1.45,(1,1.05,1.06),(0,.04,-.04)),22,8,.07,F); hf=lambda g:(lambda a,b:((lambda d:(d*np.array([1.17,1.20,1.20])+[0,.04,-.04],d*.5+np.array([0,-.8,-.3])))(np.array([math.cos(b)*math.cos(a),math.sin(b),math.cos(b)*math.sin(a)]))))(g.uniform(2.6,6.8),g.uniform(-.8,.35)); fur(m,hf,70,.42,.13,F,5); fur(m,lambda g:(lambda a:(np.array([1.12*math.cos(a),.05+1.05*math.sin(a),.72]),np.array([math.cos(a)*.8,math.sin(a)*.8,.7])))(g.uniform(-.75,pi+.75)),46,.30,.12,GLASS,8)
        patch(m,cylp(1.20,1.20,-pi,pi,.40,.62,(1,1.07)),28,1,.09,ALT); n=(8,9,10)[lv]; hh=(.30,.42,.55)[lv]   # 돌탑 같은 관
        for i in range(n): a=i*2*pi/n+pi/2; m.box((1.21*math.cos(a),.64+hh*.5*(1 if i%2==0 else .62),1.30*math.sin(a)),(.52,hh*(1 if i%2==0 else .62),.24),ST[i%3],.05,r=(0,pi/2-a,0))
        moss(m,[(1.2*math.cos(a),.66+hh*.6,1.3*math.sin(a)) for a in (.9,2.6,4.4)],.16)
        if lv>=1: gem(m,(0,.52,1.38),.15,(0,.1,1),GLOW,B)
        if lv>=2: [flame(m,(1.0*math.cos(a),.72,1.05*math.sin(a)),.30) for a in (pi/2+.72,pi/2-.72)]
    if k=='p':
        with m.at((.08,.08,0),(0,0,-.14),z):
            fur(m,lambda g:(lambda a,b:((lambda d:(d*np.array([1.25,1.05,1.3])+[0,-.1,0],d+np.array([.2,-1.0,0])))(np.array([math.cos(b)*math.cos(a),math.sin(b),math.cos(b)*math.sin(a)]))))(g.uniform(-1.7,1.7),g.uniform(-.45,.1)),60,.70,.17,F,3)
            blocks(m,lambda u,v:((lambda a,b:((1.40*math.cos(b)*math.cos(a),-.05+1.40*math.sin(b),1.46*math.cos(b)*math.sin(a)),(math.cos(b)*math.cos(a),math.sin(b),math.cos(b)*math.sin(a))))(-1.45+2.9*u,-.10+1.15*v)),5,3,.72,.52,.36,ST,2); m.box((.10,1.36,0),(.95,.30,1.05),ALT,.07); moss(m,[(.5,1.45,.4),(1.2,.75,-.7),(1.15,.55,.75)],.24)
            if lv>=1: m.box((.10,1.62,0),(.62,.24,.70),PAINT,.06)
            if lv>=2: m.lathe([(0,1.72,FRAME),(.42,1.74,FRAME),(.52,2.0,B),(.46,2.0,FRAME),(0,1.85,GLOW)],10,(.10,0,0),(-pi/2,0,0)); [flame(m,(.10+.18*math.cos(a),1.88,.18*math.sin(a)),.36) for a in (0,2.1,4.2)]
    if k=='c':
        patch(m,CH(1.08,.22,2.92,-.92,.78),20,8,.06,GLASS); blocks(m,lambda u,v:((lambda a,b:((1.16*1.02*math.cos(b)*math.cos(a),.02+1.16*.98*math.sin(b),1.16*1.12*math.cos(b)*math.sin(a)),(math.cos(a),.0,math.sin(a))))(.62+1.90*u,-.62+1.14*v)),4,4,.46,.30,.20,ST,4); 
        fur(m,lambda g:(lambda a:(np.array([math.cos(a)*.98,.76+g.uniform(-.10,.14),math.sin(a)*1.02]),np.array([math.cos(a),-.35,math.sin(a)])))(g.uniform(.0,pi)),64,.44,.15,F,7); [m.box((s*.60,-.10,1.12),(.13,1.45,.10),FRAME,.03,r=(0,s*.5,s*-.05)) for s in (1,-1)]; moss(m,[(-.45,-.50,1.22),(.52,.28,1.16)],.15)
        if lv>=1: gem(m,(0,.02,1.44),.17,(0,0,1),GLOW,B)
    if k=='w':
        scales(m,cfn(1.18,1.46,-pi,pi,-.10,-.92-.06*lv,(1,1.03)),12,3,.54,GLASS,PAINT,.55); fur(m,lambda g:(lambda a:(np.array([math.cos(a)*1.42,-.92+g.uniform(-.08,.04),math.sin(a)*1.46]),np.array([math.cos(a)*.35,-1,math.sin(a)*.35])))(g.uniform(-pi,pi)),70,.45,.14,F,9); patch(m,cylp(1.20,1.20,0,2*pi,-.12,.16,(1,1.04)),28,1,.10,FRAME); m.box((0,.02,1.30),(.46,.38,.14),ALT,.06); gem(m,(0,.02,1.40),.10,(0,0,1),GLOW if lv else B,B)
    if k=='g':
        patch(m,cylp(1.30,1.16,-pi,pi,.0,-.92),16,4,.08,F); fur(m,lambda g:(lambda a:(np.array([math.cos(a)*1.35,g.uniform(-.06,.04),math.sin(a)*1.35]),np.array([math.cos(a),.35,math.sin(a)])))(g.uniform(-pi,pi)),36,.42,.22,F,11)
        with m.at((0,0,0),(0,0,0),(1,.27,1)): blocks(m,lambda u,v:((lambda a:((1.46*math.cos(a),-.7-2.3*v,1.46*math.sin(a)),(math.cos(a),0,math.sin(a))))(-1.15+2.3*u)),3,3,.92,.78,.40,ST,6)
        patch(m,cylp(1.40,1.38,-pi,pi,-.82,-.92),16,1,.12,FRAME)
        if lv>=1: gem(m,(1.72,-.42,0),.28,(1,0,0),GLOW,B)
        if lv>=2: [spike(m,(1.55,-.25-.25*i,0),.30,.75,(1,.5,0),PAINT,5) for i in range(3)]
    if k=='f':
        patch(m,cylp(1.36,1.14,-pi,pi,-.14,-1.02,(1.05,1.12)),16,4,.10,F); fur(m,lambda g:(lambda a:(np.array([math.cos(a)*1.38,-.16+g.uniform(-.05,.04),math.sin(a)*1.42]),np.array([math.cos(a),.30,math.sin(a)])))(g.uniform(-pi,pi)),42,.40,.22,GLASS,13)
        with m.at((0,0,0),(0,0,0),(1,.24,1)): blocks(m,lambda u,v:((lambda a:((1.52*math.cos(a),-1.2-2.3*v,1.58*math.sin(a)),(math.cos(a),0,math.sin(a))))(.65+1.85*u)),2,3,1.05,.76,.40,ST,8); [patch(m,cylp(1.44,1.42,-pi,pi,y,y-.25,(1.05,1.12)),16,1,.12,FRAME) for y in (-1.0,-3.9)]
        patch(m,sph(1.0,.1,3.04,-.9,.9,(1.38,.18,1.56)),10,4,.12,ALT); sole(m,F,PAINT)
    if k=='b':
        L=1.45+.32*lv; patch(m,lambda u,v:((u-.5)*(1.8+.25*v),.86-L*v,-.08-.34*v),14,8,.06,F); fur(m,lambda g:(lambda u,v:(np.array([(u-.5)*(1.8+.2*v),.86-L*v,-.14-.34*v]),np.array([(u-.5)*.6,-1,-.5])))(g.rand(),g.rand()),110+20*lv,.42,.11,F,17); fur(m,lambda g:(np.array([g.uniform(-.95,.95),.90,-.02+g.uniform(-.1,.1)]),np.array([g.uniform(-.4,.4),.45,-.5])),50,.42,.15,GLASS,19)
    return m
# 6 네르: 젖은 널빤지 · 밧줄과 그물 · 닻 · 등대 불빛
def net(m,fn,nu,nv,r,mat):   # 마름모 그물
    for s in (1,-1):
        for i in range(-nv,nu+nv+1):
            P=[]
            for j in range(nv*2+1):
                u=(i+s*j*.5)/nu; v=j/(nv*2)
                if 0<=u<=1: P.append(fn(u,v))
            if len(P)>1: cord(m,P,r,mat,4)
def plank(m,c,w,h,mat,r=(0,0,0),d=.13): m.box(c,(w,h,d),mat,.03,r=r)
def ner(k,lv):
    m=Mesh(); z=Z3[lv]; W,O,R,B,I=PAINT,HOT,GLASS,TRIM,METAL
    if k=='h':
        patch(m,sph(1.16,-pi,pi,.10,1.57,(1,1.0,1.06),(0,.05,-.02)),26,6,.06,O); patch(m,lambda u,v:((lambda a,r:(r*math.cos(a),.24-(.10+.42*max(0,-math.sin(a)))*v-.05*v,-.02+r*(1.08+.28*max(0,-math.sin(a)))*math.sin(a)))(-pi+u*2*pi,1.16+.62*v)),30,3,.06,O,B)   # 폭풍 모자
        ringc(m,.32,1.21,(1,1.07),.085,R,FRAME,34); patch(m,sph(1.14,2.9,6.52,-.85,.10,(1,1.05,1.05),(0,.05,-.02)),14,3,.05,O)
        if lv>=1:   # 등대 꼭대기
            y=1.05+.0*lv; m.lathe([(.62,y,I),(.66,y+.10,B),(.50,y+.14,I),(.46,y+.16,GLOW),(.46,y+.62,GLOW),(.60,y+.64,B),(.60,y+.72,B),(.42,y+.98,I),(.10,y+1.14,I),(.10,y+1.24,B),(0,y+1.36,B)],16,(0,0,-.02),(-pi/2,0,0)); [m.box((.50*math.cos(a),y+.40,-.02+.50*math.sin(a)),(.06,.50,.06),B,.01) for a in np.arange(6)*pi/3]; [m.lathe([(.70,y+.10+.12*i,B),(.73,y+.13+.12*i,B),(.70,y+.16+.12*i,B)],16,(0,0,-.02),(-pi/2,0,0)) for i in range(2)]
        if lv>=2: anchor(m,(0,.62,1.42),.44,B,(-.12,0,0))
    if k=='p':
        with m.at((.06,.08,0),(0,0,-.12),z):
            for i in range(4): r=1.42-.06*i-.10*(i==3); ringc(m,-.30+.27*i,r*(1-.10*i),(1,1.05),.17,R,FRAME if 0 else None,24,(.04,0,0))   # 감아 놓은 밧줄
            patch(m,sph(1.22,-pi,pi,.35,1.57,(1,.95,1.05),(.04,0,0)),18,4,.06,O); [plank(m,(.04+1.60*math.cos(a),-.62,1.66*math.sin(a)),.60,.85-.10*abs(i),W,(-.16,pi/2-a,.04*i)) for i,a in zip((-2,-1,0,1,2),(-1.1,-.55,0,.55,1.1))]
            if lv>=1: lantern(m,(.95,1.30,.30),.62+.10*lv); cord(m,[(.2,1.05,.1),(.45,1.75,.2),(.85,2.05,.3),(.95,1.90,.3)],.07,B)
            if lv>=2: anchor(m,(1.72,.0,0),.62,I,(0,pi/2,0))
    if k=='c':
        patch(m,CH(1.09,.25,2.89,-.92,.78),20,8,.06,O); [ (lambda a:plank(m,(1.16*1.02*math.cos(a),-.30,1.16*1.12*math.sin(a)),.36,.95-.08*(i%2),W,(-.03,pi/2-a,.02*(i%2))))(1.57+(i-2)*.34) for i in range(5)]; [patch(m,cylp(1.30,1.30,.62,2.52,y,y-.08,(1.0,1.12)),14,1,.06,B) for y in (.10,-.58)]
        cord(m,[(-.75+1.5*t,.92-1.05*t,1.02+.34*math.sin(t*pi)) for t in np.linspace(0,1,14)],.085,R,6,False); patch(m,cylp(.76,.98,.1,3.04,.66,.98,(1,1.2)),16,2,.08,O,B)
        if lv>=1: anchor(m,(0,-.18,1.46),.44,B)
        if lv>=2: gem(m,(0,.46,1.32),.17,(0,.1,1),GLOW,B)
    if k=='w':
        f=lambda u,v:((lambda a,r:(r*math.cos(a),-.02-(1.0+.10*lv)*v,r*1.03*math.sin(a)))(-pi+u*2*pi,1.16+.32*v)); patch(m,f,26,4,.05,O); net(m,lambda u,v:(lambda p:(p[0]*1.06,p[1],p[2]*1.06))(f(u,v)),13,3,.032,R); [ringc(m,y,1.21,(1,1.04),.09,R,FRAME,34) for y in (-.06,.10)]; [m.ball((1.52*math.cos(a),-1.02-.10*lv,1.56*math.sin(a)),.11,B if i%2 else W,7) for i,a in enumerate(np.arange(8)*pi/4+.2)]; anchor(m,(0,-.22,1.34),.42,I)
    if k=='g':
        patch(m,cylp(1.28,1.14,-pi,pi,.0,-.94),16,3,.08,O)
        with m.at((0,0,0),(0,0,0),(1,.27,1)): [ringc(m,-.5-.42*i,1.44-.02*i,(1,1),.22,R,None,16) for i in range(5)]
        patch(m,cylp(1.50,1.46,-pi,pi,-.80,-.92),16,1,.13,B); patch(m,cylp(1.70,1.55,-pi,pi,.10,-.06),16,1,.12,O,B)
        if lv>=1: gem(m,(1.62,-.40,0),.32,(1,0,0),GLOW,B)
        if lv>=2: [spike(m,(1.5,-.2-.3*i,0),.20,1.05,(1,.8,0),I,6,.9) for i in range(2)]
    if k=='f':
        patch(m,cylp(1.40,1.16,-pi,pi,-.20,-1.02,(1.05,1.12)),16,4,.10,O); patch(m,cylp(1.72,1.62,-pi,pi,.06,-.24,(1.05,1.12)),18,2,.13,O,B)
        with m.at((0,0,0),(0,0,0),(1,.24,1)): [ringc(m,-2.9-.42*i,1.36-.03*i,(1.05,1.12),.20,R,None,16) for i in range(3)]
        sole(m,O,W); gem(m,(0,-.10,1.86),.24,(0,0,1),GLOW,B) if lv else None
    if k=='b' and lv>=1:
        L=1.75+.30*lv; f=lambda u,v:((u-.5)*(1.75+.55*v),.82-L*v,-.07-.36*v-.07*math.sin(u*11)*(.2+v)); patch(m,f,18,7,.04,O,B); net(m,lambda u,v:(lambda p:(p[0],p[1],p[2]-.09))(f(u,v*.8)),8,4,.03,R); [m.ball((lambda p:(p[0],p[1],p[2]-.12))(f(u,.80)),.10,W,7) for u in np.linspace(.08,.92,6)]
        if lv>=2: anchor(m,(0,-.05,-.46),.95,I,(.18,0,0))
    return m
TW=dict(H=haul,A=ain,C=kar,T=bam,G=mig,N=ner)
