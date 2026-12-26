# 장 우두머리 여섯의 전용 한 벌과 무기 (2026-12-26 새 디자인). 몸에 붙는 판금·가죽에 보스마다 상징 하나.
#  1 흑철: 부러진 왕관과 맹세의 검 · 2 광기: 피의 제단 화로 · 3 붉은 그림자: 두건과 루비 · 4 거짓 빛: 금 간 후광 · 5 하늘 탑: 성가퀴와 아치 · 6 별밤: 월식
from town import *
from towndeep import shard,chain
P,A,D,ME,T,L,GL,G2,C=PAINT,ALT,FRAME,METAL,TRIM,RUB,GLOW,GLASS,HOT
_patch=patch
def patch(m,fn,nu,nv,th,mat,rim=None,rw=.055):   # 테두리는 어디서나 같은 얇은 폭
    if rim is None: return _patch(m,fn,nu,nv,th,mat)
    g=lambda k:np.array([fn(q,.5) if k==0 else fn(.5,q) for q in np.linspace(0,1,17)],float); L0,L1=[max(.2,np.linalg.norm(np.diff(g(k),axis=0),axis=1).sum()) for k in (0,1)]
    a,b=min(.2,rw/L0),min(.3,rw/L1); U=np.r_[0,np.linspace(a,1-a,nu+1),1]; V=np.r_[0,np.linspace(b,1-b,nv+1),1]
    return _patch(m,lambda u,v:fn(np.interp(u,np.linspace(0,1,nu+3),U),np.interp(v,np.linspace(0,1,nv+3),V)),nu+2,nv+2,th,mat,rim)
def cs(x,y,o=0.,r=1.17): return (x,y,.02+r*1.12*math.sqrt(max(.04,1-(x/(r*1.02))**2-((y-.02)/(r*.98))**2))+o)   # 가슴 앞면 위의 점
def ink(m,pts,w,mat,o=.045,r=1.17,n=0,close=False):   # 가슴판 위에 새긴 줄
    p=np.array(pts,float)
    if n: t=np.linspace(0,len(p)-1,n); p=np.c_[np.interp(t,range(len(p)),p[:,0]),np.interp(t,range(len(p)),p[:,1])]
    cord(m,[cs(x,y,o,r) for x,y in p],w,mat,5,close)
def spiral(x,y,s,a0,turn,n=16,r0=1.,r1=.18): return [(x+s*(r0+(r1-r0)*t)*math.cos(a0+turn*t),y+s*(r0+(r1-r0)*t)*math.sin(a0+turn*t)) for t in np.linspace(0,1,n)]
def scroll(m,w,mat,r=1.17,o=.045,y0=0.):   # 좌우로 뻗은 덩굴무늬
    for s in (1,-1):
        for x,y,q,a,t in ((.52,.34,.20,pi,-5.),(.80,.02,.15,pi*.6,5.),(.46,-.34,.17,pi*.9,5.2)): ink(m,[(s*px,py+y0) for px,py in spiral(x,y,q,a,t)],w,mat,o,r)
def riv(m,pts,r=.05,mat=T): [m.ball(p,r,mat,6) for p in pts]
def cape(m,L_,w0,w1,mat,rim,rag=0.,seed=1,fold=15,nu=34,nv=14,dep=1.0):   # 무릎까지 내려오는 망토: 어깨를 감싸고 주름이 아래로 갈수록 깊다
    L_*=1.72; w1*=1.16; g=np.random.RandomState(seed); K=1-rag*g.rand(nu+1)
    f=lambda u,v:(lambda k,e:((u-.5)*(w0*1.10+(w1-w0*1.10)*v**.8),.90-.10*e*e-L_*v*k,-.10+.26*e*e*(1-v*.7)-dep*(.30*v+.70*v*v)-(.05+.13*v)*math.sin(u*fold*1.25+.6)))(np.interp(u*nu,range(nu+1),K),2*u-1); patch(m,f,nu,nv,.035,mat,rim if not rag else None)
    cord(m,[(lambda p:(p[0],p[1]+.02,p[2]))(f(u,0)) for u in np.linspace(0,1,20)],.07,rim or T,6); return f
def lame(m,r,b0,b1,o,mat,rim,k=(1,.86,1.08),a=1.72,th=.09,dsp=None,nu=16,nv=4): patch(m,sph(r,-a,a,b0,b1,k,o,dsp),nu,nv,th,mat,rim)
def edge(m,r,b,o,w,mat,k=(1,.86,1.08),a=1.72): cord(m,[(o[0]+r*k[0]*math.cos(b)*math.cos(q),o[1]+r*k[1]*math.sin(b),o[2]+r*k[2]*math.cos(b)*math.sin(q)) for q in np.linspace(-a,a,26)],w,mat,6)
def dome(m,mat,r=1.14,b0=.02,k=(1,1.02,1.07),dsp=None,rim=None): patch(m,sph(r,-pi,pi,b0,1.57,k,(0,.05,-.02),dsp),30,8,.06,mat,rim)
def nape(m,mat,rim,r=1.15,lo=-.95,fl=0.): patch(m,sph(r,2.55,6.87,lo,.08,(1,1.05,1.06),(0,.05,-.02),(lambda u,v:fl*(1-v)**2) if fl else None),20,5,.06,mat,rim)
def cheeks(m,mat,rim,gap=.30,lo=-.92,r=1.17,back=1.75,pt=.0,z=1.09):   # 양 볼을 덮는 판: 가운데에 틈을 남긴다
    for s in (1,-1):
        f=lambda u,v,s=s:(lambda a,q:(q*math.cos(a),.05+(lo-.05)*v-pt*(1-u)*v,q*z*math.sin(a)))(pi/2-s*(gap+(back-gap)*u),(r-(.13+.10*(1-u))*v*v))
        patch(m,f,10,6,.07,mat,rim)
def brow(m,mat,y0=.02,y1=.26,r=1.19,z=1.09,rim=None): patch(m,cylp(r,r+.01,-pi,pi,y0,y1,(1,z)),32,1,.08,mat,rim)
def hoops(m,n,y0,h,r0,r1,mat,rim,a=pi,k=(1,1.04),th=.07):
    for i in range(n): q=i/max(1,n-1); patch(m,cylp(r0+(r1-r0)*q,r0+(r1-r0)*(q+.7/n),-a,a,y0-h*i,y0-h*(i+1.18),k),30,2,th,mat,rim)
def belt(m,mat,bk,y=.0,w=.11,r=1.13): patch(m,cylp(r,r,0,2*pi,y-w,y+w,(1,1.04)),30,1,.09,mat); [ringc(m,q,r+.045,(1,1.04),.024,bk,None,34) for q in (y-w,y+w)]
def tasset(m,a,y,w,h,mat,rim,out=.20,z=1.05,r=1.22):   # 허벅지 판
    with m.at((r*math.cos(a),y,r*z*math.sin(a)),(-out,pi/2-a,0)): m.prism([(-w/2,0),(w/2,0),(w*.52,-h*.60),(w*.22,-h*.92),(0,-h),(-w*.22,-h*.92),(-w*.52,-h*.60)],.09,mat,.03); [m.box((0,-h*q,.055),(w*.94,.035,.03),rim,.01) for q in (.08,.62)]
def cuff(m,mat,rim,r=1.62,y0=.10,y1=-.20,a=pi): patch(m,cylp(r,r*.88,-a,a,y0,y1),20,2,.11,mat,rim)
def vamb(m,under,mat,rim,r0=1.46,r1=1.28,a=1.9,y0=-.10,y1=-.90): patch(m,cylp(1.28,1.12,-pi,pi,.0,-.94),16,4,.08,under); patch(m,cylp(r0,r1,-a,a,y0,y1,(1,1),lambda u,v:.05*max(0,1-abs(u-.5)*7)),18,4,.11,mat,rim)
def couter(m,mat,rim):
    with m.at((0,0,0),(0,0,0),(1,.27,1)): m.lathe([(0,.62,rim),(.20,.55,rim),(.55,.40,mat),(.86,.10,mat),(.98,-.16,mat),(1.02,-.22,rim),(.94,-.26,rim)],14,(1.18,.10,0),(0,pi/2,0))
def greave(m,under,mat,rim,knee,r0=1.52,r1=1.30):
    patch(m,cylp(1.36,1.12,-pi,pi,-.12,-1.02,(1.05,1.12)),16,4,.09,under); patch(m,cylp(r0,r1,.10,3.04,-.16,-.95,(1.05,1.14),lambda u,v:.07*max(0,1-abs(u-.5)*6)),18,4,.12,mat,rim)
    patch(m,sph(1.0,.05,3.09,-1.0,1.05,(1.40,.17,1.62)),14,6,.12,knee,rim)
def sabaton(m,mat,rim,pt=0.):   # 발 전체를 덮는 판금 신
    with m.at((0,-1.14,.7),(0,0,0),(1,.20,1)):
        m.box((0,.15,-.25),(1.95,1.35,2.35),mat,.38); m.box((0,-.02,1.35),(1.82,1.05,1.95),mat,.40,tx=.80,tz=.70); m.box((0,-.55,.45),(2.0,.26,3.9),D,.1)
        for i in range(3): m.box((0,.60-.16*i,.62+.50*i),(1.62-.10*i,.10,.09),rim,.03,r=(.25,0,0))
def slot(m,s,a,y,w,h,mat,r=1.18): m.box((s*r*math.cos(a),y,r*1.09*math.sin(a)),(w,h,.05),mat,.01,r=(0,s*(pi/2-a),0))
# ── 상징: 가운데가 원점, 크기 약 1, 앞이 +z
def emb(m,b,d=.10):
    if b==1:   # 부러진 맹세의 검과 왕관
        m.prism([(-.09,.30),(.09,.30),(.09,-.30),(.02,-.22),(-.03,-.36),(-.09,-.26)],d,ME,.02); m.prism([(-.06,-.40),(.0,-.32),(.07,-.42),(.07,-.62),(0,-.86),(-.07,-.62)],d,ME,.02,taper=1.); m.box((0,.33,0),(.62,.10,d*1.3),T,.03); m.box((0,.52,0),(.09,.30,d),L,.02); m.ball((0,.72,0),.09,T,8)
        [m.prism([(s*.36,.02),(s*.62,.20),(s*.66,-.24),(s*.42,-.66),(s*.20,-.80),(s*.34,-.40)][::s],d*.8,T,.02) for s in (1,-1)]; m.box((0,-.36,.02),(.14,.05,d*1.1),GL,.01,r=(0,0,.4))
    if b==2:   # 제단 화로
        m.prism([(-.52,-.02),(.52,-.02),(.38,-.30),(.14,-.42),(.14,-.62),(.34,-.80),(-.34,-.80),(-.14,-.62),(-.14,-.42),(-.38,-.30)],d,T,.03); m.box((0,.0,0),(1.18,.11,d*1.4),T,.03)
        for x,h,w in ((0,.86,.17),(-.27,.56,.13),(.27,.56,.13)): m.prism([(x-w*.6,.05),(x+w*.6,.05),(x+w,.05+h*.32),(x+w*.35,.05+h*.62),(x+w*.12,.05+h),(x-w*.45,.05+h*.66),(x-w,.05+h*.30)],d*.9,GL,.03)
        [m.ball((x,-.16,d*.55),.055,GL,6) for x in (-.24,0,.24)]
    if b==3:   # 루비와 엇갈린 단검
        for s in (1,-1):
            with m.at((0,-.05,-.02),(0,0,s*.72)): m.prism([(-.075,-.22),(.075,-.22),(.065,-.70),(0,-1.0),(-.065,-.70)],d*.7,ME,.02); m.box((0,-.18,0),(.36,.07,d),T,.02); m.box((0,.36,0),(.08,1.0,d*.6),L,.02) if 0 else m.box((0,.02,0),(.08,.34,d*.8),L,.02); m.ball((0,.24,0),.07,T,7)
        m.prism([(0,.62),(.34,.22),(.24,-.30),(0,-.56),(-.24,-.30),(-.34,.22)],d*1.1,T,.03); m.lathe([(.36,.0,GL),(.30,.12,GL),(.12,.20,GL),(0,.20,GL)],6,(0,.03,d*.45),(0,0,.0),1)
    if b==4:   # 금 간 해
        for i in range(16):
            a=pi/2+i*pi/8; 
            if i in (13,): continue
            plate(m,(.44*math.cos(a),.44*math.sin(a),0),[(-.07,0),(.07,0),(.025,.52 if i%2==0 else .32),(-.025,.52 if i%2==0 else .32)],d*.7,T,.015,(0,0,a-pi/2))
        m.lathe([(0,.06,P),(.26,.06,P),(.36,.05,T),(.46,.02,T),(.47,-.05,T)],24,(0,0,d*.3)); m.lathe([(0,.10,GL),(.14,.07,GL),(.17,.03,T)],14,(0,0,d*.4)); cord(m,[(.10,.12,d*.75),(.20,.17,d*.7),(.25,.32,d*.6),(.40,.42,d*.4)],.022,D,4)
    if b==5:   # 탑
        m.prism([(-.34,-.80),(.34,-.80),(.26,.30),(-.26,.30)],d,P,.03); m.box((0,.36,0),(.70,.12,d*1.4),T,.03); [m.box((x,.52,0),(.15,.22,d*1.3),P,.03) for x in (-.27,0,.27)]; m.box((0,-.20,0),(.60,.07,d*1.3),T,.02); m.box((0,-.80,0),(.84,.11,d*1.5),T,.03)
        m.prism([(-.10,-.74),(.10,-.74),(.10,-.48),(.06,-.38),(0,-.34),(-.06,-.38),(-.10,-.48)],d*1.2,GL,.02); [m.prism([(x-.05,-.06),(x+.05,-.06),(x+.05,.10),(x,.18),(x-.05,.10)],d*1.2,GL,.01) for x in (-.11,.11)]; [m.prism([(s*.40,-.74),(s*.62,-.74),(s*.40,.02)][::s],d*.7,A,.02) for s in (1,-1)]
    if b==7: seat7(m,.68,.20,(0,),d*1.4); shard(m,(0,-.42,0),.80,.20,(0,1,.0),GL,6); [men(m,(q*.27,-.40,0),.16,.46-.08*(q>0),d*1.2,A,(0,0,-q*.20)) for q in (1,-1)]
    if b==6:   # 월식
        m.lathe([(0,.07,D),(.36,.05,D),(.40,.0,D)],28); a=np.linspace(-.62,pi+.62,30); a=a+pi; out=[(.62*math.cos(q),.62*math.sin(q)) for q in a]; inn=[(.46*math.cos(q),.09+.47*math.sin(q)) for q in np.linspace(pi+.52+pi,pi-.52,24)]; m.prism(out+inn,d,T,.015)
        cord(m,[(.405*math.cos(q),.405*math.sin(q),.05) for q in np.arange(34)*2*pi/34],.030,GL,5,True); [plate(m,(0,.80,0),[(-.05,0),(.05,0),(0,h)],d*.7,GL,.01,(0,0,r)) for h,r in ((.30,0),(.22,pi/2),(.22,-pi/2),(.30,pi))]
def seat7(m,R,w=.13,lit=(0,),d=.10):   # 일곱 자리가 패인 고리: 맨 위 하나만 빛난다
    m.lathe([(R-w,-d*.4,P),(R-w,d*.4,T),(R-w*.7,d*.6,P),(R+w*.7,d*.6,P),(R+w,d*.4,T),(R+w,-d*.4,P)],42)
    for i in range(7):
        a=pi/2+i*2*pi/7; c=(R*math.cos(a),R*math.sin(a),d*.62)
        m.lathe([(0,.02,D),(w*.62,.02,D),(w*.80,.05,T),(w*.95,.0,T)],10,c)
        if i in lit: m.lathe([(w*.70,.03,GL),(w*.45,.12,GL),(0,.16,GL)],6,c,(0,0,0),1)
def crack(m,S,seed,n,w=.022,o=.055,r=1.17,L=.5):   # 돌판에 번진 보랏빛 금
    g=np.random.RandomState(seed)
    for x,y,a in S:
        p=[(x,y)]
        for i in range(n): a+=g.uniform(-.8,.8); p.append((p[-1][0]+L/n*math.cos(a),p[-1][1]+L/n*math.sin(a)))
        ink(m,p,w,GL,o,r); q=p[n//2]; ink(m,[q,(q[0]+L*.3*math.cos(a+1.2),q[1]+L*.3*math.sin(a+1.2))],w*.7,GL,o,r)
def men(m,c,w,h,d,mat,r=(0,0,0),k=0.):   # 거칠게 선 돌
    with m.at(c,r): m.prism([(-w*.52,0),(w*.52,0),(w*.46,h*.58),(w*(.30-k),h*.95),(-w*(.02+k),h),(-w*.38,h*.80),(-w*.48,h*.45)],d,mat,min(w,d)*.22)
# ── 1 흑철 기사단
def s1(k):
    m=Mesh()
    if k=='h':
        dome(m,P,1.15,.0); patch(m,lambda u,v:((v-.5)*.13,.05+1.27*math.sin(.25+u*2.75),-.02+1.30*math.cos(.25+u*2.75)),18,1,.12,A); [spike(m,(0,.05+1.30*math.sin(q),-.02+1.33*math.cos(q)),.10,.34,(0,math.sin(q),math.cos(q)-.5),P,5) for q in (1.25,1.6,1.95,2.3,2.65)]; nape(m,P,T,1.17,-.98,.16); cheeks(m,P,T,.05,-1.02,1.20,1.70,.12,1.13)
        brow(m,A,.16,.40,1.21,1.10,T); m.box((0,.06,1.30),(.98,.085,.10),GL,.01); m.box((0,.13,1.33),(1.14,.05,.12),T,.02); m.box((0,-.02,1.33),(1.14,.05,.12),T,.02); [m.box((s*(.14+.13*i),-.42-.10*(j%2),1.30-.05*i),(.045,.17,.06),D,.01,r=(0,s*.22*i,0)) for s in (1,-1) for i in range(3) for j in (0,1,2)[:2]]
        for i,h in enumerate((.86,.58,.72,.26,.66,.50,.20,.60,.70,.40)):   # 부러진 왕관
            a=pi/2+i*2*pi/10; q=h<.30; m_=[(-.17,0),(.17,0),(.13,h*.6),(.02,h),(-.12,h*.55)] if not q else [(-.17,0),(.17,0),(.16,h*.6),(.04,h*.5),(-.05,h),(-.16,h*.4)]; plate(m,(1.22*math.cos(a),.38,1.33*math.sin(a)),m_,.08,T,.02,(-.04,pi/2-a,0)); m.ball((1.26*math.cos(a),.28,1.37*math.sin(a)),.05,GL if i==0 else ME,6)
    if k=='p':
        for r,b0,b1,o,mt in ((1.24,-.78,-.20,(.10,-.62,0),A),(1.34,-.60,.0,(.10,-.34,0),P),(1.44,-.30,.50,(.08,-.08,0),A),(1.50,.10,1.45,(.02,.02,0),P)): lame(m,r,b0,b1,o,mt,T)
        patch(m,cylp(1.18,1.42,1.9,4.1,.92,1.62,(.86,1.0)),12,3,.08,P,T)   # 목을 막는 세운 판
        riv(m,[(.08+1.50*math.cos(.42)*math.cos(a),.12+1.50*.86*math.sin(.42)-.12,1.62*math.cos(.42)*math.sin(a)) for a in np.linspace(-1.4,1.4,7)],.055)
        with m.at((1.42,.55,0),(0,pi/2,0),.42): 
            with m.at((0,0,0),(-.50,0,0)): emb(m,1,.16)
    if k=='c':
        patch(m,CH(1.10,.22,2.92,-.94,.80),20,8,.05,D); patch(m,CH(1.17,.34,2.80,-.90,.62,lambda u,v:.035*max(0,1-abs(u-.5)*9)+.012*math.cos((u-.5)*46)*(v<.72)),44,8,.08,P,T); patch(m,cylp(.74,.98,.0,pi,.62,1.0,(1,1.2)),18,3,.08,A,T); patch(m,CH(1.24,.62,2.52,-.98,-.52),14,2,.07,A,T)
        with m.at(cs(0,.06,.10,1.2),(-.04,0,0),.62): emb(m,1,.16)
        for s in (1,-1): ink(m,[(s*.30,.62),(s*.62,.40),(s*.86,.0),(s*.80,-.42)],.035,T,.07,1.17,14); chain(m,[(s*.86,.70,.70),(s*.52,.34,1.24),(s*.26,.42,1.40)],.055,ME)
    if k=='w':
        hoops(m,3,-.06,.20,1.11,1.27,P,T); belt(m,L,T,.02); [tasset(m,pi/2+s*a,-.56,.58,h,A,T) for s in (1,-1) for a,h in ((.52,.72),(1.25,.62))]; m.box((0,.02,1.30),(.42,.34,.12),T,.05); 
        with m.at((0,.02,1.38),(0,0,0),.20): emb(m,1,.3)
        patch(m,lambda u,v:((.50+.08*v)*(u-.5)*1.2,-.10-(1.25-.22*abs(math.sin(u*9)))*v,1.36+.36*v),10,6,.04,C)
    if k=='g': vamb(m,L,P,T); cuff(m,A,T,1.66,.02,-.22); couter(m,P,T); [patch(m,cylp(1.50-.05*i,1.50-.05*i,-1.9,1.9,-.40-.18*i,-.44-.18*i),16,1,.12,T) for i in range(2)]; gem(m,(1.54,-.62,0),.16,(1,0,0),GL,T)
    if k=='f':
        greave(m,L,P,T,A); [patch(m,cylp(1.60-.05*i,1.60-.05*i,.3,2.84,-.34-.24*i,-.38-.24*i,(1.05,1.14)),14,1,.10,T) for i in range(2)]; gem(m,(0,.0,1.70),.20,(0,0,1),GL,T); sabaton(m,P,T)
    if k=='b': f=cape(m,2.35,1.75,2.55,C,None,.16,3); None; [m.lathe([(0,.10,T),(.16,.07,T),(.17,-.04,T)],10,(s*.82,.84,.08)) for s in (1,-1)]
    return m
# ── 2 광기의 제단
def s2(k):
    m=Mesh()
    if k=='h':
        dome(m,P,1.14,.0,(1,1.06,1.07),lambda u,v:.016*math.cos(u*2*pi*14)*(1-v)); patch(m,lambda u,v:((v-.5)*.10,.05+(1.24+.16*math.sin(u*pi)**2)*math.sin(.55+u*2.2),-.02+(1.24+.10*math.sin(u*pi))*math.cos(.55+u*2.2)),16,1,.10,T)
        [m.prism([(0,0),(0,0)],.1,P) for _ in ()]; [plate(m,(0,1.22+.02*i,.52-.34*i),[(-.10,-.15),(.10,-.15),(.13,h*.30),(.05,h*.62),(.02,h),(-.07,h*.62),(-.13,h*.30)],.07,(T,A)[i%2],.02,(0,pi/2,0)) for i,h in enumerate((.42,.62,.74,.62,.42))]   # 불꽃 볏
        for s_ in (1,-1): plate(m,(s_*1.22,.22,.12),[(-.16,-.10),(.16,-.10),(.20,.22),(.02,.72),(-.02,.36),(-.20,.62),(-.16,.20)],.07,T,.02,(-.10,s_*pi/2,0)); m.lathe([(0,.08,GL),(.10,.05,GL),(.15,.0,T)],10,(s_*1.27,.22,.12),(0,s_*pi/2,0))
        brow(m,A,.02,.30,1.20,1.09,T); cord(m,[(1.25*math.cos(a),.335+.02*math.sin(a*3),1.36*math.sin(a)) for a in np.arange(40)*2*pi/40],.055,C,6,True)
        cheeks(m,P,T,.40,-.86,1.17,1.75,.10,1.10); patch(m,sph(1.12,2.62,6.80,-1.02,.06,(1,1.05,1.05),(0,.05,-.02)),20,5,.05,D); scales(m,lambda u,v:(((1.17)*math.cos(2.72+u*3.98),-.0-1.0*(1-v),1.20*math.sin(2.72+u*3.98)-.02),(math.cos(2.72+u*3.98),0,math.sin(2.72+u*3.98)),(0,-1,0)),17,6,.27,A,L,.4)   # 비늘 드림
        m.box((0,-.02,1.26),(.13,.62,.09),T,.03); 
        with m.at((0,.42,1.42),(-.10,0,0),.52): emb(m,2,.18)
        None
    if k=='p':
        for i,(r,b0,b1,o) in enumerate(((1.26,-.82,-.10,(.10,-.55,0)),(1.38,-.55,.20,(.08,-.24,0)),(1.46,-.16,.72,(.05,.0,0)))): lame(m,r,b0,b1,o,P if i%2 else A,T); [plate(m,(o[0]+r*math.cos(b0)*math.cos(a),o[1]+r*.86*math.sin(b0)+.05,o[2]+r*1.08*math.cos(b0)*math.sin(a)),[(-.11,0),(.11,0),(.07,-.20),(0,-.30),(-.07,-.20)],.05,T,.015,(-.05,pi/2-a,0)) for a in np.linspace(-1.5,1.5,9)] if i<2 else None
        lame(m,1.50,.52,1.50,(.03,.0,0),P,T); m.lathe([(0,-.02,T),(.50,-.02,T),(.62,.10,T),(.66,.26,T),(.60,.28,T),(.52,.14,D),(0,.12,D)],18,(.10,1.18,0),(-pi/2,0,0)); [m.lathe([(0,0,GL),(.19*k,.12,GL),(.13*k,.34*k,GL),(0,.85*k,GL)],7,(.10+R*math.cos(q),1.28,R*math.sin(q)),(-pi/2,0,0)) for q,k,R in ((0,1.05,0),(.4,.62,.27),(1.5,.72,.25),(2.7,.55,.28),(3.9,.70,.25),(5.2,.58,.28))]
        cord(m,[(.05+1.50*math.cos(a),-.05,1.60*math.sin(a)) for a in np.linspace(-1.6,1.6,24)],.075,C,6)
    if k=='c':
        patch(m,CH(1.09,.22,2.92,-.94,.80),20,8,.05,C); scales(m,lambda u,v:((lambda a,b:((1.14*1.02*math.cos(b)*math.cos(a),.02+1.14*.98*math.sin(b),1.14*1.12*math.cos(b)*math.sin(a)),(math.cos(a),.1,math.sin(a)),(0,-1,0)))(.42+2.30*u,-.88+1.46*v)),13,7,.30,P,A,.35)
        patch(m,CH(1.23,.95,2.19,-.42,.50),14,6,.07,T,ME); m.lathe([(.34,.02,D),(.62,.02,D),(.66,.08,T),(.60,.12,T),(.36,.12,T),(.30,.06,T)],26,cs(0,.05,.02,1.23))
        with m.at(cs(0,.02,.12,1.23),(-.03,0,0),.44): emb(m,2,.2)
        patch(m,cylp(.74,1.02,.0,pi,.62,.98,(1,1.2)),20,3,.07,P,T); [m.lathe([(0,.07,T),(.10,.05,T),(.11,-.03,T)],10,cs(x,.70-.55*abs(x)*.2,.10,1.15)) for x in (-.56,-.28,0,.28,.56)]
        for s in (1,-1): cord(m,[(s*(.72+.05*math.sin(t*3)),.86-1.7*t,.62+.72*math.sin(t*pi)**.7) for t in np.linspace(0,1,12)],.10,C,6)
    if k=='w':
        scales(m,cfn(1.09,1.34,-pi,pi,-.10,-1.0,(1,1.03)),18,6,.30,P,A,.35); belt(m,C,T,.02,.15); [ (cord(m,[(1.30*math.cos(a),-.14,1.35*math.sin(a)),(1.42*math.cos(a),-.62,1.48*math.sin(a))],.03,T,5),m.lathe([(0,.10,T),(.11,.04,T),(.09,-.14,GL),(0,-.24,GL)],8,(1.43*math.cos(a),-.68,1.49*math.sin(a)),(-pi/2,0,0))) for a in (pi/2+.75,pi/2-.75,pi/2+1.35,pi/2-1.35)]
        with m.at((0,.02,1.34),(0,0,0),.30): m.lathe([(0,-.1,T),(1.0,-.1,T),(1.05,.1,T),(.85,.15,D),(0,.15,D)],20); emb(m,2,.4)
        patch(m,lambda u,v:((.62+.14*v)*(u-.5)*1.2,-.12-(1.42-.16*abs(math.sin(u*11)))*v,1.36+.42*v+.02*math.sin(u*9)),12,7,.04,C); [m.box((0,-1.0-.12*i,1.68+.03*i),(.70,.045,.05),T,.01) for i in range(2)]
    if k=='g':
        [patch(m,cylp(1.36-.05*i+.05*(i%2),1.30-.05*i,-pi,pi,-.14-.13*i,-.31-.13*i),16,1,.09,C if i%2 else L) for i in range(6)]; patch(m,cylp(1.52,1.36,-1.2,1.2,-.16,-.88),14,4,.10,P,T); cuff(m,T,ME,1.64,.06,-.12); couter(m,P,T)
        with m.at((1.52,-.46,0),(0,pi/2,0),(.62,.62*.27,.62)): emb(m,2,.2)
    if k=='f':
        [patch(m,cylp(1.38-.04*i,1.33-.04*i,-pi,pi,-.16-.15*i,-.33-.15*i,(1.05,1.12)),16,1,.09,C if i%2 else L) for i in range(6)]; patch(m,cylp(1.54,1.34,.35,2.79,-.18,-.92,(1.05,1.14),lambda u,v:.05*max(0,1-abs(u-.5)*6)),16,4,.11,P,T); patch(m,sph(1.0,.05,3.09,-1.0,1.05,(1.40,.17,1.62)),14,6,.12,A,T); m.lathe([(0,.10,GL),(.22,.06,GL),(.30,.0,T),(.34,-.06,T)],12,(0,0,1.66),(0,0,0)); sabaton(m,P,T)
    if k=='b':
        f=cape(m,2.15,1.70,2.35,C,None,.10,5,13); [cord(m,[(lambda p:(p[0],p[1],p[2]-.03))(f(u,q)) for u in np.linspace(.02,.98,26)],.032,T,5) for q in (.62,.68,.74)]; None; [m.lathe([(0,.10,T),(.18,.07,T),(.19,-.04,T)],12,(s*.82,.84,.08)) for s in (1,-1)]
    return m
# ── 3 붉은 그림자
def s3(k):
    m=Mesh()
    if k=='h':   # 깊은 두건과 얼굴 아래 가리개
        f=lambda u,v:(lambda a,b:(1.20*math.cos(b)*math.cos(a)*(1+.04*math.sin(a*6)*(1-v)),.06+1.16*math.sin(b)+.10*max(0,math.sin(a))*math.cos(b),-.04+(1.22+.16*max(0,math.sin(a))*math.cos(b))*math.cos(b)*math.sin(a)))(-pi+u*2*pi,.10+1.47*v); patch(m,lambda u,v:(lambda p:(p[0]*(1+.022*math.sin(u*70+v*7)*(1-v)),p[1]+.10*max(0,-math.sin(-pi+u*2*pi))*v*(1-v)*2,p[2]*(1+.022*math.sin(u*70+v*7)*(1-v))))(f(u,v)),56,9,.07,C); cord(m,[(0,.06+1.18*math.sin(q)+.10*max(0,math.cos(q)),-.04+(1.24+.16*max(0,math.cos(q)))*math.cos(q)) for q in np.linspace(.25,pi-.1,16)],.035,T,5)
        patch(m,lambda u,v:(lambda a,q:(q*math.cos(a),.18-1.30*v,-.04+q*1.03*math.sin(a)))(2.30+u*4.82,1.19+.14*v+.03*math.sin(u*26)*v),28,6,.07,C)
        cord(m,[(1.18*math.cos(a),.16+.42*math.sin(a),1.02+.36*math.sin(a)) for a in np.linspace(-.05,pi+.05,18)],.075,T,6); [cord(m,[(s*1.16,.16,1.0),(s*1.13,-.40,.94),(s*.98,-1.0,.92)],.07,T,6) for s in (1,-1)]; m.prism([(-.10,0),(.10,0),(.05,-.22),(0,-.32),(-.05,-.22)],.08,T,.02) if 0 else None
        patch(m,lambda u,v:(lambda a,q:(q*math.cos(a),-.10-.82*v+.10*(1-v)*abs(u-.5)*2,q*1.10*math.sin(a)))(pi*.10+u*pi*.80,1.10-.16*v*v),16,5,.06,P,T); m.prism([(-.05,-.10),(.05,-.10),(.03,-.86),(-.03,-.86)],.06,T,.01) if 0 else [m.box((s*(.22+.15*i),-.46-.05*i,1.10-.10*i),(.05,.26,.06),GL,.01,r=(0,s*.32*(i+1)*.7,s*.18)) for s in (1,-1) for i in range(3)]
        with m.at((0,.72,1.36),(-.35,0,0),.34): m.prism([(0,.62),(.40,.22),(.26,-.40),(0,-.70),(-.26,-.40),(-.40,.22)],.16,T,.04); m.lathe([(.44,.0,GL),(.34,.16,GL),(.14,.26,GL),(0,.26,GL)],6,(0,-.02,.08),(0,0,0),1)
    if k=='p':   # 겹친 가죽 깃, 왼쪽 오른쪽 같은 낮은 어깨
        for i,(r,b0,b1,o) in enumerate(((1.22,-.90,-.15,(.10,-.62,0)),(1.32,-.70,.05,(.09,-.36,0)),(1.42,-.45,.35,(.07,-.12,0)),(1.46,-.05,1.45,(.02,.02,0)))): patch(m,lambda u,v,r=r,b0=b0,b1=b1,o=o:(lambda a,b:(o[0]+r*math.cos(b)*math.cos(a),o[1]+r*.84*math.sin(b),o[2]+r*1.08*math.cos(b)*math.sin(a)))(-1.72+3.44*u,b0-.20*(1-v)*max(0,1-abs(((u*3)%1)-.5)*2)+(b1-b0)*v),24,4,.08,P if i%2 else A,T)
        shard(m,(.62,.98,.10),.62,.15,(.75,.75,-.1),GL,6); shard(m,(.38,1.10,-.22),.46,.12,(.45,1,-.35),GL,6); shard(m,(.50,1.02,.42),.40,.11,(.45,.9,.5),GL,6); patch(m,cylp(1.10,1.26,2.0,4.0,.86,1.32,(.86,1.0)),12,2,.07,L,T)
    if k=='c':
        patch(m,CH(1.10,.22,2.92,-.94,.80),20,8,.05,C)
        for i in range(4): y=.42-.33*i; patch(m,lambda u,v,y=y:(lambda x:cs(x,y-.36*v-.16*max(0,1-abs(x)*2.2),.05+.01*i,1.13))((u-.5)*1.72*(1-.06*i)),18,2,.07,P if i%2 else A,T)   # 겹친 가죽 판
        for s in (1,-1): cord(m,[(s*(-.80+1.55*t),.80-1.55*t,.66+.76*math.sin(min(1,max(0,t*1.02))*pi)**.75) for t in np.linspace(0,1,14)],.10,L,6); [m.box(cs(s*(-.34+.40*q)*1.0,.32-.42*q,.18,1.2),(.12,.20,.06),T,.02,r=(0,0,-s*.75)) for q in (0,1.6)]
        with m.at(cs(0,.02,.16,1.2),(0,0,0),.44): emb(m,3,.24)
        patch(m,cylp(.76,1.02,-.1,pi+.1,.58,1.02,(1,1.2),lambda u,v:.03*math.sin(u*22)),22,4,.09,C); 
    if k=='w':
        patch(m,cylp(1.16,1.34,-pi,pi,-.02,-.78,(1,1.04),lambda u,v:.02*math.sin(u*50)*v),36,4,.05,C); [tasset(m,pi/2+s*a,-.10,.56,h,P if i%2 else A,T,.16) for s in (1,-1) for i,(a,h) in enumerate(((.42,.98),(1.0,1.12),(1.62,.96)))]
        belt(m,L,T,.02,.10); cord(m,[(1.30*math.cos(a),-.16-.12*math.cos(a),1.36*math.sin(a)) for a in np.arange(34)*2*pi/34],.085,L,6,True); [m.prism([(x-.10,-.12),(x+.10,-.12),(x+.08,-.62),(x,-.78),(x-.08,-.62)],.10,L,.02) for x in ()]
        for a in (pi/2+.72,pi/2-.72):
            with m.at((1.42*math.cos(a),-.16,1.48*math.sin(a)),(-.10,pi/2-a,.18 if a>pi/2 else -.18),.62): m.prism([(-.12,0),(.12,0),(.09,-.60),(0,-.82),(-.09,-.60)],.12,L,.03); m.box((0,.05,0),(.36,.07,.14),T,.02); m.box((0,.22,0),(.09,.30,.09),L,.02); m.ball((0,.40,0),.08,GL,6)
        with m.at((0,.02,1.34),(0,0,0),.22): emb(m,3,.4)
    if k=='g':
        vamb(m,C,P,T,1.44,1.26,1.6); [m.box((1.46-.12*i,-.22-.20*i,0),(.10,.05,1.5),T,.02) for i in range(0)]; [patch(m,cylp(1.50-.05*i,1.46-.05*i,-pi,pi,-.24-.22*i,-.31-.22*i),18,1,.09,L) for i in range(3)]; cuff(m,A,T,1.60,.10,-.14); gem(m,(1.52,-.04,0),.24,(1,0,0),GL,T)
        with m.at((0,0,0),(0,0,0),(1,.27,1)): shard(m,(1.38,-1.5,0),1.15,.20,(.9,-.9,0),GL,5)
    if k=='f':
        patch(m,cylp(1.38,1.14,-pi,pi,-.10,-1.02,(1.05,1.12)),16,4,.09,C); [patch(m,lambda u,v,i=i:(lambda a,r:(r*1.05*math.cos(a),-.14-.25*i-.30*v-.08*max(0,1-abs(u-.5)*4)*v,r*1.14*math.sin(a)))(.25+2.64*u,1.52-.07*i-.03*v),16,2,.10,P if i%2 else A,T) for i in range(3)]; patch(m,sph(1.0,.05,3.09,-1.0,1.05,(1.36,.16,1.56)),14,6,.12,P,T); gem(m,(0,.0,1.62),.22,(0,0,1),GL,T); [patch(m,cylp(1.50-.10*i,1.50-.10*i,-pi,pi,-.40-.30*i,-.45-.30*i,(1.05,1.12)),16,1,.08,L) for i in range(2)]; sabaton(m,A,T)
    if k=='b':   # 두 갈래로 찢긴 짧은 망토
        for s in (1,-1):
            g=np.random.RandomState(7+s); K=1-.16*g.rand(17); patch(m,lambda u,v,s=s:(lambda x,k:(s*(.02+.10*v+x*(1.0+.55*v)),.88-.10*x*x-(2.9+.9*u)*v*k,-.10+.24*x*x*(1-v*.7)-.95*(.3*v+.7*v*v)-(.05+.12*v)*math.sin(u*9+.5)))(u,np.interp(u*16,range(17),K)),16,13,.035,C)
        cord(m,[(x,.90-.10*x*x,-.10+.24*x*x) for x in np.linspace(-1.02,1.02,18)],.07,T,6)
        None; gem(m,(0,.80,-.16),.14,(0,0,-1),GL,T)
    return m
# ── 4 거짓 빛의 신전
def s4(k):
    m=Mesh()
    if k=='h':
        dome(m,P,1.15,.0); nape(m,P,T,1.16,-.96); cheeks(m,P,T,.16,-1.0,1.19,1.75,.14,1.12); brow(m,T,.04,.24,1.21,1.10); patch(m,lambda u,v:((v-.5)*.16,.05+1.24*math.sin(.35+u*2.6),-.02+1.27*math.cos(.35+u*2.6)),18,1,.09,T)
        [ink_ for ink_ in ()]; [cord(m,[(s*1.20*math.cos(b)*math.cos(a),.05+1.21*math.sin(b),-.02+1.27*math.cos(b)*math.sin(a)) for a,b in [(1.45-.20*t-.5*math.sin(t*2),.30+.85*t) for t in np.linspace(0,1,10)]],.035,T,5) for s in (1,-1)]
        R=1.70   # 금 간 후광
        for i in range(18):
            a=pi/2+i*2*pi/18; 
            if i in (3,): continue
            dy=.10 if i in (2,4) else 0; plate(m,((R+dy)*math.cos(a)*1.0,.22+(R+dy)*math.sin(a),-.62),[(-.27,-.07),(.27,-.07),(.27,.07),(-.27,.07)],.09,T,.02,(0,0,a-pi/2+(.10 if dy else 0))); L_=.38 if i%3==0 else .20; plate(m,((R+.06+dy)*math.cos(a),.22+(R+.06+dy)*math.sin(a),-.62),[(-.07,0),(.07,0),(0,L_)],.06,T if i%3 else GL,.01,(0,0,a-pi/2))
        [m.box((s*1.24,.22,-.40),(.16,.12,.52),T,.03) for s in (1,-1)]; gem(m,(0,.14,1.36),.17,(0,.05,1),GL,T); m.box((0,.42,1.28),(.10,.30,.10),T,.03)
        [slot(m,s,pi/2-.52,-.04,.36,.075,D,1.20) for s in (1,-1)]
    if k=='p':
        for i,(r,b0,b1,o) in enumerate(((1.26,-.80,-.10,(.10,-.56,0)),(1.38,-.55,.20,(.08,-.24,0)),(1.48,-.12,1.45,(.03,.0,0)))): lame(m,r,b0,b1,o,P,T)
        [cord(m,[(.03+1.52*math.cos(b)*math.cos(a),1.52*.86*math.sin(b),1.52*1.08*math.cos(b)*math.sin(a)) for b in np.linspace(.10,1.35,9)],.04,T,5) for a in (-1.15,-.60,.60,1.15)]
        with m.at((1.30,.68,0),(0,pi/2,0),.52): 
            with m.at((0,0,0),(-.62,0,0)): emb(m,4,.2)
        patch(m,lambda u,v:(lambda a:(1.36*math.cos(a)+.10*v,-.78-.62*v,1.42*math.sin(a)))(-.95+1.9*u),14,3,.04,C,T)   # 늘어진 띠
    if k=='c':
        patch(m,CH(1.09,.22,2.92,-.94,.80),20,8,.05,C); patch(m,CH(1.17,.34,2.80,-.92,.62,lambda u,v:.03*max(0,1-abs(u-.5)*8)),30,8,.08,P,T); scroll(m,.030,T,1.17,.05); patch(m,cylp(.74,1.04,.0,pi,.60,.98,(1,1.2)),20,3,.08,T,P); patch(m,CH(1.24,.70,2.44,-.98,-.56),14,2,.07,T,P)
        with m.at(cs(0,.10,.10,1.2),(-.05,0,0),.56): emb(m,4,.18)
        for s in (1,-1): patch(m,lambda u,v,s=s:(lambda x,y:cs(x,y,.11,1.17))(s*(.30+.18*u+.10*v),.72-.0*u-1.50*v) if 0 else (s*(.62+.22*u),.80-1.62*v,.80+.62*math.sin(min(1,.18+v*.72)*pi)**.8-.18*u),4,10,.04,C,T)   # 영대
    if k=='w':
        hoops(m,2,-.06,.22,1.11,1.22,P,T); belt(m,T,P,.02,.11); [tasset(m,pi/2+s*a,-.42,.56,h,P,T) for s in (1,-1) for a,h in ((.70,.80),(1.35,.70))]
        for w,o,L_,mt in ((.74,0,1.62,C),(.42,.04,1.36,P)): patch(m,lambda u,v,w=w,o=o,L_=L_:((w+.10*v)*(u-.5)*1.15,-.10-L_*v+(.16*v*(1-2*abs(u-.5)) if 0 else -.14*v*(1-2*abs(u-.5))),1.36+o+.44*v+.02*math.sin(u*9)),10,7,.035,mt,T)
        with m.at((0,-.95,1.72),(-.28,0,0),.30): emb(m,4,.14)
        with m.at((0,.02,1.34),(0,0,0),.26): emb(m,4,.4)
    if k=='g':
        vamb(m,C,P,T); cuff(m,P,T,1.68,.02,-.24); couter(m,T,P); [cord(m,[(1.52*math.cos(q),-.32-.46*t,1.52*math.sin(q)) for t,q in [(t,s*(.15+.9*math.sin(t*pi))) for t in np.linspace(0,1,9)]],.06,T,5) for s in (1,-1)]; gem(m,(1.52,-.55,0),.20,(1,0,0),GL,T)
    if k=='f':
        greave(m,C,P,T,T); [cord(m,[(1.60*math.cos(q),-.34-.48*t,1.72*math.sin(q)) for t,q in [(t,pi/2+s*(.12+.7*math.sin(t*pi))) for t in np.linspace(0,1,9)]],.06,T,5) for s in (1,-1)]; gem(m,(0,.0,1.70),.22,(0,0,1),GL,T); sabaton(m,P,T)
    if k=='b':
        f=cape(m,2.45,1.75,2.65,C,T,0.,1,15); [cord(m,[(lambda p:(p[0],p[1],p[2]-.03))(f(u,q)) for u in np.linspace(.02,.98,28)],.030,T,5) for q in (.86,.91)]
        with m.at((0,-1.35,-.80),(.34,pi,0),.95): emb(m,4,.10)
        None
    return m
# ── 5 하늘 탑
def battl(m,fn,n,w,h,d,mat):   # 성가퀴 줄
    for i in range(n): p,ry,tl=fn(i/n); m.box(p,(w,h,d),mat,.03,r=(tl,ry,0))
def arch(m,c,w,h,d,mat,inn,r=(0,0,0)):
    with m.at(c,r): ol=[(-w/2,0),(w/2,0),(w/2,h*.55)]+[(w/2*math.cos(a),h*.55+h*.45*math.sin(a)) for a in np.linspace(.2,pi-.2,7)]+[(-w/2,h*.55)]; m.prism(ol,d,mat,.02); m.prism([(x*.62,y*.86) for x,y in ol],d*1.25,inn,.01)
def s5(k):
    m=Mesh()
    if k=='h':
        dome(m,P,1.14,.0,(1,1.04,1.07)); nape(m,P,T,1.16,-.96); cheeks(m,A,T,.24,-.98,1.18,1.75,.12,1.12); m.box((0,-.06,1.31),(.13,.60,.09),T,.03); brow(m,A,.02,.30,1.21,1.09,T)
        [patch(m,lambda u,v,a=a:((lambda q,w:(1.18*math.sin(q)*math.cos(a)-w*math.sin(a),.05+1.24*math.cos(q),-.02+1.26*math.sin(q)*math.sin(a)+w*math.cos(a)))(-1.35+2.7*u,(v-.5)*.09)),16,1,.05,T) for a in np.arange(3)*pi/3+pi/6]; ringc(m,.34,1.25,(1,1.09),.05,T,None,36)
        for i in range(10): a=pi/2+i*pi/5; h=.46 if i==0 else .30; m.box((1.25*math.cos(a),.38+h/2,1.36*math.sin(a)),(.36,h,.13),P,.03,r=(-.04,pi/2-a,0)); m.box((1.27*math.cos(a),.39+h,1.38*math.sin(a)),(.40,.06,.17),T,.02,r=(0,pi/2-a,0))
        arch(m,(0,.36,1.42),.22,.36,.06,T,GL); m.lathe([(.16,1.26,T),(.18,1.34,T),(.10,1.42,P),(.12,1.56,T),(0,1.62,T)],10,(0,0,-.02),(-pi/2,0,0)); [plate(m,(0,1.50-.10*i,-.16-.26*i),[(-.10,0),(.10,0),(.20,.55),(.10,1.0-.12*i),(-.10,1.0-.12*i),(-.20,.55)],.09,C,.03,(-1.0-.42*i,0,0)) for i in range(4)]   # 뒤로 넘긴 푸른 술
    if k=='p':
        for r,b0,b1,o,mt in ((1.24,-.80,-.10,(.10,-.60,0),A),(1.34,-.55,.15,(.08,-.30,0),P)): lame(m,r,b0,b1,o,mt,T)
        with m.at((.06,.0,0),(0,0,-.20)):
            patch(m,cylp(1.44,1.36,-1.85,1.85,-.16,.62,(1,1.06)),20,2,.12,P,T); [arch(m,(1.45*math.cos(a),-.08,1.53*math.sin(a)),.42,.50,.10,A,D if abs(a)>.1 else GL,(0,pi/2-a,0)) for a in np.linspace(-1.35,1.35,5)]
            m.lathe([(0,.62,A),(1.44,.62,A),(1.50,.70,T),(1.46,.78,T),(0,.78,A)],26,(0,0,0),(-pi/2,0,0)); [m.box((1.34*math.cos(a),.90,1.42*math.sin(a)),(.36,.26,.20),P,.03,r=(0,pi/2-a,0)) for a in np.linspace(-1.75,1.75,8)]
            lame(m,1.05,.55,1.5,(-.05,.34,0),C,T,(1,.70,1.08),pi)
    if k=='c':
        patch(m,CH(1.09,.22,2.92,-.94,.80),20,8,.05,C); patch(m,CH(1.17,.34,2.80,-.92,.62),24,8,.08,P,T); [ink(m,[(-.86+.02*j*j,y),(0,y-.05),(.86-.02*j*j,y)],.018,D,.03,1.17,14) for j,y in enumerate((-.62,-.40,-.18,.04,.26,.46))]; [ink(m,[(x,y),(x,y-.22)],.016,D,.03,1.17,4) for j,y in enumerate((-.40,-.18,.04,.26,.46)) for x in (np.arange(-2,3)*.34+(j%2)*.17) if abs(x)>.30 and abs(x)<.84]   # 쌓은 돌결
        for s in (1,-1): beam(m,cs(s*.36,.56,.08),cs(s*.62,-.72,.06),.13,T,.12); [m.box(cs(s*(.36+.26*q),.56-1.28*q,.12),(.22,.10,.14),T,.03) for q in (.0,.5,1.)]
        with m.at(cs(0,.02,.10,1.2),(-.03,0,0),.66): emb(m,5,.16)
        patch(m,cylp(.76,1.0,.0,pi,.60,.94,(1,1.2)),20,2,.08,A,T); [m.box((1.0*math.cos(a),1.0,1.2*math.sin(a)),(.20,.15,.13),P,.02,r=(0,pi/2-a,0)) for a in np.linspace(.25,pi-.25,8)]
    if k=='w':
        hoops(m,2,-.06,.24,1.11,1.22,P,T); belt(m,L,T,.02,.12); 
        for a in (pi/2+.62,pi/2-.62,pi/2+1.30,pi/2-1.30): arch(m,(1.32*math.cos(a),-1.18,1.38*math.sin(a)),.60,.82,.10,P,A,(-.16,pi/2-a,0)); m.box((1.34*math.cos(a),-.36,1.40*math.sin(a)),(.66,.09,.13),T,.03,r=(-.1,pi/2-a,0))
        patch(m,lambda u,v:((.60+.08*v)*(u-.5)*1.2,-.10-1.50*v,1.36+.42*v+.02*math.sin(u*9)),8,7,.04,C,T)
        with m.at((0,-.86,1.68),(-.28,0,0),.36): emb(m,5,.14)
        m.box((0,.02,1.32),(.40,.34,.12),T,.05); gem(m,(0,.02,1.40),.12,(0,0,1),GL,T)
    if k=='g':
        vamb(m,L,P,T); [patch(m,cylp(r,r,-1.9,1.9,y,y-.045),18,1,.10,T) for r,y in ((1.52,-.30),(1.46,-.54))]; cuff(m,A,T,1.60,-.02,-.20)
        with m.at((0,0,0),(0,0,0),(1,.27,1)): [m.box((1.58*math.cos(a),.22,1.58*math.sin(a)),(.52,.55,.28),P,.05,r=(0,pi/2-a,0)) for a in np.arange(7)*2*pi/7]; arch(m,(1.50,-2.75,0),.62,1.0,.14,A,GL,(0,pi/2,0))
    if k=='f':
        greave(m,L,P,T,A); [patch(m,cylp(r,r,.10,3.04,y,y-.045,(1.05,1.14)),18,1,.10,T) for r,y in ((1.56,-.34),(1.50,-.62))]
        with m.at((0,0,0),(0,0,0),(1,.24,1)): arch(m,(0,-2.35,1.72),.62,1.1,.14,A,GL); [m.box((1.62*math.cos(a),.66,1.74*math.sin(a)),(.46,.55,.26),P,.05,r=(0,pi/2-a,0)) for a in np.linspace(.35,pi-.35,5)]
        sabaton(m,P,T)
    if k=='b':
        f=cape(m,2.30,1.75,2.45,C,T,0.,1,15); [cord(m,[(lambda p:(p[0],p[1],p[2]-.03))(f((i+.5*(j%2)+0)/9,.80+.07*j)) for i in np.arange(0,9.01-.5*(j%2),.5)],.028,T,5) for j in (0,1)]
        with m.at((0,-1.35,-.80),(.34,pi,0),1.0): emb(m,5,.10)
        None
    return m
# ── 6 별이 진 밤
def star4(m,c,s,mat=GL,r=(0,0,0),d=.04):
    with m.at(c,r): m.prism([(0,s),(s*.20,s*.20),(s*.7,0),(s*.20,-s*.20),(0,-s),(-s*.20,-s*.20),(-s*.7,0),(-s*.20,s*.20)],d,mat,.005)
def moon(m,c,R,w,mat,r=(0,0,0),d=.10,op=.62,rim=None):   # 초승달 (위가 열린다)
    with m.at(c,r): a=np.linspace(pi-op,2*pi+op,26); out=[(R*math.cos(q),R*math.sin(q)) for q in a]; k=w; inn=[((R-k*max(.02,math.sin((q-(pi-op))/(pi+2*op)*pi)))*math.cos(q),(R-k*max(.02,math.sin((q-(pi-op))/(pi+2*op)*pi)))*math.sin(q)) for q in a[::-1]]; m.prism(out+inn,d,mat,.015)
def s6(k):
    m=Mesh(); g=np.random.RandomState(6)
    if k=='h':
        dome(m,P,1.15,.0,(1,1.02,1.08)); nape(m,P,T,1.16,-.98,.10); cheeks(m,P,T,.34,-.90,1.18,1.75,.22,1.12); patch(m,cylp(1.20,1.21,-pi,pi,.05,.22,(1,1.09)),32,1,.08,A,T)
        patch(m,lambda u,v:(lambda a:(1.20*math.cos(a),.12+.16*v-.34*max(0,1-abs(u-.5)*5)*(1-v),1.33*math.sin(a)))(.62+1.90*u),20,2,.07,T)   # 이마 가운데가 내려온 테
        for i in range(26): a,b=g.uniform(-pi,pi),g.uniform(.42,1.35); m.ball((1.19*math.cos(b)*math.cos(a),.05+1.21*math.sin(b),-.02+1.28*math.cos(b)*math.sin(a)),.022+.022*g.rand(),GL,5)
        moon(m,(0,1.12,.98),.92,.32,T,(-.36,0,0),.11,.46); m.lathe([(0,.12,D),(.26,.09,D),(.32,.0,GL),(.37,-.03,T)],20,(0,1.02,1.02),(-.36,0,0)); star4(m,(0,.12,1.42),.17)
    if k=='p':
        for i,(r,b0,b1,o) in enumerate(((1.24,-.82,-.12,(.10,-.60,0)),(1.35,-.58,.14,(.08,-.30,0)),(1.46,-.16,1.45,(.03,.0,0)))): lame(m,r,b0,b1,o,A if i==1 else P,T)
        for i in range(22): a,b=g.uniform(-1.5,1.5),g.uniform(.05,1.2); m.ball((.03+1.48*math.cos(b)*math.cos(a),1.48*.86*math.sin(b),1.48*1.08*math.cos(b)*math.sin(a)),.022+.024*g.rand(),GL,5)
        with m.at((1.20,.72,0),(0,pi/2,0)):
            with m.at((0,0,0),(-.72,0,0)): moon(m,(0,.06,.10),.62,.22,T,(0,0,0),.10,.45); m.lathe([(0,.12,D),(.24,.08,D),(.29,.0,GL),(.33,-.04,T)],18,(0,.10,.08))
    if k=='c':
        patch(m,CH(1.09,.22,2.92,-.94,.80),20,8,.05,C); patch(m,CH(1.17,.34,2.80,-.92,.62,lambda u,v:.025*max(0,1-abs(u-.5)*7)),30,8,.08,P,T); 
        for i in range(30): 
            x,y=g.uniform(-.85,.85),g.uniform(-.70,.55)
            if x*x+y*y>.30: m.ball(cs(x,y,.012,1.17),.018+.022*g.rand(),GL,5)
        with m.at(cs(0,.06,.10,1.18),(-.04,0,0),.98): m.lathe([(.44,.02,T),(.50,.05,T),(.54,.0,T)],30); [m.box((.55*math.cos(a),.55*math.sin(a),0),(.05,.10 if i%3 else .18,.05),T,.01,r=(0,0,a-pi/2)) for i,a in enumerate(np.arange(12)*pi/6)]; m.lathe([(0,.10,D),(.30,.08,D),(.34,.02,D)],28); cord(m,[(.345*math.cos(q),.345*math.sin(q),.05) for q in np.arange(34)*2*pi/34],.030,GL,5,True); moon(m,(0,0,.06),.44,.12,T,(0,0,.5),.05,.7)
        for s in (1,-1): ink(m,[(s*.54,.36),(s*.76,.50)],.028,T,.06,1.17,5); ink(m,[(s*.50,-.26),(s*.70,-.52),(s*.52,-.74)],.028,T,.06,1.17,8)
        patch(m,cylp(.74,1.02,.0,pi,.60,1.0,(1,1.2)),20,3,.08,A,T); patch(m,CH(1.24,.80,2.34,-.98,-.62),14,2,.07,A,T); star4(m,(0,.78,1.10),.14,GL,(-.3,0,0))
    if k=='w':
        patch(m,cylp(1.16,1.38,-pi,pi,-.02,-.86,(1,1.04),lambda u,v:.02*math.sin(u*50)*v),36,4,.05,C); hoops(m,1,-.04,.22,1.11,1.17,P,T); belt(m,A,T,.02,.11)
        for s in (1,-1):
            for a,h in ((.60,.86),(1.25,.76)): tasset(m,pi/2+s*a,-.26,.60,h,P,T,.18)
        patch(m,lambda u,v:((.66+.16*v)*(u-.5)*1.2,-.10-(1.50-.0*u)*v-.12*v*(1-2*abs(u-.5)),1.36+.42*v+.02*math.sin(u*9)),10,7,.04,C,T); [star4(m,(x,y,1.44+.30*(-y)+.0),s_,GL,(-.28,0,0),.03) for x,y,s_ in ((0,-.55,.12),(-.18,-.86,.08),(.16,-1.05,.10),(-.05,-1.30,.07))]
        with m.at((0,.02,1.34),(0,0,0),.32): m.lathe([(0,.10,D),(.62,.08,D),(.70,.0,GL),(.84,-.02,T)],22); moon(m,(0,0,.12),.80,.26,T,(0,0,0),.14,.5)
    if k=='g':
        vamb(m,C,P,T); cuff(m,A,T,1.66,.04,-.20); couter(m,P,T)
        with m.at((1.50,-.50,0),(0,pi/2,0),(1,.27,1)): moon(m,(0,0,.06),.62,.24,T,(0,0,0),.12,.5); m.lathe([(0,.14,GL),(.18,.10,GL),(.24,.02,T)],14,(0,.05,.04))
    if k=='f':
        greave(m,C,P,T,A); 
        with m.at((0,-.46,1.66),(0,0,0),(1,.24,1)): moon(m,(0,0,.04),.66,.25,T,(0,0,0),.12,.5); m.lathe([(0,.14,GL),(.18,.10,GL),(.24,.02,T)],14,(0,.05,.02))
        gem(m,(0,.0,1.70),.18,(0,0,1),GL,T); sabaton(m,P,T)
    if k=='b':
        f=cape(m,2.50,1.75,2.70,C,T,0.,1,15); q=lambda u,v:(lambda p:(p[0],p[1],p[2]-.05))(f(u,v)); g=np.random.RandomState(3)
        for i in range(34): u,v=g.uniform(.05,.95),g.uniform(.25,.96)**.8; star4(m,q(u,v),.045+.05*g.rand()**2,GL,(.16,0,0),.02)
        with m.at((0,-1.20,-.76),(.34,pi,0),1.35): moon(m,(0,0,0),.50,.17,T,(0,0,.5),.06,.7); m.lathe([(0,.04,D),(.26,.03,D),(.30,.0,GL)],20,(.02,.05,0))
        None
    return m
# ── 7 일곱 빈자리: 검게 그을린 선돌 판금, 금마다 새는 자수정 빛, 일곱 자리 가운데 하나만 켜졌다
def s7(k):
    m=Mesh()
    if k=='h':
        dome(m,P,1.15,.0,(1,1.02,1.08),lambda u,v:.030*(abs(((u*9)%1)-.5)*2-.5)*(1-v)); nape(m,P,T,1.17,-.98,.12); cheeks(m,P,T,.13,-1.0,1.20,1.75,.16,1.12); brow(m,A,.03,.34,1.22,1.10,T)
        for s in (1,-1): m.prism([(s*.10,-.10),(s*.46,.0),(s*.44,.06),(s*.12,-.02)][::s],.05,GL,.005) if 0 else slot(m,s,pi/2-.27,-.045,.30,.07,GL,1.17)
        m.box((0,-.08,1.33),(.12,.44,.10),T,.03)
        for i,h in enumerate((0,.62,.50,.40,.44,.54,.66)):   # 일곱 자리의 관: 선돌 여섯과 자수정 하나
            a=pi/2+i*2*pi/7; c=(1.23*math.cos(a),.24,1.34*math.sin(a))
            if i: men(m,c,.48,h+.42,.18,A if i%2 else P,(-.05,pi/2-a,0),.06*(-1)**i); m.lathe([(0,.02,D),(.08,.02,D),(.11,.05,T),(.13,.0,T)],9,(1.33*math.cos(a),.18,1.45*math.sin(a)),(0,pi/2-a,0))
            else: shard(m,(0,.16,1.40),1.34,.21,(0,1,-.10),GL,6); [shard(m,(q*.20,.18,1.36),.58,.11,(q*.30,1,-.06),GL,5) for q in (1,-1)]; m.lathe([(0,.10,T),(.24,.06,T),(.30,-.04,T)],12,(0,.16,1.36))
        ringc(m,.36,1.25,(1,1.09),.045,T,None,36)
        for s,a0 in ((1,.95),(-1,1.1),(1,2.3),(-1,2.5)): cord(m,[(s*1.17*math.cos(b)*math.cos(a),.05+1.18*math.sin(b),-.02+1.25*math.cos(b)*math.sin(a)) for a,b in ((a0,.42),(a0+.13,.62),(a0-.02,.80),(a0+.16,1.02),(a0+.05,1.18))],.026,GL,4)
    if k=='p':
        for r,b0,b1,o,mt in ((1.24,-.80,-.14,(.10,-.60,0),A),(1.35,-.60,.08,(.09,-.32,0),P)): lame(m,r,b0,b1,o,mt,T,dsp=lambda u,v:.028*(abs(((u*7)%1)-.5)*2-.5))
        lame(m,1.46,-.20,1.45,(.03,.0,0),P,T,dsp=lambda u,v:.035*(abs(((u*6)%1)-.5)*2-.5)*(1-v),nu=18)
        for a0 in (-1.0,-.25,.55,1.1): cord(m,[(.03+1.48*math.cos(b)*math.cos(a),1.48*.86*math.sin(b),1.48*1.08*math.cos(b)*math.sin(a)) for a,b in ((a0,-.08),(a0+.12,.12),(a0-.03,.32),(a0+.14,.55),(a0+.04,.78))],.032,GL,4)
        [men(m,(.62*math.cos(a)+.12,1.10,.72*math.sin(a)),.42,h,.17,A,(-.16,pi/2-a,0),.05) for a,h in ((-1.15,.44),(-.55,.56),(1.15,.46),(.55,.54))]   # 어깨 위에 둘러선 돌
        shard(m,(.46,1.02,.0),.92,.19,(.42,1,.02),GL,6); shard(m,(.60,.96,.24),.56,.13,(.75,1,.35),GL,5); shard(m,(.60,.96,-.24),.50,.12,(.75,1,-.35),GL,5)
    if k=='c':
        patch(m,CH(1.09,.22,2.92,-.94,.80),20,8,.05,C); patch(m,CH(1.17,.34,2.80,-.92,.62,lambda u,v:.022*(abs(((u*8)%1)-.5)*2-.5)),34,8,.08,P,T); patch(m,CH(1.24,.70,2.44,-1.0,-.58),14,2,.07,A,T); patch(m,cylp(.74,1.02,.0,pi,.60,1.0,(1,1.2)),20,3,.08,A,T)
        crack(m,[(.66,.30,.5),(-.66,.34,2.6),(.62,-.30,-.4),(-.64,-.26,3.4)],5,5)
        with m.at(cs(0,.06,.09,1.18),(-.04,0,0),.74): seat7(m,.68,.16,(0,),.16); m.lathe([(0,.0,D),(.50,.0,D)],26); shard(m,(0,-.40,.02),.86,.19,(0,1,.05),GL,6); [men(m,(q*.25,-.40,.03),.17,h,.12,A,(0,0,-q*.18)) for q,h in ((1,.46),(-1,.54))]
        for s in (1,-1): shard(m,(s*.60,.74,.86),.34,.09,(s*.4,1,.5),GL,5)
    if k=='w':
        patch(m,cylp(1.10,1.32,-pi,pi,-.02,-.80,(1,1.04),lambda u,v:.02*math.sin(u*50)*v),36,4,.05,C); hoops(m,2,-.06,.21,1.11,1.21,P,T); belt(m,L,T,.02,.11)
        for s in (1,-1):
            for a,h in ((.62,.92),(1.28,.80)):
                b=pi/2+s*a
                with m.at((1.24*math.cos(b),-.34,1.24*1.05*math.sin(b)),(-.19,pi/2-b,0)): m.prism([(-.32,0),(.32,0),(.35,-h*.55),(.22,-h*.92),(-.04,-h),(-.28,-h*.84),(-.35,-h*.50)],.12,P if a<1 else A,.04); m.box((0,-.05,.07),(.60,.05,.03),T,.01); cord(m,[(-.10,-h*.20,.075),(.02,-h*.36,.075),(-.05,-h*.52,.075),(.09,-h*.74,.075)],.022,GL,4)
        patch(m,lambda u,v:((.60+.12*v)*(u-.5)*1.2,-.10-(1.50-.14*abs(math.sin(u*11)))*v,1.36+.42*v+.02*math.sin(u*9)),12,7,.04,C)
        with m.at((0,-.84,1.68),(-.28,0,0),.34): emb(m,7,.14)
        with m.at((0,.02,1.32),(0,0,0),.30): m.lathe([(0,.08,D),(.66,.08,D),(.86,.12,T),(.96,.0,T)],20); shard(m,(0,-.50,.10),1.0,.30,(0,1,.1),GL,6)
    if k=='g':
        vamb(m,L,P,T); cuff(m,A,T,1.66,.04,-.20); couter(m,P,T); [cord(m,[(1.52*math.cos(q),y,1.52*math.sin(q)) for q,y in ((q0,-.24),(q0+.22,-.38),(q0-.05,-.52),(q0+.18,-.70))],.055,GL,4) for q0 in (-.95,.75)]
        with m.at((0,0,0),(0,0,0),(1,.27,1)): shard(m,(1.44,-2.2,0),1.75,.30,(.42,1,0),GL,6); shard(m,(1.40,-2.3,.36),1.05,.20,(.5,1,.5),GL,5); shard(m,(1.40,-2.3,-.36),.95,.19,(.5,1,-.5),GL,5)
    if k=='f':
        greave(m,L,P,T,A); [cord(m,[(1.60*math.cos(q),y,1.72*math.sin(q)) for q,y in ((q0,-.24),(q0+.2,-.40),(q0-.05,-.56),(q0+.16,-.76))],.055,GL,4) for q0 in (.75,2.1)]
        with m.at((0,0,0),(0,0,0),(1,.24,1)): shard(m,(0,-.2,1.62),1.5,.27,(0,1,.35),GL,6); [men(m,(q*.62,.0,1.44),.52,1.25,.26,A,(-.12,q*.45,0)) for q in (1,-1)]
        sabaton(m,P,T)
    if k=='b':
        f=cape(m,2.40,1.75,2.60,C,None,.12,9,15); g=lambda u,v:(lambda p:(p[0],p[1],p[2]-.07))(f(u,v))
        for i in range(7):   # 빈 고리 여섯, 켜진 고리 하나
            u=.14+.12*i; c=g(u,.74-.10*math.sin((u-.14)/.72*pi))
            with m.at(c,(.72,pi,0),.20 if i!=3 else .27): m.lathe([(.62,.0,T),(.72,.06,T),(1.0,.06,T),(1.06,.0,T)],16); (m.lathe([(.60,.02,GL),(.34,.20,GL),(0,.28,GL)],6,(0,0,0),(0,0,0),1) if i==3 else None)
        with m.at((0,.40,-.36),(.10,pi,0),.0+.52): emb(m,7,.14)
    return m
BS=[None,s1,s2,s3,s4,s5,s6,s7]
if __name__=='__main__':
    import sys; from townbuild import packt; from export import save
    for b in (map(int,sys.argv[1]) if len(sys.argv)>1 else range(1,8)):
        it={};man={}
        for k in PC: it[k],it[k+'i'],man[k]=packt(BS[b](k))
        print(b,save('bs%d'%b,it,man)//1024,{k:man[k]['n'] for k in man},flush=True)
