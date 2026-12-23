# 방어구 계열 6종 × 등급 6. 몸에 맞추는 일은 게임이 한다: 조각마다 원점과 단위가 정해져 있다
#  p 어깨(왼쪽): 원점=어깨 끝, 단위=어깨 반지름   h 머리: 원점=머리 가운데, 단위=머리 반폭·반높이·반깊이   c 가슴: 원점=가슴 가운데, 단위=반폭·반폭·앞깊이
#  b 등: 원점=등 표면, 단위=가슴 반폭   w 허리: 원점=골반, 단위=골반 반폭   g 팔뚝(왼쪽): 원점=팔꿈치, y는 손목까지 -1, x·z 단위=팔뚝 반지름   f 정강이(왼쪽): 원점=무릎, y는 발목까지 -1
from kit import *
pi=math.pi
def patch(m,fn,nu,nv,th,mat,rim=None,rw=.0,close=False):   # 굽은 판: fn(u,v) 0~1 → 점. 바깥·안쪽·테두리
    u=np.linspace(0,1,nu+1); v=np.linspace(0,1,nv+1); P=np.array([[fn(a,b) for b in v] for a in u],float); du=np.gradient(P,axis=0); dv=np.gradient(P,axis=1); N=np.cross(du,dv); N/=np.linalg.norm(N,axis=2,keepdims=True)+1e-9
    c=P.reshape(-1,3).mean(0); 
    if np.sum((P-c*0)*N)<0: N=-N; fl=1
    else: fl=0
    I=P-N*th; O=P
    def q(A,NA,mt,rev):
        a,b,c_,d=A[:-1,:-1],A[1:,:-1],A[1:,1:],A[:-1,1:]; na,nb,nc,nd=NA[:-1,:-1],NA[1:,:-1],NA[1:,1:],NA[:-1,1:]; Q=np.stack([a,b,c_,d],2).reshape(-1,4,3); K=np.stack([na,nb,nc,nd],2).reshape(-1,4,3)
        if rev: Q=Q[:,::-1]; K=K[:,::-1]
        M_=np.full((nu,nv),mt); 
        if rim is not None and not rev==(not fl) : M_[0]=M_[-1]=rim; M_[:,0]=M_[:,-1]=rim
        M_=np.concatenate([M_.ravel(),M_.ravel()]); m.quad(Q,M_,0.,K)
    q(O,N,mat,bool(fl)); q(I,-N,FRAME,not fl)
    for A,B_ in ((O[0],I[0]),(O[-1],I[-1]),(O[:,0],I[:,0]),(O[:,-1],I[:,-1])):
        Q=np.stack([A[:-1],A[1:],B_[1:],B_[:-1]],1); m.quad(Q,rim if rim is not None else mat,1.); m.quad(Q[:,::-1],rim if rim is not None else mat,1.)
def sph(r,a0,a1,b0,b1,k=(1,1,1),o=(0,0,0),dsp=None):   # 방위 a(x축에서 z로), 높이 b(아래-위)
    def f(u,v):
        a=a0+(a1-a0)*u; b=b0+(b1-b0)*v; q=r if dsp is None else r*(1+dsp(u,v)); return (o[0]+q*k[0]*math.cos(b)*math.cos(a),o[1]+q*k[1]*math.sin(b),o[2]+q*k[2]*math.cos(b)*math.sin(a))
    return f
def cylp(r0,r1,a0,a1,y0,y1,k=(1,1),dsp=None):   # 원통 조각 (y0→y1, 반지름 r0→r1)
    def f(u,v):
        a=a0+(a1-a0)*u; r=r0+(r1-r0)*v; r=r if dsp is None else r*(1+dsp(u,v)); return (r*k[0]*math.cos(a),y0+(y1-y0)*v,r*k[1]*math.sin(a))
    return f
def spike(m,c,r,l,dr,mat=METAL,n=8,bend=0.,K=6):   # 뿔: 방향 dr으로 길이 l
    d=np.array(dr,float); d/=np.linalg.norm(d); p=np.array(c,float); up=np.array([0,1.,0]) if abs(d[1])<.9 else np.array([0,0,1.]); pr=None
    s=np.cross(up,d); s/=np.linalg.norm(s); t=np.cross(d,s); rings=[]
    if n<=4: K=2
    for i in range(K+1):
        q=i/K; rr=r*(1-q)**.8*(1 if i<K else 0)+1e-4; a=bend*q; dd=d*math.cos(a)+up*math.sin(a); 
        if i: p=p+dd*(l/K)
        rings.append([p+rr*(s*math.cos(2*pi*j/n)+t*math.sin(2*pi*j/n)) for j in range(n+1)])
    R=np.array(rings); Q=np.stack([R[:-1,:-1],R[:-1,1:],R[1:,1:],R[1:,:-1]],2).reshape(-1,4,3); m.quad(Q,mat); 
def plate(m,c,pts,d,mat,b=.03,r=(0,0,0),k=1.):
    with m.at(c,r,k): m.prism(pts,d,mat,b)
def gem(m,c,r,n=(0,0,1),mat=GLOW,rim=TRIM):
    d=np.array(n,float); d/=np.linalg.norm(d); ry=math.atan2(d[0],d[2]); rx=-math.asin(d[1])
    with m.at(c): 
        with m.at((0,0,0),(0,ry,0)):
            with m.at((0,0,0),(rx,0,0)): m.lathe([(r*1.45,-r*.5),(r*1.5,r*.1,rim),(r*1.15,r*.35,rim),(r*1.0,r*.15,FRAME),(r*.6,r*.75,mat),(0,r*.95,mat)],12)
def feather(m,c,L,w,r,mat=ALT,sd=1,th=.03):
    with m.at(c,r): m.prism([(0,-w*.45),(L*.45*sd,-w*.60),(L*.92*sd,-w*.22),(L*sd,w*.06),(L*.5*sd,w*.5),(0,w*.45)],th,mat,.012)
def fur(m,fn,n,l,r,mat,seed=1):   # 털: 짧은 뿔을 빽빽이
    g=np.random.RandomState(seed)
    for i in range(n): p,d=fn(g); spike(m,p,r*(.7+.6*g.rand()),l*(.7+.6*g.rand()),d,mat if g.rand()<.7 else FRAME,4)
SZ=(.80,.94,1.02,1.14,1.20,1.14)
LV={t:i for i,t in enumerate('NRELMS')}
def P_(t): return PAINT,ALT,(METAL if t=='N' else TRIM)
# ───────── 기사: 겹겹이 두른 둥근 판금
def knight(k,t):
    m=Mesh(); lv=LV[t]; A,B,T=P_(t); z=SZ[lv]
    if k=='p':
        with m.at((0,0,0),(0,0,-.10),z):
            for i,(r,b0,b1,o) in enumerate(((1.62,-.05,1.35,(.10,.10,0)),(1.50,-.62,.12,(.08,-.10,0)),(1.38,-1.0,-.35,(.06,-.42,0)))): patch(m,sph(r,-1.75,1.75,b0,b1,(1,.92,1.06),o),12,6,.10,A if i!=1 else B,T)
            side_ridge=[(-.12,0),(.12,0),(.07,.24),(-.07,.24)]
            if lv>=1: patch(m,sph(1.72,-.16,.16,.0,1.3,(1,.92,1.06),(.10,.10,0)),2,6,.14,T)
            if lv>=2: gem(m,(1.62,.10,0),.26,(1,.15,0),GLOW,T)
            if lv>=3: patch(m,cylp(1.55,1.95,1.95,4.0,.55,1.75,(.9,1.0)),10,4,.09,A,T)   # 목을 막는 높은 깃
            if lv>=4: [spike(m,(1.1,.95,q),.20,.95,(.7,1,q*.4),METAL,6) for q in (-.6,0,.6)]
            if lv==5: patch(m,sph(1.95,-1.2,1.2,.55,.95,(1,.92,1.06),(.10,.10,0)),12,2,.10,T)
    if k=='h':
        patch(m,sph(1.13,-pi,pi,.02,1.57,(1,1.02,1.06),(0,.05,-.02)),28,8,.05,A); patch(m,sph(1.15,.55,2.59,-.75,.06,(1,1.02,1.10),(0,.05,.0),lambda u,v:.10*math.exp(-((u-.5)/.10)**2)),20,6,.07,A if lv<2 else B,T)   # 투구와 얼굴 가리개
        patch(m,sph(1.13,pi*.86,pi*2.14,-.95,.05,(1,1.05,1.05),(0,.05,-.02)),20,5,.05,A,T)
        for s in (1,-1): m.box((s*.36,.12,1.16),(.52,.075,.12),GLASS if lv<2 else GLOW,.02,r=(0,s*.28,s*-.06)); [m.box((s*(.20+.17*i),-.30-.05*i,1.16-.05*i),(.07,.24,.08),FRAME,.01,r=(.2,s*.3,0)) for i in range(3)]; m.cyl((s*1.14,.06,.12),.17,.12,T,12,(0,pi/2,0),.03)
        patch(m,lambda u,v:((v-.5)*.16,.06+1.17*math.sin(.15+u*2.7)*1.02+.10,-.02+1.16*math.cos(.15+u*2.7)*1.05),14,2,.12,T)
        if lv>=1:   # 깃털 장식 술
            n=(0,7,9,12,14,12)[lv]
            for i in range(n):
                q=i/(n-1); a=.55+q*1.9; L=(.55+.75*math.sin(q*pi*.9+.3))*z
                with m.at((0,.12+1.15*math.sin(a),1.12*math.cos(a)),(-(a-pi/2)-.35-.55*q,0,0)): m.prism([(-.10,0),(.10,0),(.13,L*.7),(0,L),(-.13,L*.7)],.17,HOT if i%2 else (PAINT if t!='N' else HOT),.03)
        if lv>=3: [plate(m,(s*1.12,.25,-.05),[(0,-.12),(.0,.18),(.55*s,1.0),(.30*s,.30)],.08,T,.02,(0,s*.4,0)) for s in (1,-1)]
    if k=='c':
        patch(m,sph(1.10,.30,2.84,-.85,.78,(1.02,.98,1.12),(0,.02,0),lambda u,v:.09*math.exp(-((u-.5)/.07)**2)),22,10,.07,A,T); patch(m,sph(1.16,.55,2.59,-.98,-.45,(.92,.98,1.12),(0,.02,0)),18,3,.07,B,T)
        if lv>=1: [patch(m,sph(1.16,1.57+s*.22,1.57+s*1.05,.12,.62,(1.02,.98,1.12),(0,.02,0)),8,4,.05,B if lv<3 else T) for s in (1,-1)]
        if lv>=2: gem(m,(0,.22,1.26),.17,(0,.1,1),GLOW,T)
        if lv>=3: patch(m,cylp(.62,.92,.1,3.04,.72,1.20,(1,1.2)),14,3,.06,A,T)
        if lv>=4: [m.box((s*.42,-.10,1.16),(.40,.05,.10),GLOW,.01,r=(0,s*.4,s*.45)) for s in (1,-1)]
    if k=='w':
        for s in (1,-1): patch(m,cylp(1.16,1.34,1.57-s*.12-(.95 if s>0 else 0),1.57-s*.12+(.95 if s<0 else 0),-.05,-1.05-.18*lv,(1,1.05)),8,5,.07,A,T); patch(m,cylp(1.10,1.42,-.62 if s>0 else pi-.62,.62 if s>0 else pi+.62,.02,-.95-.15*lv,(1,1.0)),8,5,.07,B,T)
        patch(m,cylp(1.14,1.14,0,2*pi,-.10,.12,(1,1.04)),28,2,.08,T); gem(m,(0,0,1.20),.13,(0,0,1),GLOW if lv>1 else TRIM,T)
    if k=='g':
        patch(m,cylp(1.75,1.28,-2.4,2.4,-.08,-.88),16,6,.10,A,T); patch(m,cylp(2.05,1.78,-1.5,1.5,.10,-.22),12,3,.10,B,T)
        [patch(m,cylp(1.62-.10*i,1.55-.10*i,-1.1,1.1,-.30-.18*i,-.42-.18*i),10,2,.14,T if lv>=3 else B) for i in range(1+min(2,lv))]
        if lv>=2: gem(m,(1.62,-.42,0),.34,(1,0,0),GLOW,T)
        if lv>=4: [spike(m,(1.5,-.10-.22*i,0),.26,1.1-.2*i,(1,.9,0),METAL,6) for i in range(3)]
    if k=='f':
        patch(m,cylp(1.45,1.15,.0,3.14,-.14,-1.02,(1.05,1.15),lambda u,v:.10*math.exp(-((u-.5)/.09)**2)),16,8,.10,A,T); patch(m,sph(1.0,.1,3.04,-.9,.9,(1.40,.20,1.55)),14,6,.12,B,T)
        if lv>=1: [patch(m,lambda u,v,s=s:(s*(1.35+.75*u),(v-.5)*.26*(1-u*.5),.35-.5*u),4,3,.10,T) for s in (1,-1)]
        if lv>=2: gem(m,(0,.0,1.62),.30,(0,0,1),GLOW,T)
        if lv>=3: patch(m,cylp(1.62,1.42,.9,2.24,-.30,-.86,(1.0,1.15)),10,4,.12,T)
        patch(m,sph(1.0,.2,2.94,-.2,1.2,(1.35,.13,2.6),(0,-1.16,.7)),12,5,.10,A,T)
    if k=='b' and lv>=1:   # 등: 짧은 망토
        L=1.9+.35*lv; patch(m,lambda u,v:((u-.5)*(1.7+.9*v),.72-L*v,-.05-.42*v-.10*math.sin(u*9.4+v*2)*v),18,10,.03,HOT if t in 'NL' else PAINT,T); [m.cyl((s*.80,.74,.02),.13,.10,T,12,b=.03) for s in (1,-1)]
    return m
# ───────── 야수: 짐승 해골과 털가죽
def skull(m,c,k,r=(0,0,0),lv=0):
    with m.at(c,r,k):
        m.ball((0,0,0),1.,TRIM if lv==3 else ALT if lv in(1,2,5) else METAL,16,(.92,.80,1.0)); side_=[(.55,-.42),(1.75,-.38),(1.95,-.05),(1.55,.22),(.60,.42)]
        with m.at((0,0,0),(0,-pi/2,0)): m.prism(side_,.95,TRIM if lv==3 else ALT if lv in(1,2,5) else METAL,.14)
        for s in (1,-1): m.ball((s*.44,.14,.78),.27,FRAME,10); m.ball((s*.44,.14,.92),.15,GLOW,8); [spike(m,(s*.38,-.35,1.0+.22*i),.12,.42-.05*i,(0,-1,.1),METAL,5) for i in range(4)]
def beast(k,t):
    m=Mesh(); lv=LV[t]; A,B,T=P_(t); z=SZ[lv]; F=PAINT
    if k=='p':
        def shf(g): a=g.uniform(-pi,pi); b=g.uniform(-.55,1.2); d=np.array([math.cos(b)*math.cos(a)+.3,math.sin(b)-.25,math.cos(b)*math.sin(a)]); return d*np.array([1.05,.95,1.1])+[.05,.0,0],d+np.array([.2,-.9,0])
        fur(m,shf,110+20*lv,.85*z,.17,F,3); skull(m,(.42,.92,.10),.62*z,(.25,.35,-.35),lv)
        for s in (1,-1): spike(m,(.42+s*.30,1.35,-.15),.20*z,(1.1+.35*lv)*z,(.35+s*.55,.75,-.3),METAL if lv!=3 else TRIM,8,.8)
        if lv>=4: [spike(m,(1.2,.3-.4*i,.0),.20,1.0,(1,.35,0),METAL,6,.5) for i in range(3)]
    if k=='h':   # 짐승 머리 가죽을 뒤집어쓴 두건: 얼굴은 열려 있다
        patch(m,sph(1.18,2.55,6.87,-.75,1.5,(1,1.06,1.06),(0,.04,-.04)),24,9,.07,F)
        def hf(g): a=g.uniform(2.6,6.8); b=g.uniform(-.9,1.35); d=np.array([math.cos(b)*math.cos(a),math.sin(b),math.cos(b)*math.sin(a)]); return d*1.16+[0,.04,-.04],d*.6+np.array([0,-.9,-.35])
        fur(m,hf,150,.55,.13,F,5); skull(m,(0,1.02,.42),.62*z,(.12,0,0),lv)
        for s in (1,-1): spike(m,(s*.60,1.05,.05),.22*z,(1.15+.35*lv)*z,(s*.9,.55,-.15),METAL if lv!=3 else TRIM,8,1.0); m.prism([(0,0),(.0,.0),(.0,.0)],.01,A) if 0 else None
    if k=='c':
        [patch(m,sph(1.10,1.57+s*.12,1.57+s*1.25,-.62+.38*i,-.44+.38*i,(1.02,.98,1.12),(0,.02,0)),10,2,.09,METAL if lv!=3 else TRIM) for s in (1,-1) for i in range(4)]; patch(m,sph(1.13,1.42,1.72,-.80,.75,(1.02,.98,1.12),(0,.02,0)),3,8,.10,METAL if lv!=3 else TRIM)
        def cf(g): a=g.uniform(.1,3.04); d=np.array([math.cos(a),0,math.sin(a)]); return np.array([d[0]*.95,.78+g.uniform(-.1,.12),d[2]*.95]),d+np.array([0,-.55,0])
        fur(m,cf,70,.55,.13,F,7)
        if lv>=2: skull(m,(0,.35,1.20),.26,(0,0,0),lv)
        else: [spike(m,(x,.52-abs(x)*.25,1.18),.07,.36,(0,-1,.25),METAL,5) for x in (-.36,-.18,0,.18,.36)]
    if k=='w':
        def wf(g): a=g.uniform(-pi,pi); d=np.array([math.cos(a),0,math.sin(a)]); return d*1.12+[0,g.uniform(-.75,.08),0],d*.45+np.array([0,-1,0])
        fur(m,wf,170,.75,.13,F,9); patch(m,cylp(1.18,1.18,0,2*pi,-.06,.16,(1,1.04)),28,2,.08,ALT if t!='N' else FRAME); skull(m,(0,.02,1.22),.20,(0,0,0),lv)
    if k=='g':
        def gf(g): a=g.uniform(-pi,pi); d=np.array([math.cos(a),0,math.sin(a)]); return d*1.35+[0,g.uniform(-.30,.02),0],d+np.array([0,.55,0])
        fur(m,gf,60,.22,.24,F,11); patch(m,cylp(1.45,1.22,-pi,pi,-.10,-.90),18,5,.10,FRAME if t=='N' else A,None); [patch(m,cylp(1.60,1.55,-pi,pi,-.32-.20*i,-.40-.20*i),18,1,.10,B) for i in range(3)]
        n=2+min(3,lv); [spike(m,(1.45,-.22-.60*i/(n-1),0),.30,(.80+.13*lv)*(1-.12*i),(1,.95,-.1),METAL if lv!=3 else TRIM,7,.6) for i in range(n)]
    if k=='f':
        def ff(g): a=g.uniform(-pi,pi); d=np.array([math.cos(a),0,math.sin(a)]); return d*1.30+[0,g.uniform(-.34,-.12),0],d+np.array([0,.35,0])
        fur(m,ff,80,.20,.24,F,13); patch(m,cylp(1.32,1.10,.0,3.14,-.28,-1.0,(1.05,1.15)),14,5,.10,B if t!='N' else FRAME); [patch(m,cylp(1.46,1.42,.2,2.94,-.42-.18*i,-.50-.18*i,(1.05,1.15)),12,1,.10,METAL if lv!=3 else TRIM) for i in range(3)]
        if lv>=1: 
            with m.at((0,.02,1.35),(0,0,0),(1,.16,1)): skull(m,(0,0,0),.62,(0,0,0),lv)
        [spike(m,(x,-1.12,2.6),.24,1.1,(x*.3,-.02,1),METAL,6) for x in (-.6,0,.6)]
    if k=='b':   # 등에 걸친 짐승 가죽
        L=1.6+.30*lv; patch(m,lambda u,v:((u-.5)*(1.75-.35*v+.35*math.sin(v*6)*(1 if lv else .5)),.80-L*v,-.06-.30*v),14,10,.05,F)
        def bf(g): u,v=g.rand(),g.rand(); return np.array([(u-.5)*(1.7-.3*v),.80-L*v,-.10-.30*v]),np.array([(u-.5)*.6,-1,-.55])
        fur(m,bf,170+20*lv,.46,.10,F,17)
        if lv>=3: [spike(m,(0,.7-.42*i,-.18-.08*i),.14,.75-.09*i,(0,.55,-1),METAL,6) for i in range(5)]
    return m
# ───────── 용린: 비늘과 뒤로 젖힌 지느러미
def scales(m,fn,nu,nv,sz,mat,mat2,pt=1.):   # fn(u,v) → 점·바깥방향·아래방향
    for j in range(nv):
        for i in range(nu+(j%2)):
            u=(i+(.5 if j%2==0 else 0))/nu; v=(j+.5)/nv
            if u>1.001: continue
            p,n,d=[np.array(q,float) for q in fn(min(u,1),v)]; n/=np.linalg.norm(n); d=d-n*np.dot(d,n); d/=np.linalg.norm(d); x=np.cross(-d,n); R=np.stack([x,-d,n],1); th=.20
            c,s=math.cos(th),math.sin(th); R=R@np.array([[1,0,0],[0,c,-s],[0,s,c]]).T; R0,t0=m.st[-1]; m.st.append((R0@R,R0@(p+n*.03)+t0)); m.prism([(-sz*.52,sz*.45),(sz*.52,sz*.45),(sz*.55,-sz*.10),(0,-sz*.80*pt),(-sz*.55,-sz*.10)],sz*.16,mat if (i+j)%3 else mat2,sz*.05); m.st.pop()
def sfn(r,a0,a1,b0,b1,k=(1,1,1),o=(0,0,0)):
    f=sph(r,a0,a1,b1,b0,k,o)
    def g(u,v): p=np.array(f(u,v)); q=np.array(f(u,min(1,v+.03))); n=(p-np.array(o))/np.array(k)**1.; return p,n,(q-p)+np.array([0,-1e-4,0])
    return g
def cfn(r0,r1,a0,a1,y0,y1,k=(1,1),ys=1.):
    def g(u,v): a=a0+(a1-a0)*u; r=r0+(r1-r0)*v; return (r*k[0]*math.cos(a),y0+(y1-y0)*v,r*k[1]*math.sin(a)),(math.cos(a),0,math.sin(a)),(0,-1,0)
    return g
def dragon(k,t):
    m=Mesh(); lv=LV[t]; A,B,T=P_(t); z=SZ[lv]; H=METAL if lv!=3 else TRIM
    if k=='p':
        with m.at((0,0,0),(0,0,-.08),z):
            patch(m,sph(1.42,-1.9,1.9,-.75,1.35,(1,.95,1.05),(.06,.05,0)),14,6,.08,FRAME); scales(m,sfn(1.50,-1.8,1.8,-.75,1.25,(1,.95,1.05),(.06,.05,0)),7,5,.62,A,B,1.1)
            for i in range(2+min(3,lv)): spike(m,(.75-.22*i,1.25+.08*i,-.45+.05*i),.26,1.15+.30*lv-.12*i,(.75-.35*i,.75,-.85),H,7,.35)
            if lv>=3: plate(m,(1.2,.55,-.3),[(0,0),(.9,.75),(1.5,1.6),(.55,1.1),(-.2,.5)],.08,GLOW if lv==4 else A,.03,(0,1.2,0))
    if k=='h':
        patch(m,sph(1.13,-pi,pi,.10,1.57,(1,1.04,1.06),(0,.04,-.02)),26,7,.05,A); patch(m,sph(1.15,2.7,6.72,-.85,.12,(1,1.04,1.05),(0,.04,-.02)),20,5,.05,A,T); scales(m,sfn(1.17,2.8,6.6,-.8,1.1,(1,1.04,1.05),(0,.04,-.02)),8,5,.40,A,B)
        with m.at((0,.0,0),(0,-pi/2,0)): m.prism([(.70,.52),(1.62,.30),(1.70,.46),(1.20,.92),(.55,1.22)],.72,A,.10); m.prism([(1.1,.62),(1.45,.45),(1.35,.90)],.80,GLOW,.03) if lv>=2 else None   # 주둥이 챙
        for s in (1,-1):
            spike(m,(s*.62,.85,-.05),.24*z,(1.5+.40*lv)*z,(s*.55,.40,-1),H,8,.45); patch(m,sph(1.17,1.57+s*.62,1.57+s*1.5,-.95,.10,(1,1.04,1.06),(0,.04,0)),7,5,.07,B,T)
            if lv>=1: [plate(m,(s*1.05,.15-.12*i,-.2),[(0,-.16),(0,.16),(s*(.75-.15*i),.42-.18*i)],.05,HOT if t!='N' else B,.015,(0,s*.9,0)) for i in range(3)]
        [plate(m,(0,1.10-.10*i,.35-.42*i),[(-.20,0),(.22,0),(-.10,.62+.10*lv-.08*i),(-.36,.70+.10*lv-.08*i)],.07,HOT if t!='N' else B,.02,(0,-pi/2,0)) for i in range(4)]
    if k=='c':
        patch(m,sph(1.08,.25,2.89,-.88,.76,(1.02,.98,1.12),(0,.02,0)),18,8,.06,FRAME); scales(m,sfn(1.12,.35,2.79,-.85,.70,(1.02,.98,1.12),(0,.02,0)),8,7,.36,A,B)
        [patch(m,sph(1.20,1.57+s*.05,1.57+s*1.15,.28+.0*s,.66,(1.02,.98,1.12),(0,.02,0),lambda u,v:.05*math.sin(v*pi)),9,3,.08,T) for s in (1,-1)]
        if lv>=2: gem(m,(0,.42,1.26),.17,(0,.1,1),GLOW,T)
    if k=='w':
        scales(m,cfn(1.14,1.42,-pi,pi,-.02,-1.0-.12*lv,(1,1.03)),16,5,.36,A,B,1.2); patch(m,cylp(1.20,1.20,0,2*pi,-.08,.14,(1,1.04)),28,2,.08,T); gem(m,(0,.02,1.26),.13,(0,0,1),GLOW if lv>1 else TRIM,T)
    if k=='g':
        patch(m,cylp(1.40,1.20,-pi,pi,-.05,-.92),18,5,.08,FRAME); 
        with m.at((0,0,0),(0,0,0),(1,.26,1)): scales(m,cfn(1.55,1.32,-pi,pi,-.2,-3.4),8,5,.85,A,B)
        plate(m,(1.35,-.10,0),[(0,.05),(.3,.12),(1.6+.3*lv,.36+.03*lv),(1.0,-.05),(.75+.12*lv,-.42),(.15,-.70)],.16,H if lv<4 else GLOW,.03)
    if k=='f':
        with m.at((0,0,0),(0,0,0),(1,.24,1)): scales(m,cfn(1.45,1.20,.0,pi,-.9,-4.1,(1.05,1.15)),6,5,.85,A,B)
        patch(m,cylp(1.30,1.06,.0,3.14,-.14,-1.0,(1.05,1.15)),14,5,.08,FRAME); patch(m,sph(1.0,.1,3.04,-.9,.9,(1.40,.19,1.55)),12,5,.12,B,T); spike(m,(0,.03,1.45),.42,1.1+.25*lv,(0,.12,1),H,7,.08)
        [spike(m,(x,-1.12,2.5),.26,1.2,(x*.25,-.02,1),H,6) for x in (-.6,0,.6)]
        if lv>=2: [plate(m,(s*1.35,-.35,-.2),[(0,-.18),(0,.10),(s*1.3,.32)],.14,HOT,.03,(0,s*.7,0)) for s in (1,-1)]
    if k=='b':
        [plate(m,(0,.85-.36*i,-.02),[(-.10,-.18),(-.10,.18),(-.62-.10*lv+.05*i,.52)],.07,HOT if t!='N' else B,.02,(0,-pi/2,0)) for i in range(5)]
        if lv>=2:   # 작은 용 날개
            W=(0,0,1.7,2.3,2.8,2.5)[lv]
            for s in (1,-1):
                with m.at((s*.35,.55,-.10),(0,s*.55,s*.30)): m.prism([(0,-.05),(s*W*.38,W*.16),(s*W,W*.36),(s*W*.80,W*.05),(s*W*.88,-W*.24),(s*W*.58,-W*.10),(s*W*.50,-W*.50),(s*W*.28,-W*.20),(0,-W*.42)],.04,A,.012); m.prism([(0,.02),(s*W*.38,W*.20),(s*W*1.02,W*.38),(s*W*.38,W*.12),(0,-.12)],.10,H,.02)
    return m
# ───────── 룬: 떠 있는 판과 빛
def rune(k,t):
    m=Mesh(); lv=LV[t]; A,B,T=P_(t); z=SZ[lv]; A=B if t in 'S' else A
    if k=='p':
        n=2+min(3,lv//1)
        for i in range(min(4,n)):   # 어깨 위에 떠 있는 마름모 판
            a=(-.95+.63*i) if n>=4 else (-.6+.8*i); 
            with m.at((1.35*math.cos(a*.7)+.35,.85+.10*lv-.10*abs(i-1.5),1.35*math.sin(a)),(0,-a,-.62),z): m.prism([(-.50,0),(0,.85),(.50,0),(0,-.95)],.14,A,.05); m.prism([(-.24,0),(0,.46),(.24,0),(0,-.50)],.22,GLOW,.03)
        patch(m,sph(1.32,-1.4,1.4,-.35,.85,(1,.95,1.05)),12,5,.07,B if t!='S' else PAINT,T)
        if lv>=2: patch(m,lambda u,v:((1.9+.12*v)*math.cos(u*2*pi)*z,-.45+.0*v,(1.9+.12*v)*math.sin(u*2*pi)*z),30,1,.06,GLOW)
        if lv>=4: [m.lathe([(0,-.5),(.20,0,GLOW),(0,.5,GLOW)],5,(2.0*math.cos(a),1.7+.2*math.sin(a*3),2.0*math.sin(a)),(pi/2,0,0),1) for a in (-1.2,0,1.2)]
    if k=='h':
        patch(m,cylp(1.18,1.20,-pi,pi,.28,.50,(1,1.08)),30,2,.07,T); gem(m,(0,.42,1.30),.17,(0,.1,1),GLOW,T)
        n=(3,5,7,7,9,9)[lv]
        for i in range(n):   # 떠 있는 왕관 조각
            a=pi/2+(i-(n-1)/2)*(2*pi/ (n if lv>3 else n+3)); h=(.55+.12*lv)*(1.25 if i==(n-1)//2 else 1-.06*abs(i-(n-1)/2))
            with m.at((1.22*math.cos(a),.78,1.30*math.sin(a)),(0,pi/2-a,0)): 
                with m.at((0,0,0),(-.16,0,0)): m.prism([(-.15,.10),(0,h),(.15,.10),(0,-.14)],.09,A if i%2 else GLOW,.025)
        for s in (1,-1): plate(m,(s*1.18,-.10,.10),[(-.10,.42),(.14,.34),(.10,-.35),(0,-.72),(-.10,-.30)],.08,A,.02,(0,s*pi/2,0)); m.lathe([(0,-.30),(.10,0,GLOW),(0,.22,GLOW)],5,(s*1.24,-.78,.12),(pi/2,0,0),1)
        if lv>=2: m.lathe([(1.55*z,-.05),(1.72*z,-.03,T),(1.72*z,.03,T),(1.55*z,.05,T),(1.50*z,0,GLOW),(1.55*z,-.05,GLOW)],40,(0,.45,-1.35),(-.10,0,0))
        if lv>=3: 
            for i in range(8): a=i*pi/4; plate(m,(1.85*z*math.cos(a),.45+1.85*z*math.sin(a),-1.36),[(-.09,-.10),(.09,-.10),(0,.42)],.05,GLOW if i%2 else T,.015,(0,0,a-pi/2))
    if k=='c':
        gem(m,(0,.12,1.24),.26,(0,.05,1),GLOW,T); m.lathe([(.46,-.04),(.56,0,T),(.46,.04,T)],28,(0,.12,1.20)); 
        for a in np.arange(4)*pi/2+pi/4: plate(m,(.66*math.cos(a),.12+.66*math.sin(a),1.14-.10*abs(math.cos(a))),[(-.13,-.16),(.13,-.16),(.20,.12),(0,.46),(-.20,.12)],.08,A,.03,(-.12*math.sin(a),.35*math.cos(a),a-pi/2))
        patch(m,cylp(.74,.90,.15,2.99,.66,.92,(1,1.2)),16,2,.06,A,T)
        if lv>=3: m.lathe([(.86,-.03),(.92,0,GLOW),(.86,.03,GLOW)],36,(0,.12,1.24))
    if k=='w':
        patch(m,cylp(1.16,1.16,0,2*pi,-.06,.12,(1,1.04)),28,2,.07,T); n=8
        for i in range(n): a=i*2*pi/n+pi/8; L=.95+.14*lv; plate(m,(1.42*math.cos(a),-.45,1.44*math.sin(a)),[(-.24,.36),(.24,.36),(.30,-.05),(0,-L*.75),(-.30,-.05)],.07,A if i%2 else B,.02,(0,pi/2-a,0)); plate(m,(1.45*math.cos(a),-.38,1.47*math.sin(a)),[(-.09,.18),(.09,.18),(0,-L*.45)],.10,GLOW,.012,(0,pi/2-a,0)) if lv>=1 else None
    if k=='g':
        for i in range(2+min(2,lv//2)): y=-.12-.24*i; patch(m,cylp(1.75-.06*i,1.75-.06*i,-pi,pi,y,y-.10),22,1,.12,T if i%2 else A); patch(m,cylp(1.80-.06*i,1.80-.06*i,-pi,pi,y-.04,y-.06),22,1,.10,GLOW)
        for i in range(1+min(2,lv)): 
            with m.at((2.05,-.20-.28*i,0),(0,pi/2,0)): m.prism([(-.70,0),(0,.24),(.70,0),(0,-.26)],.28,A,.03); m.prism([(-.32,0),(0,.11),(.32,0),(0,-.12)],.42,GLOW,.015)
    if k=='f':
        for i in range(2): y=-.34-.36*i; patch(m,cylp(1.62,1.62,-pi,pi,y,y-.09,(1,1.1)),22,1,.12,T); 
        plate(m,(0,-.42,1.50),[(-.75,.18),(0,.52),(.75,.18),(.55,-.30),(0,-.52),(-.55,-.30)],.22,A,.04); plate(m,(0,-.42,1.62),[(-.26,.10),(0,.30),(.26,.10),(0,-.34)],.22,GLOW,.02)
        with m.at((0,.04,1.6),(0,0,0),(1,.17,1)): m.lathe([(0,-1.0),(.55,0,GLOW),(0,1.3,GLOW)],5,(0,0,0),(pi/2,0,0),1)
        if lv>=2: [plate(m,(s*1.75,-.55,0),[(-.40,.0),(0,.34),(.40,.0),(0,-.36)],.18,A,.03,(0,s*pi/2,0)) for s in (1,-1)]
    if k=='b':
        R=.95+.16*lv; m.lathe([(R-.10,-.05),(R,-.03,T),(R,.03,T),(R-.10,.05,T),(R-.14,0,GLOW),(R-.10,-.05,GLOW)],44,(0,.35,-.42))
        n=(4,6,6,8,10,8)[lv]
        for i in range(n): a=i*2*pi/n+pi/2; L=.55+.16*lv; plate(m,((R+.12)*math.cos(a),.35+(R+.12)*math.sin(a),-.42),[(-.13,0),(-.17,.18),(0,L*(1.25 if i%2==0 else .8)),(.17,.18),(.13,0)],.07,A if i%2 else GLOW,.02,(0,0,a-pi/2))
    return m
# ───────── 성전: 중세 십자군풍. 통투구 · 사슬 갑옷 · 문장 겉옷 · 망토  (GLASS=흰 천, HOT=붉은 천, ALT=사슬)
def mail(nu,nv,k=.05): return lambda u,v: k*((round(u*nu)+round(v*nv))%2)
def cross(m,c,h,w,t,mat,d=.05,r=(0,0,0),up=.60):   # 끝이 벌어진 십자
    a=t*.5; b=t*.95; y=h*(up-.5)
    with m.at(c,r): m.prism([(-a,y-a),(-b,-h*.5),(b,-h*.5),(a,y-a)],d,mat,.01); m.prism([(-a,y+a),(a,y+a),(b,h*.5),(-b,h*.5)],d,mat,.01); m.prism([(a,y-a),(w*.5,y-b),(w*.5,y+b),(a,y+a)],d,mat,.01); m.prism([(-a,y-a),(-a,y+a),(-w*.5,y+b),(-w*.5,y-b)],d,mat,.01); m.prism([(-a,y-a),(a,y-a),(a,y+a),(-a,y+a)],d,mat,.0)
def heater(m,c,k,r,face,rim,cr,d=.12):   # 방패꼴 판
    P=[(-1,.95),(1,.95),(1,.15),(.78,-.45),(.42,-.92),(0,-1.25),(-.42,-.92),(-.78,-.45),(-1,.15)]
    with m.at(c,r,k): m.prism([(x*1.10,y*1.08) for x,y in P],d,rim,.03); 
    with m.at(c,r,k): 
        with m.at((0,0,d*.55)): m.prism(P,d*.6,face,.02)
        cross(m,(0,-.02,d*1.0),1.75,1.55,.30,cr,.08)
def temple(k,t):
    m=Mesh(); lv=LV[t]; A,B,T=PAINT,ALT,(METAL if t=='N' else TRIM); z=SZ[lv]; W,H=GLASS,HOT
    if k=='p':
        patch(m,sph(1.36,-1.7,1.7,-.95,1.35,(1,.95,1.05),(.04,.0,0),mail(16,8)),16,8,.07,B)
        patch(m,sph(1.52,-1.45,1.45,.18,1.30,(1,.92,1.06),(.06,.04,0)),12,4,.09,A,T)
        heater(m,(1.55,.42+.05*lv,0),.78*z,(-.12,pi/2,0),W if lv!=4 else H,T,H if lv!=4 else T)   # 어깨 방패
        if lv>=3: patch(m,sph(1.68,-1.2,1.2,.62,.84,(1,.92,1.06),(.06,.04,0)),12,1,.10,T)
        if lv>=4: [spike(m,(.95,1.10,q),.17,.62,(.55,1,q*.4),METAL,6) for q in (-.55,.55)]
    if k=='h':   # 통투구
        cy=lambda r0,r1,a0,a1,y0,y1,nu,nv,mat,rim=None,th=.05: patch(m,cylp(r0,r1,a0,a1,y0,y1,(1,1.10)),nu,nv,th,mat,rim)
        cy(1.10,1.17,-pi,pi,-.98,-.05,28,1,A); cy(1.17,1.10,-pi,pi,-.05,.86,28,1,A); cy(1.10,.74,-pi,pi,.86,1.10,28,1,A); cy(.74,.02,-pi,pi,1.10,1.17,28,1,A)
        cy(1.20,1.20,-pi,pi,.80,.92,28,1,T,None,.08); cy(1.16,1.17,-pi,pi,-1.02,-.90,28,1,T,None,.08)
        # 눈구멍을 가로지르는 띠와 앞 십자
        for s in (1,-1): patch(m,cylp(1.205,1.205,pi/2+s*.10,pi/2+s*1.05,.14,.23,(1,1.10)),8,1,.03,FRAME if lv<2 else GLOW); patch(m,cylp(1.24,1.24,pi/2+s*.06,pi/2+s*1.25,.25,.36,(1,1.10)),9,1,.07,T); patch(m,cylp(1.24,1.23,pi/2+s*.06,pi/2+s*1.25,.01,.12,(1,1.10)),9,1,.07,T)
        m.box((0,-.08,1.36),(.17,1.72,.12),T,.03)
        for s in (1,-1):
            for a in range(3):
                for b in range(3): an=pi/2-s*(.30+.20*a); plate(m,(1.20*math.cos(an),-.26-.19*b,1.32*math.sin(an)),[(-.038,-.05),(.038,-.05),(.038,.05),(-.038,.05)],.02,FRAME,.0,(0,pi/2-an,0))
        if lv>=1: patch(m,cylp(1.30,1.62,2.75,6.67,-.88,-1.28,(1,1.05),mail(20,3)),20,3,.06,B)   # 목을 덮는 사슬
        if lv>=2:   # 관
            n=8; hh=(0,0,.26,.44,.52,.44)[lv]; cy(1.17,1.24,-pi,pi,.92,1.10,28,1,T,None,.09)
            for i in range(n): a=i*2*pi/n+pi/2; plate(m,(1.22*math.cos(a),1.08,1.34*math.sin(a)),[(-.17,0),(.17,0),(.10,hh*.55),(.17,hh*.75),(0,hh*1.25),(-.17,hh*.75),(-.10,hh*.55)],.08,T,.02,(-.0,pi/2-a,0)); 
            [gem(m,(1.27*math.cos(a),1.01,1.39*math.sin(a)),.085,(math.cos(a),0,math.sin(a)),GLOW,T) for a in (pi/2,pi/2+.8,pi/2-.8)]
        if lv>=3: cross(m,(0,1.78+.06*lv,0),1.05+.10*(lv-3),.78,.17,GLOW if lv==5 else T,.14)
        if lv>=3: patch(m,lambda u,v:((u-.5)*(1.5+.5*v),.72-1.75*v,-1.18-.42*math.sin(v*2.2)-.07*math.sin(u*12)*v),14,7,.04,H if lv!=4 else H,T)   # 뒤로 늘어뜨린 천
    if k=='c':
        patch(m,sph(1.07,.20,2.94,-.90,.80,(1.02,.98,1.12),(0,.02,0),mail(22,11,.04)),22,11,.06,B)
        patch(m,sph(1.24,.52,2.62,-1.10,.66,(1.0,1.02,1.16),(0,.0,.02),lambda u,v:.10*(1-v)+.02*math.sin(u*14)*(1-v)),18,8,.05,W if lv!=4 else H,T)   # 겉옷
        cross(m,(0,.06,1.53),1.20,.96,.19,H if lv!=4 else T,.07,(-.02,0,0)); patch(m,cylp(.76,.94,.05,3.09,.66,.98,(1,1.2)),16,3,.07,A,T)
        if lv>=2: gem(m,(0,.18,1.60),.12,(0,.05,1),GLOW,T)
        if lv>=3: [patch(m,sph(1.19,1.57+s*.98,1.57+s*1.30,-.70,.60,(1.0,.98,1.12),(0,.02,0)),3,6,.07,A,T) for s in (1,-1)]
    if k=='w':
        patch(m,cylp(1.10,1.34,-pi,pi,-.02,-.92,(1,1.03),mail(26,6)),26,6,.06,B); patch(m,cylp(1.17,1.17,0,2*pi,-.10,.10,(1,1.04)),28,1,.09,RUB)
        L=1.35+.16*lv
        for a in (pi/2,-pi/2): patch(m,lambda u,v,a=a:((1.0+.18*v)*(u-.5)*1.10,.02-L*v,math.sin(a)*(1.30+.42*v+.05*math.sin(u*9+1)*v)),9,6,.05,W if lv!=4 else H,T)
        cross(m,(0,-.02-L*.60,1.63),.62,.50,.11,H if lv!=4 else T,.05,(-.18,0,0)); m.box((0,0,1.34),(.34,.28,.12),T,.03); [m.box((s*.62,-.02,1.10),(.14,.24,.10),T,.02,r=(0,s*.5,0)) for s in (1,-1)]
        if lv>=3: [patch(m,cylp(1.24,1.48,(0 if s>0 else pi)-.55,(0 if s>0 else pi)+.55,.0,-.80),8,3,.08,A,T) for s in (1,-1)]
    if k=='g':
        patch(m,cylp(1.36,1.18,-pi,pi,.02,-.92,(1,1),mail(16,6)),16,6,.08,B); patch(m,cylp(1.58,1.32,-1.7,1.7,-.12,-.80),12,4,.11,A,T); patch(m,cylp(1.42,1.95,-pi,pi,-.62,-.40),18,2,.09,A,T); patch(m,cylp(1.95,1.72,-1.2,1.2,.12,-.16),9,2,.11,A,T)
        if lv>=2:
            with m.at((1.95,-.36,0),(0,0,0),(1,.27,1)): heater(m,(0,0,0),1.0+.10*(lv-2),(0,pi/2,0),W if lv!=4 else H,T,H if lv!=4 else T,.16)
    if k=='f':
        patch(m,cylp(1.24,1.06,-pi,pi,-.10,-1.0,(1.05,1.12),mail(16,7)),16,7,.08,B); patch(m,cylp(1.46,1.16,.25,2.89,-.26,-1.02,(1.05,1.15),lambda u,v:.10*math.exp(-((u-.5)/.09)**2)),14,5,.10,A,T); patch(m,sph(1.0,.1,3.04,-.9,.9,(1.40,.20,1.55)),12,5,.12,A,T)
        if lv>=1: [patch(m,cylp(.10,.85,0,2*pi,0,.001),8,1,.1,T) if 0 else gem(m,(s*1.42,0,.2),.34,(s,0,.1),TRIM if lv<2 else GLOW,T) for s in (1,-1)]
        if lv>=2:
            with m.at((0,.02,1.62),(0,0,0),(1,.20,1)): cross(m,(0,0,0),1.6,1.3,.30,H if lv!=4 else T,.16)
        with m.at((0,-1.14,.7),(0,0,0),(1,.20,1)): m.box((0,.1,-.2),(1.75,1.2,2.2),A,.3); m.prism([(0,0),(0,0),(0,0)],.1,A) if 0 else None; m.box((0,-.05,1.5),(1.45,.9,1.7),A,.3,tx=.7,tz=.6); [m.box((0,.45-.10*i,.5+.5*i),(1.6-.12*i,.25,.22),T,.05) for i in range(3)]
    if k=='b' and lv>=1:   # 십자 망토
        L=2.2+.30*lv; f=lambda u,v:((u-.5)*(1.75+1.0*v),.78-L*v,-.08-.50*v-.11*math.sin(u*15+v*1.5)*(.25+v)); patch(m,f,24,10,.04,H if lv!=4 else H,T); cross(m,(0,.78-L*.42,-.42),1.25,1.0,.20,W if lv!=4 else T,.05,(.20,pi,0)); [m.cyl((s*.80,.80,.04),.15,.12,T,12,b=.03) for s in (1,-1)]
    return m
# ───────── 천익: 매끈한 흰 갑옷과 등 날개
def wingy(k,t):
    m=Mesh(); lv=LV[t]; A,B,T=P_(t); z=SZ[lv]; A,B=(B,A) if t!='N' else (A,B); T=TRIM
    if k=='p':
        with m.at((0,0,0),(0,0,-.12),z*.92):
            patch(m,sph(1.50,-1.9,1.9,-.30,1.45,(1,.92,1.05),(.06,.08,0)),16,7,.08,A,T); [patch(m,sph(1.60-.06*i,-1.35+.0*i,1.35,-.78-.26*i,-.36-.26*i,(1,.95,1.05),(.06,-.02-.18*i,0)),14,3,.08,B if i%2 else A,T) for i in range(2+(lv>=2))]
            gem(m,(1.55,.20,0),.24,(1,.15,0),GLOW if lv else TRIM,T); 
            if lv>=2: patch(m,sph(1.66,-1.7,1.7,.42,.62,(1,.92,1.05),(.06,.08,0)),16,1,.10,T)
    if k=='h':
        patch(m,cylp(1.17,1.20,.0,3.14,.20,.52,(1,1.10),lambda u,v:.0),18,2,.07,T); plate(m,(0,.42,1.30),[(-.26,-.12),(.26,-.12),(.14,.30),(0,.62+.12*lv),(-.14,.30)],.10,T,.03,(-.12,0,0)); gem(m,(0,.46,1.38),.15,(0,.1,1),GLOW,T)
        n=3+min(3,lv)
        for s in (1,-1):
            [feather(m,(s*1.14,.30-.13*i,.05-.05*i),(1.25+.20*lv)*(1-.13*i),.34,(0,s*(.95+.05*i),s*(.95-.20*i)),A if i%2==0 else B,s,.06) for i in range(n)]; m.cyl((s*1.18,.18,.10),.20,.14,T,12,(0,pi/2,0),.04)
        if lv>=3: patch(m,sph(1.14,2.9,6.52,-.2,1.5,(1,1.05,1.05),(0,.04,-.02)),20,7,.05,A,T)
        if lv==5: m.lathe([(.86,-.05),(1.0,-.03,T),(1.0,.03,T),(.86,.05,T),(.82,0,GLOW),(.86,-.05,GLOW)],36,(0,1.75,-.1),(pi/2-.15,0,0))
    if k=='c':
        patch(m,sph(1.09,.32,2.82,-.80,.76,(1.02,.98,1.12),(0,.02,0),lambda u,v:.05*(math.exp(-((u-.28)/.14)**2)+math.exp(-((u-.72)/.14)**2))*math.exp(-((v-.68)/.22)**2)),22,10,.07,A,T); [patch(m,sph(1.19,1.57+s*.10,1.57+s*1.10,-.70+.22*i,-.56+.24*i,(1.02,.98,1.12),(0,.02,0)),9,2,.05,B) for s in (1,-1) for i in range(1+min(3,lv))]
        gem(m,(0,.35,1.27),.18,(0,.1,1),GLOW if lv else TRIM,T); patch(m,cylp(.70,.80,.2,2.94,.70,.90,(1,1.2)),14,2,.06,T)
        if lv>=2: [feather(m,(s*.16,.35,1.25),.80,.20,(0,-s*.45,s*.30),T,s,.05) for s in (1,-1)]
    if k=='w':
        patch(m,cylp(1.16,1.16,0,2*pi,-.10,.12,(1,1.04)),28,2,.08,T); n=9; L=1.05+.16*lv
        for i in range(n): a=i*2*pi/n+pi/2; plate(m,(1.24*math.cos(a),-.05,1.26*math.sin(a)),[(-.30,.0),(.30,.0),(.38,-L*.55),(0,-L*(1.15 if i%2==0 else .85)),(-.38,-L*.55)],.06,A if i%2==0 else B,.02,(-.16*math.sin(a),pi/2-a,.0))
        gem(m,(0,.02,1.22),.14,(0,0,1),GLOW if lv else TRIM,T)
    if k=='g':
        patch(m,cylp(1.60,1.22,-2.6,2.6,-.06,-.90),16,6,.09,A,T); gem(m,(1.55,-.36,0),.30,(1,0,0),GLOW if lv else TRIM,T); [feather(m,(1.35,-.18-.14*i,-.25),1.15+.16*lv-.22*i,.50,(0,1.15,1.15-.18*i),B if i%2 else A,1,.12) for i in range(min(4,1+lv))] if lv else None
    if k=='f':
        patch(m,cylp(1.38,1.12,.0,3.14,-.12,-1.02,(1.05,1.15)),14,7,.09,A,T); patch(m,cylp(1.50,1.30,1.1,2.04,-.24,-.92,(1.05,1.15)),6,5,.12,B,T); 
        with m.at((0,.0,1.38),(0,0,0),(1,.20,1)): m.prism([(-.80,-.8),(.80,-.8),(.70,.4),(0,1.5),(-.70,.4)],.30,T,.08)
        if lv>=1: [feather(m,(s*1.25,-.12-.10*i,-.2),1.3+.30*lv-.35*i,.50,(0,s*.8,s*(.85-.25*i)),B if i%2 else A,s,.12) for s in (1,-1) for i in range(min(3,lv))]
        patch(m,sph(1.0,.2,2.94,-.2,1.2,(1.30,.12,2.6),(0,-1.16,.7)),12,5,.10,A,T)
    if k=='b':
        W=(1.0,1.6,2.1,2.7,2.7,3.4)[lv]; n=(4,6,7,9,9,11)[lv]; m.box((0,.35,-.10),(.70,.60,.16),T,.05)
        for s in (1,-1):
            for i in range(n):
                q=i/(n-1); L=W*(1-.62*q); feather(m,(s*(.22+.30*(1-q)*.6),.62-.62*q,-.16-.05*i),L,.30+.10*(1-q),(0,s*(.42+.35*q),s*(1.12-1.75*q)),A if i%2==0 else B,s,.04)
            for i in range(n//2): q=i/max(1,n//2-1); feather(m,(s*.20,.58-.42*q,-.10-.03*i),W*.42*(1-.4*q),.24,(0,s*.5,s*(1.0-1.5*q)),T if lv>=3 else B,s,.05)
    return m
ST=dict(K=knight,B=beast,D=dragon,R=rune,M=temple,W=wingy); PC='phcbwgf'
if __name__=='__main__':
    for s in ST:
        for t in 'NS':
            for k in PC:
                m=ST[s](k,t)
                if m.P: P,*_=m.done(); print(s,t,k,len(P),P.min((0,1)).round(2),P.max((0,1)).round(2))
