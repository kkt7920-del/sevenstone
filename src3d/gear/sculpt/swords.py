from parts import *
import sys,time
AMB=(1.,.72,.22); FIRE=(1.,.42,.06); EMB=(.62,.10,.02)
def fire(X,Y,y0,y1,sd=4):
    h,w=X.shape; n=fbm(h,w,70,4,3.2,sd); k=np.clip((Y-y0)/(y1-y0),0,1); v=np.clip(.92-k*.80+(n-.5)*1.7,0,1); a=mixc(np.broadcast_to(col(*EMB),X.shape+(3,)),col(*FIRE),smooth(.12,.5,v)); return mixc(a,col(*AMB),smooth(.55,.95,v))
def dragon():
    """전설: 황금 용이 뿜은 불길이 굳어 칼날이 된 대검"""
    o=Relief()
    # 칼몸
    B=both([(0,1.082,1),(.030,.985),(.058,.900),(.0665,.800),(.058,.690),(.049,.600),(.050,.500),(.058,.420),(.052,.300,1)])
    r,m,d,X,Y,h=slab(o,B,.0135,.034,lambda X,Y:steel(X,Y,(.56,.57,.60)),pw=1.25); 
    # 새김: 갈아 낸 턱, 금실 테, 가운데 비늘 홈
    e=np.exp(-((d-.0215)/.0011)**2); k=m&(d>.0195)&(d<.0235); o.put(r,k,h+.0012,gold(X,Y),force=True)
    F=both([(0,.955,1),(.013,.880),(.0225,.790),(.020,.680),(.0165,.590),(.018,.500),(.020,.380,1)]); r2,m2,d2,X2,Y2=o.poly(F); sc,iv=scales(X2,Y2,.0125); g=gold(X2,Y2)*(.55+.55*sc)[...,None]*(.86+.28*iv)[...,None]; o.put(r2,m2,.0118+.0030*sc+.0016*np.clip(d2/.004,0,1),np.clip(g,0,1),force=True)
    # 비늘 사이로 타오르는 심
    V=both([(0,.900,1),(.0040,.820),(.0062,.700),(.0050,.560),(.0072,.420),(.006,.360,1)]); r3,m3,d3,X3,Y3=o.poly(V); o.put(r3,m3,.0150-.002*np.clip(d3/.004,0,1),fire(X3,Y3,.30,1.0),1.,force=True)
    k=m2&(d2<.0024); o.put(r2,k,np.full_like(d2,.0168),gold(X2,Y2),force=True)
    # 칼날을 감싸고 솟는 불꽃 갈기 (금 테두리 + 타는 속)
    T=[([(.030,.315,1),(.078,.350),(.104,.420),(.100,.500),(.121,.585,1),(.082,.545),(.066,.470),(.050,.420),(.034,.380,1)],-.0005),
       ([(.040,.430,1),(.072,.480),(.088,.545),(.082,.620),(.098,.712,1),(.062,.660),(.053,.590),(.046,.520,1)],.0012),
       ([(.034,.290,1),(.100,.300),(.138,.350),(.146,.415),(.176,.490,1),(.118,.450),(.092,.395),(.060,.350),(.034,.340,1)],-.002)]
    for s in (1,-1):
        for i,(P,z) in enumerate(T):
            Q=spline([(p[0]*s,)+tuple(p[1:]) for p in P]); r,m,d,X,Y=o.poly(Q); n=fbm(*X.shape,26,3,3,31+i); rim=.0085+z+.0060*np.sqrt(np.clip(1-(1-np.clip(d/.0045,0,1))**2,0,1)); k2=smooth(.0060,.0072,d); wv=smooth(.25,.8,fbm(*X.shape,16,3,5,51+i))
            hh=rim*(1-k2)+k2*(.0112+z+.0022*wv); o.put(r,m,hh,mixc(gold(X,Y,sd=20+i),np.clip(fire(X,Y,P[0][1]-.05,P[4][1]+.03,5+i)*(.62+.46*wv)[...,None],0,1),k2),k2)
    # 용 머리 (위에서 본 모습, 주둥이가 칼날을 문다)
    G=lambda X,Y:gold(X,Y,(.74,.51,.205),41)
    RB=[(.150,.118),(.176,.158),(.172,.206),(.146,.250),(.108,.282)]   # 볏: 가시 다섯 + 붉은 막
    for s in (1,-1):
        P=[(.030*s,.150,1)]
        for i,(x,y) in enumerate(RB):
            P.append((x*s,y,1)); 
            if i<4: x2,y2=RB[i+1]; P.append(((x+x2)/2*.80*s,(y+y2)/2*.80+.042,0))
        P.append((.040*s,.262,1)); r,m,d,X,Y=o.poly(P); n=fbm(*X.shape,30,3,1,71); rad=np.clip(np.hypot(X,Y-.20)/.17,0,1); o.put(r,m,.006+.0012*n,np.clip(mixc(np.broadcast_to(col(.36,.05,.03),X.shape+(3,)),col(.92,.34,.08),smooth(.25,1,rad))*(.7+.5*n)[...,None],0,1),.25)
        for i,(x,y) in enumerate(RB): horn(o,[(.030*s,.19+.012*(i-2)),(x*.62*s,(y-.2)*.55+.2-.004),(x*1.03*s,(y-.2)*1.06+.2)],.0085,.0010,.0065,G,rib=6)
        horn(o,[(.030*s,.172),(.074*s,.128),(.134*s,.094),(.200*s,.108),(.243*s,.166),(.247*s,.232)],.0290,.0016,.014,lambda X,Y:mixc(gold(X,Y,(.74,.53,.25),51),col(.20,.09,.05),smooth(.21,.25,np.abs(X))*.0),rib=13,flat=.95,pw=1.1)
    hd=both([(0,.402,1),(.022,.396),(.0365,.372),(.0345,.340),(.041,.308),(.056,.280),(.068,.245),(.066,.208),(.055,.170),(.034,.138),(0,.124)]); r,m,d,X,Y,h=puff(o,spline(hd),.037,.034,G,z=.004)
    sc,iv=scales(X,Y,.0135,up=-1); k=m&(Y<.300)&(np.abs(X)<.075); hh=o.H[r[2]:r[3],r[0]:r[1]]; f=smooth(.300,.255,Y)*np.clip(d/.010,0,1); o.put(r,k,hh+.0030*sc*f,np.clip(G(X,Y)*(1-.38*f*(1-sc))[...,None]*(.90+.2*iv)[...,None],0,1),force=True)
    # 주둥이 등성이, 이마 뼈, 콧구멍, 눈, 송곳니
    horn(o,[(0,.150),(0,.215),(0,.290),(0,.372)],.0125,.0062,.034,G,rib=11,flat=.75,pw=1.)
    for y,w_,h_ in ((.168,.020,.026),(.198,.023,.028),(.229,.022,.030)): slab(o,[(0,y+h_,1),(w_*.75,y+h_*.35),(w_,y-h_*.45,1),(0,y-h_*.15),(-w_,y-h_*.45,1),(-w_*.75,y+h_*.35)],.0075,.006,lambda X,Y:gold(X,Y,(.86,.63,.28),44),z=.0365,pw=1.6)
    for s in (1,-1):
        horn(o,[(.012*s,.322),(.026*s,.300),(.050*s,.286),(.082*s,.300),(.098*s,.338)],.0085,.0010,.0290,G,flat=1.1,rib=6); horn(o,[(.012*s,.312),(.024*s,.340),(.022*s,.376)],.0060,.0075,.030,G); horn(o,[(.040*s,.232),(.056*s,.226),(.070*s,.236)],.0050,.0010,.028,G)
        Q=spline([(.0150*s,.292,1),(.034*s,.283),(.0580*s,.257,1),(.040*s,.2500),(.022*s,.266)]); r,m,d,X,Y=o.poly(Q); z=o.H[r[2]:r[3],r[0]:r[1]].copy(); o.put(r,m,np.full_like(d,.0375),np.broadcast_to(col(.10,.04,.02),X.shape+(3,)),force=True)
        k=m&(d>.0014); px_=(X-.030*s)*.87-(Y-.2605)*-.0*s; sl=np.abs((X-.036*s)*.80+(Y-.268)*.58*s); c=mixc(fire(X,Y,.18,.36,8),col(.12,.02,.0),smooth(.0020,.0010,sl)); o.put(r,k,.0385+.004*np.clip(d/.005,0,1),c,1.,force=True)
        a=np.linspace(0,2*np.pi,30,endpoint=False); Q=np.stack([  .0135*s+.0048*np.cos(a)+.002*s*np.sin(a),.3805+.0056*np.sin(a)],1); r,m,d,X,Y=o.poly(Q); o.put(r,m,np.full_like(d,.030),np.broadcast_to(col(.12,.05,.02),X.shape+(3,)),force=True)
        IV=lambda X,Y:steel(X,Y,(.86,.80,.66),61)
        horn(o,[(.0310*s,.366),(.0400*s,.394),(.0345*s,.440)],.0074,.0006,.020,IV); horn(o,[(.0365*s,.330),(.0480*s,.350),(.0490*s,.382)],.0056,.0006,.018,IV); horn(o,[(.0120*s,.392),(.0145*s,.408),(.0125*s,.432)],.0046,.0005,.022,IV)
    # 손잡이와 여의주를 쥔 발톱
    grip(o,-.128,.126,.0152,(.23,.055,.045),(.46,.12,.08),'gold',9); ring(o,.118,.0175,.0055,G); ring(o,-.118,.0165,.0052,G)
    gem(o,0,-.158,.0215,.0235,.008,AMB,FIRE,1.)
    for s in (1,-1): horn(o,[(.010*s,-.122),(.029*s,-.140),(.027*s,-.172),(.008*s,-.186)],.0072,.0012,.012,G,rib=4)
    horn(o,[(0,-.122),(.003,-.145),(0,-.166)],.0066,.0010,.020,G,rib=4)
    return o.finish()
CR=(1.,.10,.05); HOT=(1.,.62,.30); DK=(.30,.0,.02)
def core(X,Y,sd=4,ax=2.4):
    h,w=X.shape; n=fbm(h,w,46,4,ax,sd); v=np.clip((n-.5)*2.6+.5,0,1); a=mixc(np.broadcast_to(col(*DK),X.shape+(3,)),col(*CR),smooth(.12,.55,v)); return mixc(a,col(*HOT),smooth(.70,.98,v))
def cracks(X,Y,cell,sd,w=.05):
    n=fbm(*X.shape,cell,4,1.6,sd); return np.exp(-((n-.5)/w)**2)*smooth(.42,.62,fbm(*X.shape,cell*2.2,2,1,sd+3))
def demon():
    '''신화: 심연의 눈이 두 갈래 칼날을 움켜쥔 마검'''
    o=Relief(); BK=lambda X,Y:dark(X,Y,(.175,.150,.160),13); ED=lambda X,Y:steel(X,Y,(.60,.55,.55),17)
    PR=[(.022,.260,1),(.070,.275),(.112,.330),(.128,.395),(.172,.452,1),(.137,.462),(.146,.530),(.143,.590),(.190,.662,1),(.141,.664),(.132,.735),(.118,.800),(.150,.880,1),(.098,.872),(.070,.945),(.012,1.088,1),(.030,.960),(.046,.850),(.055,.740),(.058,.620),(.050,.500),(.034,.400)]
    PL=[(-.022,.260,1),(-.070,.275),(-.108,.330),(-.120,.390),(-.166,.440,1),(-.130,.455),(-.134,.520),(-.128,.580),(-.170,.652,1),(-.118,.660),(-.100,.735),(-.046,.905,1),(-.050,.800),(-.054,.710),(-.053,.610),(-.046,.500),(-.034,.400)]
    # 두 날 사이에서 타는 심연
    C=[(.020,.270,1),(.040,.400),(.054,.500),(.062,.620),(.058,.740),(.048,.850),(.024,.985,1),(-.004,.890),(-.044,.775,1),(-.058,.700),(-.058,.610),(-.050,.500),(-.038,.400),(-.020,.270,1)]
    r,m,d,X,Y=o.poly(C); wx=(fbm(*X.shape,60,3,1.5,5)-.5)*.10; v1=np.exp(-np.abs(X-.004-wx*1.1)/.0050)+.75*np.exp(-np.abs(X+.022-wx*1.9+.02*np.sin(Y*31))/.0028)+.75*np.exp(-np.abs(X-.030+wx*1.7+.02*np.sin(Y*27+2))/.0028); n1=fbm(*X.shape,48,4,1.8,23); v2=np.exp(-((n1-.5)/.022)**2)*.75; smk=fbm(*X.shape,80,4,2.2,24); v=np.clip(v1+v2*smooth(.35,.7,smk)+.42*smk*np.exp(-(X/.034)**2),0,1.25); f=mixc(np.broadcast_to(col(.13,.0,.012),X.shape+(3,)),col(.95,.06,.04),smooth(.10,.62,v)); f=mixc(f,col(1.,.70,.42),smooth(.78,1.12,v)); o.put(r,m,.0035+.0030*np.clip(v,0,1),f,1.)
    for k,P in enumerate((PR,PL)):
        r,m,d,X,Y=o.poly(P); q=np.clip(d/.0265,0,1); n=fbm(*X.shape,60,4,1,30+k); h=.0170*(1-(1-q)**1.35); c=mixc(BK(X,Y),ED(X,Y),1-smooth(.0055,.0075,d+.0022*(fbm(*X.shape,12,2,1,8)-.5)))
        sc,iv=scales(X*(1 if k else -1),Y,.0165,up=-1,sq=1.5); z=smooth(.012,.017,d)*smooth(.80,.55,Y+.04*n); h=h+.0026*sc*z; c=c*(1-.45*z*(1-sc))[...,None]*(1+.35*z*(iv-.5))[...,None]
        ck=cracks(X,Y,58,40+k,.022)*smooth(.008,.014,d); g=smooth(.35,.8,ck); h=h-.0022*g; c=mixc(c,core(X,Y,60+k)*1.05,g); inn=smooth(.0055,.0015,d)*(np.abs(X)<.066)*smooth(1.03,.98,Y); c=mixc(c,np.broadcast_to(col(1.,.26,.12),X.shape+(3,)),inn*.95); o.put(r,m,np.maximum(h,.0002),np.clip(c,0,1),np.maximum(g,inn))
    # 칼날을 꿰맨 힘줄
    FL=lambda X,Y:np.clip(dark(X,Y,(.34,.085,.085),23)*(1+.5*(fbm(*X.shape,9,2,1,2)-.5))[...,None],0,1)
    for i,(y,a) in enumerate(((.395,.012),(.470,-.014),(.560,.012),(.655,-.010))): horn(o,[(-.086+.006*i,y+a),(-.040,y+.006),(.004,y-.006),(.046,y+.004),(.094-.004*i,y-a)],.0062,.0050,.0125,FL,rib=7,flat=1.1)
    for s in (1,-1): horn(o,[(.030*s,.262),(.080*s,.300),(.070*s,.352),(.100*s,.400),(.088*s,.462),(.112*s,.520)],.0125,.0012,.012,FL,rib=16); horn(o,[(.040*s,.255),(.052*s,.310),(.036*s,.362),(.060*s,.425)],.0085,.0010,.013,FL,rib=12)
    # 눈
    a=np.linspace(0,2*np.pi,160,endpoint=False); cy=.205; R=.0565
    r,m,d,X,Y=o.poly(np.stack([(R+.017)*np.cos(a),cy+(R+.017)*np.sin(a)],1)); n=fbm(*X.shape,16,4,1,77); an=np.arctan2(Y-cy,X); k=np.clip(d/.017,0,1); o.put(r,m,.020+.017*np.sin(np.pi*np.clip(k,0,1))*(1+.25*np.sin(an*22+n*8))+.004*n,np.clip(FL(X,Y)*(.8+.6*n)[...,None],0,1))
    r,m,d,X,Y=o.poly(np.stack([R*np.cos(a),cy+R*np.sin(a)],1)); e=np.hypot(X,Y-cy)/R; an=np.arctan2(Y-cy,X); fib=np.mod(np.sin(np.round(an*38)*91.7)*437.5,1); fib=.5+.5*np.sin(an*70+6*fbm(*X.shape,20,3,1,9)); 
    c=mixc(np.broadcast_to(col(1.,.80,.28),X.shape+(3,)),col(1.,.34,.05),smooth(.22,.56,e+.10*fib)); c=mixc(c,col(.52,.02,.02),smooth(.56,.86,e+.06*fib)); c=c*(.72+.36*fib)[...,None]; vein=np.exp(-((fbm(*X.shape,26,3,1,88)-.5)/.03)**2)*smooth(.80,.90,e); wh=smooth(.82,.88,e); c=mixc(c,col(.70,.50,.42),wh); c=mixc(c,col(.62,.04,.04),np.clip(vein,0,1)*wh); c=c*(1-.55*smooth(.86,1,e))[...,None]
    sl=np.hypot(X/.0125,(Y-cy)/.047); c=mixc(c,col(.03,.0,.0),smooth(1.0,.86,sl)); hi=np.exp(-(((X+.019)/.0105)**2+((Y-cy-.022)/.0075)**2)); hi2=np.exp(-(((X-.016)/.006)**2+((Y-cy+.026)/.005)**2))*.5; c=c+(1-c)*np.clip(hi+hi2,0,1)[...,None]; o.put(r,m,.018+.034*np.sqrt(np.clip(1-e*e,0,1)),np.clip(c,0,1),(1-.6*wh)*1.,force=True)
    # 눈을 움켜쥔 발톱과 손막이 뿔
    BN=lambda X,Y:dark(X,Y,(.20,.175,.185),29); TP=lambda X,Y:mixc(BN(X,Y),steel(X,Y,(.62,.56,.55),19),smooth(.120,.215,np.abs(X)))
    for s in (1,-1):
        horn(o,[(.040*s,.180),(.092*s,.196),(.150*s,.168),(.196*s,.092),(.262*s,.066,)],.0270,.0014,.013,TP,rib=12); horn(o,[(.108*s,.186),(.140*s,.206),(.168*s,.254)],.0125,.0010,.012,TP,rib=5); horn(o,[(.150*s,.164),(.196*s,.166),(.232*s,.202)],.0115,.0010,.012,TP,rib=5); horn(o,[(.034*s,.155),(.066*s,.108),(.066*s,.050),(.092*s,.004)],.0160,.0010,.010,TP,rib=9)
    for t in (28,90,152,208,270,332):
        q=t*math.pi/180; p=lambda rr,da:(rr*math.cos(q+da),cy+rr*math.sin(q+da)); horn(o,[p(.082,.0),p(.070,.05),p(.052,.0),p(.031,-.03)],.0130,.0010,.040,BN,rib=5,flat=1.15)
    grip(o,-.128,.132,.0152,(.075,.06,.065),(.20,.15,.16),'steel',11); 
    P=[(math.sin(t*1.0)*.0135,-.126+.0255*t) for t in np.linspace(0,9.9,24)]; horn(o,P,.0032,.0032,.0135,lambda X,Y:np.clip(core(X,Y,90)*.9,0,1))
    for y in (.122,-.120): ring(o,y,.0180,.0060,BN)
    gem(o,0,-.164,.0205,.0225,.008,HOT,CR,1.)
    for s in (1,-1): horn(o,[(.011*s,-.124),(.034*s,-.142),(.032*s,-.180),(.006*s,-.198)],.0088,.0010,.013,BN,rib=5)
    horn(o,[(0,-.124),(.004,-.148),(0,-.172)],.0078,.0010,.021,BN,rib=4)
    return o.finish()
TE=(.05,.80,.55); TL=(.62,1.,.84); TD=(.0,.26,.20)
def angel():
    '''세트: 은빛 여섯 날개와 에메랄드 심을 지닌 성검'''
    o=Relief(); SV=lambda X,Y:steel(X,Y,(.74,.76,.77),7,.10); GD=lambda X,Y:gold(X,Y,(.80,.62,.32),41)
    def feather(x0,y0,a,l,w,z,sd,bend=.10,tint=.6):
        n=26; t=np.linspace(0,1,n); an=a+bend*(t-.35)*(-1 if a>0 else 1); cx=x0+np.r_[0,np.cumsum(-np.sin(an)[1:])]*l/(n-1); cy=y0+np.r_[0,np.cumsum(np.cos(an)[1:])]*l/(n-1); wd=w*np.sqrt(np.clip(1-((t-.45)/.56)**2,0,1))*np.where(t<.45,.55+t,1); nx,ny=np.cos(an),np.sin(an); L=np.stack([cx-nx*wd*.85,cy-ny*wd*.85],1); R=np.stack([cx+nx*wd,cy+ny*wd],1); r,m,d,X,Y=o.poly(np.concatenate([R,L[::-1]]))
        ca,sa=math.cos(a),math.sin(a); u=(X-x0)*ca+(Y-y0)*sa; v=-(X-x0)*sa+(Y-y0)*ca; bx=np.interp(v,-(cx-x0)*sa+(cy-y0)*ca,(cx-x0)*ca+(cy-y0)*sa); u=u-bx; k=v/l; bar=.5+.5*np.sin((v-np.abs(u)*1.25)*1350+sd); sp=.55*smooth(.965,1,np.sin(v*70+sd*3+np.sign(u)*1.1))*smooth(.15,.6,np.abs(u)/w); q=np.clip(d/(w*.62),0,1); h=z+.0072*np.sqrt(np.clip(1-(1-q)**2,0,1))+.0007*bar-.0022*sp; rc=np.exp(-(u/.0011)**2)*(k<.93); h=h+.0022*rc
        c=SV(X,Y)*(.80+.20*bar)[...,None]*(1-.45*sp)[...,None]*(.80+.30*smooth(0,.5,k))[...,None]; tt=smooth(.60,1.02,k+.10*np.abs(u)/w)*tint; c=mixc(c,col(.10,.62,.46),tt); c=mixc(c,col(.90,.93,.92),rc*.6); o.put(r,m,h,np.clip(c,0,1),0.)
    rg=np.random.default_rng(4)
    for s in (1,-1):   # 세 겹 날개: 첫째 깃이 가장 뒤
        for i in range(7): feather((.052+.010*i)*s,.196+.004*i,-s*(.10+.205*i),.355-.028*i,.0175,.0005+.0012*i,i)
        for i in range(6): feather((.044+.011*i)*s,.196,-s*(.20+.22*i),.220-.018*i,.0145,.0085+.001*i,i+9,tint=.15)
        for i in range(5): feather((.036+.012*i)*s,.194,-s*(.32+.24*i),.125-.010*i,.0120,.0150+.001*i,i+17,tint=0)
        for i in range(4): feather((.034+.004*i)*s,.176-.004*i,-s*(2.05+.24*i),.150-.014*i,.0125,.0040+.0012*i,i+23,bend=-.2,tint=.55)
        horn(o,[(.020*s,.196),(.058*s,.216),(.098*s,.200),(.126*s,.166),(.150*s,.172)],.0150,.0020,.0190,GD,rib=9,pw=1.)
    # 후광
    a=np.linspace(0,2*np.pi,200,endpoint=False)
    for R0,R1,z in ((.112,.100,.0215),(.092,.087,.0205)): r,m,d,X,Y=o.poly(np.stack([R0*np.cos(a),.330+R0*np.sin(a)],1),[np.stack([R1*np.cos(a),.330+R1*np.sin(a)],1)]); o.put(r,m,z+(R0-R1)*.5*np.sqrt(np.clip(1-(1-np.clip(d/((R0-R1)/2),0,1))**2,0,1)),GD(X,Y))
    for i in range(16):
        q=i*math.pi/8+math.pi/16; c,si=math.cos(q),math.sin(q); L=.026 if i%2 else .014; slab(o,[(.110*c-.0065*si,.33+.110*si+.0065*c,1),((.112+L)*c,.33+(.112+L)*si,1),(.110*c+.0065*si,.33+.110*si-.0065*c,1)],.0070,.004,GD,z=.0165)
    # 칼몸: 은 테 안에 에메랄드
    B=both([(0,1.088,1),(.022,1.010),(.043,.930),(.0545,.850),(.0560,.770),(.048,.690),(.0395,.610),(.0385,.530),(.044,.450),(.056,.395),(.074,.372,1),(.052,.340),(.042,.290),(.040,.210,1)])
    r,m,d,X,Y,h=slab(o,B,.0150,.0225,lambda X,Y:steel(X,Y,(.72,.74,.76),7,.12),pw=1.3); k=m&(np.abs(Y-.33)<.125); o.put(r,k,np.maximum(h,.004)+.012*smooth(.125,.09,np.abs(Y-.33))*np.clip(d/.012,0,1),steel(X,Y,(.72,.74,.76),7,.12),force=True)
    k=m&(d>.0150)&(d<.0172); o.put(r,k,h+.0012,GD(X,Y),force=True)
    E=both([(0,.985,1),(.0125,.915),(.0235,.850),(.0255,.775),(.0195,.690),(.0125,.610),(.0125,.530),(.0170,.460),(.0215,.400),(.0145,.330),(.012,.250,1)]); r,m,d,X,Y=o.poly(E); y6=np.mod(Y+.55*np.abs(X),.052)/.052; fa=np.floor((Y+.55*np.abs(X))/.052); sh=.5+.5*np.sin(fa*2.4+np.sign(X)*.9); n=fbm(*X.shape,34,3,2.4,12); v=np.clip(.18+.40*sh+.42*np.exp(-(X/.0052)**2)+(n-.5)*.7,0,1); c=mixc(np.broadcast_to(col(*TD),X.shape+(3,)),col(*TE),smooth(.05,.50,v)); c=mixc(c,col(*TL),smooth(.62,1.,v)); fl=smooth(.05,.0,np.minimum(y6,1-y6)); c=c+(1-c)*(fl*.45)[...,None]
    q=np.clip(d/.0085,0,1); bp=.012*smooth(.125,.09,np.abs(Y-.33)); o.put(r,m,.0150+.0050*q-.0012*fl+bp,np.clip(c,0,1),1.,force=True); k=m&(d<.0020); o.put(r,k,.0180+bp,GD(X,Y),force=True)
    # 새긴 글
    def glyph(x,y,sz,k):
        G=[[(-.5,-1),(-.5,1),(.5,.4),(-.5,0)],[(.5,-1),(0,0),(.5,1),(0,0),(-.5,1)],[(-.5,-.8),(.5,.2),(0,1),(-.5,.2),(.5,-.8)],[(0,-1),(0,1),(.5,.4),(0,1),(-.5,.4)],[(-.5,1),(.5,1),(-.5,-1),(.5,-1)]][k%5]
        for a_,b_ in zip(G,G[1:]): p=[(x+a_[0]*sz*.62,y+a_[1]*sz),(x+(a_[0]+b_[0])*.31*sz,y+(a_[1]+b_[1])*.5*sz),(x+b_[0]*sz*.62,y+b_[1]*sz)]; r,m,h,t,u,X,Y,rr,L=o.tube(p,lambda t:.0011,0,8); H=o.H[r[2]:r[3],r[0]:r[1]].copy(); o.put(r,m,H-.0016,np.broadcast_to(col(.10,.86,.60),X.shape+(3,)),1.,force=True)
    for i in range(6):
        for s in (1,-1): glyph(s*(.0365 if i>1 else .0300 if i else .0305)*(1 if i<5 else .82),.640+.050*i,.0095,i*2+(s>0))
    # 손막이: 은 십자와 큰 보석
    for s in (1,-1): horn(o,[(.0*s,.236),(.040*s,.262),(.058*s,.306),(.046*s,.342)],.0090,.0012,.0210,GD,rib=6); horn(o,[(.012*s,.150),(.044*s,.140),(.066*s,.112),(.060*s,.084)],.0090,.0012,.0150,GD,rib=6)
    slab(o,both([(0,.262,1),(.017,.232),(.044,.192,1),(.017,.158),(0,.122,1)]),.0120,.009,SV,z=.0230,pw=1.6); gem(o,0,.194,.0205,.0275,.030,TL,TE,1.,GD,.0055)
    for s in (1,-1): gem(o,.074*s,.2115,.0062,.0075,.027,TL,TE,1.,GD,.0028)
    grip(o,-.128,.126,.0150,(.10,.20,.18),(.22,.38,.33),'gold',9); ring(o,.117,.0175,.0055,GD); ring(o,-.118,.0165,.0052,GD)
    for s in (1,-1):
        for i in range(3): feather(.006*s,-.128-.004*i,-s*(1.9+.42*i),.062-.008*i,.0088,.006+.002*i,i+31,bend=-.2,tint=.4)
    gem(o,0,-.150,.0155,.0190,.012,TL,TE,1.,GD,.0045)
    return o.finish()
if __name__=='__main__':
    for k in sys.argv[1:]:
        t=time.time(); o=globals()[k](); o.look(f'/tmp/sk_{k}.jpg'); np.save(f'/tmp/sk_{k}.npy',cv2.resize(o.H,(TW,TH),interpolation=cv2.INTER_AREA).astype(np.float16)); cv2.imwrite(f'/tmp/sk_{k}.webp',o.tex[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,90]); print(k,round(time.time()-t,1),'s max',o.H.max())
