# 같은 주제의 도끼·둔기: 전설 황금 용 · 신화 심연의 눈 · 세트 수호천사   (+X = 때리는 쪽)
from parts import *
from swords import fire,core,cracks,AMB,FIRE,EMB,CR,HOT,TE,TL,TD
G=lambda X,Y:gold(X,Y,(.74,.51,.205),41); G2=lambda X,Y:gold(X,Y,(.86,.63,.28),44); IV=lambda X,Y:steel(X,Y,(.86,.80,.66),61); ST=lambda X,Y:steel(X,Y,(.56,.57,.60))
BK=lambda X,Y:dark(X,Y,(.175,.150,.160),13); BN=lambda X,Y:dark(X,Y,(.20,.175,.185),29); ED=lambda X,Y:steel(X,Y,(.60,.55,.55),17); SV=lambda X,Y:steel(X,Y,(.74,.76,.77),7,.10); GD=lambda X,Y:gold(X,Y,(.80,.62,.32),41)
FL=lambda X,Y:np.clip(dark(X,Y,(.34,.085,.085),23)*(1+.5*(fbm(*X.shape,9,2,1,2)-.5))[...,None],0,1)
def circ(x,y,R,n=140,ry=None): a=np.linspace(0,2*np.pi,n,endpoint=False); return np.stack([x+R*np.cos(a),y+(ry or R)*np.sin(a)],1)
def flame(o,P,z,i,c=None,rim=.0060):
    r,m,d,X,Y=o.poly(spline(P)); n=fbm(*X.shape,26,3,3,31+i); k2=smooth(rim,rim+.0012,d); wv=smooth(.25,.8,fbm(*X.shape,16,3,3,51+i)); q=np.array([p[:2] for p in P]); a=np.array(c) if c else q[0]; f=np.hypot(X-a[0],Y-a[1])/np.hypot(q[:,0]-a[0],q[:,1]-a[1]).max()
    hh=z+.0060*np.sqrt(np.clip(1-(1-np.clip(d/.0045,0,1))**2,0,1)); hh=hh*(1-k2)+k2*(z+.0027+.0022*wv); o.put(r,m,hh,mixc(gold(X,Y,sd=20+i),np.clip(fire(X,f,-.05,1.05,5+i)*(.62+.46*wv)[...,None],0,1),k2),k2)
def eye(o,cx,cy,R,z,ang=0.,lid=.017):
    r,m,d,X,Y=o.poly(circ(cx,cy,R+lid)); n=fbm(*X.shape,16,4,1,77); an=np.arctan2(Y-cy,X-cx); k=np.clip(d/lid,0,1); o.put(r,m,z*.45+lid*np.sin(np.pi*k)*(1+.25*np.sin(an*22+n*8))+.004*n,np.clip(FL(X,Y)*(.8+.6*n)[...,None],0,1),force=True)
    r,m,d,X,Y=o.poly(circ(cx,cy,R,180)); u,v=X-cx,Y-cy; e=np.hypot(u,v)/R; an=np.arctan2(v,u); fib=.5+.5*np.sin(an*70+6*fbm(*X.shape,20,3,1,9)); c=mixc(np.broadcast_to(col(1.,.80,.28),X.shape+(3,)),col(1.,.34,.05),smooth(.22,.56,e+.10*fib)); c=mixc(c,col(.52,.02,.02),smooth(.56,.86,e+.06*fib))*(.72+.36*fib)[...,None]
    vein=np.exp(-((fbm(*X.shape,26,3,1,88)-.5)/.03)**2)*smooth(.80,.90,e); wh=smooth(.82,.88,e); c=mixc(c,col(.70,.50,.42),wh); c=mixc(c,col(.62,.04,.04),np.clip(vein,0,1)*wh)*(1-.55*smooth(.86,1,e))[...,None]; a,b=u*math.cos(ang)+v*math.sin(ang),-u*math.sin(ang)+v*math.cos(ang); c=mixc(c,col(.03,.0,.0),smooth(1.,.86,np.hypot(a/(.22*R),b/(.83*R)))); hi=np.exp(-(((u/R+.34)/.18)**2+((v/R-.39)/.13)**2)); c=c+(1-c)*hi[...,None]
    o.put(r,m,z*.4+R*.66*np.sqrt(np.clip(1-e*e,0,1)),np.clip(c,0,1),1-.6*wh,force=True)
def feather(o,x0,y0,a,l,w,z,sd,bend=.10,tint=.6):
    n=26; t=np.linspace(0,1,n); an=a+bend*(t-.35)*(-1 if a>0 else 1); cx=x0+np.r_[0,np.cumsum(-np.sin(an)[1:])]*l/(n-1); cy=y0+np.r_[0,np.cumsum(np.cos(an)[1:])]*l/(n-1); wd=w*np.sqrt(np.clip(1-((t-.45)/.56)**2,0,1))*np.where(t<.45,.55+t,1); nx,ny=np.cos(an),np.sin(an); L=np.stack([cx-nx*wd*.85,cy-ny*wd*.85],1); R=np.stack([cx+nx*wd,cy+ny*wd],1); r,m,d,X,Y=o.poly(np.concatenate([R,L[::-1]]))
    ca,sa=math.cos(a),math.sin(a); u=(X-x0)*ca+(Y-y0)*sa; v=-(X-x0)*sa+(Y-y0)*ca; u=u-np.interp(v,-(cx-x0)*sa+(cy-y0)*ca,(cx-x0)*ca+(cy-y0)*sa); k=v/l; bar=.5+.5*np.sin((v-np.abs(u)*1.25)*1350+sd); sp=.55*smooth(.965,1,np.sin(v*70+sd*3+np.sign(u)*1.1))*smooth(.15,.6,np.abs(u)/w); q=np.clip(d/(w*.62),0,1); h=z+.0072*np.sqrt(np.clip(1-(1-q)**2,0,1))+.0007*bar-.0022*sp; rc=np.exp(-(u/.0011)**2)*(k<.93); h=h+.0022*rc
    c=SV(X,Y)*(.80+.20*bar)[...,None]*(1-.45*sp)[...,None]*(.80+.30*smooth(0,.5,k))[...,None]; c=mixc(c,col(.10,.62,.46),smooth(.60,1.02,k+.10*np.abs(u)/w)*tint); c=mixc(c,col(.90,.93,.92),rc*.6); o.put(r,m,h,np.clip(c,0,1))
def crystal(o,P,z,c=None,rim=GD,rw=.0022):
    r,m,d,X,Y=o.poly(P); q=np.array([p[:2] for p in P]); cx,cy=c or q.mean(0); an=np.arctan2(Y-cy,X-cx); fa=np.floor(an/.62); fr=np.mod(an/.62,1); n=fbm(*X.shape,34,3,1.6,12); v=np.clip(.22+.42*(.5+.5*np.sin(fa*2.4))+(n-.5)*.7,0,1); cc=mixc(np.broadcast_to(col(*TD),X.shape+(3,)),col(*TE),smooth(.05,.50,v)); cc=mixc(cc,col(*TL),smooth(.62,1.,v)); fl=smooth(.05,.0,np.minimum(fr,1-fr)); cc=cc+(1-cc)*(fl*.45)[...,None]; o.put(r,m,z+.0055*np.clip(d/.010,0,1),np.clip(cc,0,1),1.,force=True); k=m&(d<rw); o.put(r,k,np.full_like(d,z+.003),rim(X,Y),force=True)
def haft(o,top,c1,c2,rg,wire,wood,r=.0162):
    R,m,h,t,u,X,Y,rr,L=o.tube([(0,-.150),(0,.2),(0,top)],[r,r*.96,r]); n=fbm(*X.shape,14,3,14,6); o.put(R,m,h,np.clip(col(*wood)*(.55+.9*n)[...,None],0,1)); grip(o,-.112,.112,r*1.10,c1,c2,wire,8)
    for y in (.117,-.117,.40,.52): ring(o,y,r*1.12,.0050,rg)
    k=np.linspace(0,1,40); horn(o,[(math.sin(q*13)*r*.86,.13+.26*q) for q in k],.0030,.0030,r*.9,rg)
def scaly(o,r,m,d,X,Y,h0,f,sz=.0135,base=G,up=-1): sc,iv=scales(X,Y,sz,up=up); o.put(r,m,h0+.0030*sc*f,np.clip(base(X,Y)*(1-.38*f*(1-sc))[...,None]*(.90+.2*iv)[...,None],0,1),force=True)
# ===== 전설: 황금 용 =====
def dragon_axe():
    o=Relief(); haft(o,.86,(.23,.055,.045),(.46,.12,.08),G,'gold',(.30,.12,.08))
    for i,(P,z) in enumerate([([(.02,.60,1),(.09,.565),(.135,.480),(.120,.400),(.150,.330,1),(.215,.420),(.225,.510),(.16,.610),(.05,.650,1)],.002),([(.02,.78,1),(.09,.825),(.130,.900),(.115,.970),(.140,1.040,1),(.200,.960),(.215,.880),(.16,.780),(.05,.740,1)],.002),([(-.02,.66,1),(-.09,.640),(-.130,.580),(-.190,.560,1),(-.165,.640),(-.115,.705),(-.02,.73,1)],.003)]): flame(o,P,z,i,(0,.69))
    B=[(.045,.735,1),(.110,.770),(.165,.850),(.180,.980,1),(.245,.900),(.281,.790),(.284,.690),(.281,.590),(.245,.480),(.180,.395,1),(.165,.530),(.110,.610),(.045,.645,1)]
    r,m,d,X,Y,h=slab(o,B,.0145,.026,ST,z=.0002,pw=1.3); k=m&(d>.019)&(d<.0225); o.put(r,k,h+.0012,G2(X,Y),force=True); k=m&(d>.031); sc,iv=scales(Y,X,.0135); o.put(r,k,.0135+.0032*sc,np.clip(G2(X,Y)*(.55+.55*sc)[...,None]*(.86+.28*iv)[...,None],0,1),force=True)
    r,m,d,X,Y=o.poly([(.10,.690,1),(.17,.722),(.226,.790,1),(.214,.69),(.226,.592,1),(.17,.658)]); o.put(r,m,np.full_like(d,.0150),fire(X,(X-.09)/.15,-.25,1.0,9),1.,force=True); k=m&(d<.002); o.put(r,k,np.full_like(d,.0180),G2(X,Y),force=True)
    # 옆얼굴 용 머리: 입으로 날을 문다
    for P,r0 in (([(-.040,.760),(-.095,.800),(-.150,.790),(-.205,.830),(-.215,.900)],.0230),([(-.020,.785),(-.060,.850),(-.105,.880),(-.120,.945)],.0170),([(-.045,.710),(-.100,.730),(-.150,.715),(-.185,.735)],.0140),([(.015,.792),(-.004,.850),(-.030,.890),(-.028,.940)],.0115)): horn(o,P,r0,.0012,.012,G,rib=9)
    r,m,d,X,Y,h=puff(o,[(-.055,.640),(-.066,.700),(-.052,.765),(-.012,.798),(.040,.795),(.085,.770),(.130,.772),(.158,.752),(.150,.722,1),(.105,.718),(.060,.706),(.030,.690,1),(.056,.668),(.100,.655),(.136,.655,1),(.118,.622),(.070,.605),(.015,.606),(-.030,.615)],.036,.034,G,z=.004); f=smooth(.055,.015,X)*np.clip(d/.010,0,1); scaly(o,r,m&(X<.055),d,X,Y,h,f)
    horn(o,[(-.03,.782),(.030,.796),(.070,.782),(.118,.780),(.150,.756)],.0085,.0050,.026,G2,rib=8); horn(o,[(-.045,.655),(.000,.632),(.060,.628),(.118,.640)],.0085,.0040,.024,G2,rib=8)
    for x,y,l in ((.142,.727,.036),(.112,.722,.026),(.085,.716,.020)): horn(o,[(x,y),(x+.004,y-l*.6),(x-.004,y-l)],.0058,.0006,.026,IV)
    for x,y,l in ((.124,.650,.032),(.096,.652,.022),(.072,.660,.018)): horn(o,[(x,y),(x+.006,y+l*.6),(x+.001,y+l)],.0052,.0006,.026,IV)
    r,m,d,X,Y=o.poly([(.020,.742,1),(.044,.764),(.072,.756,1),(.048,.744)]); o.put(r,m,np.full_like(d,.0375),np.broadcast_to(col(.10,.04,.02),X.shape+(3,)),force=True); k=m&(d>.0014); o.put(r,k,.0385+.004*np.clip(d/.005,0,1),mixc(fire(X,Y,.70,.80,8),col(.12,.02,0),smooth(.0022,.001,np.abs(X-.047))),1.,force=True)
    r,m,d,X,Y=o.poly(circ(.138,.757,.0050,30)); o.put(r,m,np.full_like(d,.026),np.broadcast_to(col(.12,.05,.02),X.shape+(3,)),force=True)
    horn(o,[(0,.80),(.002,.885),(0,.985)],.0190,.0010,.004,G,rib=7); gem(o,0,-.176,.0195,.021,.008,AMB,FIRE,1.)
    for s in (1,-1): horn(o,[(.010*s,-.145),(.027*s,-.160),(.025*s,-.190),(.008*s,-.203)],.0070,.0012,.012,G,rib=4)
    return o.finish()
def dragon_mace():
    o=Relief(); haft(o,.70,(.23,.055,.045),(.46,.12,.08),G,'gold',(.30,.12,.08)); cy=.745; R=.112
    for s in (1,-1):
        for i,P in enumerate(([(.05*s,.66,1),(.13*s,.62),(.172*s,.68),(.168*s,.75),(.222*s,.845,1),(.150*s,.82),(.10*s,.78,1)],[(.04*s,.80,1),(.11*s,.80),(.140*s,.86),(.122*s,.93),(.160*s,1.01,1),(.085*s,.95),(.04*s,.88,1)])): flame(o,P,.004+.002*i,i,(0,.70))
    flame(o,[(-.035,.82,1),(-.045,.90),(-.018,.96),(0,1.07,1),(.030,.98),(.045,.90),(.035,.82,1)],.010,6,(0,.76))
    r,m,d,X,Y=o.poly(circ(0,cy,R,200)); e=np.hypot(X,Y-cy)/R; z=np.sqrt(np.clip(1-e*e,0,1)); n=fbm(*X.shape,60,4,1,61); v=np.exp(-((fbm(*X.shape,70,4,1,62)-.5)/.045)**2); w=np.clip(v+.25*n,0,1); c=mixc(np.clip(col(.20,.10,.07)*(.5+1.1*n)[...,None],0,1),col(1.,.36,.05),smooth(.25,.65,w)); c=mixc(c,col(1.,.85,.45),smooth(.75,1.05,w)); o.put(r,m,z*R*.88+.0015*(1-v),np.clip(c,0,1),smooth(.25,.6,w))
    # 움켜쥔 용 발톱 다섯
    for a,l in ((-1.32,1.02),(-.70,1.1),(0,1.16),(.70,1.1),(1.32,1.02)):
        P=[]; 
        for t in np.linspace(0,1,9): q=-1.45+t*2.35*l; P.append((R*1.03*math.cos(q)*math.sin(a) if abs(a)>.01 else 0,cy+R*1.03*math.sin(q)))
        Q=spline(P,24,False); R_,mm,h,t,u,X,Y,rr,L=o.tube(P,lambda t:.0195*(1-t)**.55+.0010); zz=np.sqrt(np.clip(R*R-(X**2+(Y-cy)**2),0,None))*.90; kn=np.abs(np.mod(t*3.0,1)-.5)*2; sc,iv=scales(X,Y,.0115); f=smooth(.75,.6,t); c=mixc(np.clip(G(X,Y)*(1-.38*f*(1-sc))[...,None],0,1),IV(X,Y),smooth(.70,.78,t)); o.put(R_,mm,zz+h*(1+.35*smooth(.6,1,kn)*f)+.002*sc*f,c)
    slab(o,both([(0,.700,1),(.030,.665),(.060,.650,1),(.042,.615),(.034,.575,1),(0,.560,1)]),.030,.020,G2,z=.004,pw=1.8); gem(o,0,.632,.0135,.0165,.031,AMB,FIRE,1.,G2,.004)
    for s in (1,-1): horn(o,[(.030*s,.600),(.075*s,.585),(.105*s,.610),(.112*s,.655)],.0125,.0010,.012,G,rib=7); horn(o,[(.010*s,-.145),(.027*s,-.160),(.025*s,-.190),(.008*s,-.203)],.0070,.0012,.012,G,rib=4)
    gem(o,0,-.176,.0195,.021,.008,AMB,FIRE,1.); return o.finish()
# ===== 신화: 심연의 눈 =====
def dblade(o,P,sd,inner=None,z=0.):
    r,m,d,X,Y=o.poly(P); q=np.clip(d/.0265,0,1); n=fbm(*X.shape,60,4,1,sd); h=z+.0170*(1-(1-q)**1.35); c=mixc(BK(X,Y),ED(X,Y),1-smooth(.0060,.0080,d+.0022*(fbm(*X.shape,12,2,1,8)-.5))); sc,iv=scales(X,Y,.0165,up=-1,sq=1.5); f=smooth(.014,.020,d); h=h+.0026*sc*f; c=c*(1-.45*f*(1-sc))[...,None]*(1+.35*f*(iv-.5))[...,None]; g=smooth(.35,.8,cracks(X,Y,52,sd+9,.024)*smooth(.008,.014,d)); h=h-.0022*g; o.put(r,m,np.maximum(h,.0002),np.clip(mixc(c,core(X,Y,sd+3)*1.05,g),0,1),g)
def abyss(o,P,z,ax=0.):
    r,m,d,X,Y=o.poly(P); n1=fbm(*X.shape,48,4,1,23); n2=fbm(*X.shape,90,4,1,25); smk=fbm(*X.shape,80,4,1,24); v=np.clip(np.exp(-((n1-.5)/.022)**2)*.9*smooth(.30,.6,smk)+np.exp(-((n2-.5)/.03)**2)*.9+.3*smk,0,1.25); f=mixc(np.broadcast_to(col(.13,0,.012),X.shape+(3,)),col(.95,.06,.04),smooth(.15,.65,v)); f=mixc(f,col(1.,.70,.42),smooth(.80,1.12,v)); o.put(r,m,z+.003*np.clip(v,0,1),f,1.,force=True); k=m&(d<.0030); o.put(r,k,np.full_like(d,z+.0045),FL(X,Y),force=True)
def demon_axe():
    o=Relief(); haft(o,.82,(.075,.06,.065),(.20,.15,.16),BN,'steel',(.16,.12,.13)); TP=lambda X,Y:mixc(BN(X,Y),steel(X,Y,(.62,.56,.55),19),smooth(.86,1.0,Y))
    dblade(o,[(.030,.735,1),(.085,.775),(.110,.850),(.105,.960,1),(.165,.905),(.180,.985,1),(.225,.885),(.283,.910,1),(.262,.810),(.305,.760,1),(.270,.690),(.290,.610,1),(.240,.570),(.245,.470,1),(.180,.500),(.130,.370,1),(.115,.480),(.095,.560),(.030,.625,1)],31)
    dblade(o,[(-.030,.625,1),(-.080,.560),(-.100,.470,1),(-.140,.550),(-.200,.530,1),(-.180,.610),(-.240,.640,1),(-.195,.700),(-.215,.790,1),(-.150,.775),(-.110,.865,1),(-.085,.780),(-.030,.735,1)],37)
    abyss(o,[(.085,.700,1),(.130,.735),(.165,.800,1),(.178,.750),(.235,.735,1),(.200,.685),(.218,.620,1),(.165,.630),(.135,.560,1),(.120,.625),(.085,.665,1)],.0170); abyss(o,[(-.085,.700,1),(-.125,.725),(-.165,.735,1),(-.145,.680),(-.160,.620,1),(-.120,.630),(-.085,.660,1)],.0170)
    for s in (1,-1): horn(o,[(.030*s,.745),(.062*s,.815),(.040*s,.890),(.066*s,.965),(.052*s,1.045)],.0220,.0012,.012,TP,rib=12); horn(o,[(.052*s,.620),(.075*s,.545),(.050*s,.480),(.072*s,.420)],.0125,.0010,.012,FL,rib=12); horn(o,[(.030*s,.600),(.026*s,.530),(-.004*s,.480),(.014*s,.430)],.0085,.0010,.014,FL,rib=12)
    horn(o,[(0,.76),(.004,.86),(-.003,.98)],.0170,.0010,.010,TP,rib=8); eye(o,0,.685,.0600,.030)
    for t in (28,90,152,208,270,332): q=t*math.pi/180; p=lambda rr,da:(rr*math.cos(q+da),.685+rr*math.sin(q+da)); horn(o,[p(.088,0),p(.074,.05),p(.055,0),p(.034,-.03)],.0130,.0010,.044,BN,rib=5,flat=1.15)
    gem(o,0,-.176,.0195,.021,.008,HOT,CR,1.)
    for s in (1,-1): horn(o,[(.011*s,-.145),(.032*s,-.160),(.030*s,-.194),(.006*s,-.208)],.0085,.0010,.013,BN,rib=5)
    return o.finish()
def demon_mace():
    o=Relief(); haft(o,.68,(.075,.06,.065),(.20,.15,.16),BN,'steel',(.16,.12,.13)); cy=.755; TP=lambda X,Y:mixc(BN(X,Y),steel(X,Y,(.66,.60,.58),19),smooth(.165,.225,np.hypot(X,Y-cy)))
    for i in range(13):
        q=math.pi/2+(i-6)*.415; L=(.285 if i%2==0 else .215)*(1 if abs(i-6)<6 else .8); w=.030 if i%2==0 else .022; c,s=math.cos(q),math.sin(q); b=.16*(1 if i<6 else -1 if i>6 else 0); P=lambda r,d:(r*math.cos(q+d),cy+r*math.sin(q+d)); horn(o,[P(.080,0),P(L*.6,b*.25),P(L*.85,b*.65),P(L,b*1.3)],w,.0010,.008 if i%2 else .014,TP,rib=9)
    r,m,d,X,Y=o.poly(circ(0,cy,.130,200)); e=np.hypot(X,Y-cy)/.130; an=np.arctan2(Y-cy,X); n=fbm(*X.shape,22,4,1,71); st=.5+.5*np.sin(an*26+n*9); g=smooth(.45,.85,cracks(X,Y,40,66,.03)); c=np.clip(mixc(FL(X,Y)*(.55+.7*st)[...,None],core(X,Y,67),g),0,1); o.put(r,m,np.sqrt(np.clip(1-e*e,0,1))*.112+.006*st*smooth(1,.8,e)-.002*g,c,g)
    r,m,d,X,Y=o.poly([(-.118,.735,1),(-.070,.812),(0,.842),(.070,.812),(.118,.735,1),(.066,.690),(0,.668),(-.066,.690)]); e2=np.hypot(X,Y-cy)/.130; o.put(r,m,np.sqrt(np.clip(1-e2*e2,0,1))*.112+.012*np.sin(np.pi*np.clip(d/.016,0,1))-.004,np.clip(FL(X,Y)*1.15,0,1),force=True)
    r,m,d,X,Y=o.poly([(-.104,.738,1),(-.062,.800),(0,.828),(.062,.800),(.104,.738,1),(.058,.700),(0,.682),(-.058,.700)]); R=.108; u,v=X,Y-cy; e=np.hypot(u,v)/R; a2=np.arctan2(v,u); ir=np.hypot(u,v)/.062; fib=.5+.5*np.sin(a2*64+6*fbm(*X.shape,20,3,1,9)); c=mixc(np.broadcast_to(col(1.,.80,.28),X.shape+(3,)),col(1.,.34,.05),smooth(.22,.56,ir+.1*fib)); c=mixc(c,col(.50,.02,.02),smooth(.62,.95,ir+.06*fib))*(.72+.36*fib)[...,None]; wh=smooth(.98,1.04,ir); vein=np.exp(-((fbm(*X.shape,30,4,1,88)-.5)/.028)**2); W_=mixc(np.broadcast_to(col(.74,.58,.50),X.shape+(3,)),col(.62,.04,.04),np.clip(vein,0,1)); c=mixc(c,W_,wh); c=mixc(c,col(.03,0,0),smooth(1.,.86,np.hypot(u/.0135,v/.052))); c=c+(1-c)*np.exp(-(((u+.026)/.013)**2+((v-.030)/.009)**2))[...,None]; c=c*(.45+.55*smooth(0,.010,d))[...,None]
    o.put(r,m,np.sqrt(np.clip(1-e*e*.8,0,1))*.108,np.clip(c,0,1),1-.65*wh,force=True)
    for s in (1,-1):
        horn(o,[(.024*s,.640),(.066*s,.610),(.086*s,.560),(.070*s,.500)],.0150,.0010,.012,BN,rib=9); horn(o,[(.011*s,-.145),(.032*s,-.160),(.030*s,-.194),(.006*s,-.208)],.0085,.0010,.013,BN,rib=5)
    ring(o,.622,.032,.012,BN); gem(o,0,-.176,.0195,.021,.008,HOT,CR,1.); return o.finish()
# ===== 세트: 수호천사 =====
def halo(o,cx,cy,R0,z):
    for a,b in ((R0,R0-.012),(R0-.020,R0-.0245)): r,m,d,X,Y=o.poly(circ(cx,cy,a,200),[circ(cx,cy,b,200)]); o.put(r,m,z+(a-b)*.5*np.sqrt(np.clip(1-(1-np.clip(d/((a-b)/2),0,1))**2,0,1)),GD(X,Y))
    for i in range(16): q=i*math.pi/8+math.pi/16; c,s=math.cos(q),math.sin(q); L=.028 if i%2 else .015; k=R0-.002; slab(o,[(cx+k*c-.0068*s,cy+k*s+.0068*c,1),(cx+(R0+L)*c,cy+(R0+L)*s,1),(cx+k*c+.0068*s,cy+k*s-.0068*c,1)],.0070,.004,GD,z=z-.004)
def tail(o):
    for s in (1,-1):
        for i in range(3): feather(o,.006*s,-.150-.004*i,-s*(1.9+.42*i),.058-.008*i,.0085,.006+.002*i,i+31,bend=-.2,tint=.4)
    gem(o,0,-.170,.0155,.0185,.012,TL,TE,1.,GD,.0045)
def angel_axe():
    o=Relief(); haft(o,.86,(.10,.20,.18),(.22,.38,.33),GD,'gold',(.62,.66,.66)); cy=.69
    for i in range(7): feather(o,-.030-.004*i,cy+.035-.008*i,.36+.235*i,.300-.020*i,.0175,.0005+.0012*i,i)
    for i in range(6): feather(o,-.026-.004*i,cy+.028-.008*i,.50+.24*i,.195-.014*i,.0145,.0085+.001*i,i+9,tint=.15)
    for i in range(5): feather(o,-.020-.004*i,cy+.020-.007*i,.62+.26*i,.118-.008*i,.0120,.0150+.001*i,i+17,tint=0)
    halo(o,0,cy,.108,.0190)
    B=[(.030,.745,1),(.090,.775),(.140,.850),(.150,.990,1),(.222,.915),(.268,.810),(.280,.690),(.268,.570),(.222,.465),(.150,.385,1),(.140,.530),(.090,.605),(.030,.635,1)]
    r,m,d,X,Y,h=slab(o,B,.0210,.0245,lambda X,Y:steel(X,Y,(.72,.74,.76),7,.12),pw=1.3); k=m&(X<.13); o.put(r,k,h+.006*smooth(.13,.09,X)*np.clip(d/.012,0,1),steel(X,Y,(.72,.74,.76),7,.12),force=True); k=m&(d>.0165)&(d<.0188); o.put(r,k,h+.0012,GD(X,Y),force=True)
    crystal(o,[(.112,.690,1),(.160,.745),(.186,.850,1),(.222,.780),(.234,.690),(.222,.600),(.186,.530,1),(.160,.635)],.0205,(.13,.69))
    for s in (1,-1): horn(o,[(0,cy+.070*s),(.030,cy+.105*s),(.080,cy+.120*s),(.108,cy+.165*s)],.0095,.0012,.020,GD,rib=7)
    for i,x in enumerate((-1,1)): feather(o,.008*x,.855,-x*.16,.150,.0130,.004,i+40,tint=.55)
    slab(o,both([(0,1.010,1),(.012,.93),(.024,.865,1),(0,.83,1)]),.016,.010,SV,z=.004); slab(o,both([(0,cy+.095,1),(.020,cy+.045),(.056,cy,1),(.020,cy-.045),(0,cy-.095,1)]),.014,.010,SV,z=.0230,pw=1.6); gem(o,0,cy,.0230,.0310,.032,TL,TE,1.,GD,.0060); tail(o); return o.finish()
def angel_mace():
    o=Relief(); haft(o,.70,(.10,.20,.18),(.22,.38,.33),GD,'gold',(.62,.66,.66)); cy=.76
    for s in (1,-1):
        for i in range(6): feather(o,(.030+.006*i)*s,.655+.006*i,-s*(.42+.21*i),.300-.024*i,.0170,.0005+.0012*i,i)
        for i in range(5): feather(o,(.026+.006*i)*s,.650,-s*(.55+.24*i),.185-.014*i,.0140,.0085+.001*i,i+9,tint=.15)
        for i in range(3): feather(o,.020*s,.600-.004*i,-s*(2.1+.26*i),.120-.012*i,.0115,.0040+.0012*i,i+23,bend=-.2,tint=.55)
    halo(o,0,cy,.128,.0190)
    # 여덟 날개깃 철퇴 머리: 가운데가 부푼 은빛 등롱, 창마다 에메랄드
    r,m,d,X,Y=o.poly(both([(0,.960,1),(.030,.905),(.074,.850),(.096,.780),(.092,.715),(.060,.655),(.030,.620,1)])); w=np.maximum(np.interp(Y[:,0],[.62,.655,.715,.78,.85,.905,.96],[.030,.060,.092,.096,.074,.030,.002]),.002)[:,None]; u=np.clip(X/w,-1,1); z=np.sqrt(np.clip(1-u*u,0,1))*w*.95; th=np.arcsin(u); seg=np.mod(th/(math.pi/4)+.5,1); rib_=smooth(.34,.44,np.abs(seg-.5)); win=smooth(.24,.20,np.abs(seg-.5))*smooth(.675,.695,Y)*smooth(.885,.860,Y); y6=np.mod(Y+.35*np.abs(seg-.5)*.1,.045)/.045; fl=smooth(.07,0,np.minimum(y6,1-y6)); v=np.clip(.35+.5*(.5+.5*np.sin(np.floor(Y/.045)*2.4+np.floor(th*1.3)*1.7))+(fbm(*X.shape,34,3,2,12)-.5)*.7,0,1); c2=mixc(np.broadcast_to(col(*TD),X.shape+(3,)),col(*TE),smooth(.05,.5,v)); c2=mixc(c2,col(*TL),smooth(.62,1,v)); c2=c2+(1-c2)*(fl*.45)[...,None]; o.put(r,m,z+.0075*rib_-.0045*win+.0,np.clip(mixc(mixc(SV(X,Y),GD(X,Y),smooth(.5,1,rib_)),c2,win),0,1),win,force=False); H=o.H[r[2]:r[3],r[0]:r[1]]
    for y,rr in ((.622,.034),(.655,.060),(.905,.034)): ring(o,y,rr,.0070,GD)
    slab(o,both([(0,1.075,1),(.010,1.00),(.026,.945,1),(0,.905,1)]),.020,.012,SV,z=.004,pw=1.5); gem(o,0,.945,.0085,.0125,.020,TL,TE,1.,GD,.003); slab(o,both([(0,.665,1),(.014,.632),(.034,.605,1),(.014,.578),(0,.545,1)]),.012,.009,SV,z=.0230,pw=1.6); gem(o,0,.605,.0135,.0175,.030,TL,TE,1.,GD,.0045); tail(o); return o.finish()
