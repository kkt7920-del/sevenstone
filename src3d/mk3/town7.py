# 7 길갈: 흰 선돌 · 삼줄 · 밀 이삭 · 흙빛 가죽 · 보랏빛 천과 자수정.  단계 lv 0 1 2, 던전 덧붙임(d7), 무기(weap7)
from town import *
from towndeep import shard,cluster,root
from townbuild import packt
from export import save
import townweap as TWP
ST,EA,DK,ME,B,LE,GL,SW,C=PAINT,ALT,FRAME,METAL,TRIM,RUB,GLOW,GLASS,HOT
def ear(m,c,L,d,mat=SW,n=5):   # 밀 이삭 한 대: 줄기와 알갱이
    d=np.array(d,float); d/=np.linalg.norm(d); ax=math.acos(max(-1,min(1,d[1]))); ay=math.atan2(d[0],d[2])
    with m.at(c,(0,ay,0)):
        with m.at((0,0,0),(ax,0,0)):
            m.cyl((0,L*.25,0),L*.028,L*.5,mat,5,(pi/2,0,0),.0)
            for i in range(n):
                y=L*(.46+.10*i); w=L*.085*(1-.11*i)
                for s in (1,-1): m.ball((s*w*.75,y,0),w,mat,5,(.75,1.5,.75))
            spike(m,(0,L*.95,0),L*.03,L*.22,(0,1,0),mat,4)
def slab(m,c,w,h,d,mat,r=(0,0,0),b=.06):   # 모서리가 닳은 선돌 한 장
    with m.at(c,r): m.prism([(-w*.50,0),(w*.50,0),(w*.47,h*.62),(w*.30,h*.93),(-w*.06,h),(-w*.38,h*.86),(-w*.48,h*.55)],d,mat,b)
Z7=(.84,.90,.94)
def gil(k,lv):
    m=Mesh(); z=Z7[lv]
    if k=='h':   # 둥근 돌 투구에 청동 테. 관자놀이에 밀 이삭, 높은 등급은 자수정 관
        patch(m,sph(1.14,-pi,pi,.02,1.57,(1,1.03,1.07),(0,.05,-.02)),28,8,.06,ST)
        for a in np.arange(4)*pi/4: patch(m,lambda u,v,a=a:((lambda q,w:(1.175*math.sin(q)*math.cos(a)-w*math.sin(a),.05+1.21*math.cos(q),-.02+1.255*math.sin(q)*math.sin(a)+w*math.cos(a)))(-1.42+2.84*u,(v-.5)*.11)),18,1,.05,B)
        m.lathe([(0,.0,B),(.20,.0,B),(.16,.10,B),(0,.16,B)],12,(0,1.22,-.02),(-pi/2,0,0))
        patch(m,cylp(1.19,1.20,-pi,pi,.02,.30,(1,1.09)),30,1,.09,B); [m.box((1.21*math.cos(a),.16,1.31*math.sin(a)),(.22,.17,.10),ST,.04,r=(0,pi/2-a,0)) for a in np.arange(12)*pi/6+pi/12]   # 열두 돌을 두른 테
        patch(m,sph(1.15,2.72,6.70,-.95,.06,(1,1.05,1.06),(0,.05,-.02)),18,4,.06,LE,B)
        for s in (1,-1): patch(m,cylp(1.16,1.04,pi/2-s*.66 if s>0 else pi/2+.66,pi/2-s*1.72 if s>0 else pi/2+1.72,.04,-.80,(1,1.06)),6,4,.07,ST,B)
        if lv>=1: gem(m,(0,.18,1.36),.17,(0,.05,1),GL,B); [ear(m,(s*1.16,.18,.20),1.15+.15*i,(s*(.42+.28*i),1,-.35-.35*i)) for s in (1,-1) for i in range(2+(lv>1))]
        if lv>=2: [shard(m,(1.05*math.cos(a),.34,1.14*math.sin(a)),h,.13,(.22*math.cos(a),1,.22*math.sin(a))) for a,h in ((pi/2,.95),(pi/2+.42,.68),(pi/2-.42,.68),(pi/2+.82,.46),(pi/2-.82,.46))]
    if k=='p':   # 포개 놓은 흰 돌판 세 장, 아래로 밀짚 술
        with m.at((.08,.10,0),(0,0,-.16),z):
            for i in range(17): a=-1.6+3.2*i/16; m.box((1.36*math.cos(a),-.62-.05*(i%2),1.42*math.sin(a)),(.13,.62,.07),SW,.02,r=(-.10,pi/2-a,.05*(-1)**i))
            for i,(r,b0,b1,o) in enumerate(((1.36,-.42,.20,-.12),(1.48,-.02,.62,.0),(1.52,.40,1.30,.02))): patch(m,sph(r,-1.65,1.65,b0,b1,(1,.96,1.05),(.04,o,0),lambda u,v:.012*math.sin(u*37+i)),16,4,.12,ST if i!=1 else EA,B if i!=1 else None)
            cord(m,[(.04+1.42*math.cos(a),-.40,1.49*math.sin(a)) for a in np.linspace(-1.6,1.6,22)],.075,SW,6,False,LE)
            if lv>=1: gem(m,(1.40,.62,0),.24,(1,.55,0),GL,B); [slab(m,(.42*math.cos(a),1.22,.62*math.sin(a)),.52,.62+.12*lv,.18,ST,(0,pi/2-a,0)) for a in (-1.0,0,1.0)]
            if lv>=2: cluster(m,(.18,1.25,0),1.25,.21,(.35,1,0),6,5)
    if k=='c':   # 흰 삼베 위에 열두 돌을 물린 청동 가슴판
        patch(m,CH(1.09,.22,2.92,-.92,.80),20,8,.06,LE); patch(m,CH(1.15,.42,2.72,-.88,.52),16,6,.07,ST,B); patch(m,cylp(.74,.96,.1,3.04,.64,.94,(1,1.2)),16,2,.07,C,B)
        cv=lambda x,y,o:(x,y,.02+1.15*1.12*math.sqrt(max(.05,1-(x/1.22)**2-(y*.42)**2))+o)
        patch(m,lambda u,v:cv((u-.5)*1.22,-.60+1.06*v,.05),8,6,.06,DK,B)
        g=np.random.RandomState(4)
        for j in range(4):
            for i in range(3):
                x,y=(i-1)*.36,-.49+.27*j; p=cv(x,y,.10); on=lv==2 or (lv==1 and (i+j*2)%4==1); 
                if on: gem(m,p,.092,(x*.5,0,1),GL,B)
                else: m.box(p,(.27,.19,.10),(ST,EA,ST,SW)[g.randint(4)],.045,r=(0,x*.6,0))
        [cord(m,[cv(s*(.66+.04*math.sin(t*3)),.78-.30*t,.02) if 0 else (s*(.70-.06*t),.80-.36*t,.86+.30*t) for t in np.linspace(0,1,6)],.065,B,6) for s in (1,-1)]
        if lv>=1: [ear(m,(s*.30,-.72,1.26),.95,(s*1.0,.75,-.30)) for s in (1,-1)]
    if k=='w':   # 삼줄 허리띠, 앞은 보랏빛 천, 둘레는 흙빛 자락
        f=lambda u,v:((lambda a,r:(r*math.cos(a),-.04-(.98+.08*lv)*v,r*1.03*math.sin(a)))(-pi+u*2*pi,1.15+.30*v+.03*math.sin(u*44)*v)); patch(m,f,40,4,.05,LE,B)
        [slab(m,(1.33*math.cos(a),-.20,1.38*math.sin(a)),.46,-.66,.10,ST,(-.16,pi/2-a,0),.04) for a in (pi/2+1.0,pi/2-1.0,pi/2+1.75,pi/2-1.75)]
        [ringc(m,y,1.21,(1,1.04),.085,SW,LE,36) for y in (-.08,.08)]; patch(m,lambda u,v:((.60+.10*v)*(u-.5)*1.25,.0-(1.30+.14*lv)*v,1.33+.40*v+.02*math.sin(u*9)),7,6,.05,C,B); [m.box((0,-.98-.13*i-.14*lv*.8,1.66+.03*i),(.60,.05,.05),SW,.01) for i in range(2)]
        m.lathe([(0,.12,ST),(.23,.11,ST),(.27,.0,B),(0,-.05,B)],14,(0,.0,1.30)); gem(m,(0,.0,1.40),.12,(0,0,1),GL if lv else SW,B)
        if lv>=1: [ear(m,(s*(.62+.12*i),-.02,1.12-.1*i),.85,(s*(.25+.3*i),-1,.35)) for s in (1,-1) for i in range(2)]
    if k=='g':
        patch(m,cylp(1.28,1.12,-pi,pi,.0,-.94),16,4,.08,LE); patch(m,cylp(1.52,1.34,-1.75,1.75,-.04,-.88),14,4,.14,ST,B)
        with m.at((0,0,0),(0,0,0),(1,.27,1)): [ringc(m,y,r,(1,1),.17,SW,LE,18) for y,r in ((-.75,1.56),(-1.15,1.53),(-2.45,1.46),(-2.85,1.44))]
        if lv>=1: gem(m,(1.58,-.48,0),.30,(1,0,0),GL,B)
        if lv>=2: 
            with m.at((0,0,0),(0,0,0),(1,.27,1)): cluster(m,(1.5,-.2,0),1.7,.28,(.9,1,0),4,3)
    if k=='f':
        patch(m,cylp(1.36,1.12,-pi,pi,-.10,-1.02,(1.05,1.12)),16,4,.09,LE); patch(m,cylp(1.56,1.32,.30,2.84,-.12,-.86,(1.05,1.14)),14,4,.14,ST,B)
        with m.at((0,0,0),(0,0,0),(1,.24,1)): [ringc(m,y,r,(1.05,1.14),.17,SW,LE,18) for y,r in ((-1.15,1.54),(-1.55,1.52),(-3.15,1.40),(-3.55,1.38))]
        patch(m,sph(1.0,.1,3.04,-.9,.9,(1.34,.17,1.56)),10,4,.12,ST,B); sole(m,LE,ST if lv else None)
        if lv>=1: gem(m,(0,-.48,1.72),.26,(0,0,1),GL,B)
        if lv>=2: [ear(m,(s*1.42,-.30,.35),1.0,(s*.55,.55,-.2)) for s in ()]
    if k=='b' and lv>=1:   # 보랏빛 겉옷, 아랫단에 밀짚 줄무늬
        L=1.95+.30*lv; f=lambda u,v:((u-.5)*(1.70+.70*v),.82-L*v,-.07-.40*v-.09*math.sin(u*15)*(.2+v)); patch(m,f,24,9,.04,C,B); [cord(m,[(lambda p:(p[0],p[1],p[2]-.03))(f(u,q)) for u in np.linspace(.02,.98,24)],.035,SW,5) for q in (.80,.87)]
        [m.lathe([(0,.10,B),(.17,.07,B),(.18,-.04,B)],12,(s*.78,.82,.06)) for s in (1,-1)]
        if lv>=2: [slab(m,(s*x,.42,-.26),.34,h,.12,ST,(-.10,0,-s*a),.04) for s in (1,-1) for x,h,a in ((.22,1.25,.10),(.62,1.0,.30))]; cluster(m,(0,.62,-.26),1.35,.16,(0,1,-.25),5,8)
    return m
# 깨어난 의식(동굴·비석의 땅): 자수정이 돌을 뚫고 자라고 검은 줄기가 감긴다
def d7(k):
    m=Mesh()
    if k=='h': [shard(m,(1.08*math.cos(a),.42,1.16*math.sin(a)),h,.15,(.55*math.cos(a),1,.55*math.sin(a)-.15)) for a,h in ((pi/2+.55,.75),(pi/2-.55,.75),(pi/2+1.15,1.05),(pi/2-1.15,1.05),(pi/2+1.75,.8),(pi/2-1.75,.8))]; [root(m,[(s*1.10,-.55,.55),(s*1.28,-.05,.35),(s*1.20,.45,.0),(s*1.0,.85,-.35)],.11) for s in (1,-1)]
    if k=='p': cluster(m,(.75,1.05,0),1.45,.24,(.7,1,-.1),6,12); [shard(m,(1.35*math.cos(a),.05,1.4*math.sin(a)),.75,.14,(math.cos(a),.35,math.sin(a))) for a in (-.9,.9)]; root(m,[(.1,1.1,.9),(.9,.85,1.15),(1.45,.15,.75),(1.35,-.7,.45)],.13)
    if k=='c':   # 일곱 자리의 고리
        m.lathe([(.44,-.03),(.56,-.02,ME),(.56,.05,ME),(.44,.06,ME),(.42,.0,DK),(.44,-.03,DK)],28,(0,.0,1.42)); [(m.ball((.50*math.cos(a),.50*math.sin(a),1.48),.085,GL if i==0 else DK,8)) for i,a in enumerate(np.arange(7)*2*pi/7+pi/2)]; shard(m,(0,-.05,1.42),.42,.13,(0,1,.2)); [cord(m,[(s*.55,.10*i,1.36),(s*.80,.18*i+.05,1.10),(s*1.0,.34*i,.75)],.045,LE,5) for s in (1,-1) for i in (-1,1)]
    if k=='w': [shard(m,(1.46*math.cos(a),-.62,1.50*math.sin(a)),.50+.25*(i%2),.105,(.15*math.cos(a),-1,.15*math.sin(a))) for i,a in enumerate(np.arange(11)*2*pi/11)]
    if k=='g':
        root(m,[(1.64*math.cos(q*5),-.12-.72*q,1.64*math.sin(q*5)) for q in np.linspace(0,1,14)],.17)
        with m.at((0,0,0),(0,0,0),(1,.27,1)): cluster(m,(1.5,-1.5,0),1.9,.32,(1,.8,0),4,9)
    if k=='f':
        root(m,[(1.60*math.cos(q*6+1),-.18-.72*q,1.66*math.sin(q*6+1)) for q in np.linspace(0,1,15)],.16)
        with m.at((0,0,0),(0,0,0),(1,.24,1)): cluster(m,(0,.2,1.6),1.6,.30,(0,1,.7),4,11)
    if k=='b': [shard(m,(s*(.16+.28*i),.66-.20*i,-.24),1.55-.26*i,.14,(s*(.40+.38*i),1,-.45)) for s in (1,-1) for i in range(3)]; [root(m,[(s*.10,.20,-.22),(s*.62,.05,-.50),(s*1.08,-.45,-.48),(s*1.30,-1.05,-.40)],.11) for s in (1,-1)]
    return m
# ── 무기: 부싯돌 날 가운데 자수정 줄, 삼줄 감은 자루, 선돌 머리. 다른 부분은 쌓은 돌(G) 뼈대를 흰 돌로
BLJ=[(0,-.60,.60),(.07,-.86,.80),(.20,-1.02,.98),(.32,-.92,1.04),(.46,-1.04,.96),(.60,-.92,.98),(.74,-.84,.78),(.86,-.58,.62),(.95,-.28,.30),(1,0,0)]
def blade(m,t,y0,y1,w,th,mat=None,core=None,flip=1):
    TWP.BL['Z']=BLJ; _bl(m,'Z',y0,y1,w*.86,th*.82,METAL,GLOW if LVW else PAINT,flip)
def shaft(m,t,y0,y1,r,lv=0):
    L=y1-y0; m.cyl((0,(y0+y1)/2,0),r,L,LE,10,(pi/2,0,0),r*.2); Q=((.05,.95),) if L<.35 else ((.10,.34),(.62,.80))
    for a,b in Q: n=max(4,int(L*(b-a)/(r*.72))); [ringc(m,y0+L*(a+(b-a)*(i+.5)/n),r*1.02,(1,1),r*.36,SW if i%6 else C,None,10) for i in range(n)]
    [ringc(m,y,r*1.10,(1,1),r*.34,TRIM,None,12) for y in (y0+L*.02,y1-L*.02)]
def pommel(m,t,y,r,lv):
    s=r; m.lathe([(0,y+s*.4,TRIM),(s*1.5,y+s*.1,TRIM),(s*1.7,y-s*.5,PAINT),(s*1.2,y-s*1.4,PAINT),(0,y-s*1.8,PAINT)],10,(0,0,0),(-pi/2,0,0))
    if lv: gem(m,(0,y-s*.6,s*1.5),s*.55,(0,0,1),GLOW,TRIM)
def guard(m,t,y,w,d,lv):   # 양쪽으로 뉜 선돌 두 장을 청동 고리로 묶었다
    for s in (1,-1): m.prism([(s*w*.12,y-.17*w),(s*w*.80,y-.10*w),(s*w*1.02,y+.10*w),(s*w*.94,y+.30*w),(s*w*.60,y+.24*w),(s*w*.12,y+.20*w)][::s],d*2.2,PAINT,d*.5); m.box((s*w*.55,y+.05*w,0),(.10*w,.48*w,d*2.7),TRIM,d*.2,r=(0,0,s*.12))
    m.box((0,y+.02*w,0),(.36*w,.50*w,d*3.0),TRIM,d*.5); [gem(m,(0,y+.02*w,s*d*1.55),.15*w,(0,0,s),GLOW if lv else GLASS,TRIM) for s in (1,-1)]
    if lv: [shard(m,(s*w*.98,y+.22*w,0),.42*w,.09*w,(s*.35,1,0)) for s in (1,-1)]
def crest(m,t,c,s,lv):   # 둥글게 둘러선 선돌 사이에 뜬 자수정
    with m.at(c,(0,0,0),s):
        m.lathe([(.28,0,TRIM),(.50,.10,TRIM),(.54,.22,PAINT),(.44,.30,PAINT),(0,.32,EA)],14,(0,0,0),(-pi/2,0,0)); n=5+lv
        for i,a in enumerate(np.arange(n)*2*pi/n+.3): slab(m,(.44*math.cos(a),.24,.44*math.sin(a)),.34,.92+.20*(i%2),.16,PAINT,(.10,pi/2-a,0),.04)
        shard(m,(0,.46,0),1.10+.25*lv,.22,(0,1,0),GLOW,6); ringc(m,.34,.50,(1,1),.05,SW,LE,18)
def moss(m,P,s,seed=3): [cluster(m,tuple(p),s*1.1,s*.24,(.2*(-1)**i,1,.35 if p[2]>=0 else -.35),3,seed+i) for i,p in enumerate(P)]
def flame(m,c,s): shard(m,tuple(c),s*1.5,s*.26,(0,1,0))
_bl=TWP.blade; LVW=0
KD=TWP.KD
def weap7(k,lv):
    global LVW
    LVW=lv; S={q:getattr(TWP,q) for q in ('blade','shaft','pommel','guard','crest','moss','flame')}
    G=globals(); [setattr(TWP,q,G[q]) for q in S]; TWP.BC['Z']=METAL
    try: return TWP.weap(k,'G',lv)
    finally: [setattr(TWP,q,v) for q,v in S.items()]
if __name__=='__main__':
    it={};man={}
    for lv in range(3):
        for k in PC:
            m=gil(k,lv)
            if m.P: K=k+str(lv); it[K],it[K+'i'],man[K]=packt(m)
    print('J',save('tgJ',it,man)//1024,{k:man[k]['n'] for k in man},flush=True)
    it={};man={}
    for k in PC: it[k],it[k+'i'],man[k]=packt(d7(k))
    print('XJ',save('txJ',it,man)//1024,{k:man[k]['n'] for k in man},flush=True)
    it={};man={}
    for k in KD:
        for lv in (0,1): K=k+str(lv); it[K],it[K+'i'],man[K]=packt(weap7(k,lv),.10 if k not in('dg','pd','kg','pf','gn','cl','wh') else .035,.30)
    print('VJ',save('tvJ',it,man)//1024,{k:man[k]['n'] for k in man},flush=True)
