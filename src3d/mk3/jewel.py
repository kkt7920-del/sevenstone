# 장신구: 반지 · 목걸이 · 귀걸이 · 벨트. 문양(emblem)은 원점, 앞이 +z, 크기 약 1, 가운데 보석은 GLOW
from town import *
from towndeep import shard, cluster, chain, root, bone
from townbuild import packt
from export import save
ALLT='HACTGN'; FAM='KBDRMW'
def cab(m,r,c=(0,0,0),rim=TRIM,fac=1):   # 깎은 보석
    with m.at(c): m.lathe([(r*1.30,-r*.35,rim),(r*1.38,.0,rim),(r*1.12,r*.22,rim),(r*1.0,r*.08,FRAME)],18); m.lathe([(r*1.0,r*.05,GLOW),(r*.86,r*.42,GLOW),(r*.52,r*.66,GLOW),(0,r*.68,GLOW)],8,(0,0,0),(0,0,.39),1)
def star(m,n,r0,r1,w,mat,z=0.,d=.08,a0=pi/2): [plate(m,(r0*math.cos(a),r0*math.sin(a),z),[(-w,0),(w,0),(w*.2,(r1 if i%2==0 or n<8 else r0+(r1-r0)*.62)-r0),(-w*.2,(r1 if i%2==0 or n<8 else r0+(r1-r0)*.62)-r0)],d,mat,.015,(0,0,a-pi/2)) for i,a in enumerate(a0+np.arange(n)*2*pi/n)]
def emblem(m,t,lv,dg=0):
    if t=='H':
        P=[(-.62,-.70),(.62,-.70),(.62,.12),(0,.98),(-.62,.12)]; m.prism(P,.26,ALT,.06); m.prism([(-.80,.02),(0,1.12),(.80,.02),(.70,-.10),(0,.82),(-.70,-.10)],.36,PAINT,.05); m.box((0,-.74,0),(1.42,.16,.36),TRIM,.04); cab(m,.30,(0,-.06,.16)); m.lathe([(.08,0,TRIM),(.10,.10,TRIM),(0,.34,TRIM)],8,(0,1.05,0),(-pi/2,0,0))
        if lv: [candle(m,(s*.62,-.62,.24),.34,.085,1.3) for s in (1,-1)]
    elif t=='A':
        m.lathe([(.60,-.10,TRIM),(.66,.0,TRIM),(.52,.12,TRIM),(.44,.10,PAINT)],22); [plate(m,(.52*math.cos(a),.52*math.sin(a),-.02),[(-.07,0),(.07,0),(.15,.22),(0,.56 if i%2==0 else .40),(-.15,.22)],.09,(ALT if i%2 else TRIM),.02,(-.12,0,a-pi/2)) for i,a in enumerate(pi/2+np.arange(12 if lv else 8)*2*pi/(12 if lv else 8))]; cab(m,.36,(0,0,.06))
    elif t=='C':
        m.box((0,-.22,0),(1.10,.86,.26),GLASS,.04); [m.box((x,-.22,.02),(.13,.92,.30),ALT,.03) for x in (-.54,.54)]; [m.box((0,y,.03),(1.20,.12,.30),ALT,.03) for y in (.20,-.64)]; [m.box((s*.32,-.22,.10),(.09,.86,.14),ALT,.02,r=(0,0,s*.62)) for s in (1,-1)]; tiles(m,lambda u,v:(((u-.5)*1.5*(1-.55*(1-v)),.92-.62*v,.06+.12*v),(0,.35,1),(0,-1,.1)),5,2,.34,PAINT,HOT); cab(m,.27,(0,-.22,.20),METAL)
        if lv: m.box((.36,.86,0),(.18,.42,.22),METAL,.03); [m.lathe([(0,.10,METAL),(.08,.08,METAL),(.10,0,METAL)],8,(x,y,.18)) for x in (-.54,.54) for y in (.20,-.64)]
    elif t=='T':
        m.lathe([(.52,-.08,PAINT),(.56,.04,PAINT),(.44,.12,TRIM),(.38,.12,TRIM)],24); cab(m,.33,(0,0,.06))
        for s in (1,-1):
            for i in range(6): a=-pi/2+s*(.35+i*.42); plate(m,(.62*math.cos(a),.62*math.sin(a),0),[(0,-.03),(.12,.05),(.32,.09),(.14,-.09)] if s>0 else [(0,-.03),(-.12,.05),(-.32,.09),(-.14,-.09)],.07,TRIM,.015,(0,0,(a+pi/2)*1.0)); 
        if lv: star(m,13,.60,1.02,.045,TRIM,-.06,.05)
    elif t=='G':
        g=np.random.RandomState(3); [m.box((.58*math.cos(a),.58*math.sin(a),0),(.38,.30,.34),(PAINT,ALT,GLASS)[i%3],.07,r=(.05*(-1)**i,.06,a+pi/2)) for i,a in enumerate(np.arange(8)*pi/4+.2)]; m.lathe([(.44,-.08,FRAME),(.46,.06,FRAME)],16); cab(m,.36,(0,0,.06)); moss(m,[(-.55,.42,.16),(.60,-.30,.16)],.15)
        if lv: [flame(m,(x,.72,.02),.36) for x in (-.26,0,.26)]
    elif t=='N':
        cord(m,[(.66*math.cos(a),.66*math.sin(a),0) for a in np.arange(24)*2*pi/24],.13,GLASS,7,True,FRAME); m.lathe([(0,-.02,PAINT),(.60,-.02,PAINT),(.60,.03,PAINT),(0,.03,PAINT)],20); anchor(m,(0,-.12,.06),.80,METAL if not lv else TRIM); cab(m,.24,(0,-.02,.18))
        if lv: m.lathe([(.16,0,METAL),(.24,.06,TRIM),(.18,.10,GLOW),(.18,.34,GLOW),(.24,.36,TRIM),(.10,.52,METAL),(0,.60,TRIM)],10,(0,.74,0),(-pi/2,0,0))
    elif t=='K':
        m.prism([(-.68,.62),(.68,.62),(.68,.0),(.42,-.55),(0,-.92),(-.42,-.55),(-.68,.0)],.20,TRIM,.05); m.prism([(-.56,.50),(.56,.50),(.56,.02),(.34,-.46),(0,-.76),(-.34,-.46),(-.56,.02)],.30,PAINT,.05); cab(m,.30,(0,.02,.16)); [m.lathe([(0,.10,TRIM),(.09,.07,TRIM),(.11,0,TRIM)],8,(x,.36,.15)) for x in (-.40,.40)]
        if lv: [m.box((x,.80+.10*(x==0),0),(.17,.34+.2*(x==0),.18),TRIM,.03) for x in (-.44,0,.44)]; [plate(m,(s*.62,.10,-.04),[(0,-.10),(s*.42,.30),(s*.62,.86),(s*.26,.62),(0,.40)],.09,METAL,.02) for s in (1,-1)]
    elif t=='B':
        m.ball((0,.04,0),.44,ALT,12,(1,1,.55)); cab(m,.31,(0,.04,.16)); n=6 if not lv else 8; [spike(m,(.40*math.cos(a),.04+.40*math.sin(a),0),.13,.72 if i%2==0 else .5,(math.cos(a),math.sin(a),.35),METAL,7,.7) for i,a in enumerate(pi/2+np.arange(n)*2*pi/n)]
        if lv: [spike(m,(s*.30,.42,-.04),.15,1.05,(s*.8,1,0),ALT,8,-.9*0+.7) for s in (1,-1)]
    elif t=='D':
        scales(m,lambda u,v:(((.62-.20*v)*math.cos(u*2*pi),(.62-.20*v)*math.sin(u*2*pi),.02+.14*v),(math.cos(u*2*pi)*.4,math.sin(u*2*pi)*.4,1),(math.cos(u*2*pi),math.sin(u*2*pi),0)),10,2,.34,PAINT,ALT,.9); cab(m,.33,(0,0,.14)); m.prism([(-.02,-.02),(.02,-.02),(0,.02)],.01,PAINT,0) if 0 else None
        [spike(m,(s*.42,.44,0),.14,.95 if lv else .62,(s*.7,1,-.1),METAL,8,.35) for s in (1,-1)]
        if lv: plate(m,(0,-.56,0),[(-.22,0),(.22,0),(.12,-.36),(0,-.62),(-.12,-.36)],.10,HOT,.02)
    elif t=='R':
        m.lathe([(.60,-.05,TRIM),(.68,.0,TRIM),(.60,.05,TRIM),(.54,0,GLOW)],30); m.prism([(0,.50),(.36,0),(0,-.50),(-.36,0)],.16,PAINT,.05); cab(m,.28,(0,0,.08)); [plate(m,(.84*math.cos(a),.84*math.sin(a),.02),[(-.10,0),(0,-.15),(.10,0),(0,.28)],.09,PAINT if i%2 else GLOW,.02,(0,0,a-pi/2)) for i,a in enumerate(pi/2+np.arange(8 if lv else 4)*2*pi/(8 if lv else 4))]
    elif t=='M':
        m.lathe([(0,-.06,GLASS),(.62,-.06,GLASS),(.64,.02,TRIM),(.74,.04,TRIM),(.76,-.06,TRIM)],26); cross(m,(0,0,.06),1.25,1.25,.24,HOT,.12,(0,0,0),.50); cab(m,.24,(0,0,.14))
        if lv: [plate(m,(.74*math.cos(a),.74*math.sin(a),0),[(-.13,0),(.13,0),(.17,.22),(0,.34),(-.17,.22)],.12,TRIM,.02,(0,0,a-pi/2)) for a in pi/2+np.arange(4)*pi/2]
    elif t=='W':
        cab(m,.34,(0,.06,.06)); m.lathe([(.44,-.06,TRIM),(.50,.04,TRIM)],20,(0,.06,0)); n=5 if lv else 4
        for s in (1,-1): [feather(m,(s*.34,.20-.16*i,-.02-.02*i),(1.05 if lv else .82)*(1-.14*i),.22,(0,s*.18,s*(.75-.36*i)),PAINT if i%2 else ALT,s,.06) for i in range(n)]
        m.lathe([(0,-.12,TRIM),(.10,.0,GLOW),(0,.34,GLOW)],6,(0,-.52,.04),(pi/2,0,0),1)
    if dg:   # 지하 던전 덧장식
        if t=='H': skull(m,(0,.40,.24),.24,(.1,0,0),0); [root(m,[(s*.60,-.60,.10),(s*.95,-.15,.12),(s*.85,.45,.10),(s*1.18,.80,.04)],.08) for s in (1,-1)]
        if t=='A': [shard(m,(.60*math.cos(a),.60*math.sin(a),.06),.62,.11,(math.cos(a),math.sin(a),.2)) for a in (pi/2,pi/2+.7,pi/2-.7,-pi/2)]
        if t=='C': [spike(m,(s*.62,y,0),.12,.50,(s,.1,.1),METAL,7) for s in (1,-1) for y in (.12,-.52)]; chain(m,[(-.60,-.70,.12),(0,-1.02,.16),(.60,-.70,.12)],.10)
        if t=='T': [plate(m,(.80*math.cos(a),.80*math.sin(a),.10),[(-.14,-.20),(.12,-.26),(.17,.10),(.02,.40),(-.13,.18)],.06,METAL if i%2 else GLOW,.02,(0,0,a-pi/2+.2*(-1)**i)) for i,a in enumerate((.5,1.2,2.0,2.7,-.9,-2.2))]
        if t=='G': [shard(m,(.62*math.cos(a),.62*math.sin(a),.04),(.80 if i%2==0 else .5),.12,(math.cos(a),math.sin(a),.15)) for i,a in enumerate(pi/2+np.arange(-2,3)*.45)]
        if t=='N': [(root(m,[(s*.40,-.60,.12),(s*.92,-.50,.18),(s*1.02,.05,.12),(s*.78,.38,.16)],.10)) for s in (1,-1)]; [m.box((x,y,.14),(.24,.24,.24),METAL if x>0 else GLOW,.03,r=(.4,.6,.2)) for x,y in ((.42,.56),(-.46,.52))]
ST_=dict(H=(ALT,TRIM),A=(TRIM,GLASS),C=(ALT,METAL),T=(PAINT,TRIM),G=(PAINT,FRAME),N=(GLASS,TRIM),K=(METAL,TRIM),B=(RUB,METAL),D=(PAINT,TRIM),R=(PAINT,TRIM),M=(METAL,TRIM),W=(ALT,TRIM))
def band(m,t,R=1.0,w=.17,lv=0):   # 손가락 고리: xy 평면
    a_,b_=ST_[t]; T=np.arange(36)*2*pi/36
    if t in 'NA': [cord(m,[((R+.05*math.cos(q*9+p))*math.cos(q),(R+.05*math.cos(q*9+p))*math.sin(q),.08*math.sin(q*9+p)) for q in np.arange(72)*2*pi/72],w*.58,(a_ if p==0 else (HOT if t=='A' else a_)),6,True) for p in (0,pi)]
    elif t=='G': [m.box((R*math.cos(q),R*math.sin(q),0),(.34,.27,.36),(PAINT,ALT)[i%2],.05,r=(.04*(-1)**i,0,q+pi/2)) for i,q in enumerate(np.arange(20)*2*pi/20)]
    elif t=='B': cord(m,[(R*math.cos(q),R*math.sin(q),0) for q in T],w*.75,a_,7,True); [cord(m,[(R*math.cos(q+.05*k)+0,R*math.sin(q+.05*k),.16*math.cos(k*1.4)) for k in (-1,0,1)],w*.45,b_,5) for q in np.arange(12)*pi/6]
    else:
        n=8 if t in 'HTC' else 12; [m.lathe([(R-.10,-w,a_),(R+.06,-w,a_),(R+.10,-w*.6,a_),(R+.10,w*.6,a_),(R+.06,w,a_),(R-.10,w,a_),(R-.12,0,a_),(R-.10,-w,a_)],44)]; [m.lathe([(R+.06,z-.035,b_),(R+.15,z-.02,b_),(R+.15,z+.02,b_),(R+.06,z+.035,b_)],44) for z in (-w*.92,w*.92)]
        if t=='T': [m.box((( R+.10)*math.cos(q),(R+.10)*math.sin(q),0),(.06,.05,w*1.6),b_,.01,r=(0,0,q)) for q in np.arange(26)*2*pi/26]
        if t in 'HC': [m.box(((R+.05)*math.cos(q),(R+.05)*math.sin(q),0),(.24,.13,w*2.25),b_,.03,r=(0,0,q)) for q in np.arange(6)*pi/3+.5]
        if t=='D': scales(m,lambda u,v:(((R+.10)*math.cos(u*2*pi),(R+.10)*math.sin(u*2*pi),0),(math.cos(u*2*pi),math.sin(u*2*pi),0),(-math.sin(u*2*pi),math.cos(u*2*pi),0)),18,1,.36,PAINT,ALT,.8)
        if t=='R': [m.box(((R+.11)*math.cos(q),(R+.11)*math.sin(q),0),(.05,.10,w*1.1),GLOW,.01,r=(0,0,q+.3*(-1)**i)) for i,q in enumerate(np.arange(14)*2*pi/14)]
def necklace(m,t,lv,P=None):
    a_,b_=ST_[t]; P=P or [(1.45*math.sin(q)*(1-.10*math.cos(q)),1.05-1.75*(.5+.5*math.cos(q))+0,.30-.62*(1-(.5+.5*math.cos(q)))) for q in np.linspace(-pi*.985,pi*.985,46)]
    if t in 'ANB': cord(m,P,.075,a_ if t!='A' else RUB,6,False,b_ if t=='A' else None); [m.ball(tuple(P[i]),.13 if i%2 else .10,(TRIM if t!='B' else METAL) if i%2 else (HOT if t=='A' else a_),8) for i in range(6,41,3)] if t!='N' else [ringc(m,0,.09,(1,1),.05,TRIM,None,8,P[i]) for i in range(5,42,6)]
    elif t=='G': [m.box(tuple(P[i]),(.22,.20,.20),(PAINT,ALT,GLASS)[i//2%3],.04,r=(.2*i,0,i*.1)) for i in range(1,45,2)]
    else: chain(m,P,.095 if t!='C' else .12,b_ if t in 'HTRW' else METAL)
def jewel(t,k,lv,dg):
    m=Mesh()
    if k=='ring':
        band(m,t,1.0,.17,lv)
        with m.at((0,1.12,.02),(-.50,0,0),.92): emblem(m,t,lv,dg)
    if k=='neck':
        necklace(m,t,lv)
        with m.at((0,-1.22,.42),(0,0,0),.72 if not lv else .80): emblem(m,t,lv,dg)
        if lv: 
            for s in (1,-1):
                with m.at((s*.80,-.42,.28),(0,s*.3,s*.35),.5): cab(m,.30); star(m,6,.36,.66,.07,ST_[t][1],-.04,.05)
    if k=='ear':
        for x,z,ry in ((.62,.25,-.22),(-.62,-.25,.22)):
            with m.at((x,0,z),(0,ry,0)):
                cord(m,[(0,.95+.30*math.sin(q)+.10,-.02+.26*math.cos(q)) for q in np.linspace(-.6,pi*1.15,14)],.045,TRIM,6); chain(m,[(0,.98,.20),(0,.62,.16)],.075,TRIM)
                with m.at((0,.14,.14),(0,0,0),.60): emblem(m,t,lv,dg)
                for i,dx in enumerate((-.22,0,.22) if lv else (0,)): L=.34+.16*(i==1 or not lv); cord(m,[(dx,-.24-.02,.12),(dx,-.24-L,.12)],.03,TRIM,5); m.lathe([(0,-.10,TRIM),(.10,.06,GLOW if t not in 'B' else METAL),(.07,.20,GLOW if t not in 'B' else METAL),(0,.30,GLOW if t not in 'B' else METAL)],7,(dx,-.26-L,.12),(pi/2,0,0),1)
    if k=='belt':
        a_,b_=ST_[t]; n=48; f=lambda u,v,r=1.55:((lambda q:(r*math.cos(q),(.5-v)*.46+.05*math.sin(q*2),r*.72*math.sin(q)))(-pi+u*2*pi)); st={'H':RUB,'A':HOT,'C':RUB,'T':GLASS,'G':RUB,'N':HOT,'K':RUB,'B':RUB,'D':ALT,'R':PAINT,'M':RUB,'W':ALT}[t]; patch(m,lambda u,v:f(u,v),n,2,.08,st,b_)
        if t in 'NA': [ringc(m,y,1.62,(1,.725),.075,GLASS,FRAME if t=='N' else HOT,52) for y in (-.12,.02,.14)]
        elif t=='G': [m.box((1.62*math.cos(q),.03*(-1)**i,1.17*math.sin(q)),(.34,.38,.20),(PAINT,ALT,GLASS)[i%3],.05,r=(0,pi/2-q,.04*(-1)**i)) for i,q in enumerate(np.arange(20)*pi/10)]
        elif t=='D': scales(m,lambda u,v:((lambda q:((1.60*math.cos(q),.14-.24*v,1.155*math.sin(q)),(math.cos(q),0,math.sin(q)*1.3),(0,-1,0)))(-pi+u*2*pi)),18,2,.36,PAINT,ALT,.9)
        elif t=='B': fur(m,lambda g:(lambda q:(np.array([1.60*math.cos(q),g.uniform(-.2,.1),1.15*math.sin(q)]),np.array([math.cos(q)*.6,-1,math.sin(q)*.6])))(g.uniform(-pi,pi)),90,.34,.09,PAINT,4); [spike(m,(1.60*math.cos(q),-.16,1.16*math.sin(q)),.07,.36,(math.cos(q)*.2,-1,math.sin(q)*.2),METAL,6) for q in np.arange(14)*2*pi/14+.2]
        else: [m.lathe([(0,.10,b_),(.09,.08,b_),(.12,0,b_)],8,(1.62*math.cos(q),0,1.17*math.sin(q)),(0,pi/2-q,0)) for q in np.arange(16)*pi/8+.2]
        with m.at((0,.02,1.26),(0,0,0),.82 if not lv else .95): emblem(m,t,lv,dg)
        for q in ((.62,2.5) if lv else (.62,)):   # 물약 주머니
            with m.at((1.66*math.cos(q),-.22,1.22*math.sin(q)),(0,pi/2-q,0)): m.box((0,-.10,.06),(.42,.44,.26),RUB,.08); m.box((0,.06,.10),(.46,.20,.28),st if st!=RUB else ALT,.05); m.lathe([(0,.08,b_),(.06,.06,b_)],8,(0,.0,.25))
        if lv and t in 'KMC': chain(m,[(-1.20,-.20,.80),(-.80,-.62,1.12),(-.30,-.24,1.30)],.09,METAL)
    return m
def bossj(id):   # 보스 전용 장신구 열다섯
    m=Mesh(); ring=lambda t='K',R=1.:band(m,t,R); head=lambda k=.72:m.at((0,1.08,.02),(-.62,0,0),k); nk=lambda t:necklace(m,t,0)
    if id=='fang': nk('B'); spike(m,(0,-.62,.40),.26,1.35,(.06,-1,.12),METAL,10,.25); m.lathe([(.30,-.10,TRIM),(.33,.0,TRIM),(.28,.14,TRIM)],14,(0,-.66,.39),(pi/2,0,0)); [spike(m,(s*.42*(i+1)*.8,-.62+.22*i,.34-.06*i),.12,.52-.08*i,(0,-1,.1),METAL,7) for s in (1,-1) for i in (0,1,2)]
    if id=='hoard':
        patch(m,lambda u,v:((1.55*math.cos(-pi+u*2*pi),(.5-v)*.50,1.12*math.sin(-pi+u*2*pi)),)[0],44,2,.09,RUB,TRIM); m.lathe([(0,.16,TRIM),(.40,.14,TRIM),(.46,0,TRIM)],20,(0,0,1.18)); m.lathe([(0,.10,METAL),(.10,.08,METAL)],8,(0,0,1.32)); [m.ball((x,-.34,1.12-abs(x)*.25),.22,GLASS,9,(1,.72,.8)) for x in (-.80,.80)]; [ (cord(m,[(x,-.20,1.20),(x+.04,-.75,1.24)],.03,METAL,5),cord(m,[(x+.04+.11*math.cos(a),-.86+.11*math.sin(a),1.24) for a in np.arange(9)*2*pi/9],.035,METAL,5,True),m.box((x+.04,-1.12,1.24),(.06,.42,.06),METAL,.01),m.box((x+.12,-1.26,1.24),(.14,.07,.05),METAL,.01)) for x in (-.36,-.22,-.05)]; [m.lathe([(0,.05,TRIM),(.16,.04,TRIM),(.17,-.04,TRIM)],14,(.36+.16*i,-.40-.10*i,1.20),(.2*i,.3,0)) for i in range(3)]
    if id=='bone':
        [bone(m,(math.cos(q)*1.0,math.sin(q)*1.0,0),(math.cos(q+.70),math.sin(q+.70),0),.12) for q in np.arange(9)*2*pi/9]; skull(m,(0,1.22,.10),.42,(-.35,0,0),0)
    if id=='c2mbW':
        ring('B'); 
        with head(.8): m.lathe([(0,-.05,FRAME),(.62,-.05,FRAME),(.66,.03,TRIM),(.52,.08,TRIM)],24); m.prism([(.44*math.cos(a),.44*math.sin(a)) for a in np.linspace(.9,2*pi-.9,18)]+[(.18+.34*math.cos(a),.34*math.sin(a)) for a in np.linspace(2*pi-1.2,1.2,14)],.16,METAL,.02); m.lathe([(0,-.20,GLOW),(.17,.02,GLOW),(.13,.18,GLOW),(0,.44,GLOW)],10,(.16,-.02,.16),(-pi/2,0,0)); [m.lathe([(0,-.05,GLOW),(.06,0,GLOW),(0,.18,GLOW)],6,(x,-.72-.10*abs(x),.02),(-pi/2,0,0)) for x in (-.3,0,.3)]
    if id=='c2mbG': nk('B'); [bone(m,(s*(.16+.24*i),-.70+.17*i,.36-.05*i),(s*(.22+.30*i),-1.32+.24*i,.36-.05*i),.075) for s in (1,-1) for i in range(4)]; skull(m,(0,-.92,.46),.30,(.1,0,0),0)
    if id=='c2mbC':
        for x,z in ((.6,.2),(-.6,-.2)):
            with m.at((x,0,z),(0,-.3 if x>0 else .3,0)): cord(m,[(0,1.05+.30*math.sin(q),.26*math.cos(q)) for q in np.linspace(-.6,pi*1.15,14)],.045,TRIM,6); m.box((0,.72,.18),(.80,.09,.10),RUB,.02); m.box((0,-.62,.18),(.80,.09,.10),RUB,.02); [m.box((s*.38,.05,.18),(.08,1.40,.10),RUB,.02) for s in (1,-1)]; [(m.cyl((dx,.05,.18),.022,1.3,METAL,6,(pi/2,0,0),.004),[m.lathe([(0,-.07,q),(.10,0,q),(0,.07,q)],9,(dx,y,.18),(pi/2,0,0)) for y,q in ((.45-.3*j,GLOW),(.28-.3*j,TRIM),(-.40,GLOW),(-.24,TRIM))]) for j,dx in enumerate((-.20,0,.20))]
    if id=='c3mbM': chain(m,[(1.55*math.cos(q),.05*math.sin(q*3),1.12*math.sin(q)) for q in np.linspace(0,2*pi,60)],.21); [m.lathe([(.34,-.16,METAL),(.46,-.16,METAL),(.46,.16,METAL),(.34,.16,METAL),(.34,-.16,METAL)],20,(x,-.62,1.10-abs(x)*.2),(.2,0,0)) for x in (-.42,.42)]; m.box((0,-.06,1.26),(.56,.42,.22),METAL,.06); m.lathe([(0,.05,FRAME),(.09,.05,FRAME)],10,(0,-.02,1.38)); m.box((0,-.12,1.38),(.06,.16,.04),FRAME,.01)
    if id=='c3mbB': nk('B'); [spike(m,(.95*math.sin(q),-.52-.30*math.cos(q)+.25,.34),.13,.72 if abs(q)<.9 else .5,(math.sin(q)*.3,-1,.1),METAL,8,.2) for q in np.linspace(-1.5,1.5,8)]; 
    if id=='c3mbB': 
        with m.at((0,-.98,.46),(0,0,0),.95): cab(m,.40); star(m,8,.46,.72,.08,FRAME,-.04,.06)
    if id=='c3mbF':
        ring('K'); 
        with head(.85): [cab(m,.24-.02*i,(x,y,.10),(TRIM,METAL,TRIM,METAL)[i]) for i,(x,y) in enumerate(((0,.34),(-.36,-.10),(.36,-.08),(0,-.42)))]; m.prism([(-.62,-.62),(.62,-.62),(.72,.2),(0,.80),(-.72,.2)],.12,TRIM,.04); m.box((.52,-.62,.12),(.26,.18,.03),GLASS,.01,r=(0,0,.4)); cord(m,[(.36,-.40,.12),(.50,-.56,.12)],.02,RUB,4)
    if id=='c4mbS':
        for x,z in ((.6,.2),(-.6,-.2)):
            with m.at((x,0,z),(0,-.25 if x>0 else .25,0)): cord(m,[(0,1.05+.30*math.sin(q),.26*math.cos(q)) for q in np.linspace(-.6,pi*1.15,14)],.045,METAL,6); chain(m,[(0,1.05,.20),(0,.72,.18)],.075,METAL); m.lathe([(0,.62,TRIM),(.12,.60,TRIM),(.20,.42,METAL),(.32,.0,METAL),(.46,-.30,METAL),(.50,-.34,TRIM),(.44,-.36,TRIM),(.30,-.02,FRAME)],18,(0,.10,.18),(-pi/2,0,0)); cord(m,[(-.42,-.34,.52),(0,-.10,.66),(.42,-.34,.52)],.05,HOT,5); [m.box((sx*.14,-.12,.60),(.05,.24,.04),HOT,.01) for sx in (1,-1,0)]
    if id=='c4mbJ':
        patch(m,lambda u,v:(1.55*math.cos(-pi+u*2*pi),(.5-v)*.46,1.12*math.sin(-pi+u*2*pi)),44,2,.09,RUB,TRIM); m.lathe([(0,.10,TRIM),(.40,.10,TRIM),(.46,0,TRIM)],8,(0,0,1.18)); m.box((0,.06,1.34),(.06,.66,.06),METAL,.01); m.box((0,.30,1.34),(.74,.06,.06),METAL,.01)
        for s in (1,-1): [cord(m,[(s*.36,.30,1.34),(s*.36+d,-.06,1.34)],.015,METAL,4) for d in (-.13,.13)]; m.lathe([(0,-.08,TRIM),(.14,-.04,TRIM),(.18,.02,TRIM)],12,(s*.36,-.08,1.34),(-pi/2,0,0))
        [m.lathe([(0,.04,FRAME),(.07,.04,FRAME)],8,(1.62*math.cos(q),0,1.18*math.sin(q)),(0,pi/2-q,0)) for q in np.linspace(-2.6,1.0,16)]; chain(m,[(-1.1,-.2,.85),(-.75,-.65,1.1),(-.35,-.25,1.28)],.09)
    if id=='c4mbT':
        ring('T')
        with m.at((0,1.10,.0),(-.25,0,0),.62): m.lathe([(.50,0,PAINT),(.40,.10,PAINT),(.34,.70,PAINT),(.50,.74,TRIM),(.50,.84,TRIM),(.34,.86,GLOW),(.34,1.34,GLOW),(.50,1.36,TRIM),(.20,1.70,PAINT),(0,1.95,TRIM)],14,(0,-.2,0),(-pi/2,0,0)); [m.box((.42*math.cos(a),.90,.42*math.sin(a)),(.06,.52,.06),TRIM,.01) for a in np.arange(6)*pi/3]
    if id=='c5mbS':
        nk('W'); 
        with m.at((0,-1.18,.42),(0,0,0),.95): m.prism([(.62*math.cos(a),.62*math.sin(a)) for a in np.linspace(.85,2*pi-.85,20)]+[(.24+.46*math.cos(a),.46*math.sin(a)) for a in np.linspace(2*pi-1.1,1.1,16)],.20,METAL,.04); m.ball((-.06,-.12,.12),.13,TRIM,8,(1,.3,.5)) if 0 else cord(m,[(-.34,.02,.14),(-.22,-.06,.15),(-.10,.02,.14)],.03,FRAME,5); [m.lathe([(0,-.05,GLOW),(.09,.05,GLOW),(0,.24,GLOW)],6,(x,y,.06),(-pi/2,0,0)) for x,y in ((.28,.10),(.46,-.20),(.20,-.34))]
    if id=='c5mbD':
        for x,z in ((.6,.2),(-.6,-.2)):
            with m.at((x,0,z),(0,-.25 if x>0 else .25,0)): cord(m,[(0,1.05+.30*math.sin(q),.26*math.cos(q)) for q in np.linspace(-.6,pi*1.15,14)],.045,TRIM,6); m.cyl((0,.02,.18),.05,1.5,METAL,8,(pi/2,0,0),.01); [m.box((.22*math.cos(i*.62),.64-.125*i,.18+.22*math.sin(i*.62)),(.40,.06,.22),ALT if i%2 else PAINT,.02,r=(0,-i*.62,0)) for i in range(11)]; [m.ball((dx,-.86+dy,.18+dz),r_,ALT,9) for dx,dy,dz,r_ in ((0,0,0,.24),(.22,-.04,.06,.18),(-.22,-.03,.04,.19),(.06,-.08,.18,.16))]; m.ball((0,.86,.18),.13,GLOW,10)
    if id=='c6capt':
        ring('N')
        with head(.90): cord(m,[(.52*math.cos(a),.52*math.sin(a),.02) for a in np.arange(26)*2*pi/26],.085,RUB,6,True); [ (m.box((.40*math.cos(a),.40*math.sin(a),.02),(.80,.08,.08),RUB,.02,r=(0,0,a)),m.ball((.86*math.cos(a),.86*math.sin(a),.02),.085,TRIM,7)) for a in np.arange(8)*pi/4]; cab(m,.22,(0,0,.08))
    return m
BJ='fang hoard bone c2mbW c2mbG c2mbC c3mbM c3mbB c3mbF c4mbS c4mbJ c4mbT c5mbS c5mbD c6capt'.split()
if __name__=='__main__':
    it={};man={};n=0
    for t in ALLT+FAM:
        it={};man={}
        for k in ('ring','neck','ear','belt'):
            for lv in (0,1):
                for dg in ((0,1) if t in ALLT else (0,)): K=k+str(lv)+str(dg); it[K],it[K+'i'],man[K]=packt(jewel(t,k,lv,dg),.7,.7)
        z=save('jw_'+t,it,man); n+=z; print(t,z//1024,flush=True)
    it={};man={}
    for b in BJ: it[b],it[b+'i'],man[b]=packt(bossj(b),.7,.7)
    print('boss',save('jw_x',it,man)//1024,n//1024)
