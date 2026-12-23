# 도적 전용 보호구: 겹친 가죽 어깨판·정강이 보호대·두건 (B = 늘 쓰는 보랏빛 두건, 보호구 없음) → out/g_ov<N|R|E|L|M|S>.wasm
import sys; sys.path.insert(0,'/home/claude/gear3d/sculpt')
from others import *
from guns import pan,glow,cut,M as MT,DKM
import json,os,mesh; sys.path.insert(0,'/home/claude/gear3d/rogue'); import hoodshape as HS; from holy import fleur
from bundle import write_bin,bin_to_wasm,read_wasm
O='/home/claude/gear3d/out/'
PAD=(-.165,.900); SH=(.165,.900); CX=(-.150,.330); CR=(.130,.330); WI=(.285,.330)
LE=lambda c,sd:(lambda X,Y:np.clip(col(*c)*(.72+.42*fbm(*X.shape,40,4,1,sd)+.18*fbm(*X.shape,5,2,1,sd+1))[...,None],0,1))
def studs(o,P,R,z,mat):
    for x,y in P: r,m,d,X,Y=o.poly(circ(x,y,R,40)); e=np.hypot(X-x,Y-y)/R; o.put(r,m,z+R*.8*np.sqrt(np.clip(1-e*e,0,1)),mat(X,Y))
def cryst(o,x,y,a,l,w,z,i,c=(.50,.27,.78)):
    u=np.array([-math.sin(a),math.cos(a)]); v=np.array([math.cos(a),math.sin(a)]); p=np.array([x,y]); P=[p-v*w*.55,p+u*l*.55-v*w,p+u*l,p+u*l*.55+v*w,p+v*w*.55]; r,m,d,X,Y=o.poly(np.array(P)); t=((X-x)*v[0]+(Y-y)*v[1]); f=np.clip(d/(w*.9),0,1); g=.55+.45*(t>0)+.25*fbm(*X.shape,30,2,1,i+7); o.put(r,m,z+.018*f,np.clip(col(*c)*g[...,None]+col(.42,.36,.46)*(smooth(.60,1.,((X-x)*u[0]+(Y-y)*u[1])/l))[...,None],0,1),.35)
HT=(-.310,-.198,-.010,.132)   # 투구 겉면이 놓인 네모: 가로 = 앞 가운데(0)에서 뒤(1)까지, 세로 = 턱(0)에서 꼭대기(1)까지
G_={'B':(.62,.34,.95),'N':(.10,.70,.75),'R':(.05,.32,1.),'E':(.72,.18,1.),'L':(1.,.33,.03),'M':(1.,.09,.05),'S':(.04,.92,.48)}
Q_={'B':dict(a=DKM((.10,.10,.12)),b=DKM((.20,.13,.09),5),r=MT((.45,.44,.46),7),h=(.235,.085,.330)),'N':dict(a=DKM((.105,.130,.150)),b=DKM((.24,.16,.10),5),r=MT((.50,.50,.52),7),h=(.070,.110,.130)),'R':dict(a=DKM((.060,.170,.430)),b=MT((.62,.66,.72),5),r=MT((.80,.83,.88),7),h=(.050,.140,.380)),'E':dict(a=DKM((.190,.105,.310)),b=MT((.14,.11,.18),5),r=MT((.66,.57,.80),7),h=(.230,.090,.380)),
    'L':dict(a=MT((.60,.40,.15),5),b=DKM((.36,.05,.030),5),r=G2,h=(.420,.050,.026)),'M':dict(a=DKM((.140,.105,.118)),b=DKM((.34,.030,.030),5),r=MT((.46,.36,.37),19),h=(.125,.085,.100)),'S':dict(a=lambda X,Y:np.clip(steel(X,Y,(.86,.88,.87),7,.05),0,1),b=MT((.10,.40,.30),5),r=GD,h=(.050,.340,.260))}
def cross(o,x,y,h,w,t,z0,z1,mat,rim,g=None):
    """끝이 벌어진 십자. y 는 두 팔이 만나는 곳, 아래로 길다"""
    f=t*1.9; P=[(x-t,y+t),(x-f,y+h*.42),(x+f,y+h*.42),(x+t,y+t),(x+w,y+f),(x+w,y-f),(x+t,y-t),(x+f*1.05,y-h*.58),(x-f*1.05,y-h*.58),(x-t,y-t),(x-w,y-f),(x-w,y+f)]
    pan(o,P,z0,z1,mat,.006,rim,.0035)
    if g is not None: q=t*.36; glow(o,[(x-q,y+h*.34),(x+q,y+h*.34),(x+q,y-h*.48),(x-q,y-h*.48)],z1+.001,g); glow(o,[(x-w*.82,y+q),(x+w*.82,y+q),(x+w*.82,y-q),(x-w*.82,y-q)],z1+.001,g)
def knives(o,x,y,s,z,mat,g):
    for a in (.62,-.62):
        ca,sa=math.cos(a),math.sin(a); f=lambda u,v:(x+u*ca-v*sa,y+u*sa+v*ca); pan(o,[f(0,s),f(s*.17,s*.55),f(s*.13,-s*.25),f(-s*.13,-s*.25),f(-s*.17,s*.55)],z,z+.010,mat,.007); pan(o,[f(-s*.36,-s*.25),f(s*.36,-s*.25),f(s*.30,-s*.38),f(-s*.30,-s*.38)],z+.002,z+.014,mat,.004); pan(o,[f(-s*.10,-s*.38),f(s*.10,-s*.38),f(s*.10,-s*.90),f(-s*.10,-s*.90)],z,z+.011,mat,.004)
    if g is not None: gem(o,x,y,s*.20,s*.20,z+.016,tuple(min(1,c*.5+.5) for c in g),g,1.,mat,.003)
def sheet(k):
    o=Relief(); T=Q_[k]; g=G_[k]
    x,y=PAD
    for i,(w,yt,yb,z) in enumerate(((.098,-.056,-.150,.002),(.106,-.016,-.106,.011),(.112,.028,-.060,.020))): pan(o,[(x-w,y+yt),(x+w,y+yt),(x+w*.90,y+yb+.030,1),(x,y+yb-.006,1),(x-w*.90,y+yb+.030,1)],z,z+.016,T['a'],.012,T['r'],.0060)
    pan(o,[(x-.118,y+.006),(x-.108,y+.074,1),(x-.060,y+.118,1),(x,y+.130,1),(x+.060,y+.118,1),(x+.108,y+.074,1),(x+.118,y+.006),(x+.066,y-.026,1),(x,y-.038,1),(x-.066,y-.026,1)],.030,.054,T['a'],.020,T['r'],.0075)
    knives(o,x,y+.044,.060,.052,T['r'],None if k in 'BN' else g); studs(o,[(x+.094*s,y+.030) for s in(1,-1)],.0070,.052,T['r'])
    if k in 'ELMS': pan(o,[(x-.112,y+.050),(x-.098,y+.108,1),(x-.050,y+.150,1),(x,y+.160,1),(x+.050,y+.150,1),(x+.098,y+.108,1),(x+.112,y+.050),(x+.088,y+.086,1),(x,y+.128,1),(x-.088,y+.086,1)],.044,.062,T['b'],.010,T['r'],.0060)
    x,y=SH
    pan(o,[(x-.058,y+.040),(x+.058,y+.040),(x+.050,y-.110),(x+.020,y-.172),(x-.020,y-.172),(x-.050,y-.110)],.003,.024,T['a'],.012,T['r'],.0055); pan(o,[(x-.016,y+.030),(x+.016,y+.030),(x+.010,y-.140),(x,y-.158),(x-.010,y-.140)],.024,.038,T['b'],.007,T['r'],.0035)
    pan(o,[(x-.066,y+.062),(x-.044,y+.112,1),(x,y+.134,1),(x+.044,y+.112,1),(x+.066,y+.062),(x+.044,y+.014),(x,y-.004),(x-.044,y+.014)],.026,.048,T['a'],.016,T['r'],.006); gem(o,x,y+.066,.0170,.0230,.052,tuple(min(1,c*.5+.5) for c in g),g,.4 if k in 'BN' else 1.,T['r'],.006)
    x,y=CX; gem(o,x,y+.030,.0400,.0400,.030,tuple(min(1,c*.5+.5) for c in g),g,1.,T['r'],.008)
    x,y=CR; pan(o,[(x-.072,y+.036),(x,y+.012),(x+.072,y+.036),(x+.050,y-.010),(x,y-.052),(x-.050,y-.010)],.003,.020,T['a'],.008,T['r'],.0055); gem(o,x,y-.012,.0150,.0190,.026,tuple(min(1,c*.5+.5) for c in g),g,1.,T['r'],.005)
    x,y=WI
    if k=='R': [feather(o,x-.020+.004*i,y-.050,(.10-.24*i),.170-.022*i,.0210,.002+.0014*i,i,tint=0) for i in range(3)]
    elif k=='E': [cryst(o,x-.020,y-.060,(.18-.34*i),.170-.026*i,.0190,.004,i,(.60,.22,.95)) for i in range(3)]
    elif k=='L': horn(o,[(x-.030,y-.060),(x+.040,y-.040),(x+.062,y+.040),(x+.040,y+.120)],.0260,.0010,.010,T['r'],rib=13)
    elif k=='M': horn(o,[(x-.030,y-.060),(x+.056,y-.062),(x+.076,y+.030),(x+.022,y+.110)],.0300,.0010,.010,T['r'],rib=15); horn(o,[(x-.030,y-.080),(x+.030,y-.110),(x+.070,y-.090)],.0160,.0010,.008,T['r'],rib=7)
    elif k=='S': [feather(o,x-.022+.004*i,y-.050,(.06-.22*i),.190-.020*i,.0220,.001+.0014*i,i,tint=.6) for i in range(5)]
    else: studs(o,[(x-.022,y-.052)],.020,.006,T['r'])
    if k not in 'BN': gem(o,x-.022,y-.056,.0180,.0180,.026,tuple(min(1,c*.5+.5) for c in g),g,1.,T['r'],.005)
    # 투구 겉면
    x0,y0,x1,y1=HT; r,m,d,X,Y=o.poly(np.array([(x0,y0),(x1,y0),(x1,y1),(x0,y1)])); u=np.clip((X-x0-.012)/(x1-x0-.024),0,1); v=np.clip((Y-y0-.008)/(y1-y0-.016),0,1); c=T['a'](X,Y); rm=T['r'](X,Y); bk=T['b'](X,Y); gc=np.broadcast_to(col(*g),X.shape+(3,)); yy=HS.YB+(HS.YT-HS.YB)*v; tt=u*np.pi
    ins=yy>HS.edge(tt); px=abs(X[0,1]-X[0,0])/(x1-x0-.024)*np.pi*.075; de=cv2.distanceTransform(np.pad(ins,1).astype(np.uint8),cv2.DIST_L2,5)[1:-1,1:-1]*px; de=np.where(u<.02,np.maximum(0,yy-HS.edge(tt)),de)
    band=lambda q,a,b,s_=.0009:smooth(a,a+s_,q)*smooth(b,b-s_,q); H_=col(*T['h']); wv=.92+.10*np.sin(X*5200)*np.sin(Y*5200); f1=fbm(*X.shape,150,4,2.4,11); f2=fbm(*X.shape,46,3,1.8,5); fo=.5+.5*np.sin(tt*7+yy*52+f1*5); c=np.clip(H_*(wv*(.60+.42*fo+.42*(f2-.3)))[...,None],0,1)
    c=mixc(c,c*.45,np.exp(-((np.minimum(tt,np.pi-tt)*.075-.0030)/.0012)**2)*(yy>.27)*.9)                                     # 가운데 박음질
    if k=='R': q=(np.abs(np.mod(tt*.075/.020,1)-.5)+np.abs(np.mod(yy/.024,1)-.5)); c=mixc(c,rm*.8,smooth(.13,.10,q)*.55)
    if k=='E': ck=smooth(.030,.010,np.abs(fbm(*X.shape,60,3,1,33)-.5)); c=mixc(c,gc*.8,ck*.35)
    if k=='L': z=scales(X,Y,.0170,up=-1)[0]; c=np.clip(c*(.60+.70*z)[...,None],0,1)
    if k=='M': f=fbm(*X.shape,34,4,1,21); c=mixc(c,gc,smooth(.020,.006,np.abs(f-.5))*smooth(.42,.56,fbm(*X.shape,90,2,1,8)))
    if k=='S': q=np.hypot(np.mod(tt*.075,.017)-.0085,np.mod(yy,.017)-.0085); c=mixc(c,rm,smooth(.0021,.0014,q)*.8)
    if k=='B': c=mixc(c,c*1.45,band(de,.0,.0075)); c=mixc(c,c*.45,band(de,.0072,.0092)); sq=np.abs(np.mod((tt*.075+yy)/.0055,1)-.5); c=mixc(c,np.clip(H_*2.1,0,1),band(de,.0100,.0112)*(sq<.28))
    else: c=mixc(c,rm if k!='N' else bk,band(de,-.002,.0085)); c=mixc(c,c*.42,band(de,.0082,.0100)); 
    if k not in 'BN': c=mixc(c,gc,band(de,.0112,.0128)*.9)
    o.put(r,m,np.full_like(d,.02),c,force=True); return o.finish()
nz=lambda v:np.array(v,float)/np.linalg.norm(v)
def frame(n,up): n=nz(n); u=nz(np.cross(up,n)); return u,np.cross(n,u),n
def pieces(k):
    f=HS.pt(np.array([0.]),HS.BROW+.017)[0]; n0=HS.pt(np.array([0.]),HS.BROW+.010)[0]; n1=HS.pt(np.array([0.]),HS.BROW+.026)[0]; up=nz(n1-n0); nn=nz(np.cross(np.array([1.,0,0]),up)); nn=nn if nn[2]>0 else -nn; sd=HS.pt(np.array([1.22]),.292)[0]
    return [('pad',lambda x,y:(x<0)&(y>.62),(PAD[0],PAD[1]+.010),(.118,.100,-.008),*frame((.74,.67,.06),(-.42,.9,0)),.47,1.05,3.2,{'Shoulder':.6,'Collar':.4},0,1,.003),
     ('shin',lambda x,y:(x>=0)&(y>.62),SH,(.080,-.352,.030),*frame((.10,.12,1),(0,1,0)),.40,1.1,6.0,{'Knee':1},2,1,.002),
     ('crest',lambda x,y:(x>=.05)&(x<.205)&(y>.17)&(y<=.62),CR,tuple(f),*(np.array([1.,0,0]),up,nn),.34,1.0,6.0,{'Head':1},3,0,.001),
     ('side',lambda x,y:(x>=.205)&(y>.17)&(y<=.62),(WI[0]-.022,WI[1]-.056),tuple(sd),np.array([.10,.22,-1.]),None,np.array([1.,.06,.05]),.36,.55,0,{'Head':1},3,1,.001)]
TRI={'pad':1300,'shin':620,'chest':360,'crest':260,'side':460}
D=read_wasm(O+'g_rog.wasm'); DM=json.loads(D['man']); BP=np.frombuffer(D['pos'],'<i2').reshape(-1,4)[:,:3]/32767*DM['q']; BI=np.frombuffer(D['idx'],'<u2'); BD=BP[np.unique(BI[:DM['ranges'][3][0]])]
BT=BP[np.unique(BI[DM['ranges'][2][0]:sum(DM['ranges'][2])])]
def snap(pos,n,r,pts):
    d=pts-np.array(pos); h=d@n; lat=np.linalg.norm(d-h[:,None]*n,axis=1); k=(lat<r)&(np.abs(h)<.09); return np.array(pos)+n*(np.percentile(h[k],88) if k.sum()>4 else 0)
def hat(k):
    a=np.unique(np.r_[np.linspace(0,.50,11),np.linspace(.50,1.10,24),np.linspace(1.10,math.pi,27)]); th=np.r_[-a[::-1],a[1:]]; NA=len(th)-1; n=NA+1; P=[];U=[]; x0,y0_,x1,y1=HT; ux=lambda q:(q-X0)*S0; uy=lambda q:(Y1-q)*S0; E_=HS.edge(np.abs(th)); L_=np.r_[0,.02,.05,.09,.15,.22,.30,.38,.46,.54,.62,.70,.77,.83,.88,.92,.955,.98,1.]
    def put(p,y,ve=None):
        for i in range(n): P.append(p[i]); U.append((ux(x0+.012+(x1-x0-.024)*abs(th[i])/math.pi),uy(y0_+.008+(y1-y0_-.016)*((y[i]-HS.YB)/(HS.YT-HS.YB)))))
    for s in L_: y=E_+(HS.YT-E_)*s; put(HS.pt(th,y),y)
    I=[]
    for a_ in range(len(L_)-1):
        for i in range(NA): a=a_*n+i; b=a+n; I+=[(a,a+1,b),(a+1,b+1,b)]
    c=np.array([HS.C[0],0,HS.C[1]]); m0=len(P)
    for j,(sc,dy) in enumerate(((1.,0.),(.93,.0),(.90,.012))):   # 테 두께와 안쪽
        q=HS.pt(th,E_); q[:,[0,2]]=c[[0,2]]+(q[:,[0,2]]-c[[0,2]])*sc; q[:,1]+=dy; put(q,E_+.003)
    I=np.array(I); J=[]
    for a0 in (m0,m0+n):
        for i in range(NA): a=a0+i; b=a+n; J+=[(a,b,a+1),(a+1,b,b+1)]
    P=np.array(P); J=np.array(J)
    if k=='없음':
        R=36; Q=8; ce=np.array([HS.C[0],.334,HS.C[1]-.094]); b0=len(P); r_=np.linspace(0,2*np.pi,R+1); q_=np.linspace(0,2*np.pi,Q+1); G=np.array([[ce+np.array([np.sin(a)*(.080+.0040*np.cos(b)),np.cos(a)*(.080+.0040*np.cos(b)),.0034*np.sin(b)]) for b in q_] for a in r_]).reshape(-1,3); H_=[]
        for i in range(R):
            for j in range(Q): a=b0+i*(Q+1)+j; b=a+Q+1; H_+=[(a,a+1,b),(a+1,b+1,b)]
        P=np.concatenate([P,G]); yb_=(HS.BROW+.0245+.0137); U+=[(ux(WI[0]-.022+.004*np.cos(j)),uy(WI[1]-.056+.004*np.sin(j))) for i in range(R+1) for j in range(Q+1)]; J=np.concatenate([J,np.array(H_)])
    F_=np.concatenate([I,J]); N=np.zeros_like(P); f=np.cross(P[F_[:,1]]-P[F_[:,0]],P[F_[:,2]]-P[F_[:,0]])
    for q in range(3): np.add.at(N,F_[:,q],f)
    for a_ in range(len(L_)+3): t=N[a_*n]+N[a_*n+NA]; N[a_*n]=N[a_*n+NA]=t
    N/=np.maximum(np.linalg.norm(N,axis=1),1e-9)[:,None]
    if N[8*n+NA//2,2]<0: N=-N; F_=F_[:,::-1]
    return P,N,np.array(U)-.5,F_
def build(k):
    o=sheet(k); o.look(f'/tmp/rgx/ov_{k}.jpg'); H=cv2.resize(o.H,(TW,TH_),interpolation=cv2.INTER_AREA); P,N,V,I=mesh.surf(H,o.alpha); bn=json.load(open(O+'bind_war.json'))['o']; Z=[[],[],[],[]]; AP=[];AN=[];AV=[];AJ=[];AW=[]; n0=0
    nc,lab,st,cen=cv2.connectedComponentsWithStats((o.alpha>.5).astype(np.uint8)); vx=np.clip(np.round(V[I].mean(1)).astype(int),0,[TW-1,TH_-1]); cl=lab[vx[:,1],vx[:,0]]; big=st[:,4]>2600; ct=np.stack([cen[cl][:,0]/S0+X0,Y1-cen[cl][:,1]/S0],1); K=big[cl]&(cl>0); I=I[K]; ct=ct[K]
    def add(a,b,vv,T,bones,zone,sd):
        nonlocal n0
        AP.append(a);AN.append(b);AV.append(vv); j=np.zeros((len(a),4),'u1'); w=np.zeros((len(a),4),'u1')
        for i,(bb,ww) in enumerate(bones.items()): j[:,i]=bn.index(('' if bb in('Head','Pelvis','Spine3') else 'R_' if sd==-1 else 'L_')+bb); w[:,i]=round(ww*255)
        w[:,0]+=(255-w.sum(1)).astype('u1'); AJ.append(j);AW.append(w); Z[zone].append(T+n0); n0+=len(a)
    for nm,sel,og,pos,u,v,n,sc,dz,cv,bones,zone,sides,up_ in pieces(k):
        if k=='B' or (k=='N' and nm in('crest','side')) or (nm=='side' and k in 'RSLM'): continue
        t=I[sel(ct[:,0],ct[:,1])]; g,inv=np.unique(t,return_inverse=True); p,nn,vv,ix=mesh.simp('ov'+k+nm,P[g],N[g],V[g],inv.reshape(-1,3).astype(np.uint32),TRI[nm]); n=nz(n)
        if v is None: u=nz(u); u=nz(u-n*(u@n)); v=np.cross(n,u); v=v if v[1]>0 else -v
        pos=np.array(pos)+n*up_ if zone==3 else snap(pos,n,.030 if nm=='shin' else .045,BT if nm=='shin' else BD)+n*up_; back=1. if nm=='wing' else .10
        q=(p-np.array([og[0],og[1],0]))*sc; q[:,2]*=dz; bend=-cv*(q[:,0]**2+.45*q[:,1]**2); nq=nn*np.array([1,1,1/dz]); nq[:,0]+=2*cv*q[:,0]; nq[:,1]+=.9*cv*q[:,1]; nq/=np.linalg.norm(nq,axis=1)[:,None]; q2=q.copy(); q2[:,2]+=bend; q3=q*np.array([1,1,-back]); q3[:,2]+=bend; nb=nn*np.array([1,1,-1]); M=np.stack([u,v,n]); A=np.concatenate([q2,q3])@M+pos; B=np.concatenate([nq,nb])@M; T=np.concatenate([ix,ix[:,::-1]+len(p)]); 
        if np.linalg.det(M)<0: T=T[:,::-1]
        for sd in ((1,-1) if sides==1 else (0,) if sides==0 else (1,)):
            a,b=A.copy(),B.copy()
            if sd==-1:
                a[:,0]=(-.008 if zone==3 else -.004)-a[:,0]; b[:,0]*=-1
            add(a,b,np.concatenate([vv,vv]),T if sd!=-1 else T[:,::-1],bones,zone,sd)
    bp,bnn,bu,bi=hat(k); add(bp,bnn,bu,bi,{'Head':1},3,0)
    if k!='B':   # 입가리개도 두건과 같은 천으로 (몸의 입가리개 위에 얇게 덧댄다)
        fc=BI[DM['ranges'][3][0]:sum(DM['ranges'][3])].reshape(-1,3); UB=np.frombuffer(D['uv'],'<u2').reshape(-1,2)/65535; NB=np.frombuffer(D['nor'],'i1').reshape(-1,4)[:,:3]/127; from PIL import Image as Im; import io as io_; TX=cv2.cvtColor(np.array(Im.open(io_.BytesIO(D['webp'])).convert('RGB')).astype(np.float32)/255,cv2.COLOR_RGB2HSV); SZ=TX.shape[0]; c3=TX[np.clip((UB[fc].mean(1)[:,1]*SZ).astype(int),0,SZ-1),np.clip((UB[fc].mean(1)[:,0]*SZ).astype(int),0,SZ-1)]; cc=BP[fc].mean(1); sel=(c3[:,0]>240)&(c3[:,0]<312)&(c3[:,1]>.22)&(cc[:,1]<.250)&(cc[:,2]>-.01); g_,iv=np.unique(fc[sel],return_inverse=True); q=BP[g_]+NB[g_]*.0011; x0,y0_,x1,y1=HT; tt=2.05+(q[:,0]+.004)*9; yy=np.clip(q[:,1]+.030,.17,.29); uv=np.stack([((x0+.012+(x1-x0-.024)*tt/np.pi)-X0)*S0,(Y1-(y0_+.008+(y1-y0_-.016)*(yy-HS.YB)/(HS.YT-HS.YB)))*S0],1)-.5; add(q,NB[g_],uv,iv.reshape(-1,3),{'Head':1},3,0); print('입가리개 면',int(sel.sum()))
    P2=np.concatenate(AP); kq=np.abs(P2).max(); n=len(P2); pos=np.zeros((n,4),'<i2'); pos[:,:3]=np.round(P2/kq*32767); nor=np.zeros((n,4),'i1'); nor[:,:3]=np.round(np.concatenate(AN)*127); uv=np.round(np.clip((np.concatenate(AV)+.5)/[TW,TH_],0,1)*65535).astype('<u2'); rg=[];s=0;ix=[]
    for z in Z: a=np.concatenate(z).ravel() if z else np.zeros(0,np.int64); rg.append([s,int(a.size)]); s+=a.size; ix.append(a)
    ok,w=cv2.imencode('.webp',cv2.resize(o.tex,(512,1024),interpolation=cv2.INTER_AREA)[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,90]); it={'pos':pos.tobytes(),'nor':nor.tobytes(),'uv':uv.tobytes(),'idx':np.concatenate(ix).astype('<u2').tobytes(),'J':np.concatenate(AJ).tobytes(),'W':np.concatenate(AW).tobytes(),'webp':w.tobytes(),'man':json.dumps({'n':n,'q':float(kq),'ranges':rg}).encode()}; write_bin(O+'t.bin',it); bin_to_wasm(O+'t.bin',O+f'g_ov{k}.wasm'); os.remove(O+'t.bin'); print('ov'+k,n,'점',s//3,'면',os.path.getsize(O+f'g_ov{k}.wasm')//1024,'K',flush=True)
from relief import TH as TH_
if __name__=='__main__':
    for k in sys.argv[1:] or 'BNRELMS': build(k)
