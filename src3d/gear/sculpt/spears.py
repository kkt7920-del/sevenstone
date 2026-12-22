# 창술사 창 6종 → out/g_sp<N|R|E|L|M|S>.wasm.  위 = 창끝. 쥐는 곳(뒷손) = (0, CY)
from others import *
import mesh,json,os
CY=.115; O='/home/claude/gear3d/out/'; YB=-.195
def shaft(o,mat,y1=.735,r=.0118,bands=(),bmat=None,wrapc=None):
    """창대: 고른 굵기 + 쇠 고리, 쥐는 자리에 가죽끈"""
    R,m,H,t,u,X,Y,rr,L=o.tube([(0,YB+.02),(0,.25),(0,y1)],[r*1.02,r,r*.96],z=.004); o.put(R,m,H,mat(X,Y))
    if wrapc:
        for a,b in ((-.045,.165),(.36,.50)):
            R,m,H,t,u,X,Y,rr,L=o.tube([(0,a+.02),(0,(a+b)/2),(0,b)],[r*1.16]*3,z=.0055); q=(Y-a)/.0125+u*.30; e=np.abs(np.mod(q,1)-.5)*2; c=np.broadcast_to(col(*wrapc),X.shape+(3,))*(.62+.5*e+.3*(fbm(*X.shape,18,3,1,3)-.5))[...,None]; o.put(R,m,H-.0014*smooth(.72,1,1-e),np.clip(c,0,1),force=True)
    for y in bands: horn(o,[(-r*1.35,y),(r*1.35,y)],.0062,.0062,.0085,bmat)
def butt(o,mat,l=.052,r=.0165): slab(o,both([(0,YB-.004,1),(r*.55,YB+.012),(r,YB+.034),(r*.95,YB+l,1)]),.011,.013,mat,z=.004,pw=1.5)
def blade(o,P,mat,h=.016,ew=.022,rib=1,z=.004):
    """양날 창날: 가운데 등마루에서 날로 비스듬히 깎인다"""
    r,m,d,X,Y=o.poly(both(P)); w=max(p[0] for p in P); k=np.clip(d/ew,0,1); H=z+h*(.10+.90*k); c=mat(X,Y); s=np.where(X<0,.82,1.10); e=1-smooth(.0022,.0048,d); c=np.clip(c*s[...,None]*(1-.16*(k>.98))[...,None]+e[...,None]*.20,0,1); o.put(r,m,H,c)
    if rib: rr=np.exp(-(X/.0032)**2); o.put(r,m&(rr>.2),H+.0030*rr,np.clip(c*(1.06+.1*rr)[...,None],0,1),force=True)
    return r,m,d,X,Y,H
SOCK=lambda o,mat,y0=.690,y1=.800,r=.0195: slab(o,both([(r*.70,y0,1),(r*.86,y0+.02),(r*.80,(y0+y1)/2),(r,y1-.02),(r*.72,y1,1)]),.0135,.016,mat,z=.005,pw=1.4)
def tassel(o,c,y=.695,n=13,l=.105,sd=3):
    q=np.random.default_rng(sd)
    for i in range(n): a=(i-(n-1)/2)/((n-1)/2); x=a*.017; L=l*(.82+.3*q.random()); horn(o,[(x,y),(x+a*.016+.006*(q.random()-.5),y-L*.5),(x+a*.030+.012*(q.random()-.5),y-L)],.0050,.0018,.006+.004*(1-abs(a)),lambda X,Y:np.clip(np.broadcast_to(col(*c),X.shape+(3,))*(.55+.75*fbm(*X.shape,24,3,1,i+3))[...,None],0,1))
def N_():
    o=Relief(); wd=lambda X,Y:np.clip(col(.42,.255,.13)*(.6+.55*fbm(*X.shape,16,4,16,6)+.4*fbm(*X.shape,5,2,30,7))[...,None],0,1); st=lambda X,Y:steel(X,Y,(.62,.63,.65),7)
    shaft(o,wd,bands=(.545,.575,.665),bmat=IRN,wrapc=(.24,.14,.08)); butt(o,IRN); tassel(o,(.55,.07,.05)); blade(o,[(0,1.085,1),(.017,1.030),(.036,.945),(.0415,.890),(.032,.835),(.0125,.795,1)],st); SOCK(o,IRN); return o.finish()
IRN=lambda X,Y:steel(X,Y,(.44,.43,.42),9)
def R_():
    o=Relief(); en=lambda X,Y:np.clip(dark(X,Y,(.09,.19,.42),31)*(1+.3*fbm(*X.shape,60,3,1,4))[...,None],0,1)
    shaft(o,en,bands=(.215,.235,.540,.560,.655),bmat=SV,wrapc=(.12,.15,.24)); butt(o,SV,.066,.019)
    for s in (1,-1):
        for i in range(6): feather(o,.012*s,.795-.013*i,-s*(.62+.17*i),.175-.017*i,.0185,.001+.0011*i,i,tint=0)
    blade(o,[(0,1.095,1),(.014,1.050),(.031,.965),(.0385,.895),(.028,.835),(.034,.805),(.012,.780,1)],lambda X,Y:steel(X,Y,(.72,.75,.80),7)); f=both([(0,1.010,1),(.0075,.950),(.0095,.890),(.0055,.830,1)]); r,m,d,X,Y=o.poly(f); o.put(r,m,.0225-.004*np.clip(d/.004,0,1),en(X,Y),force=True); SOCK(o,SV,.680,.800,.022); gem(o,0,.765,.0135,.0175,.026,(.55,.85,1.),(.05,.30,.85),1.,GD,.0045); return o.finish()
from bows import shard
def cryst(o,x,y,a,l,w,z,i): shard(o,1,x,y-.45,a,l,w,z,i)
def E_():
    o=Relief(); DK=lambda X,Y:dark(X,Y,(.17,.13,.235),31); MT=lambda X,Y:steel(X,Y,(.56,.48,.66),9)
    shaft(o,DK,bands=(.215,.235,.540,.560),bmat=MT,wrapc=(.16,.11,.23)); butt(o,MT,.066,.019)
    for i,(x,y,a,l,w) in enumerate([(-.012,.790,2.35,.125,.0165),(.012,.790,.79,.125,.0165),(-.014,.815,2.02,.165,.0190),(.014,.815,1.12,.165,.0190),(-.012,.765,2.75,.085,.0130),(.012,.765,.39,.085,.0130)]): cryst(o,x,y,a,l,w,.002+.001*(i%3),i)
    cryst(o,0,.800,1.5708,.292,.0400,.006,11); cryst(o,-.010,.800,1.74,.185,.0170,.012,12); cryst(o,.010,.800,1.40,.185,.0170,.012,13)
    SOCK(o,MT,.670,.818,.0235); [horn(o,[(.010*s,.700),(.034*s,.745),(.030*s,.815),(.052*s,.860)],.0105,.0010,.012,MT,rib=5) for s in (1,-1)]; gem(o,0,.758,.0150,.0200,.027,(.95,.70,1.),(.45,.08,.80),1.,MT,.005)
    for i,(a,l) in enumerate(((4.712,.075),(4.35,.05),(5.07,.05))): cryst(o,0,YB+.035,a,l,.0115,.004,i+30)
    return o.finish()
def L_():
    o=Relief(); RD=lambda X,Y:np.clip(dark(X,Y,(.30,.045,.03),31)*(1+.3*fbm(*X.shape,50,3,1,4))[...,None],0,1)
    shaft(o,RD,bands=(.205,.225,.530,.550,.640),bmat=G2,wrapc=(.42,.12,.05)); butt(o,G2,.075,.021)
    for s in (1,-1):
        flame(o,[(.014*s,.735,1),(.070*s,.760),(.098*s,.820),(.130*s,.925,1),(.080*s,.880),(.060*s,.850),(.066*s,.945,1),(.036*s,.880),(.014*s,.800,1)],.001,3 if s>0 else 5,(0,.74))
        horn(o,[(.012*s,.700),(.055*s,.690),(.088*s,.715),(.112*s,.775)],.0145,.0010,.012,G2,rib=9); horn(o,[(.012*s,.745),(.040*s,.775),(.044*s,.835)],.0120,.0010,.015,G,rib=6)
    r,m,d,X,Y,H=blade(o,[(0,1.098,1),(.013,1.050),(.036,.975),(.0435,.905),(.030,.845),(.013,.790,1)],lambda X,Y:steel(X,Y,(.60,.60,.62),7),h=.018); F=both([(0,1.040,1),(.010,.975),(.0155,.910),(.0105,.830,1)]); r2,m2,d2,X2,Y2=o.poly(F); n=fbm(*X2.shape,40,4,2.4,4); v=np.clip(.9-(Y2-.80)/.26*.75+(n-.5)*1.4,0,1); o.put(r2,m2,.0250-.004*np.clip(d2/.004,0,1),mixc(mixc(np.broadcast_to(col(.62,.10,.02),X2.shape+(3,)),col(*FIRE),smooth(.12,.5,v)),col(*AMB),smooth(.55,.95,v)),1.,force=True); k=m2&(d2<.0022); o.put(r2,k,np.full_like(d2,.0262),G2(X2,Y2),force=True)
    P=both([(.013,.640,1),(.0185,.690),(.0225,.740),(.026,.790),(.016,.832,1)]); r,m,d,X,Y=o.poly(P); sc,iv=scales(X,Y,.0125,up=-1); o.put(r,m,.006+.017*np.sqrt(np.clip(1-(1-np.clip(d/.020,0,1))**2,0,1))+.0028*sc,np.clip(G(X,Y)*(1-.45*(1-sc))[...,None]*(.88+.24*iv)[...,None],0,1)); gem(o,0,.770,.0125,.0180,.028,AMB,FIRE,1.,G2,.0045); return o.finish()
def M_():
    o=Relief(); BT=lambda X,Y:np.clip(mixc(BN(X,Y),steel(X,Y,(.62,.56,.55),19),smooth(.04,.12,np.abs(X))),0,1)
    shaft(o,BK,bands=(.205,.225,.530,.550),bmat=ED,wrapc=(.20,.06,.06)); butt(o,ED,.050,.019); horn(o,[(0,YB+.05),(.004,YB+.02),(0,YB-.010)],.0120,.0010,.008,BT)
    for s in (1,-1):
        for P,r in (([(.012,.735),(.070,.725),(.112,.775),(.120,.850)],.0185),([(.014,.775),(.058,.800),(.080,.870),(.074,.940)],.0160),([(.012,.700),(.050,.672),(.092,.690)],.0135)): horn(o,[(x*s,y) for x,y in P],r,.0008,.004,BT,rib=8)
    r,m,d,X,Y,H=blade(o,[(0,1.100,1),(.012,1.055),(.022,1.010),(.0400,.985,1),(.034,.930),(.030,.890),(.046,.862,1),(.026,.820),(.013,.790,1)],lambda X,Y:np.clip(BK(X,Y)*1.25,0,1),h=.018,ew=.020); g=smooth(.30,.8,cracks(X,Y,46,91,.040))*(d>.006); o.put(r,m&(g>.12),H+.0008,core(X,Y,92),g,force=True); e=m&(d<.0045); o.put(r,e,H+.0003,ED(X,Y),force=True)
    SOCK(o,ED,.665,.830,.0240); eye(o,0,.762,.0265,.024,ang=1.5708,lid=.0095); return o.finish()
def S_():
    o=Relief(); WH=lambda X,Y:steel(X,Y,(.80,.82,.82),7,.08)
    shaft(o,WH,bands=(.205,.222,.239,.530,.550,.640),bmat=GD,wrapc=(.62,.55,.40)); butt(o,GD,.075,.021); crystal(o,both([(0,YB+.060,1),(.010,YB+.035),(0,YB+.005,1)]),.020)
    for s in (1,-1):
        for i in range(8): feather(o,.012*s,.800-.0125*i,-s*(.50+.155*i),.245-.020*i,.0200,.001+.0011*i,i,tint=.75)
        for i in range(4): feather(o,.012*s,.790-.0140*i,-s*(.62+.20*i),.125-.013*i,.0150,.012+.001*i,i+9,tint=.15)
    blade(o,[(0,1.100,1),(.013,1.055),(.029,.975),(.0360,.905),(.026,.845),(.032,.815),(.012,.785,1)],WH,h=.018); k=both([(0,1.030,1),(.0085,.960),(.0110,.900),(.0060,.838,1)]); crystal(o,k,.021); SOCK(o,GD,.672,.812,.0230); gem(o,0,.762,.0150,.0195,.027,TL,TE,1.,GD,.005); return o.finish()
def pack(k,o):
    f0=mesh.simp
    def sh(name,P,N,V,I,t): P,N,V,R=f0(name,P,N,V,I,t); P=P.copy(); P[:,1]-=CY; return P,N,V,R
    mesh.simp=sh; mesh.build('sp'+k,cv2.resize(o.H,(TW,TH),interpolation=cv2.INTER_AREA),o.tex,o.alpha,4000); mesh.simp=f0
    im=np.dstack([cv2.imread(f'/tmp/sp_{k}.jpg'),(np.clip(o.alpha,0,1)*255).astype(np.uint8)]); cv2.imwrite(O+f'th/sp{k}_rel.png',cv2.resize(im,(512,1024),interpolation=cv2.INTER_AREA)); os.remove(f'/tmp/sp_{k}.jpg')
if __name__=='__main__':
    import sys
    for k in sys.argv[1:] or 'NRELMS': o=globals()[k+'_'](); o.look(f'/tmp/sp_{k}.jpg'); pack(k,o)
