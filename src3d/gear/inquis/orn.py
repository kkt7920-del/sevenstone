# 이단심판관 전용 보호구: 고딕 어깨 갑옷·가슴 십자·정강이 갑옷·주교관 모양 철가면 투구 → out/g_oq<N|R|E|L|M|S>.wasm
import sys; sys.path.insert(0,'/home/claude/gear3d/sculpt')
from others import *
from guns import pan,glow,cut,M as MT,DKM
import json,os,mesh; sys.path.insert(0,'/home/claude/gear3d/inquis')
from bundle import write_bin,bin_to_wasm,read_wasm
O='/home/claude/gear3d/out/'
PAD=(-.165,.900); SH=(.165,.900); CX=(-.150,.330); CR=(.130,.330); WI=(.285,.330)
LE=lambda c,sd:(lambda X,Y:np.clip(col(*c)*(.72+.42*fbm(*X.shape,40,4,1,sd)+.18*fbm(*X.shape,5,2,1,sd+1))[...,None],0,1))
def studs(o,P,R,z,mat):
    for x,y in P: r,m,d,X,Y=o.poly(circ(x,y,R,40)); e=np.hypot(X-x,Y-y)/R; o.put(r,m,z+R*.8*np.sqrt(np.clip(1-e*e,0,1)),mat(X,Y))
def cryst(o,x,y,a,l,w,z,i,c=(.50,.27,.78)):
    u=np.array([-math.sin(a),math.cos(a)]); v=np.array([math.cos(a),math.sin(a)]); p=np.array([x,y]); P=[p-v*w*.55,p+u*l*.55-v*w,p+u*l,p+u*l*.55+v*w,p+v*w*.55]; r,m,d,X,Y=o.poly(np.array(P)); t=((X-x)*v[0]+(Y-y)*v[1]); f=np.clip(d/(w*.9),0,1); g=.55+.45*(t>0)+.25*fbm(*X.shape,30,2,1,i+7); o.put(r,m,z+.018*f,np.clip(col(*c)*g[...,None]+col(.42,.36,.46)*(smooth(.60,1.,((X-x)*u[0]+(Y-y)*u[1])/l))[...,None],0,1),.35)
HT=(-.310,-.198,-.010,.132)   # 투구 겉면이 놓인 네모: 가로 = 앞 가운데(0)에서 뒤(1)까지, 세로 = 턱(0)에서 꼭대기(1)까지
G_={'N':(1.,.42,.12),'R':(.05,.32,1.),'E':(.70,.16,1.),'L':(1.,.33,.03),'M':(1.,.09,.05),'S':(.04,.92,.48)}
Q_={'N':dict(a=MT((.36,.37,.39)),b=DKM((.20,.13,.085),5),r=MT((.60,.57,.52),7)),'R':dict(a=DKM((.055,.150,.400)),b=MT((.16,.19,.27),5),r=MT((.76,.79,.84),7)),'E':dict(a=DKM((.165,.095,.270)),b=MT((.14,.11,.18),5),r=MT((.60,.52,.72),7)),
    'L':dict(a=DKM((.115,.080,.065)),b=DKM((.36,.07,.035),5),r=G2),'M':dict(a=DKM((.140,.105,.118)),b=DKM((.30,.035,.035),5),r=MT((.46,.36,.37),19)),'S':dict(a=lambda X,Y:np.clip(steel(X,Y,(.84,.86,.86),7,.05),0,1),b=MT((.10,.36,.27),5),r=GD)}
def cross(o,x,y,h,w,t,z0,z1,mat,rim,g=None):
    """끝이 벌어진 십자. y 는 두 팔이 만나는 곳, 아래로 길다"""
    f=t*1.9; P=[(x-t,y+t),(x-f,y+h*.42),(x+f,y+h*.42),(x+t,y+t),(x+w,y+f),(x+w,y-f),(x+t,y-t),(x+f*1.05,y-h*.58),(x-f*1.05,y-h*.58),(x-t,y-t),(x-w,y-f),(x-w,y+f)]
    pan(o,P,z0,z1,mat,.006,rim,.0035)
    if g is not None: q=t*.36; glow(o,[(x-q,y+h*.34),(x+q,y+h*.34),(x+q,y-h*.48),(x-q,y-h*.48)],z1+.001,g); glow(o,[(x-w*.82,y+q),(x+w*.82,y+q),(x+w*.82,y-q),(x-w*.82,y-q)],z1+.001,g)
def sheet(k):
    o=Relief(); T=Q_[k]; g=G_[k]
    # 어깨: 위로 뾰족한 고딕 판 + 아래로 겹친 세 겹
    x,y=PAD
    for i,(w,yt,yb,z) in enumerate(((.112,-.050,-.180,.002),(.116,.0,-.118,.013),(.112,.050,-.055,.024))): pan(o,[(x-w,y+yt),(x+w,y+yt),(x+w*.94,y+yb+.050),(x+w*.45,y+yb+.018),(x,y+yb-.010),(x-w*.45,y+yb+.018),(x-w*.94,y+yb+.050)],z,z+.018,T['a'],.012,T['r'],.0060)
    pan(o,[(x-.120,y+.020),(x-.100,y+.092),(x-.045,y+.118),(x,y+.172),(x+.045,y+.118),(x+.100,y+.092),(x+.120,y+.020),(x+.060,y-.010),(x,y-.030),(x-.060,y-.010)],.036,.062,T['a'],.018,T['r'],.0070)
    cross(o,x,y+.066,.120,.036,.0095,.062,.072,T['r'],None,g)
    for s in (1,-1): studs(o,[(x+.084*s,y+.052),(x+.066*s,y+.020)],.0065,.060,T['r'])
    if k=='E': [cryst(o,x+.040*s,y+.088,-s*(.40+.42*i),.135-.024*i,.0190,.034,i,(.60,.22,.95)) for s in (1,-1) for i in range(3)]
    if k=='L': [horn(o,[(x+.070*s,y+.070),(x+.128*s,y+.096),(x+.140*s,y+.168)],.0230,.0010,.034,T['r'],rib=9) for s in (1,-1)]
    if k=='M': [horn(o,[(x+(.060+.018*i)*s,y+.092-.034*i),(x+(.108+.020*i)*s,y+.118-.040*i),(x+(.128+.018*i)*s,y+.186-.050*i)],.0200,.0010,.032,T['r'],rib=7) for s in (1,-1) for i in range(3)]
    # 정강이: 능선이 선 판 + 무릎 방패
    x,y=SH
    pan(o,[(x-.058,y+.040),(x+.058,y+.040),(x+.050,y-.110),(x+.020,y-.172),(x-.020,y-.172),(x-.050,y-.110)],.003,.024,T['a'],.012,T['r'],.0055); pan(o,[(x-.016,y+.030),(x+.016,y+.030),(x+.010,y-.140),(x,y-.158),(x-.010,y-.140)],.024,.038,T['b'],.007,T['r'],.0035)
    pan(o,[(x-.066,y+.062),(x-.040,y+.108),(x,y+.146),(x+.040,y+.108),(x+.066,y+.062),(x+.044,y+.018),(x,y-.004),(x-.044,y+.018)],.026,.048,T['a'],.016,T['r'],.006); cross(o,x,y+.074,.088,.026,.0068,.048,.056,T['r'],None,g)
    # 가슴 십자 · 투구 이마 십자 · 투구 옆 장식
    x,y=CX; cross(o,x,y+.030,.200,.062,.0150,.004,.026,T['r'],T['b'],g); gem(o,x,y+.030,.0150,.0150,.030,tuple(min(1,c*.5+.5) for c in g),g,1.,T['r'],.004)
    x,y=CR; cross(o,x,y+.020,.170,.044,.0110,.002,.018,T['r'],None,g)
    x,y=WI
    if k=='R': [feather(o,x-.020+.004*i,y-.050,(.10-.24*i),.170-.022*i,.0210,.002+.0014*i,i,tint=0) for i in range(3)]
    elif k=='E': [cryst(o,x-.020,y-.060,(.18-.34*i),.170-.026*i,.0190,.004,i,(.60,.22,.95)) for i in range(3)]
    elif k=='L': horn(o,[(x-.030,y-.060),(x+.040,y-.040),(x+.062,y+.040),(x+.040,y+.120)],.0260,.0010,.010,T['r'],rib=13)
    elif k=='M': horn(o,[(x-.030,y-.060),(x+.056,y-.062),(x+.076,y+.030),(x+.022,y+.110)],.0300,.0010,.010,T['r'],rib=15); horn(o,[(x-.030,y-.080),(x+.030,y-.110),(x+.070,y-.090)],.0160,.0010,.008,T['r'],rib=7)
    elif k=='S': [feather(o,x-.022+.004*i,y-.050,(.06-.22*i),.190-.020*i,.0220,.001+.0014*i,i,tint=.6) for i in range(5)]
    else: studs(o,[(x-.022,y-.052)],.020,.006,T['r'])
    if k!='N': gem(o,x-.022,y-.056,.0180,.0180,.026,tuple(min(1,c*.5+.5) for c in g),g,1.,T['r'],.005)
    # 투구 겉면
    x0,y0,x1,y1=HT; r,m,d,X,Y=o.poly(np.array([(x0,y0),(x1,y0),(x1,y1),(x0,y1)])); u=np.clip((X-x0-.012)/(x1-x0-.024),0,1); v=np.clip((Y-y0-.008)/(y1-y0-.016),0,1); c=T['a'](X,Y); rm=T['r'](X,Y); bk=T['b'](X,Y); gc=np.broadcast_to(col(*g),X.shape+(3,)); blk=np.broadcast_to(col(.018,.016,.02),X.shape+(3,))
    c=np.clip(c*(1.0+.18*np.exp(-(u/.05)**2)-.16*smooth(.0,.12,v)*0)[...,None],0,1)
    ln=lambda a,b,w=.006:smooth(a-w*.5,a+w*.2,b)*smooth(a+w*1.5,a+w*.8,b)
    band=lambda q,a,b,s_=.004:smooth(a,a+s_,q)*smooth(b,b-s_,q)
    vb=.075+.055*np.exp(-(u/.16)**2)*0; c=mixc(c,rm,band(v,-.01,.070)); c=mixc(c,c*.45,band(v,.070,.080))                       # 턱 테두리
    vm=.520-.030*np.cos(u*np.pi); c=mixc(c,rm,smooth(vm-.034,vm-.030,v)*smooth(vm+.030,vm+.026,v)); c=mixc(c,bk,smooth(vm-.022,vm-.018,v)*smooth(vm+.018,vm+.014,v)); c=mixc(c,gc,smooth(vm-.005,vm-.003,v)*smooth(vm+.005,vm+.003,v)*(.9 if k!='N' else 0)); c=mixc(c,c*.4,smooth(vm-.046,vm-.034,v)*smooth(vm-.032,vm-.036,v))      # 이마 띠
    st=smooth(.036,.032,u)*smooth(.070,.075,v)*smooth(vm-.034,vm-.040,v); c=mixc(c,rm,st); 
    st=smooth(.036,.032,np.abs(u-.5))*smooth(vm+.03,vm+.036,v); c=mixc(c,rm,st); st=smooth(.020,.016,u)*smooth(vm+.03,vm+.036,v); c=mixc(c,rm,st*.0)                                  # 관 옆 테두리
    rv=np.abs(np.mod(u*13,1)-.5); c=mixc(c,rm,(smooth(.16,.11,np.hypot(rv*1.6,(v-.110)*22)))); c=mixc(c,c*.35,smooth(.30,.18,np.hypot(rv*1.6,(v-.110)*22))*smooth(.10,.16,np.hypot(rv*1.6,(v-.110)*22))*.7)    # 못
    ve=.345+.020*smooth(.03,.24,u); hs=smooth(ve-.026,ve-.021,v)*smooth(ve+.026,ve+.021,v)*smooth(.250,.242,u)*smooth(.034,.040,u); hr=smooth(ve-.044,ve-.039,v)*smooth(ve+.044,ve+.039,v)*smooth(.272,.264,u); c=mixc(c,rm,hr*(1-hs)); c=mixc(c,blk,hs); ey=smooth(.085,.0,np.hypot((u-.115)*1.0,(v-ve)*1.9))*hs; c=mixc(c,np.clip(gc*1.1+.12*0,0,1),np.clip(ey*1.6,0,1))                                 # 눈 틈과 눈빛
    vs=smooth(.0125,.0095,u)*0; hol=0
    for i in range(3):
        for j in range(4): q=np.hypot((u-(.070+.036*i+.009*(j%2)))*.95,(v-(.145+.036*j))*1.05); c=mixc(c,c*.3,smooth(.0135,.0110,q)); c=mixc(c,blk,smooth(.0100,.0080,q))
    if k in 'RES': w=band(np.abs(u-.27)*1.0+np.abs(v-.75)*.55,.110,.118)*(v>vm+.05); c=mixc(c,gc,w)
    if k=='L': z=scales(X,Y,.0190,up=-1)[0]; w=(v>vm+.034)*(np.abs(u-.5)>.036)*1.; c=mixc(c,np.clip(c*(.55+.9*z)[...,None],0,1),w); c=mixc(c,rm,smooth(.35,.15,z)*w*.55)
    if k=='M': f=fbm(*X.shape,34,4,1,21); w=smooth(.020,.006,np.abs(f-.5))*smooth(.42,.56,fbm(*X.shape,90,2,1,8)); c=mixc(c,gc,w*(1-hs))
    o.put(r,m,np.full_like(d,.02),c,force=True); return o.finish()
nz=lambda v:np.array(v,float)/np.linalg.norm(v)
def frame(n,up): n=nz(n); u=nz(np.cross(up,n)); return u,np.cross(n,u),n
# 투구 모양: 턱에서 이마까지는 둥근 철통, 이마 위는 앞뒤가 뾰족한 주교관
HC=np.array([-.001,0.,-.010]); HRX,HRZ=.094,.104; HY0,HY1,HY2=.158,.332,.482
def helm_pt(t,s):
    """s 0..1: 턱 → 이마(.52) → 꼭대기"""
    c,sn=np.cos(t),np.sin(t); fr=np.clip(c,0,1); y=np.interp(s,[0,.52,1.],[HY0,HY1,HY2])*np.ones_like(t); lo=np.clip(1-s/.16,0,1); y=y-lo*(.022*fr**3)+lo*(.012*np.abs(sn)**2)
    if s<=.52: q=s/.52; rx=HRX*(.93+.10*np.sin(q*np.pi*.62)); rz=HRZ*(.93+.09*np.sin(q*np.pi*.62)); rx=rx*(1+.10*lo**2); rz=rz*(1+.12*lo**2)
    else: q=(s-.52)/.48; rx=HRX*1.022*max(0,1-q**2.1)**.62*(1+.10*np.sin(q*np.pi)); rz=HRZ*1.013*(1-q)**.78*(1-.14*q)
    ridge=1+.085*np.exp(-(t/.20)**2)*(1. if s<.52 else max(0,1-(s-.52)/.10))
    return np.stack([HC[0]+sn*rx*ridge,y,HC[2]+c*rz*ridge],-1)
def pieces(k):
    f=helm_pt(np.array([0.]),.735)[0]; n0=helm_pt(np.array([0.]),.70)[0]; n1=helm_pt(np.array([0.]),.78)[0]; up=nz(n1-n0); nn=nz(np.cross(np.array([1.,0,0]),up)); nn=nn if nn[2]>0 else -nn; sd=helm_pt(np.array([1.50]),.545)[0]
    return [('pad',lambda x,y:(x<0)&(y>.62),(PAD[0],PAD[1]+.010),(.128,.100,-.006),*frame((.74,.67,.06),(-.42,.9,0)),.62,1.05,2.6,{'Shoulder':.6,'Collar':.4},0,1,.004),
     ('shin',lambda x,y:(x>=0)&(y>.62),SH,(.083,-.350,.030),*frame((.10,.12,1),(0,1,0)),.42,1.1,5.0,{'Knee':1},2,1,.002),
     ('chest',lambda x,y:(x<0)&(y>.17)&(y<=.62),(CX[0],CX[1]),(.000,.045,.070),*frame((0,.10,1),(0,1,0)),.46,1.0,.8,{'Spine3':1},0,0,.002),
     ('crest',lambda x,y:(x>=.05)&(x<.205)&(y>.17)&(y<=.62),CR,tuple(f),*(np.array([1.,0,0]),up,nn),.52,1.0,1.2,{'Head':1},3,0,.000),
     ('side',lambda x,y:(x>=.205)&(y>.17)&(y<=.62),(WI[0]-.022,WI[1]-.056),tuple(sd),np.array([.10,.22,-1.]),None,np.array([1.,.06,.05]),.70,.55,0,{'Head':1},3,1,.003)]
TRI={'pad':1300,'shin':620,'chest':360,'crest':260,'side':460}
D=read_wasm(O+'g_iqb.wasm'); DM=json.loads(D['man']); BP=np.frombuffer(D['pos'],'<i2').reshape(-1,4)[:,:3]/32767*DM['q']; BI=np.frombuffer(D['idx'],'<u2'); BD=BP[np.unique(BI[:DM['ranges'][3][0]])]
BT=BP[np.unique(BI[DM['ranges'][2][0]:sum(DM['ranges'][2])])]
def snap(pos,n,r,pts):
    d=pts-np.array(pos); h=d@n; lat=np.linalg.norm(d-h[:,None]*n,axis=1); k=(lat<r)&(np.abs(h)<.09); return np.array(pos)+n*(np.percentile(h[k],88) if k.sum()>4 else 0)
def hat():
    NA=72; th=np.linspace(-math.pi,math.pi,NA+1); S_=[0,.03,.07,.12,.18,.25,.32,.39,.46,.52,.56,.61,.66,.72,.78,.84,.89,.93,.965,.99,1.]; P=[];U=[]; x0,y0_,x1,y1=HT; ux=lambda q:(q-X0)*S0; uy=lambda q:(Y1-q)*S0
    def put(p,s,inner=0):
        for i in range(NA+1): P.append(p[i]); w=abs(th[i])/math.pi; U.append((ux(x0+.012+(x1-x0-.024)*w),uy(y0_+.008+(y1-y0_-.016)*(s if not inner else .010))))
    for s in S_: put(helm_pt(th,s),s)
    n=NA+1; I=[]
    for a_ in range(len(S_)-1):
        for i in range(NA): a=a_*n+i; b=a+n; I+=[(a,a+1,b),(a+1,b+1,b)]
    # 턱 아래 안쪽
    m=len(P); q=helm_pt(th,0.); c=np.array([HC[0],0,HC[2]]); z=q.copy(); z[:,[0,2]]=c[[0,2]]+(q[:,[0,2]]-c[[0,2]])*.86; z[:,1]+=.004; put(z,0,1); z2=z.copy(); z2[:,1]+=.07; put(z2,0,1)
    for a0,b0 in ((0,m),(m,m+n)):
        for i in range(NA): a=a0+i; b=b0+i; I+=[(a,b,a+1),(a+1,b,b+1)]
    P=np.array(P); I=np.array(I); N=np.zeros_like(P); f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]])
    for q in range(3): np.add.at(N,I[:,q],f)
    for a_ in range(len(P)//n): t=N[a_*n]+N[a_*n+NA]; N[a_*n]=N[a_*n+NA]=t
    N/=np.maximum(np.linalg.norm(N,axis=1),1e-9)[:,None]; mid=6*n+NA//2
    if N[mid,2]<0: N=-N; I=I[:,::-1]
    return P,N,np.array(U)-.5,I
def build(k):
    o=sheet(k); o.look(f'/tmp/iqx/oq_{k}.jpg'); H=cv2.resize(o.H,(TW,TH_),interpolation=cv2.INTER_AREA); P,N,V,I=mesh.surf(H,o.alpha); bn=json.load(open(O+'bind_war.json'))['o']; Z=[[],[],[],[]]; AP=[];AN=[];AV=[];AJ=[];AW=[]; n0=0
    nc,lab,st,cen=cv2.connectedComponentsWithStats((o.alpha>.5).astype(np.uint8)); vx=np.clip(np.round(V[I].mean(1)).astype(int),0,[TW-1,TH_-1]); cl=lab[vx[:,1],vx[:,0]]; big=st[:,4]>2600; ct=np.stack([cen[cl][:,0]/S0+X0,Y1-cen[cl][:,1]/S0],1); K=big[cl]&(cl>0); I=I[K]; ct=ct[K]
    def add(a,b,vv,T,bones,zone,sd):
        nonlocal n0
        AP.append(a);AN.append(b);AV.append(vv); j=np.zeros((len(a),4),'u1'); w=np.zeros((len(a),4),'u1')
        for i,(bb,ww) in enumerate(bones.items()): j[:,i]=bn.index(('' if bb in('Head','Pelvis','Spine3') else 'R_' if sd==-1 else 'L_')+bb); w[:,i]=round(ww*255)
        w[:,0]+=(255-w.sum(1)).astype('u1'); AJ.append(j);AW.append(w); Z[zone].append(T+n0); n0+=len(a)
    for nm,sel,og,pos,u,v,n,sc,dz,cv,bones,zone,sides,up_ in pieces(k):
        t=I[sel(ct[:,0],ct[:,1])]; g,inv=np.unique(t,return_inverse=True); p,nn,vv,ix=mesh.simp('oq'+k+nm,P[g],N[g],V[g],inv.reshape(-1,3).astype(np.uint32),TRI[nm]); n=nz(n)
        if v is None: u=nz(u); u=nz(u-n*(u@n)); v=np.cross(n,u); v=v if v[1]>0 else -v
        pos=np.array(pos)+n*up_ if zone==3 else snap(pos,n,.030 if nm=='shin' else .045,BT if nm=='shin' else BD)+n*up_; back=1. if nm=='wing' else .10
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
    ok,w=cv2.imencode('.webp',cv2.resize(o.tex,(512,1024),interpolation=cv2.INTER_AREA)[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,90]); it={'pos':pos.tobytes(),'nor':nor.tobytes(),'uv':uv.tobytes(),'idx':np.concatenate(ix).astype('<u2').tobytes(),'J':np.concatenate(AJ).tobytes(),'W':np.concatenate(AW).tobytes(),'webp':w.tobytes(),'man':json.dumps({'n':n,'q':float(kq),'ranges':rg}).encode()}; write_bin(O+'t.bin',it); bin_to_wasm(O+'t.bin',O+f'g_oq{k}.wasm'); os.remove(O+'t.bin'); print('oq'+k,n,'점',s//3,'면',os.path.getsize(O+f'g_oq{k}.wasm')//1024,'K',flush=True)
from relief import TH as TH_
if __name__=='__main__':
    for k in sys.argv[1:] or 'NRELMS': build(k)
