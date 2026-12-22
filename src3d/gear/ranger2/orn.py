# 레인저 전용 보호구: 각진 어깨판·팔 보호대·무릎과 정강이 보호대·챙 모자 (빛나는 줄) → out/g_od<N|R|E|L|M|S>.wasm
import sys; sys.path.insert(0,'/home/claude/gear3d/sculpt')
from others import *
from guns import pan,glow,cut,M as MT,DKM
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
HT=(-.310,.395,-.020,.700)   # 모자 천이 놓인 네모 (x0,y0,x1,y1): 가로 = 둘레, 세로 = 챙 끝에서 꼭대기까지
G_={'N':(.10,.74,.95),'R':(.04,.26,1.),'E':(.70,.16,1.),'L':(1.,.28,.02),'M':(1.,.10,.06),'S':(.04,.90,.46)}
Q_={'N':dict(a=MT((.36,.38,.41)),b=MT((.17,.18,.20),5),r=MT((.62,.63,.65),7),h=(.215,.135,.080)),'R':dict(a=DKM((.055,.150,.400)),b=MT((.16,.19,.27),5),r=MT((.76,.79,.84),7),h=(.050,.085,.200)),'E':dict(a=DKM((.165,.095,.270)),b=MT((.14,.11,.18),5),r=MT((.60,.52,.72),7),h=(.110,.065,.170)),
    'L':dict(a=DKM((.115,.075,.060)),b=MT((.24,.17,.10),5),r=MT((.92,.70,.30),7),h=(.150,.070,.035)),'M':dict(a=DKM((.135,.100,.110)),b=MT((.13,.10,.11),5),r=MT((.50,.44,.45),19),h=(.200,.050,.050)),'S':dict(a=lambda X,Y:np.clip(steel(X,Y,(.84,.86,.86),7,.05),0,1),b=MT((.36,.40,.42),5),r=MT((.90,.72,.36),7),h=(.700,.690,.620))}
def plate(o,P,z,h,T,g,strip=None):
    pan(o,P,z,z+h,T['a'],.013,T['r'],.0055)
    if strip is not None: glow(o,strip,z+h+.0012,g)
def sheet(k):
    o=Relief(); T=Q_[k]; g=G_[k]
    # 어깨: 아래로 겹친 각진 판 셋 + 빛줄
    x,y=PAD
    for i,(w,yt,yb,z) in enumerate(((.118,-.030,-.165,.002),(.112,.030,-.095,.014),(.100,.090,-.022,.026))):
        plate(o,[(x-w,y+yt-.030),(x-w*.72,y+yt),(x+w*.72,y+yt),(x+w,y+yt-.030),(x+w*.86,y+yb+.040),(x+w*.30,y+yb),(x-w*.30,y+yb),(x-w*.86,y+yb+.040)],z,.018,T,g,[(x-w*.62,y+yb+.050),(x-w*.24,y+yb+.018),(x+w*.24,y+yb+.018),(x+w*.62,y+yb+.050),(x+w*.60,y+yb+.060),(x+w*.22,y+yb+.030),(x-w*.22,y+yb+.030),(x-w*.60,y+yb+.060)])
    gem(o,x,y+.042,.0210,.0210,.050,tuple(min(1,c*.5+.5) for c in g),g,1.,T['r'],.005)
    if k=='E': [cryst(o,x+.035*s,y+.055,-s*(.45+.42*i),.135-.022*i,.0190,.030,i,(.60,.22,.95)) for s in (1,-1) for i in range(3)]
    if k=='L': [horn(o,[(x+.045*s,y+.060),(x+.095*s,y+.082),(x+.112*s,y+.150)],.0200,.0010,.034,T['r'],rib=8) for s in (1,-1)]
    if k=='M': [horn(o,[(x+(.040+.012*i)*s,y+.058-.026*i),(x+(.095+.012*i)*s,y+.066-.028*i),(x+(.122+.010*i)*s,y+.120-.030*i)],.0190,.0010,.030,T['r'],rib=6) for s in (1,-1) for i in range(3)]
    # 무릎: 육각 판
    x,y=CR
    plate(o,[(x-.050,y+.060),(x,y+.105),(x+.050,y+.060),(x+.064,y-.005),(x+.036,y-.075),(x,y-.110),(x-.036,y-.075),(x-.064,y-.005)],.004,.030,T,g,[(x-.030,y-.050),(x,y-.082),(x+.030,y-.050),(x+.028,y-.038),(x,y-.066),(x-.028,y-.038)])
    pan(o,[(x-.028,y+.040),(x,y+.066),(x+.028,y+.040),(x+.030,y+.002),(x,y-.026),(x-.030,y+.002)],.034,.046,T['b'],.008,T['r']); gem(o,x,y+.020,.0140,.0140,.048,tuple(min(1,c*.5+.5) for c in g),g,1.,T['r'],.004)
    if k in 'LM': [horn(o,[(x+.040*s,y+.030),(x+.078*s,y+.056),(x+.086*s,y+.112)],.0160,.0010,.020,T['r'],rib=6) for s in (1,-1)]
    # 팔·정강이: 긴 각진 판 + 가운데 빛줄
    for (x,y),f in ((GU,0),(SH,1)):
        pan(o,[(x-.058,y+.090),(x-.030,y+.140),(x+.030,y+.140),(x+.058,y+.090),(x+.050,y-.080),(x+.022,y-.145),(x-.022,y-.145),(x-.050,y-.080)],.003,.028,T['a'],.012,T['r'],.0055); pan(o,[(x-.026,y+.108),(x+.026,y+.108),(x+.022,y-.090),(x,y-.118),(x-.022,y-.090)],.028,.040,T['b'],.007,T['r'],.004); glow(o,[(x-.0085,y+.088),(x+.0085,y+.088),(x+.0065,y-.082),(x-.0065,y-.082)],.0415,g,rib=.0240)
        for s in (1,-1): cut(o,[(x+.036*s,y+.060),(x+.048*s,y+.052),(x+.046*s,y+.034),(x+.034*s,y+.042)],.024); cut(o,[(x+.035*s,y+.020),(x+.046*s,y+.012),(x+.044*s,y-.006),(x+.033*s,y+.002)],.024)
    # 모자 옆 장식
    x,y=WI
    if k in 'NRS':
        for i in range({'N':2,'R':5,'S':6}[k]): feather(o,x+.004*i,y+.012-.008*i,-(1.02+.17*i),.200-.018*i,.0200,.001+.0012*i,i,tint=.7 if k=='S' else 0)
    if k=='E': [cryst(o,x+.004,y+.010-.010*i,-(1.0+.30*i),.185-.034*i,.0180-.002*i,.002+.002*i,i,(.60,.22,.95)) for i in range(4)]
    if k=='L': horn(o,[(x,y+.01),(x+.075,y+.018),(x+.140,y+.052),(x+.175,y+.115)],.0220,.0010,.010,T['r'],rib=11); horn(o,[(x,y-.012),(x+.060,y-.018),(x+.110,y+.004)],.0140,.0010,.008,T['r'],rib=6)
    if k=='M': horn(o,[(x,y+.01),(x+.080,y-.012),(x+.150,y+.020),(x+.165,y+.110)],.0270,.0010,.010,T['r'],rib=13); horn(o,[(x,y-.010),(x+.060,y-.042),(x+.120,y-.040)],.0150,.0010,.008,T['r'],rib=7)
    gem(o,x,y,.0230,.0230,.028,tuple(min(1,c*.5+.5) for c in g),g,1.,T['r'],.006)
    # 모자 앞 별 배지
    x,y=BW; n=5; P=[]; 
    for i in range(10): a=math.pi/2+i*math.pi/5; r=.036 if i%2==0 else .0155; P.append((x+r*math.cos(a),y+r*math.sin(a)))
    pan(o,P,.003,.017,T['r'],.012,None) if k!='M' else eye(o,x,y,.0270,.020,lid=.008); 
    if k!='M': gem(o,x,y,.0095,.0095,.020,tuple(min(1,c*.5+.5) for c in g),g,1.,T['r'],.003)
    # 모자 천: 펠트 + 챙 테두리 + 빛나는 띠
    x0,y0,x1,y1=HT; r,m,d,X,Y=o.poly(np.array([(x0,y0),(x1,y0),(x1,y1),(x0,y1)])); v=(Y-y0)/(y1-y0); c=np.clip(col(*T['h'])*(.80+.34*fbm(*X.shape,30,4,1,3)+.16*fbm(*X.shape,4,2,1,5)-.05)[...,None],0,1); bnd=T['b'](X,Y); rm=T['r'](X,Y)
    c=mixc(c,rm,smooth(.045,.030,v)); k1=smooth(.500,.508,v)*smooth(.652,.644,v); c=mixc(c,bnd,k1); k2=(smooth(.500,.505,v)*smooth(.520,.515,v)+smooth(.632,.637,v)*smooth(.652,.647,v)); c=mixc(c,rm,k2); gl=smooth(.560,.566,v)*smooth(.594,.588,v); c=mixc(c,np.broadcast_to(col(*g),X.shape+(3,)),gl)
    if k in 'RELMS': u=(X-x0)/(x1-x0); w=smooth(.10,.108,v)*smooth(.142,.134,v)*(np.abs(np.mod(u*9,1)-.5)<.36); c=mixc(c,np.broadcast_to(col(*g),X.shape+(3,)),w*.9)
    o.put(r,m,np.full_like(d,.02),c,force=True); return o.finish()
nz=lambda v:np.array(v,float)/np.linalg.norm(v)
def frame(n,up): n=nz(n); u=nz(np.cross(up,n)); return u,np.cross(n,u),n
# 이름, 그림 속 자리 고르기, 원점, 몸 속 자리(대략), 방향, 크기, 두께, 휨, 뼈, 묶음, 좌우(1 양쪽 · 0 하나 · 2 왼쪽만), 띄움
def pieces(k):
    f=math.radians(18); wd=math.radians(62)
    return [('pad',lambda x,y:(x<0)&(y>.70),(PAD[0],PAD[1]+.030),(.122,.105,-.004),*frame((.74,.67,.06),(-.42,.9,0)),.60,1.05,2.6,{'Shoulder':.6,'Collar':.4},0,1,.004),
     ('knee',lambda x,y:(x>=0)&(y>.66),CR,(.062,-.232,.05),*frame((.10,.16,1),(0,1,0)),.44,1.1,4.0,{'Knee':1},2,1,-.012),
     ('guard',lambda x,y:(x<0)&(y>.05)&(y<=.39),GU,(.205,-.052,.004),*frame((.72,.62,.10),(-.62,.76,-.1)),.42,1.1,5.5,{'Elbow':1},1,1,-.010),
     ('shin',lambda x,y:(x>=0)&(y>.05)&(y<=.37),SH,(.062,-.335,.045),*frame((.16,.14,1),(0,1,0)),.46,1.1,4.5,{'Knee':1},2,1,.003),
     ('wing',lambda x,y:(x<.03)&(y<=.05),WI,(.120,.318,.010),np.array([-math.sin(wd)*.10,.62,-1.]),None,np.array([1.,.12,-.10]),.74,1.1,0,{'Head':1},3,1,.006),
     ('badge',lambda x,y:(x>=.03)&(x<.22)&(y<=.05),BW,(-.002,.345,.125),*frame((0,.20,1),(0,1,0)),.62,1.2,0,{'Head':1},3,0,.002)]
TRI={'pad':1000,'knee':480,'guard':460,'shin':460,'wing':420,'badge':260}
D=read_wasm(O+'g_rng.wasm'); DM=json.loads(D['man']); BP=np.frombuffer(D['pos'],'<i2').reshape(-1,4)[:,:3]/32767*DM['q']; BI=np.frombuffer(D['idx'],'<u2'); HD=BP[np.unique(BI[DM['ranges'][3][0]:sum(DM['ranges'][3])])]; BD=BP[np.unique(BI[:DM['ranges'][3][0]])]; PB=BP[sum((np.frombuffer(D['W'],'u1').reshape(-1,4)*(np.frombuffer(D['J'],'u1').reshape(-1,4)==json.load(open(O+'bind_war.json'))['o'].index(n))).sum(1) for n in('Pelvis','Spine1','L_Hip','R_Hip'))>150]; EB=BP[((np.frombuffer(D['W'],'u1').reshape(-1,4)*(np.frombuffer(D['J'],'u1').reshape(-1,4)==json.load(open(O+'bind_war.json'))['o'].index('L_Elbow'))).sum(1)>150)]
def snap(pos,n,r,pts):   # 옷 겉면에 얹히도록 바깥쪽으로 민다
    d=pts-np.array(pos); h=d@n; lat=np.linalg.norm(d-h[:,None]*n,axis=1); k=(lat<r)&(np.abs(h)<.09); return np.array(pos)+n*(np.percentile(h[k],88) if k.sum()>4 else 0)
def hat():
    """머리카락 겉모양을 감싸는 챙 모자: 챙 끝 → 챙 뿌리 → 띠 → 꼭대기(가운데가 눌림)"""
    c=np.array([-.002,0,-.004]); NA=64; th=np.linspace(-math.pi,math.pi,NA+1)[:-1]; A=np.arctan2(HD[:,0]-c[0],HD[:,2]-c[2]); rr=np.hypot(HD[:,0]-c[0],HD[:,2]-c[2]); yb=lambda t:.322+.026*math.cos(t)
    def env(t,y,q=97,dy=.022):
        da=np.abs((A-t+math.pi)%(2*math.pi)-math.pi); k=(da<.22)&(np.abs(HD[:,1]-y)<dy); return np.percentile(rr[k],q) if k.sum()>2 else np.nan
    sm=lambda v:np.array([np.mean([v[(i+j)%NA] for j in range(-4,5)]) for i in range(NA)])
    def lev(h): 
        v=np.array([env(t,yb(t)+h) for t in th]); v=np.where(np.isnan(v),np.nanmedian(v) if np.isfinite(v).any() else .09,v); v=np.minimum(v,np.median(v)*1.18); return sm(v)
    R0=np.maximum(lev(.004),lev(.022))+.007; top=HD[:,1].max()+.012; H=[0,.018,.040,.062]; 
    rows=[]   # (반지름 배열, 높이 배열, v)
    bw=np.array([.050+.022*(1-math.cos(t))*.5+.018*abs(math.sin(t)) for t in th]); up=np.array([.030*math.sin(t)**2-.004*math.cos(t) for t in th]); y0=np.array([yb(t) for t in th])
    for q,z in ((1.,0),(.98,.045),(.72,.14),(.40,.30),(.12,.44),(0,.50)): rows.append((R0+bw*q,y0+up*q**1.7+(.0035 if q>.99 else .007),z))
    rows.append((R0-.001,y0+.024,.60)); rows.append((R0*.985-.002,y0+.040,.655))
    crown=top-.322; 
    for hh,k,z in ((.62,.955,.76),(.86,.86,.86),(.98,.68,.92),(1.02,.44,.96),(.99,.20,.99),(.975,.0,1.)): 
        rad=R0*k; pinch=np.array([1-.10*math.cos(2*t)*0-.12*max(0,math.cos(t))**2 for t in th]) if hh>.5 else 1.; rows.append((rad*pinch,y0*(1-hh)+(y0*.35+.65*.322+crown+.004)*hh,z))
    P=[];U=[]; x0,y0_,x1,y1=HT; ux=lambda q:(q-X0)*S0; uy=lambda q:(Y1-q)*S0
    for r,y,z in rows:
        for i in range(NA+1): t=-math.pi+2*math.pi*i/NA; j=i%NA; P.append([c[0]+math.sin(t)*r[j],y[j],c[2]+math.cos(t)*r[j]]); w=abs((i/NA*4)%2-1); U.append((ux(x0+.006+(x1-x0-.012)*w),uy(y0_+.004+(y1-y0_-.008)*z)))
    n=NA+1; I=[]
    for a_ in range(len(rows)-1):
        for i in range(NA): a=a_*n+i; b=a+n; I+=[(a,a+1,b),(a+1,b+1,b)]
    # 챙 아랫면
    m=len(P); 
    for r,y,z in rows[:6]:
        for i in range(NA+1): t=-math.pi+2*math.pi*i/NA; j=i%NA; P.append([c[0]+math.sin(t)*r[j],y[j]-.0055,c[2]+math.cos(t)*r[j]]); w=abs((i/NA*4)%2-1); U.append((ux(x0+.006+(x1-x0-.012)*w),uy(y0_+.004+(y1-y0_-.008)*min(z,.44))))
    for a_ in range(5):
        for i in range(NA): a=m+a_*n+i; b=a+n; I+=[(a,b,a+1),(a+1,b,b+1)]
    for i in range(NA): I+=[(i,m+i,i+1),(i+1,m+i,m+i+1)]
    P=np.array(P); I=np.array(I); N=np.zeros_like(P); f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]])
    for q in range(3): np.add.at(N,I[:,q],f)
    for a_ in range(len(P)//n): s=N[a_*n]+N[a_*n+NA]; N[a_*n]=N[a_*n+NA]=s
    N/=np.maximum(np.linalg.norm(N,axis=1),1e-9)[:,None]; ct=N[n:2*n]; 
    if (N[2*n+3,1])<0: N=-N; I=I[:,::-1]
    return P,N,np.array(U)-.5,I
def build(k):
    o=sheet(k); o.look(f'/tmp/rnx/od_{k}.jpg'); H=cv2.resize(o.H,(TW,TH_),interpolation=cv2.INTER_AREA); P,N,V,I=mesh.surf(H,o.alpha); bn=json.load(open(O+'bind_war.json'))['o']; Z=[[],[],[],[]]; AP=[];AN=[];AV=[];AJ=[];AW=[]; n0=0
    nc,lab,st,cen=cv2.connectedComponentsWithStats((o.alpha>.5).astype(np.uint8)); vx=np.clip(np.round(V[I].mean(1)).astype(int),0,[TW-1,TH_-1]); cl=lab[vx[:,1],vx[:,0]]; big=st[:,4]>400; ct=np.stack([cen[cl][:,0]/S0+X0,Y1-cen[cl][:,1]/S0],1); K=big[cl]&(cl>0); I=I[K]; ct=ct[K]
    def add(a,b,vv,T,bones,zone,sd):
        nonlocal n0
        AP.append(a);AN.append(b);AV.append(vv); j=np.zeros((len(a),4),'u1'); w=np.zeros((len(a),4),'u1')
        for i,(bb,ww) in enumerate(bones.items()): j[:,i]=bn.index(('' if bb in('Head','Pelvis','Spine3') else 'R_' if sd==-1 else 'L_')+bb); w[:,i]=round(ww*255)
        w[:,0]+=(255-w.sum(1)).astype('u1'); AJ.append(j);AW.append(w); Z[zone].append(T+n0); n0+=len(a)
    for nm,sel,og,pos,u,v,n,sc,dz,cv,bones,zone,sides,up_ in pieces(k):
        t=I[sel(ct[:,0],ct[:,1])]; g,inv=np.unique(t,return_inverse=True); p,nn,vv,ix=mesh.simp('od'+k+nm,P[g],N[g],V[g],inv.reshape(-1,3).astype(np.uint32),TRI[nm]); n=nz(n)
        if v is None: u=nz(u); u=nz(u-n*(u@n)); v=np.cross(n,u); v=v if v[1]>0 else -v
        pos=snap(pos,n,.045 if nm not in('wing','badge') else .030,HD if zone==3 else EB if nm=='guard' else PB if nm[:3]=='tas' else BD)+n*up_; back=1. if nm=='wing' else .10
        q=(p-np.array([og[0],og[1],0]))*sc; q[:,2]*=dz; bend=-cv*(q[:,0]**2+.45*q[:,1]**2); nq=nn*np.array([1,1,1/dz]); nq[:,0]+=2*cv*q[:,0]; nq[:,1]+=.9*cv*q[:,1]; nq/=np.linalg.norm(nq,axis=1)[:,None]; q2=q.copy(); q2[:,2]+=bend; q3=q*np.array([1,1,-back]); q3[:,2]+=bend; nb=nn*np.array([1,1,-1]); M=np.stack([u,v,n]); A=np.concatenate([q2,q3])@M+pos; B=np.concatenate([nq,nb])@M; T=np.concatenate([ix,ix[:,::-1]+len(p)]); 
        if np.linalg.det(M)<0: T=T[:,::-1]
        for sd in ((1,-1) if sides==1 else (0,) if sides==0 else (1,)):
            a,b=A.copy(),B.copy()
            if sd==-1:
                a[:,0]=-.004-a[:,0]; b[:,0]*=-1
            add(a,b,np.concatenate([vv,vv]),T if sd!=-1 else T[:,::-1],bones,zone,sd)
    bp,bnn,bu,bi=hat(); add(bp,bnn,bu,bi,{'Head':1},3,0)
    P2=np.concatenate(AP); kq=np.abs(P2).max(); n=len(P2); pos=np.zeros((n,4),'<i2'); pos[:,:3]=np.round(P2/kq*32767); nor=np.zeros((n,4),'i1'); nor[:,:3]=np.round(np.concatenate(AN)*127); uv=np.round(np.clip((np.concatenate(AV)+.5)/[TW,TH_],0,1)*65535).astype('<u2'); rg=[];s=0;ix=[]
    for z in Z: a=np.concatenate(z).ravel(); rg.append([s,int(a.size)]); s+=a.size; ix.append(a)
    ok,w=cv2.imencode('.webp',cv2.resize(o.tex,(512,1024),interpolation=cv2.INTER_AREA)[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,90]); it={'pos':pos.tobytes(),'nor':nor.tobytes(),'uv':uv.tobytes(),'idx':np.concatenate(ix).astype('<u2').tobytes(),'J':np.concatenate(AJ).tobytes(),'W':np.concatenate(AW).tobytes(),'webp':w.tobytes(),'man':json.dumps({'n':n,'q':float(kq),'ranges':rg}).encode()}; write_bin(O+'t.bin',it); bin_to_wasm(O+'t.bin',O+f'g_od{k}.wasm'); os.remove(O+'t.bin'); print('od'+k,n,'점',s//3,'면',os.path.getsize(O+f'g_od{k}.wasm')//1024,'K',flush=True)
from relief import TH as TH_
if __name__=='__main__':
    for k in sys.argv[1:] or 'NRELMS': build(k)
