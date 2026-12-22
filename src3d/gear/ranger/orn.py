# 궁수 전용 보호구 장식: 어깨 보호대·깃 장식·가슴 걸쇠·허리 장식·팔 보호대·정강이 보호대·머리띠 → out/g_oa<N|R|E|L|M|S>.wasm
import sys; sys.path.insert(0,'/home/claude/gear3d/sculpt')
from others import *
import json,os,mesh
from bundle import write_bin,bin_to_wasm,read_wasm
O='/home/claude/gear3d/out/'
PAD=(-.165,.915); CR=(.165,.86); CL=(-.165,.565); BK_=(.165,.565); GU=(-.165,.225); SH=(.165,.225); WI=(-.215,-.110); BW=(.10,-.060); PT=(.285,-.085)
LE=lambda c,sd:(lambda X,Y:np.clip(col(*c)*(.72+.42*fbm(*X.shape,40,4,1,sd)+.18*fbm(*X.shape,5,2,1,sd+1))[...,None],0,1))
IR=lambda X,Y:steel(X,Y,(.52,.50,.47),9)
def leaf(o,x,y,a,l,w,z,mat,rim,sc=0,rib=1,h=.012,pt=1.):
    """끝이 뾰족한 잎 모양 판 (a: 0 위, + 왼쪽으로)"""
    u=np.array([-math.sin(a),math.cos(a)]); v=np.array([math.cos(a),math.sin(a)]); c=np.array([x,y]); q=lambda s,t:tuple(c+u*l*s+v*w*t); P=[q(0,-.55),q(.22,-.92),q(.50,-1.),q(.78,-.62),q(1.,0)+(1,),q(.78,.62),q(.50,1.),q(.22,.92),q(0,.55)]
    r,m,d,X,Y=o.poly(P); s=(X-x)*u[0]+(Y-y)*u[1]; t=(X-x)*v[0]+(Y-y)*v[1]; k=np.clip(d/(w*.8),0,1); H=z+h*np.sqrt(np.clip(1-(1-k)**2,0,1)); C=mat(X,Y); e=1-smooth(.0060,.0078,d)
    if sc: g,iv=scales(t,s,sc,up=-1); H=H+.0028*g*(1-e); C=np.clip(C*(1-.45*(1-g))[...,None]*(.88+.24*iv)[...,None],0,1)
    if rib: rr=np.exp(-(t/.0032)**2)*smooth(.02,.10,s/l)*(1-smooth(.86,.96,s/l)); H=H+.0030*rr; C=mixc(C,rim(X,Y),rr*.8)
    H=H+.0035*np.sin(np.pi*np.clip(d/.0078,0,1))*(d<.0078); o.put(r,m,H,mixc(C,rim(X,Y),e))
def studs(o,P,R,z,mat):
    for x,y in P: r,m,d,X,Y=o.poly(circ(x,y,R,40)); e=np.hypot(X-x,Y-y)/R; o.put(r,m,z+R*.8*np.sqrt(np.clip(1-e*e,0,1)),mat(X,Y))
def cryst(o,x,y,a,l,w,z,i,c=(.50,.27,.78)):
    u=np.array([-math.sin(a),math.cos(a)]); v=np.array([math.cos(a),math.sin(a)]); p=np.array([x,y]); P=[p-v*w*.55,p+u*l*.55-v*w,p+u*l,p+u*l*.55+v*w,p+v*w*.55]; r,m,d,X,Y=o.poly(np.array(P)); t=((X-x)*v[0]+(Y-y)*v[1]); f=np.clip(d/(w*.9),0,1); g=.55+.45*(t>0)+.25*fbm(*X.shape,30,2,1,i+7); o.put(r,m,z+.018*f,np.clip(col(*c)*g[...,None]+col(.42,.36,.46)*(smooth(.60,1.,((X-x)*u[0]+(Y-y)*u[1])/l))[...,None],0,1),.35)
TH={'N':dict(a=LE((.30,.185,.105),3),b=LE((.20,.12,.07),5),r=IR),
    'R':dict(a=lambda X,Y:np.clip(dark(X,Y,(.09,.19,.42),31)*(1+.35*fbm(*X.shape,60,3,1,4))[...,None],0,1),b=SV,r=SV,g=((.55,.85,1.),(.05,.30,.85))),
    'E':dict(a=lambda X,Y:dark(X,Y,(.19,.145,.26),31),b=lambda X,Y:steel(X,Y,(.56,.48,.66),9),r=lambda X,Y:steel(X,Y,(.62,.54,.72),9),g=((.95,.70,1.),(.45,.08,.80))),
    'L':dict(a=G,b=G2,r=G2,g=(AMB,FIRE)),'M':dict(a=BK,b=BN,r=ED,g=(AMB,(.62,.03,.02))),'S':dict(a=SV,b=GD,r=GD,g=(TL,TE))}
def patch(o,m): x,y=PT; o_=[(x-.030,y-.085,1),(x+.030,y-.085,1),(x+.030,y+.085,1),(x-.030,y+.085,1)]; r,k,d,X,Y=o.poly(np.array([p[:2] for p in o_])); b=np.abs(np.mod((Y-y)/.0235,1)-.5); o.put(r,k,.012+.003*np.cos(b*2*np.pi)*(np.abs(X-x)<.018)+.004*(np.abs(X-x)>.021),m(X,Y))
def sheet(k):
    o=Relief(); T=TH[k]; A,B,R=T['a'],T['b'],T['r']; sc=.0145 if k=='L' else 0; J=lambda x,y,rx,ry,z,rim=.005:gem(o,x,y,rx,ry,z,*T['g'],1.,R,rim) if 'g' in T else studs(o,[(x,y)],rx*.8,z,R)
    # 어깨 보호대: 겹친 잎판이 아래로 부채처럼 펼쳐진다
    x,y=PAD
    if k=='S':
        for i in range(7): feather(o,x+.012*(i-3),y+.030,math.pi+(i-3)*.34,.215-.012*abs(i-3),.0270,.001+.0012*(3-abs(i-3)),i,tint=.7)
        for i in range(5): feather(o,x+.012*(i-2),y+.038,math.pi+(i-2)*.36,.140-.010*abs(i-2),.0230,.011+.0012*(2-abs(i-2)),i+9,tint=.15)
    else:
        for j,(n,l,w,z) in enumerate(((5,.185,.036,.001),(4,.140,.034,.012),(3,.098,.032,.023))):
            for i in sorted(range(n),key=lambda i:-abs(i-(n-1)/2)): a=math.pi+(i-(n-1)/2)*.42; leaf(o,x+.016*(i-(n-1)/2),y+.032+.006*j,a,l*(1-.05*abs(i-(n-1)/2)),w,z+.002*(2-abs(i-(n-1)/2)),A if j%2==0 or k=='L' else (A if k!='N' else B),R,sc=sc,rib=k!='N')
    slab(o,[(x-.075,y+.030),(x-.045,y+.070),(x,y+.086),(x+.045,y+.070),(x+.075,y+.030),(x+.040,y+.012),(x,y+.004),(x-.040,y+.012)],.022,.018,B if k!='N' else A,z=.030,edge=R,ew=.0065,pw=1.6); J(x,y+.042,.0190,.0230,.050)
    if k=='M':
        for s in (1,-1): horn(o,[(x+.045*s,y+.050),(x+.095*s,y+.075),(x+.110*s,y+.135)],.0190,.0010,.022,BN,rib=8); horn(o,[(x+.070*s,y+.0),(x+.125*s,y-.005),(x+.150*s,y+.040)],.0150,.0010,.016,BN,rib=6)
    if k=='L':
        for s in (1,-1): horn(o,[(x+.040*s,y+.062),(x+.085*s,y+.090),(x+.090*s,y+.145)],.0160,.0010,.030,G2,rib=7)
    # 왼어깨에 솟는 장식
    x,y=CR
    if k in 'NR':
        for i in range(3 if k=='N' else 6): feather(o,x-.03+.014*i,y-.085,.30-.17*i,.270-.026*abs(i-1.5),.0235,.001+.0012*i,i,tint=0)
        slab(o,circ(x,y-.085,.046,60).tolist() if False else [(x-.045,y-.10),(x,y-.055),(x+.050,y-.10),(x,y-.135)],.020,.016,A,z=.006,edge=R,ew=.006,pw=1.5)
    if k=='E':
        for i,(a,l,w) in enumerate(((.75,.150,.020),(.42,.215,.024),(.10,.270,.028),(-.22,.225,.024),(-.55,.165,.021),(-.90,.120,.018))): cryst(o,x-.012*(i-2.5)*-1,y-.110,a,l,w,.001+.003*(i%2),i)
        for i,(a,l,w) in enumerate(((.55,.095,.015),(.0,.125,.018),(-.50,.095,.015))): cryst(o,x+.014*(1-i)*-1,y-.110,a,l,w,.016,i+9)
        slab(o,[(x-.055,y-.115),(x,y-.080),(x+.055,y-.115),(x,y-.150)],.020,.016,A,z=.010,edge=R,ew=.006,pw=1.5)
    if k=='L':
        flame(o,[(x-.06,y-.12,1),(x-.09,y-.03),(x-.075,y+.05),(x-.115,y+.130,1),(x-.03,y+.075),(x-.015,y+.12),(x-.030,y+.215,1),(x+.040,y+.120),(x+.050,y+.06),(x+.105,y+.130,1),(x+.085,y+.02),(x+.055,y-.12,1)],.002,1,(x,y-.12)); horn(o,[(x+.03,y-.11),(x+.055,y-.01),(x+.030,y+.08),(x+.075,y+.170)],.0230,.0010,.014,G,rib=12); horn(o,[(x-.02,y-.12),(x-.045,y-.04),(x-.030,y+.03)],.0190,.0010,.014,G,rib=8)
    if k=='M':
        for i,(a,l) in enumerate(((.62,.19),(.25,.27),(-.12,.31),(-.50,.25),(-.88,.17))): c,s=-math.sin(a),math.cos(a); horn(o,[(x+.03*c,y-.12+.03*s),(x+.55*l*c+.014,y-.12+.55*l*s),(x+l*c,y-.12+l*s)],.0250,.0010,.006+.002*i,lambda X,Y:mixc(BN(X,Y),steel(X,Y,(.62,.56,.55),19),smooth(.10,.25,np.hypot(X-x,Y-y+.12))),rib=11)
    if k=='S':
        for i in range(8): feather(o,x-.020+.006*i,y-.090-.004*i,.42-.20*i,.330-.020*i,.0230,.0005+.0012*i,i,tint=.8)
        for i in range(5): feather(o,x-.012+.006*i,y-.095,.28-.26*i,.185-.012*i,.0190,.011+.001*i,i+9,tint=.15)
        horn(o,[(x-.04,y-.110),(x+.01,y-.100),(x+.055,y-.130)],.0170,.0030,.018,GD,rib=8,pw=1.)
    # 가슴 걸쇠
    x,y=CL
    for s in (1,-1):
        for i in range(3): (feather(o,x+.018*s,y+.012-.012*i,-s*(1.05+.42*i),.125-.018*i,.0175,.003+.001*i,i,tint=.4 if k=='S' else 0) if k in 'RS' else cryst(o,x+.022*s,y+.010-.012*i,-s*(1.0+.45*i),.110-.016*i,.0150,.003,i) if k=='E' else horn(o,[(x+.02*s,y+.014-.022*i),(x+.075*s,y+.022-.030*i),(x+.115*s,y+.052-.034*i)],.0150,.0010,.006,G if k=='L' else BN,rib=7) if k in 'LM' else leaf(o,x+.012*s,y+.008-.010*i,-s*(1.05+.42*i),.095-.012*i,.0190,.003,A,R,rib=0))
    slab(o,[(x,y+.066,1),(x+.040,y+.030),(x+.046,y-.010),(x,y-.075,1),(x-.046,y-.010),(x-.040,y+.030)],.020,.016,B if k!='N' else A,z=.008,edge=R,ew=.007,pw=1.6)
    if k=='M': eye(o,x,y+.002,.0270,.028,lid=.010)
    else: J(x,y+.002,.0230,.0290,.028,.006)
    # 허리 장식: 잎판 두 겹
    x,y=BK_
    for a,l,z in ((.34,.150,.002),(-.34,.150,.002),(0,.185,.010)): (feather(o,x+.03*(-a/.34 if a else 0),y+.060,math.pi+a,l,.0330,z,int(a*9)+5,tint=.5) if k=='S' else leaf(o,x+.026*(a/.34 if a else 0),y+.060,math.pi+a,l,.0370,z,A,R,sc=sc,rib=k!='N'))
    J(x,y+.052,.0150,.0170,.026,.0045)
    # 팔 보호대 · 정강이 보호대
    for (x,y),f in ((GU,0),(SH,1)):
        slab(o,[(x-.030,y+.130),(x,y+.150,1),(x+.030,y+.130),(x+.058,y+.070),(x+.050,y-.060),(x+.030,y-.120),(x,y-.145,1),(x-.030,y-.120),(x-.050,y-.060),(x-.058,y+.070)],.022,.030,A,z=.002,edge=R,ew=.0075,pw=1.7)
        if k=='N':
            for i in range(5): yy=y+.085-.042*i; horn(o,[(x-.026,yy),(x+.026,yy-.020)],.0036,.0036,.022,R); horn(o,[(x+.026,yy),(x-.026,yy-.020)],.0036,.0036,.022,R)
        elif k=='L': leaf(o,x,y+.110,math.pi,.215,.0360,.012,G,R,sc=.0125); horn(o,[(x,y+.10),(x,y+.03),(x,y-.07)],.0110,.0030,.030,G2,rib=8)
        elif k=='M':
            for i in range(4): yy=y+.080-.045*i; [horn(o,[(x+.004*s,yy-.012),(x+.030*s,yy),(x+.060*s,yy+.030)],.0110,.0010,.020,BN,rib=5) for s in (1,-1)]
            abyss(o,[(x,y+.085,1),(x+.014,y+.030),(x+.012,y-.030),(x,y-.095,1),(x-.012,y-.030),(x-.014,y+.030)],.030)
        elif k=='E':
            for i,(a,l) in enumerate(((.0,.150),(.30,.105),(-.30,.105))): cryst(o,x,y-.030,a,l,.0165,.016,i); cryst(o,x,y-.030,math.pi+a,l*.62,.0145,.016,i+4)
        else:
            for s in (1,-1):
                for i in range(4): feather(o,x+.008*s,y+.045-.034*i,-s*(.42+.10*i),.080-.006*i,.0130,.018+.001*i,i+3,tint=.35 if k=='S' else 0)
            slab(o,[(x,y+.120,1),(x+.012,y+.050),(x+.010,y-.060),(x,y-.115,1),(x-.010,y-.060),(x-.012,y+.050)],.012,.009,R,z=.026)
        J(x,y+.090 if k!='N' else y+.118,.0120,.0150,.030,.004)
    # 머리띠 옆 장식 (뒤로 뻗는다) · 이마 장식 · 띠 무늬
    x,y=WI
    if k in 'NRS':
        for i in range({'N':2,'R':5,'S':6}[k]): feather(o,x+.004*i,y+.012-.008*i,-(1.02+.17*i) if k!='N' else -(1.0+.25*i),.200-.018*i,.0200,.001+.0012*i,i,tint=.7 if k=='S' else 0)
        if k=='S': [feather(o,x+.004*i,y+.008-.006*i,-(1.12+.24*i),.115-.010*i,.0150,.010+.001*i,i+9,tint=.1) for i in range(4)]
    if k=='E': [cryst(o,x+.004,y+.010-.010*i,-(1.0+.30*i),.185-.034*i,.0180-.002*i,.002+.002*i,i) for i in range(4)]
    if k=='L': horn(o,[(x,y+.01),(x+.075,y+.018),(x+.140,y+.052),(x+.175,y+.115)],.0220,.0010,.010,G,rib=11); horn(o,[(x,y-.012),(x+.060,y-.018),(x+.110,y+.004)],.0140,.0010,.008,G,rib=6); flame(o,[(x,y-.02,1),(x+.07,y-.045),(x+.12,y-.035),(x+.185,y+.010,1),(x+.10,y+.012),(x,y+.02,1)],.001,5,(x,y))
    if k=='M': horn(o,[(x,y+.01),(x+.080,y-.012),(x+.150,y+.020),(x+.165,y+.110)],.0270,.0010,.010,BN,rib=13); horn(o,[(x,y-.010),(x+.060,y-.042),(x+.120,y-.040)],.0150,.0010,.008,BN,rib=7); horn(o,[(x+.01,y+.02),(x+.05,y+.055),(x+.060,y+.105)],.0140,.0010,.008,BN,rib=6)
    studs(o,[(x,y)],.0260,.012,B if k!='N' else R); J(x,y,.0140,.0140,.028,.0045)
    x,y=BW
    if k in 'NR': slab(o,[(x,y+.050,1),(x+.024,y+.012),(x+.018,y-.022),(x,y-.045,1),(x-.018,y-.022),(x-.024,y+.012)],.014,.012,B if k!='N' else A,z=.003,edge=R,ew=.005,pw=1.5)
    if k=='E': [cryst(o,x+.013*(1-i),y-.012,.42*(i-1)*-1,.085-.022*abs(i-1),.0125,.004+.002*(i==1),i) for i in range(3)]
    if k=='L': [horn(o,[(x+.010*s,y+.004),(x+.038*s,y+.018),(x+.044*s,y+.060)],.0120,.0010,.006,G2,rib=5) for s in (1,-1)]; slab(o,[(x,y+.066,1),(x+.017,y+.014),(x,y-.045,1),(x-.017,y+.014)],.014,.011,G2,z=.005,pw=1.5)
    if k=='M': [horn(o,[(x+.008*s,y+.010),(x+.030*s,y+.030),(x+.034*s,y+.072)],.0110,.0010,.006,BN,rib=5) for s in (1,-1)]
    if k=='S': slab(o,[(x,y+.070,1),(x+.010,y+.022),(x+.032,y,1),(x+.010,y-.020),(x,y-.050,1),(x-.010,y-.020),(x-.032,y,1),(x-.010,y+.022)],.014,.009,GD,z=.004,pw=1.6)
    J(x,y,.0125,.0160,.017,.004); patch(o,R if k!='N' else B); return o.finish()
nz=lambda v:np.array(v,float)/np.linalg.norm(v)
def frame(n,up): n=nz(n); u=nz(np.cross(up,n)); return u,np.cross(n,u),n
# 이름, 그림 속 자리 고르기, 원점, 몸 속 자리(대략), 방향, 크기, 두께, 휨, 뼈, 묶음, 좌우(1 양쪽 · 0 하나 · 2 왼쪽만), 띄움
def pieces(k):
    f=math.radians(18); wd=math.radians(62)
    return [('pad',lambda x,y:(x<0)&(y>.70),(PAD[0],PAD[1]+.030),(.122,.105,-.004),*frame((.74,.67,.06),(-.42,.9,0)),.58,1.0,2.6,{'Shoulder':.6,'Collar':.4},0,1,.004),
     ('crest',lambda x,y:(x>=0)&(y>.66),(CR[0],CR[1]-.10),(.098,.128,-.018),np.array([math.cos(f),0,-math.sin(f)]),np.array([.0,1.,0]),np.array([math.sin(f),0,math.cos(f)]),.50 if k!='N' else .42,1.2,0,{'Collar':.7,'Shoulder':.3},0,2,-.030),
     ('clasp',lambda x,y:(x<0)&(y>.39)&(y<=.70),CL,(-.002,.108,.10),*frame((0,.38,1),(0,1,0)),.46,1.1,2.0,{'Spine3':1},0,0,.002),
     ('tass',lambda x,y:(x>=0)&(y>.37)&(y<=.66),(BK_[0],BK_[1]+.04),(.098,-.088,.030),*frame((1,.22,.42),(0,1,0)),.52,1.1,1.6,{'Pelvis':1},0,1,.004),
     ('guard',lambda x,y:(x<0)&(y>.05)&(y<=.39),GU,(.205,-.052,.004),*frame((.72,.62,.10),(-.62,.76,-.1)),.42,1.1,5.5,{'Elbow':1},1,1,.003),
     ('shin',lambda x,y:(x>=0)&(y>.05)&(y<=.37),SH,(.062,-.335,.045),*frame((.16,.14,1),(0,1,0)),.46,1.1,4.5,{'Knee':1},2,1,.003),
     ('wing',lambda x,y:(x<.03)&(y<=.05),WI,(.120,.318,.010),np.array([-math.sin(wd)*.25,.20,-1.]),None,np.array([1.,.12,-.10]),.62,1.1,0,{'Head':1},3,1,.006),
     ('brow',lambda x,y:(x>=.03)&(x<.22)&(y<=.05),BW,(-.002,.322,.12),*frame((0,.22,1),(0,1,0)),.60,1.2,0,{'Head':1},3,0,.005)]
TRI={'pad':900,'crest':620,'clasp':520,'tass':360,'guard':380,'shin':380,'wing':420,'brow':220}
D=read_wasm(O+'g_arc.wasm'); DM=json.loads(D['man']); BP=np.frombuffer(D['pos'],'<i2').reshape(-1,4)[:,:3]/32767*DM['q']; BI=np.frombuffer(D['idx'],'<u2'); HD=BP[np.unique(BI[DM['ranges'][3][0]:sum(DM['ranges'][3])])]; BD=BP[np.unique(BI[:DM['ranges'][3][0]])]
def snap(pos,n,r,pts):   # 옷 겉면에 얹히도록 바깥쪽으로 민다
    d=pts-np.array(pos); h=d@n; lat=np.linalg.norm(d-h[:,None]*n,axis=1); k=(lat<r)&(np.abs(h)<.09); return np.array(pos)+n*(np.percentile(h[k],88) if k.sum()>4 else 0)
def band():   # 머리 둘레를 따라 도는 띠
    c=np.array([-.002,0,-.006]); yb=lambda th:.316+.020*(1-math.cos(th))*.5; th=np.linspace(-math.pi,math.pi,49)[:-1]; R=[]
    A=np.arctan2(HD[:,0]-c[0],HD[:,2]-c[2]); rr=np.hypot(HD[:,0]-c[0],HD[:,2]-c[2])
    for t in th: da=np.abs((A-t+math.pi)%(2*math.pi)-math.pi); k=(da<.12)&(np.abs(HD[:,1]-yb(t))<.016); R.append(np.percentile(rr[k],92) if k.sum() else np.nan)
    R=np.array(R); R=np.where(np.isnan(R),np.nanmedian(R),R); R=np.array([np.mean([R[(i+j)%48] for j in(-2,-1,0,1,2)]) for i in range(48)]); P=[];N=[];U=[];I=[]; prof=[(-.0125,.000,-1,.0),(-.0115,.0065,-.4,.25),(.0115,.0065,.4,.75),(.0125,.000,1,1.)]
    ux=lambda q:((PT[0]-.030+.060*q)-X0)*S0; uy=lambda q:(Y1-(PT[1]-.080+.160*q))*S0
    for i in range(49):
        t=-math.pi+2*math.pi*i/48; r=R[i%48]; d=np.array([math.sin(t),0,math.cos(t)])
        for h,o,ny,q in prof: P.append(c+d*(r+o)+np.array([0,yb(t)+h,0])); n=d*(1-abs(ny)*.6)+np.array([0,ny,0]); N.append(n/np.linalg.norm(n)); U.append((ux(q),uy((i%8)/8 if i%8 or i==0 else 1.)))
    for i in range(48):
        for j in range(3): a=i*4+j; b=a+4; I+=[(a,b,a+1),(a+1,b,b+1)]
    I=np.array(I); return np.array(P),np.array(N),np.array(U)-.5,I
def build(k):
    o=sheet(k); o.look(f'/tmp/arx/oa_{k}.jpg'); H=cv2.resize(o.H,(TW,TH_),interpolation=cv2.INTER_AREA); P,N,V,I=mesh.surf(H,o.alpha); bn=json.load(open(O+'bind_war.json'))['o']; Z=[[],[],[],[]]; AP=[];AN=[];AV=[];AJ=[];AW=[]; n0=0
    nc,lab,st,cen=cv2.connectedComponentsWithStats((o.alpha>.5).astype(np.uint8)); vx=np.clip(np.round(V[I].mean(1)).astype(int),0,[TW-1,TH_-1]); cl=lab[vx[:,1],vx[:,0]]; big=st[:,4]>400; ct=np.stack([cen[cl][:,0]/S0+X0,Y1-cen[cl][:,1]/S0],1); K=big[cl]&(cl>0); I=I[K]; ct=ct[K]
    def add(a,b,vv,T,bones,zone,sd):
        nonlocal n0
        AP.append(a);AN.append(b);AV.append(vv); j=np.zeros((len(a),4),'u1'); w=np.zeros((len(a),4),'u1')
        for i,(bb,ww) in enumerate(bones.items()): j[:,i]=bn.index(('' if bb in('Head','Pelvis','Spine3') else 'R_' if sd==-1 else 'L_')+bb); w[:,i]=round(ww*255)
        w[:,0]+=(255-w.sum(1)).astype('u1'); AJ.append(j);AW.append(w); Z[zone].append(T+n0); n0+=len(a)
    for nm,sel,og,pos,u,v,n,sc,dz,cv,bones,zone,sides,up_ in pieces(k):
        t=I[sel(ct[:,0],ct[:,1])]; g,inv=np.unique(t,return_inverse=True); p,nn,vv,ix=mesh.simp('oa'+k+nm,P[g],N[g],V[g],inv.reshape(-1,3).astype(np.uint32),TRI[nm]); n=nz(n)
        if v is None: u=nz(u); u=nz(u-n*(u@n)); v=np.cross(n,u); v=v if v[1]>0 else -v
        pos=snap(pos,n,.045 if nm not in('wing','brow') else .030,HD if zone==3 else BD)+n*up_; back=1. if nm in('crest','wing') else .10
        q=(p-np.array([og[0],og[1],0]))*sc; q[:,2]*=dz; bend=-cv*(q[:,0]**2+.45*q[:,1]**2); nq=nn*np.array([1,1,1/dz]); nq[:,0]+=2*cv*q[:,0]; nq[:,1]+=.9*cv*q[:,1]; nq/=np.linalg.norm(nq,axis=1)[:,None]; q2=q.copy(); q2[:,2]+=bend; q3=q*np.array([1,1,-back]); q3[:,2]+=bend; nb=nn*np.array([1,1,-1]); M=np.stack([u,v,n]); A=np.concatenate([q2,q3])@M+pos; B=np.concatenate([nq,nb])@M; T=np.concatenate([ix,ix[:,::-1]+len(p)]); 
        if np.linalg.det(M)<0: T=T[:,::-1]
        for sd in ((1,-1) if sides==1 else (0,) if sides==0 else (1,)):
            a,b=A.copy(),B.copy()
            if sd==-1:
                if nm=='pad': a=(a-pos)*.74+pos   # 시위 당기는 오른어깨는 작게
                a[:,0]=-.004-a[:,0]; b[:,0]*=-1
            add(a,b,np.concatenate([vv,vv]),T if sd!=-1 else T[:,::-1],bones,zone,sd)
    bp,bnn,bu,bi=band(); add(bp,bnn,bu,bi,{'Head':1},3,0)
    P2=np.concatenate(AP); kq=np.abs(P2).max(); n=len(P2); pos=np.zeros((n,4),'<i2'); pos[:,:3]=np.round(P2/kq*32767); nor=np.zeros((n,4),'i1'); nor[:,:3]=np.round(np.concatenate(AN)*127); uv=np.round(np.clip((np.concatenate(AV)+.5)/[TW,TH_],0,1)*65535).astype('<u2'); rg=[];s=0;ix=[]
    for z in Z: a=np.concatenate(z).ravel(); rg.append([s,int(a.size)]); s+=a.size; ix.append(a)
    ok,w=cv2.imencode('.webp',cv2.resize(o.tex,(512,1024),interpolation=cv2.INTER_AREA)[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,90]); it={'pos':pos.tobytes(),'nor':nor.tobytes(),'uv':uv.tobytes(),'idx':np.concatenate(ix).astype('<u2').tobytes(),'J':np.concatenate(AJ).tobytes(),'W':np.concatenate(AW).tobytes(),'webp':w.tobytes(),'man':json.dumps({'n':n,'q':float(kq),'ranges':rg}).encode()}; write_bin(O+'t.bin',it); bin_to_wasm(O+'t.bin',O+f'g_oa{k}.wasm'); os.remove(O+'t.bin'); print('oa'+k,n,'점',s//3,'면',os.path.getsize(O+f'g_oa{k}.wasm')//1024,'K',flush=True)
from relief import TH as TH_
if __name__=='__main__':
    for k in sys.argv[1:] or 'NRELMS': build(k)
