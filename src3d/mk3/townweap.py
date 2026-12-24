# 마을풍 무기: 직업 무기 18종 × 마을 6곳 × 2단계. 손잡이 가운데가 원점, 위(+y)가 머리
from town import *
P9=PAINT
# 날의 옆모습 (위치 0~1, 왼쪽, 오른쪽)  — 하울: 곧고 넓은 날 / 아인샘: 휜 초승달 날 / 카르세드: 큰 식칼 날 / 바못: 잎 모양 / 미그달: 거칠게 쪼갠 돌날 / 네르: 작살 날
BL=dict(H=[(0,-.90,.90),(.06,-1,1),(.80,-.86,.86),(.90,-.66,.66),(1,0,0)],
 A=[(0,-.62,.62),(.14,-.78,.60),(.32,-.95,.55),(.50,-.80,.85),(.66,-.35,1.35),(.80,.35,1.80),(.92,1.15,2.05),(1,1.95,2.05)],
 C=[(0,-.66,.66),(.40,-.72,.92),(.66,-.76,1.35),(.84,-.72,1.50),(.90,-.60,1.36),(1,-.30,-.05)],
 T=[(0,-.50,.50),(.16,-.56,.56),(.40,-.92,.92),(.58,-1.12,1.12),(.78,-.84,.84),(1,0,0)],
 G=[(0,-.95,.95),(.10,-1.15,.98),(.19,-.92,1.18),(.34,-1.12,1.02),(.42,-.98,.84),(.58,-1.08,1.10),(.66,-.84,.98),(.80,-.98,.76),(.90,-.66,.70),(1,-.10,.16)],
 N=[(0,-.60,.60),(.56,-.66,.66),(.62,-1.70,1.70),(.67,-1.30,1.30),(.72,-.80,.80),(.86,-.62,.62),(1,0,0)])
BC=dict(H=METAL,A=METAL,C=METAL,T=METAL,G=ALT,N=METAL)   # 날 재질
def blade(m,t,y0,y1,w,th,mat=None,core=None,flip=1):
    mat=BC[t] if mat is None else mat; core={'H':PAINT,'A':TRIM,'C':FRAME,'T':TRIM,'G':PAINT,'N':PAINT}[t] if core is None else core
    R=[(y0+(y1-y0)*a,flip*l*w,flip*r*w) for a,l,r in BL[t]]; pts=[]
    for y,l,r in R:
        c=(l+r)/2; h=(r-l)/2; k=max(0,min(1,abs(h)/(w*.8))); T=th/2*(.35+.65*k) if abs(h)>1e-6 else .0008; pts.append([(l,y,0),(c-h*.52,y,T*.78),(c-h*.20,y,T*.55),(c+h*.20,y,T*.55),(c+h*.52,y,T*.78),(r,y,0)])
    A=np.array(pts)
    for sg in (1,-1):
        B=A*np.array([1,1,sg])
        for j in range(5):
            Q=np.stack([B[:-1,j],B[:-1,j+1],B[1:,j+1],B[1:,j]],1); f=np.cross(Q[:,1]-Q[:,0],Q[:,2]-Q[:,0])[:,2].sum(); Q=Q if f*sg>0 else Q[:,::-1]; m.quad(Q,core if j==2 else mat,1. if j in(0,4) else 0.)
def shaft(m,t,y0,y1,r,lv=0):   # 자루: 마을마다 감은 것이 다르다
    L=y1-y0; W={'H':FRAME,'A':RUB,'C':ALT,'T':GLASS,'G':RUB,'N':PAINT}[t]; m.cyl((0,(y0+y1)/2,0),r,L,W,10,(pi/2,0,0),r*.2)
    if t=='H': [ringc(m,y0+L*q,r*1.05,(1,1),r*.30,TRIM,None,12) for q in (.04,.35,.65,.96)]
    if t=='A': n=max(3,int(L/(r*2.2))); [ringc(m,y0+L*(i+.5)/n,r*1.0,(1,1),r*.34,(HOT if i%5==0 else GLASS),None,10) for i in range(n)] if L<.5 else [ [ringc(m,y0+L*q+i*r*.62,r*1.0,(1,1),r*.34,HOT if i%3==0 else GLASS,None,10) for i in range(5)] for q in (.10,.42,.74)]
    if t=='C': [ (cord(m,[(r*1.08*math.cos(a+s*b*5),y0+L*(b),r*1.08*math.sin(a+s*b*5)) for b in np.linspace(.04,.96,max(8,int(L/(r*3))))],r*.20,FRAME,4)) for s in (1,-1) for a in (0,)]; [ringc(m,y,r*1.08,(1,1),r*.30,METAL,None,12) for y in (y0+L*.02,y1-L*.02)]
    if t=='T': [m.box((r*.92*math.cos(a),(y0+y1)/2,r*.92*math.sin(a)),(r*.34,L*.90,r*.34),GLASS,r*.08,r=(0,-a,0)) for a in np.arange(8)*pi/4]; [ringc(m,y,r*1.10,(1,1),r*.36,TRIM,None,14) for y in (y0+L*.03,(y0+y1)/2,y1-L*.03)] 
    if t=='G': n=max(3,min(7,int(L/(r*3.4)))); [m.box((0,y0+L*(i+.5)/n,0),(r*2.25,L/n*.30,r*2.25),FRAME,r*.25,r=(0,i*.5,.10*(-1)**i)) for i in range(n)]; g=np.random.RandomState(4); [spike(m,(r*.9*math.cos(a),y1-r*.6,r*.9*math.sin(a)),r*.42,r*2.4,(math.cos(a)*.5,-1,math.sin(a)*.5),GLASS,4) for a in np.arange(9)*2*pi/9]
    if t=='N': Y=[(y0+L*q+i*r*.60) for q in ((.12,.80) if L>.35 else (.18,.58)) for i in range(5)]; [ringc(m,y,r*1.02,(1,1),r*.36,GLASS,None,10) for y in Y]
def pommel(m,t,y,r,lv):
    s=r
    if t=='H': m.lathe([(0,y+s*.4,TRIM),(s*1.5,y+s*.2,TRIM),(s*1.7,y-s*.6,PAINT),(s*1.1,y-s*1.0,TRIM),(0,y-s*1.9,TRIM)],10,(0,0,0),(-pi/2,0,0))
    elif t=='A': m.lathe([(0,y+s*.4,TRIM),(s*1.7,y,TRIM),(s*1.4,y-s*.9,TRIM),(0,y-s*1.2,TRIM)],12,(0,0,0),(-pi/2,0,0)); gem(m,(0,y-s*.35,s*1.4),s*.55,(0,0,1),GLOW,TRIM)
    elif t=='C': m.box((0,y-s*.5,0),(s*2.6,s*1.7,s*2.2),METAL,s*.3,r=(0,0,0),tx=.75,tz=.75)
    elif t=='T': m.lathe([(0,y+s*.5,TRIM),(s*1.5,y+s*.2,TRIM),(s*1.5,y-s*.1,GLASS),(s*1.9,y-s*.6,TRIM),(s*1.4,y-s*1.2,TRIM),(0,y-s*1.4,TRIM)],14,(0,0,0),(-pi/2,0,0))
    elif t=='G': m.box((0,y-s*.6,0),(s*2.8,s*2.1,s*2.6),PAINT,s*.55,r=(.1,.4,.06))
    else: cord(m,[(s*1.25*math.cos(a),y-s*1.2+s*1.25*math.sin(a),0) for a in np.arange(12)*2*pi/12],s*.42,METAL,6,True)
def guard(m,t,y,w,d,lv):
    if t=='H':   # 지붕 모양 코등이
        m.prism([(-w,y-.10*w),(w,y-.10*w),(w*.92,y+.10*w),(0,y+.52*w),(-w*.92,y+.10*w)],d*2.0,PAINT,d*.35); m.prism([(-w*1.10,y-.22*w),(w*1.10,y-.22*w),(w*1.10,y-.06*w),(-w*1.10,y-.06*w)],d*2.6,TRIM,d*.3); [m.lathe([(0,.28*w,TRIM),(.10*w,.18*w,TRIM),(.14*w,0,TRIM),(0,-.1*w,TRIM)],8,(s*w*1.02,y,0),(-pi/2,0,0)) for s in (1,-1)]
        if lv: [flame(m,(s*w*1.02,y+.22*w,0),.22*w) for s in (1,-1)]
        gem(m,(0,y+.12*w,d*1.05),.13*w,(0,0,1),GLOW,TRIM); gem(m,(0,y+.12*w,-d*1.05),.13*w,(0,0,-1),GLOW,TRIM)
    elif t=='A':
        m.lathe([(0,.05*w,TRIM),(w*.62,.05*w,TRIM),(w*.70,0,TRIM),(w*.62,-.07*w,TRIM),(0,-.09*w,TRIM)],18,(0,y,0),(-pi/2,0,0))
        for sg in (1,-1):
            for a in ((.55,-.55,1.05,-1.05) if lv else (.6,-.6)): plate(m,(0,y,sg*d*.5),[(-.08*w,0),(.08*w,0),(.17*w,.5*w),(0,1.02*w),(-.17*w,.5*w)],d*.5,TRIM if abs(a)<.8 else HOT if 0 else ALT,d*.12,(0,0,a))
        gem(m,(0,y+.02*w,d*1.2),.16*w,(0,0,1),GLOW,TRIM); gem(m,(0,y+.02*w,-d*1.2),.16*w,(0,0,-1),GLOW,TRIM)
    elif t=='C':
        m.box((0,y,0),(w*2.1,.24*w,d*2.6),ALT,d*.3); [m.box((s*w*.94,y,0),(.26*w,.36*w,d*3.0),METAL,d*.3) for s in (1,-1)]; [m.box((s*w*.46,y+.26*w,0),(.10*w,.62*w,d*1.8),ALT,d*.2,r=(0,0,s*.75)) for s in (1,-1)]; m.box((0,y+.12*w,0),(.40*w,.52*w,d*2.9),PAINT,d*.4)
        if lv: gem(m,(0,y+.12*w,d*1.5),.12*w,(0,0,1),GLOW,METAL); gem(m,(0,y+.12*w,-d*1.5),.12*w,(0,0,-1),GLOW,METAL)
    elif t=='T':
        for s in (1,-1):
            for i in range(4+lv): q=(i+.6)/(4+lv); plate(m,(s*w*q,y+.10*w*math.sin(q*3),0),[(0,-.05*w),(s*.30*w,.06*w),(s*.44*w,.36*w),(s*.12*w,.26*w)],d*1.3,TRIM,d*.2); plate(m,(s*w*q,y+.06*w,0),[(0,.05*w),(s*.30*w,-.06*w),(s*.42*w,-.28*w),(s*.12*w,-.20*w)],d*1.1,TRIM,d*.2)
        m.lathe([(0,.16*w,GLASS),(.24*w,.14*w,GLASS),(.28*w,.05*w,TRIM),(.28*w,-.05*w,TRIM),(.24*w,-.14*w,GLASS),(0,-.16*w,GLASS)],14,(0,y,0),(-pi/2,0,0)); gem(m,(0,y,.27*w),.11*w,(0,0,1),GLOW,TRIM); gem(m,(0,y,-.27*w),.11*w,(0,0,-1),GLOW,TRIM)
    elif t=='G':
        g=np.random.RandomState(6)
        for i in range(-2,3): m.box((i*w*.46,y+.05*w*(i%2),0),(w*.44,w*(.42-.05*abs(i)),d*(3.0-.3*abs(i))),(PAINT,ALT,PAINT)[i%3],d*.6,r=(0,.1*i,.05*i))
        [m.ball((q*w,y+.24*w,d*.6),.13*w,HOT,6,(1,.5,1)) for q in (-.6,.35)]
        if lv: [gem(m,(0,y,s*d*1.6),.15*w,(0,0,s),GLOW,TRIM) for s in (1,-1)]
    else:
        cord(m,[(w*1.05*q,y-.10*w+.42*w*q*q,0) for q in np.linspace(-1,1,11)],.12*w,METAL,7); [plate(m,(s*w*1.0,y+.34*w,0),[(-.20*w,0),(.20*w,0),(s*.06*w,.42*w)],d*1.4,METAL,d*.2,(0,0,-s*.3)) for s in (1,-1)]; [ringc(m,y-.05*w+i*.13*w,.18*w,(1,1),.09*w,GLASS,None,12) for i in range(3)]
        if lv: gem(m,(0,y+.20*w,.24*w),.13*w,(0,0,1),GLOW,TRIM)
def crest(m,t,c,s,lv):   # 지팡이·망치 끝에 얹는 마을 상징
    with m.at(c,(0,0,0),s):
        if t=='H': m.lathe([(.40,0,TRIM),(.50,.10,TRIM),(.42,.18,ALT),(.42,.62,ALT),(.52,.66,TRIM),(.60,.74,PAINT),(.36,1.20,PAINT),(.10,1.70,PAINT),(.12,1.78,TRIM),(0,2.05,TRIM)],8,(0,0,0),(-pi/2,0,0)); [m.box((.41*math.cos(a),.40,.41*math.sin(a)),(.16,.30,.16),GLOW,.02,r=(0,-a,0)) for a in np.arange(4)*pi/2+pi/8]
        elif t=='A': m.lathe([(.22,0,TRIM),(.44,.16,TRIM),(.30,.30,TRIM),(0,.34,TRIM)],12,(0,0,0),(-pi/2,0,0)); [leaf(m,(.18*math.cos(a),.34,.18*math.sin(a)),1.15,.20,(-2.35,pi/2-a,0),ALT if i%2 else TRIM,.75) for i,a in enumerate(np.arange(8)*pi/4)]; m.ball((0,.62,0),.30,GLOW,12)
        elif t=='C': m.box((0,.34,0),(.72,.66,.62),GLASS,.05); [m.box((x,.34,z),(.10,.70,.10),ALT,.02) for x in (-.34,0,.34) for z in (.30,-.30)]; [m.box((0,.90-.0,s*.24),(.98,.09,.66),PAINT,.03,r=(s*.72,0,0)) for s in (1,-1)]; m.box((0,1.12,0),(1.02,.12,.12),ALT,.03); m.box((.26,1.10,.14),(.16,.42,.16),METAL,.02); m.box((0,.30,.32),(.20,.30,.06),GLOW,.02)
        elif t=='T': [m.lathe([(.34,0,TRIM),(.40,.10,TRIM),(.28,.18,GLASS),(.28,.52,GLASS),(.40,.60,TRIM),(.46,.70,TRIM),(0,.72,TRIM)],14,(0,0,0),(-pi/2,0,0))]; m.lathe([(.50,-.05),(.62,-.04,TRIM),(.62,.04,TRIM),(.50,.05,TRIM),(.47,0,GLOW),(.50,-.05,GLOW)],26,(0,1.35,0)); m.ball((0,1.35,0),.26,GLOW,12); [plate(m,(.62*math.cos(a),1.35+.62*math.sin(a),0),[(-.07,0),(.07,0),(0,.32)],.05,TRIM,.01,(0,0,a-pi/2)) for a in np.arange(12)*pi/6]
        elif t=='G': 
            for j,(n,r,h) in enumerate(((5,.42,.30),(5,.38,.30),(4,.32,.28))): [m.box((r*.62*math.cos(a+j*.6),.15+j*.29,r*.62*math.sin(a+j*.6)),(.46,h*.92,.46),(PAINT,ALT)[(i+j)%2],.07,r=(0,-a,.05*(-1)**i)) for i,a in enumerate(np.arange(n)*2*pi/n)]
            m.lathe([(0,.86,FRAME),(.36,.88,FRAME),(.48,1.12,TRIM),(.42,1.12,FRAME),(0,.98,GLOW)],10,(0,0,0),(-pi/2,0,0)); [flame(m,(.16*math.cos(a),1.0,.16*math.sin(a)),.48) for a in (0,2.1,4.2)]; moss(m,[(.35,.75,.25),(-.3,.4,.35)],.16)
        else: m.lathe([(.30,0,METAL),(.46,.08,TRIM),(.46,.16,TRIM),(.32,.18,GLOW),(.32,.70,GLOW),(.46,.72,TRIM),(.46,.80,TRIM),(.30,1.06,METAL),(.08,1.22,METAL),(0,1.45,TRIM)],12,(0,0,0),(-pi/2,0,0)); [m.box((.37*math.cos(a),.44,.37*math.sin(a)),(.05,.56,.05),METAL,.01) for a in np.arange(6)*pi/3]; ringc(m,-.02,.34,(1,1),.10,GLASS,None,14)
def axehead(m,t,y,w,d,lv):   # 한쪽 날
    E=dict(H=[(0,-.30),(.35,-.36),(.80,-.78),(1.02,-.40),(1.08,0),(1.02,.40),(.80,.78),(.35,.36),(0,.30)],A=[(0,-.18),(.40,-.20),(.62,-.72),(1.10,-1.0),(.98,-.45),(1.04,.10),(1.30,.72),(.70,.55),(.40,.24),(0,.22)],C=[(0,-.34),(.30,-.34),(.42,-.62),(1.04,-.74),(1.10,.62),(.40,.62),(.30,.34),(0,.34)],
      T=[(0,-.20),(.30,-.24),(.55,-.66),(.98,-.86),(1.06,-.40),(.90,0),(1.06,.40),(.98,.86),(.55,.66),(.30,.24),(0,.20)],G=[(0,-.40),(.45,-.52),(.86,-.72),(1.0,-.36),(1.12,-.10),(.98,.22),(1.04,.52),(.72,.66),(.36,.42),(0,.40)],N=[(0,-.14),(.34,-.14),(.52,-.50),(.50,-.86),(.86,-.66),(1.08,-.14),(1.06,.28),(.80,.74),(.50,.96),(.52,.52),(.34,.16),(0,.16)])[t]
    MT={'H':METAL,'A':METAL,'C':METAL,'T':METAL,'G':PAINT,'N':METAL}[t]; m.prism([(x*w,y+q*w) for x,q in E],d*1.3,MT,d*.55); c=np.mean(E,0); I=[((x*.62+.10)*w,y+q*.58*w) for x,q in E]; m.prism(I,d*2.0,{'H':PAINT,'A':TRIM,'C':PAINT,'T':TRIM,'G':ALT,'N':ALT}[t],d*.4)
    m.box((0,y,0),(w*.42,w*.86,d*3.6),{'H':TRIM,'A':TRIM,'C':ALT,'T':TRIM,'G':FRAME,'N':TRIM}[t],d*.6)
    if t=='N': [ringc(m,y-.55*w+i*.10*w,.16*w,(1,1),.07*w,GLASS,None,12) for i in range(3)]; ringc(m,y+.52*w,.16*w,(1,1),.07*w,GLASS,None,12)
    B=dict(H=[(0,-.12),(-.62,0),(0,.12)],A=[(0,-.10),(-.40,.10),(-.66,.44),(-.30,.24),(0,.14)],C=[(0,-.24),(-.42,-.24),(-.42,.24),(0,.24)],T=[(0,-.14),(-.50,-.30),(-.70,0),(-.50,.30),(0,.14)],G=[(0,-.30),(-.44,-.26),(-.52,.22),(0,.30)],N=[(0,-.08),(-.42,-.14),(-.70,-.44),(-.56,.04),(0,.12)])[t]; m.prism([(x*w,y+q*w) for x,q in B],d*1.7,MT if t!='C' else METAL,d*.5)
    [gem(m,(.30*w if t!='N' else .0,y,s*d*(1.0 if t!='N' else 1.9)),.12*w,(0,0,s),GLOW,TRIM) for s in (1,-1)] if lv or t in 'HA' else None
def hamhead(m,t,y,w,h,dz,lv):   # 양쪽이 같은 망치 머리: 가로 ±w
    if t=='H': [m.lathe([(0,x0*w,ALT),(r*h,x0*w,ALT),(r*h+.03*h,(x0+.06)*w,TRIM),(r*h+.03*h,(x0+.12)*w,TRIM),(r*h,(x0+.16)*w,ALT),(r*h,(x0+l)*w,ALT)],16,(0,y,0),(0,s*pi/2,0)) for s in (1,-1) for x0,l,r in ((0,.36,.70),(.36,.34,.88),(.70,.30,1.04))]; [m.lathe([(0,w*1.0,TRIM),(1.04*h,w*1.0,ALT),(.9*h,w*1.03,ALT),(0,w*1.03,ALT)],16,(0,y,0),(0,s*pi/2,0)) for s in (1,-1)]; crest(m,'H',(0,y+h*.72,0),h*.50,lv) if lv else None
    elif t=='A': m.cyl((0,y,0),h*.62,w*1.5,PAINT,14,(0,pi/2,0),h*.08); [m.lathe([(h*.62,.60*w,TRIM),(h*.96,.74*w,TRIM),(h*1.02,.92*w,TRIM),(h*.90,1.0*w,TRIM),(0,1.02*w,TRIM)],16,(0,y,0),(0,s*pi/2,0)) for s in (1,-1)]; [plate(m,(s*.42*w,y,q*h*.66),[(-.10*h,-.5*h),(.10*h,-.5*h),(.18*h,.1*h),(0,.62*h),(-.18*h,.1*h)],.10*h,TRIM,.02*h,(0,0,0)) for s in (1,-1) for q in (1,-1)]; [gem(m,(0,y,q*h*.66),.24*h,(0,0,q),GLOW,TRIM) for q in (1,-1)]
    elif t=='C': m.box((0,y,0),(w*1.9,h*1.25,dz*2),GLASS,h*.10); [m.box((x*w,y,0),(.16*w,h*1.42,dz*2.2),ALT,h*.06) for x in (-.88,-.30,.30,.88)]; [m.box((0,y+q*h*.62,0),(w*2.0,.17*h,dz*2.2),ALT,h*.05) for q in (1,-1)]; [m.box((s*.59*w,y,q*dz),(.09*w,h*1.25,.1*h),ALT,h*.02,r=(0,0,s*.55)) for s in (1,-1) for q in (1,-1)]; [m.box((0,y+h*.98,q*dz*.52),(w*2.1,.14*h,dz*1.5),PAINT,h*.04,r=(q*.62,0,0)) for q in (1,-1)]; [m.box((s*w*1.0,y,0),(.16*w,h*1.0,dz*1.7),METAL,h*.08) for s in (1,-1)]
    elif t=='T': [m.lathe([(h*.52,0,GLASS),(h*.52,.52*w,GLASS),(h*.66,.58*w,TRIM),(h*.66,.66*w,TRIM),(h*.80,.70*w,GLASS),(h*.98,.86*w,GLASS),(h*.98,.98*w,TRIM),(0,1.0*w,TRIM)],18,(0,y,0),(0,s*pi/2,0)) for s in (1,-1)]; m.box((0,y,0),(.44*w,h*1.5,h*1.4),TRIM,h*.12); [gem(m,(0,y,q*h*.72),.26*h,(0,0,q),GLOW,TRIM) for q in (1,-1)]; [m.lathe([(0,.10*h,TRIM),(.12*h,.10*h,TRIM),(.26*h,.06*h,TRIM),(.30*h,-.04*h,TRIM)],12,(s*.78*w,y+h*.80,0),(0,0,0)) for s in (1,-1)]
    elif t=='G':
        for i in range(-2,3):
            for j in (0,1): m.box((i*w*.40+(.12*w if j else -.02*w),y+(j-.5)*h*.86,0),(w*.40,h*.82,dz*2.0*(1-.06*abs(i))),(PAINT,ALT,GLASS)[(i+j*2)%3],h*.12,r=(.02*i,.05*(-1)**i,.03*(-1)**j))
        [m.box((x*w,y,0),(.13*w,h*1.95,dz*2.25),FRAME,h*.06) for x in (-.44,.44)]; moss(m,[(-.6*w,y+h*.88,.3*dz),(.7*w,y+h*.86,-.2*dz)],h*.24); [gem(m,(0,y,q*dz*1.08),.26*h,(0,0,q),GLOW,TRIM) for q in (1,-1)] if lv else None
    else:
        m.cyl((0,y,0),h*.72,w*1.7,PAINT,12,(0,pi/2,0),h*.10); [m.lathe([(h*.78,(x-.07)*w,METAL),(h*.84,(x-.05)*w,METAL),(h*.84,(x+.05)*w,METAL),(h*.78,(x+.07)*w,METAL)],14,(0,y,0),(0,pi/2,0)) for x in (-.80,-.42,.42,.80)]; [m.lathe([(0,.88*w,PAINT),(h*.70,.86*w,PAINT)],12,(0,y,0),(0,s*pi/2,0)) for s in (1,-1)]
        for i in range(5):
            x=(-.20+.10*i)*w; cord(m,[(x,y+h*.80*math.sin(a),h*.80*math.cos(a)) for a in np.arange(14)*2*pi/14],.055*w,GLASS,5,True)
        if lv: anchor(m,(0,y+.02*h,h*.98),h*.95,METAL); anchor(m,(0,y+.02*h,-h*.98),h*.95,METAL)
def shield(m,t,c,w,h,d,lv):   # 앞면이 -z
    O=dict(H=[(-1,-.55),(-.62,-.86),(0,-1.05),(.62,-.86),(1,-.55),(1,.40),(.66,.74),(0,1.12),(-.66,.74),(-1,.40)],A=[(math.cos(a)*.98,math.sin(a)*1.0) for a in np.arange(18)*2*pi/18],C=[(-.92,-.82),(0,-1.05),(.92,-.82),(.92,.80),(-.92,.80)],T=[(-.95,.90),(.95,.90),(.95,.10),(.72,-.45),(.38,-.85),(0,-1.10),(-.38,-.85),(-.72,-.45),(-.95,.10)],G=[(-.98,-.70),(-.50,-.98),(.50,-.98),(.98,-.70),(.98,.70),(.50,.98),(-.50,.98),(-.98,.70)],N=[(-.80,-1.0),(.80,-1.0),(.98,-.30),(.98,.60),(.55,1.02),(-.55,1.02),(-.98,.60),(-.98,-.30)])[t]
    with m.at(c,(0,pi,0),(w,h,w)):   # 돌려서 앞이 -z
        D=d/w; m.prism([(x*1.08,y*1.06) for x,y in O],D,{'H':TRIM,'A':TRIM,'C':ALT,'T':TRIM,'G':FRAME,'N':METAL}[t],D*.3)
        z=D*.62
        with m.at((0,0,z)):
            if t=='H':
                m.prism(O,D*.6,ALT,D*.2); scales(m,lambda u,v:(((u-.5)*1.62*(1-.42*v*0),.60-1.05*v,.06),(0,.0,1),(0,-1,0)),5,4,.40,PAINT,PAINT,.7); plate(m,(0,-.02,.16),[(-.34,-.62),(.34,-.62),(.34,.08),(.22,.34),(0,.52),(-.22,.34),(-.34,.08)],.10,TRIM,.03); plate(m,(0,-.04,.20),[(-.24,-.52),(.24,-.52),(.24,.06),(0,.38),(-.24,.06)],.10,FRAME,.02); candle(m,(0,-.48,.30),.42,.09,1.2)
            if t=='A':
                m.lathe([(.98,0,PAINT),(.80,.10,PAINT),(.78,.12,HOT),(.66,.17,HOT),(.64,.18,PAINT),(.42,.26,PAINT),(.40,.30,TRIM),(.22,.42,TRIM),(0,.46,TRIM)],26); [m.prism([(-.05,.42),(.05,.42),(.11,.66),(0,.92),(-.11,.66)],.05,TRIM,.01) if 0 else plate(m,(.42*math.cos(a),.42*math.sin(a),.22),[(-.05,0),(.05,0),(.11,.24),(0,.50),(-.11,.24)],.06,ALT if i%2 else TRIM,.015,(0,0,a-pi/2)) for i,a in enumerate(np.arange(12)*pi/6)]; gem(m,(0,0,.44),.16,(0,0,1),GLOW,TRIM)
            if t=='C':
                m.prism(O,D*.6,GLASS,D*.2); [m.box((x,-.05,.10),(.13,1.75 if x else 1.95,.12),ALT,.03) for x in (-.80,0,.80)]; [m.box((0,y,.11),(1.80,.13,.12),ALT,.03) for y in (.70,-.04,-.72)]; [m.box((sx*.40,sy,.10),(.09,.98,.10),ALT,.02,r=(0,0,sx*q*.82)) for sx,sy,q in ((1,.33,1),(-1,.33,1),(1,-.38,-1),(-1,-.38,-1))]; tiles(m,lambda u,v:((( u-.5)*1.95,.98-.20*v,.12+.05*v),(0,.25,1),(0,-1,.2)),6,1,.36,PAINT,HOT); [m.lathe([(0,.08,METAL),(.06,.06,METAL),(.08,0,METAL)],8,(x,y,.17)) for x in (-.80,0,.80) for y in (.70,-.04,-.70)]; gem(m,(0,-.04,.20),.14,(0,0,1),GLOW,METAL) if lv else None
            if t=='T':
                m.prism([(x*.92,y*.92) for x,y in O],D*.7,GLASS,D*.25); [m.box((x,-.05+.10*abs(x),.09),(.05,1.30-.75*abs(x),.05),PAINT,.02) for x in (-.62,-.42,.42,.62)]; [plate(m,(s*.50*math.cos(a),-.05+.60*math.sin(a),.12),[(0,-.05),(.16,.0),(.30,.13),(.08,.10)],.05,TRIM,.01,(0,0 if s>0 else pi,a+.9)) for s in (1,-1) for a in np.linspace(-1.2,1.0,7)]; m.lathe([(.0,.24,GLOW),(.20,.18,GLOW),(.22,.12,TRIM),(.32,.10,TRIM),(.34,.02,TRIM)],18,(0,-.05,.08)); [plate(m,(.34*math.cos(a),-.05+.34*math.sin(a),.12),[(-.04,0),(.04,0),(0,.20)],.05,TRIM,.01,(0,0,a-pi/2)) for a in np.arange(12)*pi/6]
            if t=='G':
                g=np.random.RandomState(5); [m.box(((i-1.5+(.5 if j%2 else 0)*0)*.48+(.12 if j%2 else -.10),(j-2)*.38,.08),(.46,.36,.20+.08*g.rand()),(PAINT,ALT,GLASS)[g.randint(3)],.05,r=(0,0,.03*(g.rand()-.5))) for j in range(5) for i in range(4)]; [m.box((0,y,.20),(2.0,.12,.10),FRAME,.03) for y in (.56,-.56)]; moss(m,[(-.6,.80,.2),(.55,-.72,.2),(.7,.35,.22)],.18); gem(m,(0,0,.26),.22,(0,0,1),GLOW,TRIM)
            if t=='N':
                [m.box((x,.02-.0*abs(x),.07),(.30,1.92-.36*abs(x)**2,.12+.03*(i%2)),PAINT,.03) for i,x in enumerate((-.70,-.36,0,.36,.70))]; [m.box((0,y,.15),(1.88,.11,.06),METAL,.02) for y in (.62,-.62)]; cord(m,[(.62*math.cos(a),.66*math.sin(a),.20) for a in np.arange(26)*2*pi/26],.085,GLASS,6,True); anchor(m,(0,-.08,.24),.62,METAL if not lv else TRIM); gem(m,(0,.46,.24),.10,(0,0,1),GLOW,TRIM) if lv else None
        [m.box((0,y,-D*.8),(.9,.10,.05),RUB,.02) for y in (.25,-.25)]
def bowW(m,t,lv):
    mt={'H':FRAME,'A':RUB,'C':ALT,'T':GLASS,'G':ALT,'N':PAINT}[t]; f=lambda q:(.012+.028*math.sin(min(1,abs(q)*2.6)*pi)-.165*max(0,abs(q)-.38)**1.15*1.9*(1 if abs(q)<.86 else 1.0),.60*q,0); th=lambda q:.021*(1-.45*abs(q))
    for s in (1,-1):
        P=[f(s*q) for q in np.linspace(.10,1,13)]
        for i in range(12): a,b=np.array(P[i]),np.array(P[i+1]); v=b-a; L=np.linalg.norm(v); r=th((i+.5)/12); 
        rr=[th(q)*1.0 for q in np.linspace(.10,1,13)]
        for j in range(12):
            a,b=np.array(P[j]),np.array(P[j+1]); c=(a+b)/2; v=b-a; L=np.linalg.norm(v); m.box(tuple(c),(rr[j]*2.0,L*1.12,rr[j]*1.5),mt if (j%4 or t in 'G') else {'H':TRIM,'A':HOT,'C':METAL,'T':TRIM,'N':GLASS}.get(t,mt),rr[j]*.45,r=(0,0,-math.atan2(v[0],v[1])))
        e=P[-1]
        if t=='H': m.lathe([(0,-.01,TRIM),(.016,0,TRIM),(.018,.02,PAINT),(.005,.055,PAINT),(0,.07,TRIM)],8,(e[0],e[1],0),(-s*pi/2,0,.35*s)); [m.box((f(s*q)[0]+.030,.60*s*q,0),(.034,.05,.020),PAINT,.006,r=(0,0,s*.5)) for q in (.42,.56,.70)[:2+lv]]
        if t=='A': [leaf(m,(f(s*q)[0]+.016,.60*s*q,0),.085,.018,(0,pi/2,s*(pi-.9) if s>0 else .9),ALT if i%2 else TRIM,.2) for i,q in enumerate((.40,.50,.60,.70))]; m.ball((e[0],e[1],0),.014,TRIM,8)
        if t=='C': [m.box((f(s*q)[0]+.034,.60*s*q,0),(.018,.070,.050),PAINT,.004,r=(0,0,s*-.35)) for q in (.36,.48,.60)]; m.box((e[0],e[1],0),(.032,.03,.03),METAL,.006)
        if t=='T': [plate(m,(f(s*q)[0]+.012,.60*s*q,0),[(0,-.008),(.03,.004*s),(.052,.036*s),(.012,.030*s)],.012,TRIM,.003) for q in (.30,.40,.50,.60,.70)[:4+lv]]; m.lathe([(0,.012,TRIM),(.014,.01,TRIM),(.024,0,TRIM),(.026,-.01,TRIM)],12,(e[0]-.012,e[1],0))
        if t=='G': [m.box((f(s*q)[0]+.022,.60*s*q,0),(.040,.052,.050),(PAINT,GLASS)[i%2],.010,r=(0,.1*i,.1*i)) for i,q in enumerate((.34,.46,.58))]; [spike(m,(e[0]+.0,e[1]-s*.02,0),.010,.05,(math.cos(a)*.6,-s,math.sin(a)*.6),GLASS,4) for a in np.arange(6)]
        if t=='N': spike(m,(e[0],e[1],0),.014,.085,(-1,s*.25,0),METAL,6,.6); [ringc(m,.60*s*q,.019,(1,1),.0075,GLASS,None,8,(f(s*q)[0],0,0)) for q in (.30,.33,.36,.62,.65)]
        if lv: gem(m,(f(s*.26)[0]+.030,.60*s*.26,0),.013,(1,0,0),GLOW,TRIM)
    with m.at((.012,0,0)): shaft(m,t,-.062,.062,.017); [m.box((.012,y,0),(.05,.016,.044),TRIM if t!='C' else METAL,.004) for y in (.07,-.07)]
def fist(m,t,lv,mech=0):
    A,B={'H':(ALT,PAINT),'A':(RUB,PAINT),'C':(GLASS,ALT),'T':(GLASS,PAINT),'G':(RUB,PAINT),'N':(HOT,PAINT)}[t]
    if mech: A=METAL
    m.lathe([(.034,-.052,FRAME),(.050,-.050,TRIM),(.054,-.040,TRIM),(.050,-.022,A),(.046,-.018,A)],16,(0,0,0),(0,pi/2,0)); m.box((.008,.002,.002),(.080,.094,.086),A,.022); m.box((.012,-.030,.040),(.055,.036,.030),A,.012,r=(0,.35,.3))
    if t=='H': m.box((.018,.044,.0),(.074,.020,.078),PAINT,.006); [m.box((.052+.010*i,.002,0),(.018,.088-.018*i,.084-.018*i),ALT,.005) for i in range(3)]; [m.box((.050,.002,0),(.006,.094,.090),TRIM,.002)]; candle(m,(-.010,.054,0),.030,.009) if lv else None
    if t=='A': [m.lathe([(.049,x-.006,HOT if i%2 else GLASS),(.053,x,HOT if i%2 else GLASS),(.049,x+.006,HOT if i%2 else GLASS)],14,(0,.002,.002),(0,pi/2,0)) for i,x in enumerate((-.012,.002,.016,.030))]; [m.ball((.054,.030-.020*i,0),.016,TRIM,8,(1,.8,2.0)) for i in range(4)]; tag(m,(.0,.052,0),.055,TRIM,(-1.2,0,-1.2)); gem(m,(.010,.052,0),.012,(0,1,0),GLOW,TRIM)
    if t=='C': [m.box((x,.002,0),(.010,.106,.098),ALT,.003) for x in (-.022,.030)]; [m.box((.004,.050,z),(.070,.010,.010),ALT,.002,r=(0,z*20,0)) for z in (.018,-.018)]; [m.box((.060,.032-.021*i,0),(.030,.018,.074),METAL,.005) for i in range(4)]; tiles(m,lambda u,v:((.030-.045*v,.056+.008*v,(u-.5)*.080),(-.1,1,0),(-1,.1,0)),4,2,.026,PAINT,HOT)
    if t=='T': [m.box((.004,.050,z),(.074,.010,.008),PAINT,.002) for z in (-.03,-.015,0,.015,.03)]; m.box((.054,.002,0),(.016,.094,.088),TRIM,.005); [m.lathe([(0,.026,TRIM),(.010,.024,TRIM),(.013,.0,TRIM)],10,(.058,.030-.020*i,z),(0,pi/2,0)) for i in range(4) for z in (.022,-.022)]; gem(m,(.0,.054,0),.014,(0,1,0),GLOW,TRIM)
    if t=='G': [m.box((.062,.026-.034*i,.022-.044*j),(.040,.034,.042),(PAINT,ALT,GLASS)[(i+j)%3],.008,r=(.05*i,.06*j,.04)) for i in range(2) for j in range(2)]; m.box((.010,.050,0),(.070,.024,.074),PAINT,.008); [spike(m,(-.046,.044*math.cos(a),.044*math.sin(a)),.008,.030,(-.8,math.cos(a),math.sin(a)),GLASS,4) for a in np.arange(12)*pi/6]; gem(m,(.012,.064,0),.012,(0,1,0),GLOW,TRIM) if lv else None
    if t=='N': [cord(m,[(x,.002+.052*math.cos(a),.002+.049*math.sin(a)) for a in np.arange(14)*2*pi/14],.0075,GLASS,5,True) for x in (-.014,-.002,.010)]; m.box((.052,.002,0),(.020,.092,.086),METAL,.006); [spike(m,(.056,.030-.030*i,0),.009,.052,(1,.25,0),METAL,6,.7) for i in range(3)]; gem(m,(.026,.052,0),.012,(0,1,0),GLOW,TRIM)
    if mech: [m.cyl((-.012,.030*math.cos(a),.056*math.sin(a)),.009,.066,FRAME,8,(0,pi/2,0),.002) for a in (1.2,-1.2)]; m.lathe([(.030,-.058,FRAME),(.034,-.070,TRIM),(.024,-.074,GLOW),(0,-.070,GLOW)],14,(0,0,0),(0,pi/2,0)); [spike(m,(.050,.034*math.cos(a),.034*math.sin(a)),.011,.036,(1,.3*math.cos(a),.3*math.sin(a)),TRIM,6) for a in (0,2.1,4.2)]
def gunW(m,t,lv,long=0):
    A,B={'H':(PAINT,ALT),'A':(TRIM,PAINT),'C':(METAL,GLASS),'T':(GLASS,PAINT),'G':(ALT,PAINT),'N':(METAL,PAINT)}[t]; W={'H':FRAME,'A':RUB,'C':ALT,'T':RUB,'G':RUB,'N':PAINT}[t]; L=.24 if not long else .47; y=.070 if not long else .072
    if not long: 
        with m.at((-.010,-.008,0),(0,0,-.30)): m.box((0,-.008,0),(.034,.082,.030),W,.008); m.box((0,-.046,0),(.040,.014,.034),TRIM,.004)
        m.box((.040,y-.010,0),(.105,.052,.036),A,.009)
    else:
        m.prism([(-.16,.082),(-.16,-.006),(-.12,-.010),(-.03,.040),(-.03,.092)],.032,W,.007); m.box((-.158,.038,0),(.012,.10,.038),TRIM,.004)
        with m.at((.0,.010,0),(0,0,-.30)): m.box((0,-.030,0),(.034,.080,.030),W,.008)
        m.box((.055,y,0),(.170,.064,.044),A,.010); m.box((.205,y-.030,0),(.120,.030,.044),W,.009)
    x0=.090 if not long else .135; oct_=8
    m.cyl(((x0+L)/2,y+.004,0),.0150 if not long else .0165,L-x0,B if t in 'TGC' else METAL,oct_,(0,pi/2,0),.002); m.cyl(((x0+L)/2-.01,y-.022 if not long else y-.018,0),.009,(L-x0)*.8,FRAME,8,(0,pi/2,0),.002); m.tube((L+.004,y+.004,0),.0205 if not long else .024,.011,.026,TRIM if t!='C' else METAL,12,(0,pi/2,0),.002)
    cord(m,[(.022+.022*math.cos(a),.014+.018*math.sin(a),0) for a in np.linspace(pi,2*pi+.3,9)],.0036,TRIM,5)
    [m.lathe([(0,.026 if not long else .030,GLOW),(.010,.024 if not long else .028,GLOW),(.014,.018,TRIM)],10,(.052,y-.004,0),(0 if s>0 else pi,0,0)) for s in (1,-1)]
    X=np.linspace(x0+.02,L-.03,4)
    if t=='H': [m.lathe([(.0185,-.004,TRIM),(.021,0,TRIM),(.0185,.004,TRIM)],10,(x,y+.004,0),(0,pi/2,0)) for x in X]; m.prism([(.0,y+.014),(.090,y+.014),(.045,y+.044)],.034,PAINT,.004); crest(m,'H',(.045,y+.040,0),.014,lv) if lv else None
    if t=='A': [ringc(m,0,.0175,(1,1),.005,HOT if i%2 else GLASS,None,10) if 0 else m.lathe([(.017,-.004,HOT if i%2 else GLASS),(.021,0,HOT if i%2 else GLASS),(.017,.004,HOT if i%2 else GLASS)],10,(x,y+.004,0),(0,pi/2,0)) for i,x in enumerate(np.linspace(x0+.01,x0+.07,6))]; [plate(m,(L-.004,y+.004,0),[(-.006,0),(.006,0),(.011,.020),(0,.042),(-.011,.020)],.006,TRIM,.001,(0,pi/2,a) if 0 else (a,0,-.9)) for a in np.arange(6)*pi/3]
    if t=='C': [m.box((x,y+.004,0),(.010,.042,.042),ALT,.003) for x in X]; tiles(m,lambda u,v:((.0+.095*u,y+.026-.012*v,(v-.0)*.018),(0,1,.6),(0,-.5,1)),5,1,.022,PAINT,HOT); tiles(m,lambda u,v:((.0+.095*u,y+.026-.012*v,-(v-.0)*.018),(0,1,-.6),(0,-.5,-1)),5,1,.022,PAINT,HOT)
    if t=='T': [m.box(((x0+L)/2,y+.004+.0165*math.cos(a),.0165*math.sin(a)),((L-x0)*.86,.005,.005),TRIM if i%2 else PAINT,.001,r=(a,0,0)) for i,a in enumerate(np.arange(8)*pi/4)]; [plate(m,(x,y+.030,0),[(0,-.003),(-.016,.004),(-.026,.020),(-.008,.016)],.008,TRIM,.001) for x in np.linspace(.0,.09,4)]
    if t=='G': [m.box((x,y+.004,0),(.026,.040,.040),(PAINT,GLASS)[i%2],.006,r=(.2*i,0,.03)) for i,x in enumerate(X)]; [m.lathe([(.017,-.007,GLOW),(.018,.007,GLOW)],8,((X[i]+X[i+1])/2,y+.004,0),(0,pi/2,0)) for i in range(3)] if lv else None; moss(m,[(.03,y+.022,0)],.014)
    if t=='N': [m.lathe([(.017,-.004,GLASS),(.0215,0,GLASS),(.017,.004,GLASS)],10,(x0+.015+.0085*i,y+.004,0),(0,pi/2,0)) for i in range(6)]; [spike(m,(L-.004,y+.004+.017*math.cos(a),.017*math.sin(a)),.006,.040,(-.9,math.cos(a),math.sin(a)),METAL,5) for a in (0,2.1,4.2)]; lantern(m,(x0+.03,y-.046 if not long else y-.066,0),.024) if lv or long else None
def weap(k,t,lv):
    m=Mesh(); G=1.+.08*lv
    if k=='gs': shaft(m,t,-.13,.17,.0185); pommel(m,t,-.13,.019,lv); guard(m,t,.19,.135*G,.020,lv); blade(m,t,.20 if t!='G' else .17,(1.00 if t!='A' else .97)*G,{'H':.075,'A':.070,'C':.078,'T':.072,'G':.092,'N':.066}[t]*G,.034 if t!='G' else .05)
    if k=='ax': shaft(m,t,-.20,.96,.0165); pommel(m,t,-.20,.018,lv); axehead(m,t,.80,.245*G,.018,lv); crest(m,t,(0,.955,0),.075*G,lv)
    if k=='mc': shaft(m,t,-.20,.80,.0175); pommel(m,t,-.20,.019,lv); hamhead(m,t,.86,.20*G,.105*G,.095*G,lv)
    if k=='sp': shaft(m,t,-.29,.74,.0135); pommel(m,t,-.29,.014,lv); guard(m,t,.735,.062*G,.012,lv); blade(m,t,.745,.745+.25*G,{'H':.040,'A':.032,'C':.040,'T':.042,'G':.046,'N':.034}[t]*G,.024)
    if k=='bw': bowW(m,t,lv)
    if k in('dg','pd'): K=1. if k=='dg' else .82; shaft(m,t,-.045,.052,.0095); pommel(m,t,-.045,.0095,lv); guard(m,t,.058,.036*(1 if k=='dg' else 1.15),.008,lv); blade(m,t,.060,.060+.225*K*G,{'H':.0185,'A':.0170,'C':.0190,'T':.0190,'G':.0215,'N':.0150}[t],.012)
    if k in('gn','sg'): gunW(m,t,lv,k=='sg')
    if k in('kg','pf'): fist(m,t,lv,k=='pf')
    if k=='hm': shaft(m,t,-.115,.40,.0145); pommel(m,t,-.115,.015,lv); hamhead(m,t,.455,.115*G,.062*G,.055*G,lv)
    if k=='cs':   # 이단심판관 철퇴: 마을 상징이 머리
        shaft(m,t,-.135,.19,.0165); pommel(m,t,-.135,.018,lv); s=.105*G; crest(m,t,(0,.185,0),{'H':.125,'A':.145,'C':.165,'T':.115,'G':.150,'N':.150}[t]*G,lv); [spike(m,(.050*math.cos(a),.235,.050*math.sin(a)),.012,.052,(math.cos(a),.15,math.sin(a)),METAL if t!='T' else TRIM,6) for a in np.arange(6)*pi/3+.3]
    if k=='mg': shaft(m,t,-.29,.70,.0125); pommel(m,t,-.29,.014,lv); crest(m,t,(0,.695,0),{'H':.090,'A':.110,'C':.125,'T':.085,'G':.105,'N':.115}[t]*G,lv); guard(m,t,.66,.040,.009,0) if t!='G' else None
    if k in('sh','ps'): shield(m,t,(-.055,-.02 if k=='sh' else .0,-.052),.125*G if k=='sh' else .130*G,.215*G if k=='sh' else .235*G,.022,lv)
    if k=='cl':   # 곰 발톱
        A={'H':ALT,'A':TRIM,'C':ALT,'T':GLASS,'G':PAINT,'N':PAINT}[t]; m.box((.050,.0,-.040),(.095,.094,.022),A,.010); m.box((.050,0,-.052),(.070,.070,.012),{'H':PAINT,'A':PAINT,'C':PAINT,'T':TRIM,'G':ALT,'N':METAL}[t],.005); gem(m,(.046,0,-.062),.014,(0,0,-1),GLOW,TRIM); [m.box((x,0,-.036),(.011,.108,.036),TRIM if t!='C' else METAL,.003) for x in (.012,.090)]
        for i in range(4):
            Y=.040-.027*i; b={'H':.35,'A':1.1,'C':.2,'T':.7,'G':.25,'N':1.0}[t]
            if t in 'CG': m.prism([(.090,Y-.010),(.165,Y-.009),(.205*G,Y+.002),(.160,Y+.010),(.090,Y+.010)],.016,METAL if t=='C' else ALT,.004) if 0 else (lambda:plate(m,(.092,Y,-.034),[(0,-.010),(.075,-.009),(.112*G,.002),(.070,.010),(0,.010)],.015,METAL if t=='C' else ALT,.004,(0,-.25,0)))()
            else:
                with m.at((.090,Y,-.036),(pi/2,0,0)): spike(m,(0,0,0),.0105,.118*G,(1,-.10,0),METAL if t!='T' else TRIM,7,b*.7)
            m.lathe([(.0125,-.006,TRIM),(.0145,0,TRIM),(.0125,.006,TRIM)],8,(.096,Y,-.036),(0,pi/2,0))
    if k=='sn':   # 스패너
        shaft(m,t,-.085,.17,.0155); pommel(m,t,-.085,.015,lv); J={'H':METAL,'A':TRIM,'C':METAL,'T':TRIM,'G':PAINT,'N':METAL}[t]; m.box((0,.195,0),(.052,.05,.036),{'H':PAINT,'A':PAINT,'C':PAINT,'T':GLASS,'G':ALT,'N':PAINT}[t],.008); m.prism([(-.030,.205),(.030,.205),(.066,.245),(.070,.310),(.044,.345*1.0),(.034,.330),(.036,.275),(.020,.258),(-.020,.258),(-.036,.275),(-.034,.330),(-.044,.345),(-.070,.310),(-.066,.245)],.030,J,.007); [gem(m,(0,.197,s*.020),.013,(0,0,s),GLOW,TRIM) for s in (1,-1)]
        if t=='H': m.prism([(-.052,.225),(.052,.225),(0,.262)],.040,PAINT,.005)
        if t=='A': [plate(m,(s*.060,.29,0),[(-.006,0),(.006,0),(.013,.03),(0,.065),(-.013,.03)],.010,ALT,.002,(0,0,-s*.9)) for s in (1,-1)]
        if t=='C': [m.box((0,y,0),(.056,.010,.040),ALT,.002) for y in (.178,.214)]; [m.box((s*.062,.285,0),(.026,.05,.038),PAINT,.004) for s in (1,-1)]
        if t=='T': [plate(m,(s*.064,.27+.03*i,0),[(0,-.005),(s*.02,.004),(s*.034,.026),(s*.008,.020)],.012,TRIM,.002) for s in (1,-1) for i in range(3)]
        if t=='G': [m.box((s*.058,.285,0),(.036,.05,.046),(GLASS,ALT)[i],.010,r=(0,.1,.1*s)) for i,s in enumerate((1,-1))]
        if t=='N': [ringc(m,.180+.010*i,.027,(1,.72),.007,GLASS,None,12) for i in range(3)]; [spike(m,(s*.050,.338,0),.009,.045,(s*.4,1,0),METAL,6,-.4*s) for s in (1,-1)]
    if k=='wh':   # 채찍: 감아 쥔 것
        shaft(m,t,-.095,.060,.0125); pommel(m,t,-.095,.013,lv); R={'H':FRAME,'A':GLASS,'C':ALT,'T':GLASS,'G':RUB,'N':GLASS}[t]
        for j,(r,z) in enumerate(((.060,.010),(.054,-.006),(.062,-.018))): cord(m,[(r*math.cos(a),.140+r*1.12*math.sin(a),z+.006*math.sin(a*2)) for a in np.arange(30)*2*pi/30],.0085,R if j!=1 else (HOT if t in 'AT' else R),6,True,TRIM if t in 'HT' else FRAME if t in 'NGC' else HOT)
        cord(m,[(0,.055,0),(.004,.070,.006),(.0,.082,.010)],.012,TRIM if t!='C' else METAL,8); cord(m,[(-.055+.012*math.sin(q*6),.110-.075*q,.016) for q in np.linspace(0,1,8)],.006,R,5); spike(m,(-.056,.036,.016),.008,.040,(-.2,-1,0),METAL if t!='T' else TRIM,6); gem(m,(0,.066,.016),.011,(0,0,1),GLOW,TRIM)
    if k=='bk':   # 책: x 0~.155, 앞뒤가 ±z
        C={'H':HOT,'A':RUB,'C':PAINT,'T':GLASS,'G':ALT,'N':PAINT}[t]; m.box((.074,0,0),(.140,.214,.066),GLASS if t!='T' else HOT,.006); [m.box((.074,0,s*.040),(.158,.236,.016),C,.006) for s in (1,-1)]; m.cyl((-.004,0,0),.046,.232,C,12,(pi/2,0,0),.006); [m.cyl((-.004,y,0),.0485,.012,TRIM if t!='C' else METAL,12,(pi/2,0,0),.002) for y in (-.08,0,.08)]
        for s in (1,-1):
            for x,y in ((.145,.110),(.145,-.110),(.012,.110),(.012,-.110)): m.box((x,y,s*.045),(.028,.028,.014),TRIM if t!='C' else METAL,.004)
            with m.at((.076,-.004,s*.050),(0,0 if s>0 else pi,0)):
                if t=='H': plate(m,(0,0,0),[(-.034,-.056),(.034,-.056),(.034,.012),(0,.056),(-.034,.012)],.008,TRIM,.002); plate(m,(0,0,.004),[(-.024,-.046),(.024,-.046),(.024,.008),(0,.040),(-.024,.008)],.008,FRAME,.002); candle(m,(0,-.040,.010),.036,.008,1.3)
                if t=='A': [plate(m,(0,-.040,0),[(-.005,0),(.005,0),(.012,.04),(0,.088),(-.012,.04)],.008,TRIM if i%2==0 else ALT,.002,(0,0,a)) for i,a in enumerate((0,.5,-.5,1.0,-1.0))]; gem(m,(0,-.040,.006),.012,(0,0,1),GLOW,TRIM)
                if t=='C': [m.box((x,0,0),(.010,.19,.010),ALT,.002) for x in (-.045,.045)]; [m.box((0,0,.001),(.010,.115,.010),ALT,.002,r=(0,0,q*.85)) for q in (1,-1)]; [m.box((0,y,0),(.10,.010,.010),ALT,.002) for y in (.045,-.045)]; gem(m,(0,0,.006),.013,(0,0,1),GLOW,METAL)
                if t=='T': m.lathe([(0,.014,GLOW),(.015,.010,GLOW),(.017,.006,TRIM),(.025,.004,TRIM)],14); [plate(m,(.026*math.cos(a),.026*math.sin(a),0),[(-.004,0),(.004,0),(0,.026 if i%2 else .040)],.006,TRIM,.001,(0,0,a-pi/2)) for i,a in enumerate(np.arange(12)*pi/6)]
                if t=='G': [m.box((x,y,0),(.034,.030,.012),(PAINT,GLASS)[(i+j)%2],.004) for i,x in enumerate((-.019,.019)) for j,y in enumerate((-.032,0,.032))]; gem(m,(0,0,.010),.013,(0,0,1),GLOW,TRIM); moss(m,[(-.04,.08,0)],.014)
                if t=='N': anchor(m,(0,-.010,.002),.058,METAL if not lv else TRIM); cord(m,[(.056*math.cos(a),-.002+.078*math.sin(a),.0) for a in np.arange(22)*2*pi/22],.005,GLASS,5,True); gem(m,(0,.045,.008),.009,(0,0,1),GLOW,TRIM)
    return m
KD='gs ax mc sp bw dg pd kg pf hm cs mg sh ps cl sn gn sg wh bk'.split()
if __name__=='__main__':
    import sys; from townbuild import packt; from export import save
    tot=0
    for k in (sys.argv[1].split(',') if len(sys.argv)>1 else KD):
        it={};man={}
        for t in 'HACTGN':
            for lv in (0,1):
                m=weap(k,t,lv); K=t+str(lv); it[K],it[K+'i'],man[K]=packt(m,.10 if k not in('dg','pd','kg','pf','gn','cl','wh') else .035,.30)
        z=save('tv'+k,it,man); tot+=z; print(k,z//1024,'K',sum(v['n'] for v in man.values())//12,[round(man['T1']['q'],3)],flush=True)
    print(tot//1024)
