# 채찍(wh)·마도서(bk)·스패너(sn) 6종씩, 피리(fl)  → out/g_<이름><등급>.wasm.  크게 새겨서 줄인다: pack(이름, 조각, 원점, 배율)
import sys
from staffs import *
import staffs as st, mesh
def packs(name,o,cx,cy,k,tris=3000,th=None):
    f0=mesh.simp
    def sh(n,P,N,V,I,t): P,N,V,R=f0(n,P,N,V,I,t); P=(P-np.array([cx,cy,0],np.float32))*k; return P,N,V,R
    mesh.simp=sh; s=512/TW; mesh.build(name,cv2.resize(o.H,(TW,TH),interpolation=cv2.INTER_AREA),o.tex,o.alpha,tris); mesh.simp=f0
    im=np.dstack([cv2.imread(f'/tmp/{name}.jpg'),(np.clip(o.alpha,0,1)*255).astype(np.uint8)]); cv2.imwrite(O+f'th/{name}_rel.png',cv2.resize(im,(512,1024),interpolation=cv2.INTER_AREA))
LT=lambda c,s=5:(lambda X,Y:np.clip(col(*c)*(.62+.55*fbm(*X.shape,18,4,1,s)+.25*fbm(*X.shape,5,2,1,s+3))[...,None],0,1))
BT=lambda X,Y:np.clip(mixc(BN(X,Y),steel(X,Y,(.62,.56,.55),19),smooth(.04,.12,np.abs(X))),0,1)
EM=lambda X,Y:steel(X,Y,(.56,.48,.66),9)
def braid(o,P,r,c,z,sd=3):   # 꼰 가죽끈
    R,m,H,t,u,X,Y,rr,L=o.tube(P,r if isinstance(r,list) else [r]*3,z=z); q=t*L/.020+u*.55; q2=t*L/.020-u*.55; e=np.minimum(np.abs(np.mod(q,1)-.5),np.abs(np.mod(q2,1)-.5))*2; k=(.52+.65*smooth(0,.55,e))*(.85+.3*fbm(*X.shape,14,3,1,sd)); o.put(R,m,H-.0022*(1-smooth(0,.4,e)),np.clip(col(*c)*k[...,None],0,1))
# ---------------- 채찍: 손잡이(쥐는 곳 y=.36) + 감아 둔 끈
WHIP=dict(N=((.36,.20,.09),(.24,.13,.06),IRN),R=((.13,.23,.50),(.10,.13,.24),SV),E=((.38,.14,.58),(.18,.10,.26),EM),L=((.60,.15,.05),(.36,.10,.04),G2),M=((.15,.10,.11),(.22,.05,.05),ED),S=((.80,.80,.74),(.10,.42,.32),GD))
def whip(k):
    o=Relief(); c,h,mt=WHIP[k]; cy=.74; 
    for i,(rx,ry,dx,dy,z) in enumerate([(.150,.165,.000,.0,.000),(.118,.140,.012,-.010,.010),(.150,.160,-.012,.018,.018),(.128,.150,.010,.010,.026)]):
        a=np.linspace(-1.75+i*.2,4.55+i*.2,15); braid(o,[(dx+rx*np.cos(t),cy+dy+ry*np.sin(t)) for t in a],[.0215-.0022*i]*3,c,z,i+3)
    braid(o,[(0,.535),(.03,.575),(.06,.60)],[.022,.021,.020],c,.012); braid(o,[(-.10,.62),(-.15,.56),(-.19,.52),(-.20,.46)],[.015,.010,.004],c,.020)
    for q in (.95,2.2): slab(o,[(q_[0],q_[1],1) for q_ in [(np.cos(q)*.10-.022*np.sin(q)*-1,cy+np.sin(q)*.115-.02),(np.cos(q)*.19+.0,cy+np.sin(q)*.20-.02),(np.cos(q)*.19-.02,cy+np.sin(q)*.20+.03),(np.cos(q)*.10-.02,cy+np.sin(q)*.115+.03)]],.012,.010,LT(h),z=.040,pw=1.3)
    R,m,H,t,u,X,Y,rr,L=o.tube([(0,.17),(0,.35),(0,.54)],[.030,.027,.031],z=.012); q=(Y)/.020+u*.35; e=np.abs(np.mod(q,1)-.5)*2; o.put(R,m,H-.003*smooth(.7,1,1-e),np.clip(col(*h)*(.55+.55*e+.35*(fbm(*X.shape,18,3,1,3)-.5))[...,None],0,1),force=True)
    for y in (.185,.52): slab(o,both([(0,y-.018,1),(.034,y-.016),(.037,y),(.034,y+.016),(0,y+.018,1)]),.012,.012,mt,z=.034,pw=1.5)
    if k=='N': slab(o,both([(0,.10,1),(.026,.115),(.034,.145),(.026,.172),(0,.178,1)]),.020,.018,mt,z=.018,pw=1.3)
    if k=='R': [feather(o,.010*s,.16-.012*i,-s*(2.55+.22*i),.095-.012*i,.0150,.010+.001*i,i,tint=0) for s in (1,-1) for i in range(3)]; gem(o,0,.140,.022,.028,.036,(.60,.86,1.),(.08,.30,.85),1.,SV,.006)
    if k=='E': [cryst(o,x,.165,a,l,w,.010,i) for i,(x,a,l,w) in enumerate([(-.012,4.1,.095,.016),(.012,5.32,.095,.016),(0,4.712,.135,.021)])]
    if k=='L': [horn(o,[(.018*s,.170),(.060*s,.130),(.070*s,.070)],.016,.001,.014,G2,rib=5) for s in (1,-1)]; orb(o,0,.135,.030,.030,AMB,FIRE,G2)
    if k=='M': [horn(o,[(.018*s,.175),(.062*s,.150),(.066*s,.085)],.015,.001,.012,BT,rib=6) for s in (1,-1)]; eye(o,0,.135,.034,.036,ang=1.5708,lid=.010)
    if k=='S': [feather(o,.010*s,.165-.012*i,-s*(2.45+.22*i),.105-.012*i,.0155,.010+.001*i,i,tint=.7) for s in (1,-1) for i in range(3)]; crystal(o,both([(0,.185,1),(.020,.150),(.020,.125),(0,.080,1)]),.036)
    if k in 'LMS':   # 끈에 박은 가시
        for i in range(9): a=i*.698+.3; ca,sa=np.cos(a),np.sin(a); horn(o,[(ca*.150,cy+sa*.165),(ca*.185,cy+sa*.200),(ca*.205-sa*.012,cy+sa*.222+ca*.012)],.0100,.0008,.016,{'L':G2,'M':BT,'S':GD}[k])
    return o.finish()
# ---------------- 마도서: 책등이 왼쪽(x=-.14). 표지 .28 × .40
BOOK=dict(N=((.33,.17,.08),IRN),R=((.08,.17,.42),SV),E=((.25,.09,.38),EM),L=((.48,.07,.03),G2),M=((.11,.075,.085),ED),S=((.08,.34,.27),GD))
def book(k):
    o=Relief(); c,mt=BOOK[k]; cy=.50; x0,x1,y0,y1=-.15,.145,cy-.205,cy+.205
    pg=lambda X,Y:np.clip(col(.78,.70,.52)*(.72+.30*np.mod(np.floor(np.maximum(np.abs(X),np.abs(Y-cy)*.74)/.0035)*.5,1)+.2*fbm(*X.shape,30,3,1,5))[...,None],0,1)
    slab(o,[(x0+.02,y0+.012,1),(x1-.004,y0+.012,1),(x1-.004,y1-.012,1),(x0+.02,y1-.012,1)],.050,.006,pg,z=.0,pw=4)
    slab(o,[(x0,y0,1),(x1+.008,y0,1),(x1+.008,y1,1),(x0,y1,1)],.012,.010,LT(c),z=.052,pw=2.); 
    R,m,H,t,u,X,Y,rr,L=o.tube([(x0,y0+.004),(x0,cy),(x0,y1-.004)],[.026]*3,z=.040); o.put(R,m,H,LT([v*.85 for v in c],9)(X,Y),force=True)
    for y in (y0+.06,cy,y1-.06): slab(o,[(x0-.030,y-.012,1),(x0+.032,y-.012,1),(x0+.032,y+.012,1),(x0-.030,y+.012,1)],.010,.008,mt,z=.064,pw=1.4)
    for sx in (1,-1):
        for sy in (1,-1):
            X_=x1+.010 if sx>0 else x0+.030; Y_=cy+sy*.207; slab(o,[(X_,Y_,1),(X_-sx*.075,Y_,1),(X_-sx*.050,Y_-sy*.030),(X_-sx*.030,Y_-sy*.050),(X_,Y_-sy*.075,1)],.012,.010,mt,z=.062,pw=1.4)
    fr=[(.012,cy+.115,1),(.085,cy,1),(.012,cy-.115,1),(-.061,cy,1)]; slab(o,fr,.010,.010,mt,z=.062,pw=1.3); slab(o,[(.012,cy+.088,1),(.066,cy,1),(.012,cy-.088,1),(-.042,cy,1)],.004,.006,LT([v*.6 for v in c],3),z=.070,pw=1.3)
    X0_=.012
    if k=='N': gem(o,X0_,cy,.026,.034,.080,(.70,1.,.75),(.10,.50,.25),1.,mt,.006)
    if k=='R': [feather(o,X0_+.012*s,cy+.03-.013*i,-s*(.75+.22*i),.120-.014*i,.0165,.074+.001*i,i,tint=0) for s in (1,-1) for i in range(4)]; gem(o,X0_,cy,.024,.034,.090,(.60,.86,1.),(.08,.30,.85),1.,SV,.006)
    if k=='E': [cryst(o,X0_+x,cy-.01,a,l,w,.074,i) for i,(x,a,l,w) in enumerate([(-.01,2.35,.10,.016),(.01,.79,.10,.016),(-.01,3.9,.08,.014),(.01,5.5,.08,.014),(0,1.571,.13,.021),(0,4.712,.09,.017)])]; gem(o,X0_,cy,.018,.022,.092,(.95,.70,1.),(.45,.08,.80),1.,mt,.005)
    if k=='L':
        for i in range(12): a=i*np.pi/6+.26; l=.095 if i%2 else .070; ca,sa=np.cos(a),np.sin(a); horn(o,[(X0_+ca*.034,cy+sa*.034),(X0_+ca*l*.8-sa*.008,cy+sa*l*.8+ca*.008),(X0_+ca*l+sa*.004,cy+sa*l-ca*.004)],.0110,.0008,.074,G2 if i%2 else G)
        orb(o,X0_,cy,.036,.082,AMB,FIRE,G2)
    if k=='M':
        for s in (1,-1): horn(o,[(X0_+.02*s,cy+.02),(X0_+.075*s,cy+.04),(X0_+.090*s,cy+.110)],.015,.0008,.074,BT,rib=7); horn(o,[(X0_+.02*s,cy-.02),(X0_+.070*s,cy-.04),(X0_+.080*s,cy-.100)],.013,.0008,.074,BT,rib=7)
        eye(o,X0_,cy,.040,.090,ang=1.5708,lid=.012)
    if k=='S': [feather(o,X0_+.012*s,cy+.03-.013*i,-s*(.60+.22*i),.135-.014*i,.0165,.074+.001*i,i,tint=.7) for s in (1,-1) for i in range(5)]; crystal(o,[(X0_+x,y,f) if f else (X0_+x,y) for x,y,f in ((0,cy+.070,1),(.022,cy+.015,0),(.020,cy-.012,0),(0,cy-.070,1),(-.020,cy-.012,0),(-.022,cy+.015,0))],.090)
    return o.finish()
# ---------------- 스패너: 쥐는 곳 y=.28, 입은 위
SPN=dict(N=((.50,.51,.53),(.55,.33,.08),(.35,.95,1.),(.05,.45,.60)),R=((.20,.32,.62),(.70,.74,.80),(.60,.86,1.),(.08,.30,.85)),E=((.40,.24,.58),(.62,.54,.74),(.95,.70,1.),(.45,.08,.80)),L=((.74,.50,.16),(.42,.08,.04),AMB,FIRE),M=((.17,.14,.16),(.44,.07,.06),(1.,.55,.30),(.80,.06,.02)),S=((.82,.84,.84),(.86,.66,.28),TL,TE))
def span(k):
    o=Relief(); a,b,g1,g2=SPN[k]; A=lambda X,Y:steel(X,Y,a,7); B=lambda X,Y:steel(X,Y,b,11)
    jaw=both([(.036,.700,1),(.046,.745),(.098,.790),(.128,.870),(.118,.960),(.072,1.030,1),(.052,1.010,1),(.052,.900),(.030,.862),(0,.856,1)]); slab(o,jaw,.034,.020,A,z=.004,pw=1.6)
    if k in 'LMS': [horn(o,[(.105*s,.80),(.165*s,.835),(.180*s,.905),(.160*s,.965)],.020,.001,.012,B if k!='M' else BT,rib=5) for s in (1,-1)]
    slab(o,both([(0,.05,1),(.030,.062),(.036,.12),(.030,.20),(.030,.40),(.036,.55),(.040,.70),(.030,.79),(0,.81,1)]),.034,.018,A,z=.004,pw=1.8)
    slab(o,both([(0,.46,1),(.018,.48),(.018,.68),(0,.70,1)]),.006,.006,lambda X,Y:np.clip(np.broadcast_to(col(*g2),X.shape+(3,))*(.7+.5*np.exp(-(X/.008)**2))[...,None]+col(*g1)*np.exp(-(X/.005)**2)[...,None]*.6,0,1),z=.034,pw=1.2)
    R,m,H,t,u,X,Y,rr,L=o.tube([(0,.10),(0,.26),(0,.42)],[.040,.037,.040],z=.010); q=Y/.026+u*.30; e=np.abs(np.mod(q,1)-.5)*2; o.put(R,m,H-.003*smooth(.72,1,1-e),np.clip(col(.12,.11,.12)*(.7+.6*e+.3*(fbm(*X.shape,18,3,1,3)-.5))[...,None],0,1),force=True)
    for y in (.085,.44): slab(o,both([(0,y-.020,1),(.044,y-.018),(.048,y),(.044,y+.018),(0,y+.020,1)]),.012,.012,B,z=.040,pw=1.5)
    gem(o,0,.775,.026,.026,.044,g1,g2,1.,B,.010); [slab(o,[(s*.070,.835,1),(s*.100,.875),(s*.096,.950),(s*.070,.985,1),(s*.066,.90)],.008,.008,B,z=.032,pw=1.3) for s in (1,-1)]
    if k=='E': [cryst(o,.085*s,.80,1.571-s*.75,.13,.018,.030,i+3) for i,s in enumerate((1,-1))]
    if k in 'RS': [feather(o,.050*s,.76-.013*i,-s*(.95+.2*i),.150-.018*i,.0170,.006+.001*i,i,tint=.6 if k=='S' else 0) for s in (1,-1) for i in range(3)]
    return o.finish()
def flute():
    o=Relief(); w=lambda X,Y:np.clip(col(.74,.62,.42)*(.72+.35*fbm(*X.shape,20,4,14,6)+.2*fbm(*X.shape,6,2,20,7))[...,None],0,1); R,m,H,t,u,X,Y,rr,L=o.tube([(0,.10),(0,.50),(0,.95)],[.034,.030,.028],z=.006); o.put(R,m,H,w(X,Y))
    for y in (.13,.40,.88): slab(o,both([(0,y-.016,1),(.034,y-.014),(.037,y),(.034,y+.014),(0,y+.016,1)]),.010,.010,GD,z=.030,pw=1.5)
    for i in range(6): r,m,d,X,Y=o.poly([(np.cos(a)*.011,.20+.085*i+(.03 if i>2 else 0)+np.sin(a)*.011) for a in np.linspace(0,6.283,13)[:-1]]); o.put(r,m,.022,np.broadcast_to(col(.10,.06,.03),X.shape+(3,)),force=True)
    return o.finish()
if __name__=='__main__':
    w=sys.argv[1] if len(sys.argv)>1 else 'wh,bk,sn,fl'; T=sys.argv[2] if len(sys.argv)>2 else 'NRELMS'
    for n in w.split(','):
        for k in (T if n!='fl' else 'N'):
            o={'wh':whip,'bk':book,'sn':span,'fl':lambda k:flute()}[n](k); o.look(f'/tmp/{n}{k}.jpg'); packs(n+k,o,*{'wh':(0,.36,.36),'bk':(-.15,.50,.52),'sn':(0,.27,.46),'fl':(0,.36,.26)}[n],3000 if n!='fl' else 900)
