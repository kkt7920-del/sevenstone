# 장 우두머리 여섯의 무기 스무 가지: 날 · 코등이 · 자루 · 머리 상징은 보스마다 새로 만들고 나머지는 마을 무기 뼈대를 쓴다
import sys, townweap as TWP
from townweap import *
from townbuild import packt
from export import save
from towndeep import shard
import bossset as BSM
from bossset import emb,moon,star4,arch,men,seat7
AL={1:'H',2:'A',3:'N',4:'T',5:'H',6:'H',7:'G'}; B=1
wv=lambda n,a,b,k:[(q,-(a+(b-a)*q)-k*math.sin(q*n*pi)*(1-q*.6),(a+(b-a)*q)-k*math.sin(q*n*pi)*(1-q*.6)) for q in np.linspace(.06,.93,15)]
PR={7:[(0,-.62,.60),(.06,-.86,.74),(.16,-1.0,.92),(.24,-.84,.98),(.38,-.94,.80),(.50,-.78,.90),(.64,-.86,.72),(.78,-.58,.66),(.90,-.42,.34),(1,0,0)],   # 돌을 떼어 만든 날
 1:[(0,-.86,.86),(.05,-1.05,1.05),(.12,-.90,.90),(.44,-.88,.88),(.47,-.70,.86),(.50,-.88,.86),(.80,-.86,.84),(.86,-.84,.62),(.90,-.62,.58),(.94,-.60,.20),(1,-.34,-.30)],   # 이 빠지고 끝이 부러진 넓은 날
 2:[(0,-.55,.55)]+wv(5,.88,.62,.20)+[(1,0,0)],   # 불꽃처럼 물결치는 날
 3:[(0,-.50,.50),(.06,-.72,.60),(.12,-1.05,.52),(.16,-.62,.50),(.45,-.60,.62),(.70,-.40,.72),(.86,-.05,.66),(1,.62,.66)],   # 가늘고 뒤에 갈고리가 있는 날
 4:[(0,-.52,.52),(.08,-.62,.62),(.14,-.48,.48),(.34,-.74,.74),(.56,-.88,.88),(.80,-.60,.60),(1,0,0)],   # 백합 잎 모양
 5:[(0,-.92,.92),(.30,-.92,.92),(.32,-.76,.76),(.58,-.74,.74),(.60,-.60,.60),(.84,-.57,.57),(1,0,0)],   # 층층이 좁아지는 탑
 6:[(0,-.55,.50),(.12,-.72,.52),(.35,-.95,.58),(.60,-.86,.86),(.80,-.42,1.02),(.92,.10,1.05),(1,.80,.86)]}   # 초승달처럼 휜 날
_bl=TWP.blade; TWP.BC['Z']=METAL; F0={q:getattr(TWP,q) for q in ('blade','shaft','pommel','guard','crest','axehead','hamhead','shield','moss','flame','candle','leaf','tag','tiles','anchor','scales')}
def blade(m,t,y0,y1,w,th,mat=None,core=None,flip=1):
    TWP.BL['Z']=PR[B]; w*=.92; _bl(m,'Z',y0,y1,w,th*.80,{1:PAINT,6:PAINT,7:PAINT,3:METAL}.get(B,METAL),{1:FRAME,2:TRIM,3:GLOW,4:TRIM,5:ALT,6:FRAME,7:GLOW}[B],flip); L=y1-y0
    if B in (1,5,6,2):   # 날 가운데 새긴 빛
        for q in {1:(.16,.27,.38,.60,.72),5:(.14,.22,.42,.50,.68,.76),6:(.20,.34,.48,.62,.74),2:(.14,.30,.46,.62,.78)}[B]:
            l,r=np.interp(q,[p[0] for p in PR[B]],[p[1] for p in PR[B]]),np.interp(q,[p[0] for p in PR[B]],[p[2] for p in PR[B]]); x=flip*(l+r)/2*w
            for s in (1,-1): (star4(m,(x,y0+L*q,s*th*.36),w*.26,GLOW,(0,0,0),th*.12) if B==6 else m.box((x,y0+L*q,s*th*.30),(w*.13,L*.055,th*.18),GLOW,th*.03,r=(0,0,.5*(-1)**int(q*50) if B==1 else 0)))
def shaft(m,t,y0,y1,r,lv=0):
    L=y1-y0; W={1:RUB,2:HOT,3:RUB,4:GLASS,5:RUB,6:HOT,7:HOT}[B]; m.cyl((0,(y0+y1)/2,0),r,L,W,10,(pi/2,0,0),r*.2); n=2 if L<.35 else 4
    [cord(m,[(r*1.04*math.cos(a+s*8*b),y0+L*b,r*1.04*math.sin(a+s*8*b)) for b in np.linspace(.06,.94,max(10,int(L/(r*1.6))))],r*.16,TRIM if B in (4,5,6) else FRAME,4) for s,a in ((1,0),(1,pi))]
    [m.lathe([(r*.9,-r*.7,TRIM),(r*1.32,-r*.45,TRIM),(r*1.20,0,METAL),(r*1.32,r*.45,TRIM),(r*.9,r*.7,TRIM)],12,(0,y,0),(-pi/2,0,0)) for y in np.linspace(y0+L*.03,y1-L*.03,n)]
def pommel(m,t,y,r,lv):
    s=r
    if B==6: 
        with m.at((0,y-s*1.4,0)): moon(m,(0,0,0),s*1.9,s*.8,TRIM,(0,0,pi),s*1.2,.5); m.ball((0,0,0),s*.8,GLOW,8)
    elif B==5: m.lathe([(0,y+s*.4,TRIM),(s*1.4,y+s*.2,TRIM),(s*1.3,y-s*.9,PAINT),(s*1.7,y-s*1.1,TRIM),(s*1.7,y-s*1.5,TRIM),(0,y-s*1.6,PAINT)],8,(0,0,0),(-pi/2,0,0)); [m.box((s*1.35*math.cos(a),y-s*1.8,s*1.35*math.sin(a)),(s*.7,s*.7,s*.5),PAINT,s*.1,r=(0,pi/2-a,0)) for a in np.arange(5)*2*pi/5]
    elif B in (3,7): shard(m,(0,y,0),s*3.2,s*1.2,(0,-1,0),GLOW,6); m.lathe([(0,y+s*.4,TRIM),(s*1.5,y+s*.1,TRIM),(s*1.2,y-s*.6,TRIM),(0,y-s*.7,TRIM)],10,(0,0,0),(-pi/2,0,0))
    else: m.lathe([(0,y+s*.4,TRIM),(s*1.5,y+s*.1,TRIM),(s*1.75,y-s*.7,PAINT),(s*1.3,y-s*1.5,TRIM),(0,y-s*1.9,TRIM)],10,(0,0,0),(-pi/2,0,0)); [gem(m,(0,y-s*.7,q*s*1.55),s*.6,(0,0,q),GLOW,TRIM) for q in (1,-1)]
def guard(m,t,y,w,d,lv):
    if B==1:   # 아래로 처진 왕관 모양
        for s in (1,-1): m.prism([(0,y+.12*w),(s*w*.80,y+.10*w),(s*w*1.04,y-.30*w),(s*w*.84,y-.20*w),(s*w*.66,y-.10*w),(0,y-.14*w)][::s],d*2.2,ALT,d*.4); [m.prism([(s*x*w-.07*w,y+.08*w),(s*x*w+.07*w,y+.08*w),(s*x*w,y+(.36-.1*x)*w)],d*1.6,TRIM,d*.2) for x in (.30,.62)]
    elif B==2:
        for s in (1,-1): m.prism([(0,y+.13*w),(s*w*.50,y+.10*w),(s*w*.86,y+.34*w),(s*w*1.05,y+.62*w),(s*w*1.0,y+.16*w),(s*w*.66,y-.12*w),(0,y-.15*w)][::s],d*2.0,TRIM,d*.4); m.ball((s*w*.80,y+.10*w,0),.10*w,GLOW,7)
    elif B==3:
        for s in (1,-1): m.prism([(0,y+.10*w),(s*w*.40,y+.06*w),(s*w*1.08,y+(.42 if s>0 else -.36)*w),(s*w*.56,y-.10*w),(0,y-.13*w)][::s],d*1.8,METAL,d*.4)
    elif B==4:
        for s in (1,-1): m.prism([(0,y+.08*w),(s*w*.72,y+.06*w),(s*w*.96,y+.22*w),(s*w*1.10,y+.02*w),(s*w*.96,y-.18*w),(s*w*.72,y-.05*w),(0,y-.08*w)][::s],d*2.0,TRIM,d*.4); m.lathe([(0,.05,GLOW),(.07*w,.03,GLOW)],8,(s*w*.96,y+.02*w,0)) if 0 else None
        for q in (1,-1):
            with m.at((0,y+.02*w,q*d*1.1),(0,0 if q>0 else pi,0),w*.46): emb(m,4,.16)
    elif B==7:   # 뉘어 묶은 선돌 두 장과 일곱 자리 고리
        for s in (1,-1): m.prism([(s*w*.12,y-.15*w),(s*w*.72,y-.13*w),(s*w*1.02,y+.04*w),(s*w*1.06,y+.24*w),(s*w*.70,y+.20*w),(s*w*.12,y+.17*w)][::s],d*2.3,PAINT,d*.5); m.box((s*w*.56,y+.02*w,0),(.09*w,.44*w,d*2.8),TRIM,d*.2,r=(0,0,s*.10)); shard(m,(s*w*.94,y+.18*w,0),.46*w,.09*w,(s*.4,1,0),GLOW,5)
    elif B==5:
        m.box((0,y,0),(w*1.9,.20*w,d*2.6),PAINT,d*.3); m.box((0,y-.13*w,0),(w*2.05,.07*w,d*3.0),TRIM,d*.2); [m.box((x*w,y+.19*w,0),(.20*w,.20*w,d*2.4),PAINT,d*.2) for x in (-.84,-.50,.50,.84)]
    else:
        moon(m,(0,y+.30*w,0),w*.86,w*.34,TRIM,(0,0,0),d*2.0,.18)
    if B!=4: m.box((0,y,0),(.34*w,.44*w,d*3.0),TRIM,d*.5); [gem(m,(0,y,s*d*1.55),.14*w,(0,0,s),GLOW,TRIM) for s in (1,-1)]
def crest(m,t,c,s,lv):
    with m.at(c,(0,0,0),s):
        m.lathe([(.20,-.06,TRIM),(.34,.04,TRIM),(.28,.14,ALT),(.38,.24,TRIM),(0,.28,TRIM)],14,(0,0,0),(-pi/2,0,0))
        if B==1:
            for i,h in enumerate((.95,.70,1.0,.45,.85,.62)): a=i*pi/3; m.box((.40*math.cos(a),.26+h/2,.40*math.sin(a)),(.20,h,.09),PAINT,.03,tx=.25,r=(.10,pi/2-a,0)); 
            m.lathe([(.46,.30,TRIM),(.50,.36,TRIM),(.46,.44,TRIM)],18,(0,0,0),(-pi/2,0,0)); shard(m,(0,.42,0),1.15,.17,(0,1,0),GLOW,5)
        if B==2:
            m.lathe([(.10,.26,TRIM),(.24,.42,TRIM),(.56,.62,TRIM),(.66,.84,TRIM),(.58,.84,FRAME),(.42,.70,FRAME),(.24,.68,FRAME),(.20,.74,GLOW),(0,.76,GLOW)],18,(0,0,0),(-pi/2,0,0)); [m.lathe([(0,0,GLOW),(.17*k,.14,GLOW),(.13*k,.40*k,GLOW),(0,1.05*k,GLOW)],7,(.24*math.cos(a)*(k<1),.72,.24*math.sin(a)*(k<1)),(-pi/2,0,0)) for a,k in ((0,1.0),(.3,.62),(2.4,.70),(4.5,.58))]; [spike(m,(.60*math.cos(a),.70,.60*math.sin(a)),.07,.42,(math.cos(a)*.6,1,math.sin(a)*.6),TRIM,5) for a in np.arange(6)*pi/3]
        if B==3:
            shard(m,(0,.36,0),1.35,.30,(0,1,0),GLOW,6); [m.prism([(x*.0+sg*.20,.28),(sg*.44,.60),(sg*.40,1.05),(sg*.18,1.42),(sg*.30,.98),(sg*.28,.66)][::sg],.09,METAL,.02) for sg in (1,-1) for x in (0,)]
            with m.at((0,0,0),(0,pi/2,0)): [m.prism([(sg*.20,.28),(sg*.42,.58),(sg*.38,.90),(sg*.24,1.16),(sg*.28,.86),(sg*.26,.62)][::sg],.09,METAL,.02) for sg in (1,-1)]
        if B==4:
            with m.at((0,1.05,0),(0,0,0),.92): emb(m,4,.16)
            for i in range(14):
                a=pi/2+i*2*pi/14
                if i!=3: plate(m,(1.0*math.cos(a),1.05+1.0*math.sin(a),0),[(-.21,-.06),(.21,-.06),(.21,.06),(-.21,.06)],.10,TRIM,.02,(0,0,a-pi/2))
        if B==5:
            m.lathe([(.40,.26,PAINT),(.34,.92,PAINT),(.50,.98,TRIM),(.50,1.08,TRIM),(0,1.08,ALT)],8,(0,0,0),(-pi/2,0,0),1); [m.box((.45*math.cos(a),1.20,.45*math.sin(a)),(.20,.26,.12),PAINT,.03,r=(0,pi/2-a,0)) for a in np.arange(8)*pi/4]; [arch(m,(.38*math.cos(a),.40,.38*math.sin(a)),.22,.36,.05,TRIM,GLOW,(0,pi/2-a,0)) for a in np.arange(4)*pi/2]; shard(m,(0,1.12,0),.85,.20,(0,1,0),GLOW,6)
        if B==7:
            with m.at((0,1.12,0)): seat7(m,.66,.17,(0,),.22)
            with m.at((0,1.12,0),(0,pi,0)): seat7(m,.66,.17,(0,),.22)
            shard(m,(0,.52,0),1.16,.24,(0,1,0),GLOW,6); [men(m,(q*.36,.20,0),.26,.62,.20,ALT,(0,0,-q*.42)) for q in (1,-1)]
        if B==6:
            moon(m,(0,1.0,0),.78,.30,TRIM,(0,0,0),.14,.42); m.ball((0,1.06,0),.30,FRAME,14); cord(m,[(.32*math.cos(q),1.06+.32*math.sin(q),0) for q in np.arange(26)*2*pi/26],.04,GLOW,6,True); star4(m,(0,1.72,0),.24,GLOW,(0,0,0),.06)
EX={7:[(0,-.20),(.34,-.24),(.46,-.78),(.78,-.96),(.90,-.52),(1.10,-.30),(1.02,.08),(1.12,.40),(.86,.88),(.54,.70),(.36,.26),(0,.22)],1:[(0,-.30),(.42,-.34),(.70,-.86),(1.0,-.60),(1.08,-.10),(.98,.12),(1.10,.30),(1.0,.72),(.62,.80),(.42,.34),(0,.30)],2:[(0,-.20),(.34,-.22),(.52,-.80),(.92,-.98),(.88,-.42),(1.12,-.10),(.94,.22),(1.02,.86),(.56,.70),(.34,.24),(0,.22)],3:[(0,-.16),(.36,-.16),(.60,-.98),(.92,-.72),(1.02,-.10),(.92,.36),(.60,.52),(.36,.20),(0,.18)],
 4:[(0,-.18),(.30,-.22),(.48,-.70),(.94,-.90),(1.08,-.34),(1.14,0),(1.08,.34),(.94,.90),(.48,.70),(.30,.22),(0,.18)],5:[(0,-.36),(.40,-.36),(.40,-.60),(.70,-.60),(.70,-.82),(1.06,-.82),(1.10,0),(1.06,.82),(.70,.82),(.70,.60),(.40,.60),(.40,.36),(0,.36)],6:[(0,-.16),(.30,-.18),(.42,-.62),(.70,-1.02),(1.0,-.62),(1.14,0),(1.0,.62),(.70,1.02),(.42,.62),(.30,.18),(0,.16)]}
def axehead(m,t,y,w,d,lv):
    E=EX[B]; m.prism([(x*w,y+q*w) for x,q in E],d*1.2,METAL if B not in (1,6,7) else PAINT,d*.55); c=np.mean(E,0); m.prism([((x*.60+.12)*w,y+q*.56*w) for x,q in E],d*1.8,{1:ALT,2:PAINT,3:PAINT,4:GLASS,5:PAINT,6:ALT,7:GLOW}[B],d*.4)
    m.prism([(0,y-.14*w),(-.44*w,y-.26*w),(-.62*w,y),(-.44*w,y+.26*w),(0,y+.14*w)],d*1.6,METAL,d*.4); m.box((0,y,0),(w*.40,w*.80,d*3.4),TRIM,d*.6)
    for s in (1,-1):
        with m.at((.52*w,y,s*d*.95),(0,0 if s>0 else pi,0),w*.34): emb(m,B,.10)
def hamhead(m,t,y,w,h,dz,lv):
    n=8 if B in (1,5) else 7 if B==7 else 18; [m.lathe([(0,.02*w,PAINT),(h*.66,.02*w,PAINT),(h*.66,.44*w,PAINT),(h*.78,.50*w,TRIM),(h*.78,.58*w,TRIM),(h*.90,.64*w,{1:ALT,4:GLASS}.get(B,PAINT)),(h*1.0,.88*w,{1:ALT,4:GLASS}.get(B,PAINT)),(h*1.02,.90*w,TRIM),(h*1.02,.98*w,TRIM),(h*.80,1.0*w,METAL),(0,1.02*w,METAL)],n,(0,y,0),(0,s*pi/2,0),1 if n<9 else 0) for s in (1,-1)]
    m.box((0,y,0),(.46*w,h*1.55,h*1.45),TRIM,h*.14)
    for q in (1,-1):
        with m.at((0,y,q*h*.74),(0,0 if q>0 else pi,0),h*.62): emb(m,B,.14)
    if B in (2,3,7): [shard(m,(s*.72*w,y+h*.80,0),h*.75,h*.13,(s*.3,1,0),GLOW,5) for s in (1,-1)]
OU={7:[(math.cos(pi/2+i*2*pi/7)*1.02,math.sin(pi/2+i*2*pi/7)*1.06) for i in range(7)],1:[(-.92,-.55),(-.52,-.92),(0,-1.12),(.52,-.92),(.92,-.55),(1.0,.55),(.62,.72),(.34,1.02),(0,.82),(-.34,1.02),(-.62,.72),(-1.0,.55)],2:[(math.cos(a),math.sin(a)*1.02) for a in np.arange(20)*2*pi/20],3:[(0,-1.12),(.62,-.66),(.86,.10),(.98,.86),(.42,.70),(0,.96),(-.42,.70),(-.98,.86),(-.86,.10),(-.62,-.66)],4:[(-.94,.80),(-.48,.92),(0,1.06),(.48,.92),(.94,.80),(.92,.05),(.72,-.48),(.38,-.86),(0,-1.12),(-.38,-.86),(-.72,-.48),(-.92,.05)],
 5:[(-.90,-1.0),(.90,-1.0),(.90,.72),(.90,1.0),(.56,1.0),(.56,.78),(.18,.78),(.18,1.0),(-.18,1.0),(-.18,.78),(-.56,.78),(-.56,1.0),(-.90,1.0)],6:[(math.cos(a)*.98,math.sin(a)*1.04) for a in np.linspace(pi/2+.42,pi/2+2*pi-.42,22)]+[(.16,.66),(-.16,.66)]}
def shield(m,t,c,w,h,d,lv):
    O=OU[B]
    with m.at(c,(0,pi,0),(w,h,w)):
        D_=d/w; m.prism([(x*1.06,y*1.05) for x,y in O],D_,TRIM,D_*.3); m.prism([(x*.97,y*.97) for x,y in O],D_*1.5,{1:PAINT,2:PAINT,3:PAINT,4:GLASS,5:PAINT,6:PAINT,7:PAINT}[B],D_*.3); m.prism([(x*.80,y*.80) for x,y in O],D_*1.75,TRIM,D_*.2); m.prism([(x*.76,y*.76) for x,y in O],D_*1.95,{1:ALT,2:ALT,3:ALT,4:PAINT,5:HOT,6:ALT,7:HOT}[B],D_*.2)
        with m.at((0,.02,D_*1.05),(0,0,0),(.62,.62*w/h*1.15,.62)): emb(m,B,.16)
        for a in np.arange(8)*pi/4+pi/8: m.ball((.88*math.cos(a)*(1 if B!=5 else .92),.88*math.sin(a),D_*.80),.045,TRIM if B!=6 else GLOW,6)
        [m.box((0,y,-D_*.8),(.9,.10,.05),RUB,.02) for y in (.25,-.25)]
def moss(m,P_,s,seed=3): pass
def flame(m,c,s): shard(m,tuple(c),s*1.3,s*.26,(0,1,0))
def candle(m,c,h,r,s=1.): pass
def leaf(m,c,L,w,r,mat,droop=.6,n=5):
    with m.at(c,r): m.prism([(-w*.35,0),(w*.35,0),(w*.5,-L*.4),(0,-L*.8),(-w*.5,-L*.4)],w*.3,TRIM,w*.06)
def tag(m,c,s,mat,r=(0,0,0)):
    with m.at(c,r): 
        with m.at((0,s*.4,0),(0,0,0),s*.55): emb(m,B,.12)
def tiles(*a,**k): pass
def scales(*a,**k): pass
def anchor(m,c,s,mat,r=(0,0,0)):
    with m.at(c,r,s*.75): emb(m,B,.14)
NW=globals()
def wb(b,k):
    global B
    B=b; [setattr(TWP,q,NW[q]) for q in F0]
    try:
        m=TWP.weap(k,AL[b],1)
        if k=='bk':
            for s in (1,-1):
                with m.at((.076,0,s*.056),(0,0 if s>0 else pi,0),.066): emb(m,b,.14)
        return m
    finally: [setattr(TWP,q,v) for q,v in F0.items()]
if __name__=='__main__':
    for b in (map(int,sys.argv[1]) if len(sys.argv)>1 else range(1,8)):
        it={};man={}
        for k in KD: it[k],it[k+'i'],man[k]=packt(wb(b,k),.10 if k not in('dg','pd','kg','pf','gn','cl','wh') else .035,.30)
        print(b,save('bw%d'%b,it,man)//1024,max((v['n'],k) for k,v in man.items()),flush=True)
