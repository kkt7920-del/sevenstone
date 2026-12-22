# 스피릿 전용 보호구: 폭파 방호 어깨판(빗금 표시)·팔·무릎·정강이 보호대·베레모와 휘장 → out/g_ot<B|N|R|E|L|M|S>.wasm (B = 늘 쓰는 기본 베레모, 보호구 없음)
import sys; sys.path.insert(0,'/home/claude/gear3d/sculpt')
from others import *
from guns import pan,glow,cut,tube,M as MT,DKM
import json,os,mesh; sys.path.insert(0,'/home/claude/gear3d/spirit'); import hatshape as HS
from bundle import write_bin,bin_to_wasm,read_wasm
O='/home/claude/gear3d/out/'
PAD=(-.165,.915); CR=(.165,.86); CL=(-.165,.565); BK_=(.165,.565); GU=(-.165,.225); SH=(.165,.225); WI=(-.215,-.110); BW=(.10,-.060); PT=(.285,-.085)
def plume(o,x0,y0,a,l,w,z,sd,c1,c2):
    """깃 한 장: 뿌리 색 c1 → 끝 색 c2"""
    n=26; t=np.linspace(0,1,n); an=a+.16*(t-.35); cx=x0+np.r_[0,np.cumsum(-np.sin(an)[1:])]*l/(n-1); cy=y0+np.r_[0,np.cumsum(np.cos(an)[1:])]*l/(n-1); wd=w*np.sqrt(np.clip(1-((t-.45)/.56)**2,0,1))*np.where(t<.45,.55+t,1); nx,ny=np.cos(an),np.sin(an); L=np.stack([cx-nx*wd*.85,cy-ny*wd*.85],1); R=np.stack([cx+nx*wd,cy+ny*wd],1); r,m,d,X,Y=o.poly(np.concatenate([R,L[::-1]]))
    ca,sa=math.cos(a),math.sin(a); u=(X-x0)*ca+(Y-y0)*sa; v=-(X-x0)*sa+(Y-y0)*ca; u=u-np.interp(v,-(cx-x0)*sa+(cy-y0)*ca,(cx-x0)*ca+(cy-y0)*sa); kk=v/l; bar=.5+.5*np.sin((v-np.abs(u)*1.25)*1350+sd); q=np.clip(d/(w*.62),0,1); rc=np.exp(-(u/.0012)**2)*(kk<.93); h=z+.0072*np.sqrt(np.clip(1-(1-q)**2,0,1))+.0007*bar+.0022*rc
    c=np.broadcast_to(col(*c1),X.shape+(3,))*(.78+.26*bar)[...,None]*(.82+.26*fbm(*X.shape,26,3,1,sd+5))[...,None]; c=mixc(c,np.broadcast_to(col(*c2),X.shape+(3,))*(.80+.25*bar)[...,None],smooth(.52,.86,kk+.10*np.abs(u)/w)); c=mixc(c,np.clip(col(*c1)*1.5,0,1),rc*.6); o.put(r,m,h,np.clip(c,0,1))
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
G_={'B':(.95,.62,.16),'N':(.30,.80,.95),'R':(.04,.26,1.),'E':(.70,.16,1.),'L':(1.,.28,.02),'M':(1.,.10,.06),'S':(.04,.90,.46)}
Q_={'B':dict(a=MT((.36,.38,.41)),b=DKM((.075,.060,.055),5),r=MT((.80,.62,.28),7),h=(.300,.055,.060)),'N':dict(a=DKM((.150,.165,.120)),b=MT((.17,.18,.20),5),r=MT((.62,.63,.65),7),h=(.135,.160,.095)),'R':dict(a=DKM((.055,.150,.400)),b=MT((.16,.19,.27),5),r=MT((.76,.79,.84),7),h=(.045,.110,.300)),'E':dict(a=DKM((.165,.095,.270)),b=MT((.14,.11,.18),5),r=MT((.60,.52,.72),7),h=(.190,.085,.300)),
    'L':dict(a=DKM((.115,.075,.060)),b=MT((.24,.17,.10),5),r=MT((.92,.70,.30),7),h=(.330,.060,.030)),'M':dict(a=DKM((.135,.100,.110)),b=MT((.13,.10,.11),5),r=MT((.50,.44,.45),19),h=(.085,.055,.065)),'S':dict(a=lambda X,Y:np.clip(steel(X,Y,(.84,.86,.86),7,.05),0,1),b=MT((.36,.40,.42),5),r=MT((.90,.72,.36),7),h=(.720,.740,.690))}
def plate(o,P,z,h,T,g,strip=None):
    pan(o,P,z,z+h,T['a'],.013,T['r'],.0055)
    if strip is not None: glow(o,strip,z+h+.0012,g)
def sheet(k):
    o=Relief(); T=Q_[k]; g=G_[k]
    # 어깨: 두꺼운 폭파 방호판 하나 + 아래 덧판, 가운데 빗금 경고 표시
    x,y=PAD
    pan(o,[(x-.104,y-.060),(x+.104,y-.060),(x+.092,y-.150),(x+.040,y-.186),(x-.040,y-.186),(x-.092,y-.150)],.002,.020,T['b'],.012,T['r'],.0055)
    pan(o,[(x-.120,y-.050),(x-.112,y+.052),(x-.072,y+.098),(x+.072,y+.098),(x+.112,y+.052),(x+.120,y-.050),(x+.084,y-.104),(x-.084,y-.104)],.012,.042,T['a'],.020,T['r'],.0070)
    pan(o,[(x-.084,y-.040),(x-.078,y+.040),(x+.078,y+.040),(x+.084,y-.040),(x+.062,y-.072),(x-.062,y-.072)],.042,.052,T['b'],.007,T['r'],.0040)
    for i in range(5): a=x-.066+.027*i; glow(o,[(a,y-.056),(a+.013,y-.056),(a+.029,y+.026),(a+.016,y+.026)],.0535,g)
    for s_ in (1,-1): studs(o,[(x+.094*s_,y+.036),(x+.100*s_,y-.044)],.0070,.040,T['r'])
    gem(o,x,y+.068,.0150,.0150,.046,tuple(min(1,c*.5+.5) for c in g),g,1.,T['r'],.004)
    # 등급 장식: 손가락처럼 보이는 뿔·깃은 쓰지 않는다. 판 위에 낮게 얹힌 무늬와 윗변의 짧은 모서리 날만
    if k in 'RS': [pan(o,[(x+.012*s,y+.090-.0*i),(x+.092*s,y+.086-.030*i),(x+.106*s,y+.058-.030*i),(x+.060*s,y+.058-.012*i)],.042-.002*i,.054-.002*i,T['r'] if k=='R' else T['a'],.006,T['r'],.003) for s in (1,-1) for i in range(1)]
    if k in 'LM': [pan(o,[(x-.030+.0*i+.044*i,y+.090),(x-.014+.044*i,y+.128),(x+.002+.044*i,y+.090)],.018,.034,T['r'],.008) for i in (-1,0,1)]
    if k=='E': [cryst(o,x+.030*i,y+.082,-.22*i,.058-.012*abs(i),.0150,.020,i,(.60,.22,.95)) for i in (-1,1,0)]
    if k=='M': eye(o,x,y-.010,.0330,.056,lid=.009)
    # 무릎: 육각 판
    x,y=CR
    plate(o,[(x-.050,y+.060),(x,y+.105),(x+.050,y+.060),(x+.064,y-.005),(x+.036,y-.075),(x,y-.110),(x-.036,y-.075),(x-.064,y-.005)],.004,.030,T,g,[(x-.030,y-.050),(x,y-.082),(x+.030,y-.050),(x+.028,y-.038),(x,y-.066),(x-.028,y-.038)])
    pan(o,[(x-.028,y+.040),(x,y+.066),(x+.028,y+.040),(x+.030,y+.002),(x,y-.026),(x-.030,y+.002)],.034,.046,T['b'],.008,T['r']); gem(o,x,y+.020,.0140,.0140,.048,tuple(min(1,c*.5+.5) for c in g),g,1.,T['r'],.004)
    # 팔·정강이: 긴 각진 판 + 가운데 빛줄
    for (x,y),f in ((GU,0),(SH,1)):
        pan(o,[(x-.058,y+.090),(x-.030,y+.140),(x+.030,y+.140),(x+.058,y+.090),(x+.050,y-.080),(x+.022,y-.145),(x-.022,y-.145),(x-.050,y-.080)],.003,.028,T['a'],.012,T['r'],.0055); pan(o,[(x-.026,y+.108),(x+.026,y+.108),(x+.022,y-.090),(x,y-.118),(x-.022,y-.090)],.028,.040,T['b'],.007,T['r'],.004); glow(o,[(x-.0085,y+.088),(x+.0085,y+.088),(x+.0065,y-.082),(x-.0065,y-.082)],.0415,g,rib=.0240)
        for s in (1,-1): cut(o,[(x+.036*s,y+.060),(x+.048*s,y+.052),(x+.046*s,y+.034),(x+.034*s,y+.042)],.024); cut(o,[(x+.035*s,y+.020),(x+.046*s,y+.012),(x+.044*s,y-.006),(x+.033*s,y+.002)],.024)
    # 베레모 휘장: 방패 바탕 + 엇갈린 산탄총 두 자루와 불붙은 폭탄 (등급마다 둘레가 다르다)
    x,y=BW; gg=tuple(min(1,c*.5+.5) for c in g)
    if k in 'RS': [pan(o,[(x+.016*s,y-.004-.014*i),(x+(.064-.010*i)*s,y+.040-.020*i),(x+(.060-.010*i)*s,y+.016-.020*i),(x+.020*s,y-.022-.012*i)],.002,.012+.002*i,T['r'],.005) for s in (1,-1) for i in range(3)]
    if k=='E': [cryst(o,x+.010*i,y+.018,-.42*i,.055-.009*abs(i),.0095,.004,i,(.60,.22,.95)) for i in (-2,2,-1,1,0)]
    if k=='L': [horn(o,[(x+.018*s,y+.012),(x+.050*s,y+.020),(x+.056*s,y+.056)],.0110,.0008,.006,T['r'],rib=6) for s in (1,-1)]
    if k=='M': [horn(o,[(x+.018*s,y+.016-.026*i),(x+.046*s,y+.022-.030*i),(x+.050*s,y+.050-.034*i)],.0100,.0008,.006,T['r'],rib=6) for s in (1,-1) for i in range(2)]
    pan(o,[(x-.030,y+.026),(x,y+.036),(x+.030,y+.026),(x+.028,y-.012),(x,y-.040),(x-.028,y-.012)],.003,.015,T['b'],.008,T['r'],.0050)
    if k=='M': eye(o,x,y-.002,.0190,.018,lid=.006)
    else:
        for s_ in (1,-1): tube(o,[(x-.020*s_,y-.018),(x,y),(x+.020*s_,y+.020)],[.0032,.0026,.0022],T['r'],z=.0145)
        gem(o,x,y-.002,.0110,.0110,.019,gg,g,1.,T['r'],.0032); glow(o,[(x-.0035,y+.012),(x+.0035,y+.012),(x+.0045,y+.021),(x,y+.029),(x-.0045,y+.020)],.021,g)
    # 베레모 천: 띠(0~.13, 가죽) · 아랫면 · 윗면(양털 펠트) + 가장자리 실선
    x0,y0,x1,y1=HT; r,m,d,X,Y=o.poly(np.array([(x0,y0),(x1,y0),(x1,y1),(x0,y1)])); v=(Y-y0)/(y1-y0); u=(X-x0)/(x1-x0)
    c=np.clip(col(*T['h'])*(.74+.36*fbm(*X.shape,34,4,1,3)+.26*fbm(*X.shape,3,2,1,5))[...,None],0,1); bnd=np.clip(T['b'](X,Y),0,1); rm=T['r'](X,Y)
    c=mixc(c,bnd,smooth(.135,.128,v)); c=mixc(c,rm,smooth(.118,.122,v)*smooth(.138,.134,v)*(.0 if k=='B' else .9)); c=mixc(c,rm,smooth(.018,.014,v)*(.0 if k in 'BN' else .9)); c=mixc(c,c*.5,smooth(.135,.15,v)*smooth(.30,.18,v)*.8)
    st=(np.abs(np.mod(u*40,1)-.5)<.30); c=mixc(c,c*1.9,smooth(.060,.064,v)*smooth(.074,.070,v)*st*.8)
    if k!='B': gl=smooth(.340,.345,v)*smooth(.364,.359,v); c=mixc(c,rm,smooth(.330,.335,v)*smooth(.376,.371,v)); c=mixc(c,np.broadcast_to(col(*g),X.shape+(3,)),gl)
    else: c=mixc(c,c*.55,smooth(.335,.340,v)*smooth(.352,.347,v))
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
     ('badge',lambda x,y:(x>=.02)&(x<.24)&(y<=.05),BW,*badge_at(),.62,1.0,1.5,{'Head':1},3,0,.0015)]
def badge_at():
    a=HS.band(np.array([.62]),.55)[0]; b=HS.rim(np.array([.62]))[0]; up=nz(b-a); r=nz(np.cross(up,HS.band(np.array([.64]),.5)[0]-HS.band(np.array([.60]),.5)[0])); r=r if r@np.array([.5,0,.9])>0 else -r; u=nz(np.cross(up,r)); return tuple(a+(b-a)*.52+r*.004),u,np.cross(r,u),r
TRI={'pad':1000,'knee':480,'guard':460,'shin':460,'badge':420}
D=read_wasm(O+'g_spr.wasm'); DM=json.loads(D['man']); BP=np.frombuffer(D['pos'],'<i2').reshape(-1,4)[:,:3]/32767*DM['q']; BI=np.frombuffer(D['idx'],'<u2'); HD=BP[np.unique(BI[DM['ranges'][3][0]:sum(DM['ranges'][3])])]; BD=BP[np.unique(BI[:DM['ranges'][3][0]])]; PB=BP[sum((np.frombuffer(D['W'],'u1').reshape(-1,4)*(np.frombuffer(D['J'],'u1').reshape(-1,4)==json.load(open(O+'bind_war.json'))['o'].index(n))).sum(1) for n in('Pelvis','Spine1','L_Hip','R_Hip'))>150]; EB=BP[((np.frombuffer(D['W'],'u1').reshape(-1,4)*(np.frombuffer(D['J'],'u1').reshape(-1,4)==json.load(open(O+'bind_war.json'))['o'].index('L_Elbow'))).sum(1)>150)]
def snap(pos,n,r,pts):   # 옷 겉면에 얹히도록 바깥쪽으로 민다
    d=pts-np.array(pos); h=d@n; lat=np.linalg.norm(d-h[:,None]*n,axis=1); k=(lat<r)&(np.abs(h)<.09); return np.array(pos)+n*(np.percentile(h[k],88) if k.sum()>4 else 0)
def hat():
    NA=72; th=np.linspace(-math.pi,math.pi,NA+1); one=np.ones(NA+1); rows=[(HS.band(th,h),z) for h,z in ((-.10,0.),(.0,.012),(.5,.066),(1.,.128))]
    rows+=[(HS.under(th,q*one),z) for q,z in ((.25,.17),(.5,.215),(.75,.26),(.93,.30))]+[(HS.top(th,u*one),z) for u,z in ((1.,.335),(.975,.352),(.93,.375),(.86,.41),(.77,.46),(.66,.53),(.54,.61),(.42,.69),(.30,.78),(.19,.86),(.09,.93),(.0,1.))]
    P=[];U=[]; x0,y0_,x1,y1=HT; ux=lambda q:(q-X0)*S0; uy=lambda q:(Y1-q)*S0
    for p,z in rows:
        for i in range(NA+1): P.append(p[i]); w=abs((i/NA*4)%2-1); U.append((ux(x0+.030+(x1-x0-.060)*w),uy(y0_+.004+(y1-y0_-.008)*z)))
    n=NA+1; I=[]
    for a_ in range(len(rows)-1):
        for i in range(NA): a=a_*n+i; b=a+n; I+=[(a,a+1,b),(a+1,b+1,b)]
    P=np.array(P); I=np.array(I); N=np.zeros_like(P); f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]])
    for q in range(3): np.add.at(N,I[:,q],f)
    for a_ in range(len(rows)): t=N[a_*n]+N[a_*n+NA]; N[a_*n]=N[a_*n+NA]=t
    N[(len(rows)-1)*n:]=N[(len(rows)-1)*n:].sum(0); N/=np.maximum(np.linalg.norm(N,axis=1),1e-9)[:,None]
    if N[(len(rows)-3)*n+3,1]<0: N=-N; I=I[:,::-1]
    return P,N,np.array(U)-.5,I
def build(k):
    o=sheet(k); o.look(f'/tmp/spx/ot_{k}.jpg'); H=cv2.resize(o.H,(TW,TH_),interpolation=cv2.INTER_AREA); P,N,V,I=mesh.surf(H,o.alpha); bn=json.load(open(O+'bind_war.json'))['o']; Z=[[],[],[],[]]; AP=[];AN=[];AV=[];AJ=[];AW=[]; n0=0
    nc,lab,st,cen=cv2.connectedComponentsWithStats((o.alpha>.5).astype(np.uint8)); vx=np.clip(np.round(V[I].mean(1)).astype(int),0,[TW-1,TH_-1]); cl=lab[vx[:,1],vx[:,0]]; big=st[:,4]>400; ct=np.stack([cen[cl][:,0]/S0+X0,Y1-cen[cl][:,1]/S0],1); K=big[cl]&(cl>0); I=I[K]; ct=ct[K]
    def add(a,b,vv,T,bones,zone,sd):
        nonlocal n0
        AP.append(a);AN.append(b);AV.append(vv); j=np.zeros((len(a),4),'u1'); w=np.zeros((len(a),4),'u1')
        for i,(bb,ww) in enumerate(bones.items()): j[:,i]=bn.index(('' if bb in('Head','Pelvis','Spine3') else 'R_' if sd==-1 else 'L_')+bb); w[:,i]=round(ww*255)
        w[:,0]+=(255-w.sum(1)).astype('u1'); AJ.append(j);AW.append(w); Z[zone].append(T+n0); n0+=len(a)
    for nm,sel,og,pos,u,v,n,sc,dz,cv,bones,zone,sides,up_ in ([q for q in pieces(k) if q[0]=='badge'] if k=='B' else pieces(k)):
        t=I[sel(ct[:,0],ct[:,1])]; g,inv=np.unique(t,return_inverse=True); p,nn,vv,ix=mesh.simp('ot'+k+nm,P[g],N[g],V[g],inv.reshape(-1,3).astype(np.uint32),TRI[nm]); n=nz(n)
        if v is None: u=nz(u); u=nz(u-n*(u@n)); v=np.cross(n,u); v=v if v[1]>0 else -v
        pos=np.array(pos)+n*up_ if zone==3 else snap(pos,n,.045,EB if nm=='guard' else PB if nm[:3]=='tas' else BD)+n*up_; back=1. if nm=='wing' else .10
        q=(p-np.array([og[0],og[1],0]))*sc; q[:,2]*=dz; bend=-cv*(q[:,0]**2+.45*q[:,1]**2); nq=nn*np.array([1,1,1/dz]); nq[:,0]+=2*cv*q[:,0]; nq[:,1]+=.9*cv*q[:,1]; nq/=np.linalg.norm(nq,axis=1)[:,None]; q2=q.copy(); q2[:,2]+=bend; q3=q*np.array([1,1,-back]); q3[:,2]+=bend; nb=nn*np.array([1,1,-1]); M=np.stack([u,v,n]); A=np.concatenate([q2,q3])@M+pos; B=np.concatenate([nq,nb])@M; T=np.concatenate([ix,ix[:,::-1]+len(p)]); 
        if np.linalg.det(M)<0: T=T[:,::-1]
        for sd in ((1,-1) if sides==1 else (0,) if sides==0 else (1,)):
            a,b=A.copy(),B.copy()
            if sd==-1:
                a[:,0]=-.004-a[:,0]; b[:,0]*=-1
            add(a,b,np.concatenate([vv,vv]),T if sd!=-1 else T[:,::-1],bones,zone,sd)
    bp,bnn,bu,bi=hat(); add(bp,bnn,bu,bi,{'Head':1},3,0)
    P2=np.concatenate(AP); kq=np.abs(P2).max(); n=len(P2); pos=np.zeros((n,4),'<i2'); pos[:,:3]=np.round(P2/kq*32767); nor=np.zeros((n,4),'i1'); nor[:,:3]=np.round(np.concatenate(AN)*127); uv=np.round(np.clip((np.concatenate(AV)+.5)/[TW,TH_],0,1)*65535).astype('<u2'); rg=[];s=0;ix=[]
    for z in Z: a=np.concatenate(z).ravel() if z else np.zeros(0,np.int64); rg.append([s,int(a.size)]); s+=a.size; ix.append(a)
    ok,w=cv2.imencode('.webp',cv2.resize(o.tex,(512,1024),interpolation=cv2.INTER_AREA)[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,90]); it={'pos':pos.tobytes(),'nor':nor.tobytes(),'uv':uv.tobytes(),'idx':np.concatenate(ix).astype('<u2').tobytes(),'J':np.concatenate(AJ).tobytes(),'W':np.concatenate(AW).tobytes(),'webp':w.tobytes(),'man':json.dumps({'n':n,'q':float(kq),'ranges':rg}).encode()}; write_bin(O+'t.bin',it); bin_to_wasm(O+'t.bin',O+f'g_ot{k}.wasm'); os.remove(O+'t.bin'); print('ot'+k,n,'점',s//3,'면',os.path.getsize(O+f'g_ot{k}.wasm')//1024,'K',flush=True)
from relief import TH as TH_
if __name__=='__main__':
    for k in sys.argv[1:] or 'BNRELMS': build(k)
