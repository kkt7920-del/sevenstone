# 격투가 권갑 두 짝(g_kg? 오른손 · g_kf? 왼손)과 도복에 어울리는 작은 장식(g_ow?: 띠 매듭 보석 · 손목 염주 · 정강이 매듭 · 머리띠)
import sys,json,io,os,math,numpy as np,cv2
from PIL import Image
sys.path.insert(0,'/home/claude/deploy3'); from bundle import read_wasm,write_bin,bin_to_wasm
O='/home/claude/gear3d/out/'; D=read_wasm(O+'g_fit.wasm'); DM=json.loads(D['man']); BP=np.frombuffer(D['pos'],'<i2').reshape(-1,4)[:,:3]/32767*DM['q']; BN=np.frombuffer(D['nor'],'i1').reshape(-1,4)[:,:3]/127.; BI=np.frombuffer(D['idx'],'<u2').reshape(-1,3); BJ=np.frombuffer(D['J'],'u1').reshape(-1,4); BW=np.frombuffer(D['W'],'u1').reshape(-1,4); BB=json.load(open(O+'bind_war.json')); BO=BB['o']; JP=lambda n:np.linalg.inv(np.array(BB['b'][n]).reshape(4,4).T)[:3,3]
RG=DM['ranges']; zv=[np.unique(BI.ravel()[a:a+n]) for a,n in RG]
C=lambda *c:np.array(c,float); nz=lambda v:np.asarray(v,float)/max(np.linalg.norm(v),1e-9)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
TS=512; CELL=64
class MB:
    def __init__(s): s.P=[];s.N=[];s.U=[];s.F=[];s.J=[];s.W=[];s.Z=[];s.n=0; s.T=np.zeros((TS,TS,3)); s.cells={}
    def cell(s,name,fn,w=1,h=1):   # 재질 칸
        if name in s.cells: return s.cells[name]
        used=getattr(s,'occ',np.zeros((8,8),bool)); s.occ=used
        for r in range(9-h):
            for c in range(9-w):
                if not used[r:r+h,c:c+w].any(): used[r:r+h,c:c+w]=True; y,x=np.mgrid[0:h*CELL,0:w*CELL]; s.T[r*CELL:(r+h)*CELL,c*CELL:(c+w)*CELL]=np.clip(fn((x+.5)/(w*CELL),(y+.5)/(h*CELL)),0,1); s.cells[name]=(c*CELL,r*CELL,w*CELL,h*CELL); return s.cells[name]
        raise Exception('칸 부족 '+name)
    def add(s,P,F,cell,uv,zone=0,bone=None,flat=False,two=False):
        P=np.asarray(P,float); F=np.asarray(F,int); uv=np.clip(np.asarray(uv,float),.03,.97)
        if flat: P=P[F].reshape(-1,3); uv=uv[F].reshape(-1,2); F=np.arange(len(P)).reshape(-1,3)
        N=np.zeros_like(P); f=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); [np.add.at(N,F[:,q],f) for q in range(3)]
        key={}   # 같은 자리 점은 법선을 함께
        if not flat:
            r=np.round(P*2e4).astype(int); _,iv=np.unique(r,axis=0,return_inverse=True); iv=iv.ravel(); A=np.zeros((iv.max()+1,3)); np.add.at(A,iv,N); N=A[iv]
        N/=np.maximum(np.linalg.norm(N,axis=1),1e-12)[:,None]; c=s.cells[cell]; U=np.stack([(c[0]+uv[:,0]*c[2])/TS,(c[1]+uv[:,1]*c[3])/TS],1)
        if two: n=len(P); P=np.r_[P,P-N*1e-4]; U=np.r_[U,U]; F=np.r_[F,F[:,::-1]+n]; N=np.r_[N,-N]
        j=np.zeros((len(P),4),'u1'); w=np.zeros((len(P),4),'u1'); w[:,0]=255
        if bone=='near':
            v=zv[zone]; from scipy.spatial import cKDTree; _,i=cKDTree(BP[v]).query(P.mean(0)); j[:]=BJ[v[i]]; w[:]=BW[v[i]]
        elif bone: j[:,0]=BO.index(bone)
        s.P.append(P);s.N.append(N);s.U.append(U);s.F.append(F+s.n);s.J.append(j);s.W.append(w);s.Z+= [zone]*len(F); s.n+=len(P)
    # ---- 모양
    def tube(s,path,rad,cell,seg=8,flatk=1.,up=(0,0,1),**k):   # 길을 따라가는 뿔·발톱·깃 (rad: 자리마다 굵기)
        path=np.asarray(path,float); n=len(path); P=[];U=[]; up=np.asarray(up,float)
        for i in range(n):
            t=nz(path[min(n-1,i+1)]-path[max(0,i-1)]); a=nz(np.cross(up,t)); b=np.cross(t,a)
            for q in range(seg+1): an=2*np.pi*q/seg; P.append(path[i]+(a*np.cos(an)+b*np.sin(an)*flatk)*rad[i]); U.append((q/seg,i/(n-1)))
        F=[]
        for i in range(n-1):
            for q in range(seg): a=i*(seg+1)+q; b=a+seg+1; F+=[(a,a+1,b),(a+1,b+1,b)]
        s.add(P,F,cell,U,**k)
    def gem(s,c,ax,ay,az,cell,**k):   # 깎은 보석. ax,ay = 옆 방향(크기 포함) az = 솟는 방향
        c,ax,ay,az=[np.asarray(v,float) for v in (c,ax,ay,az)]; P=[c+az];U=[(.5,.1)]; m=8
        for r,h in ((.62,.72),(1.,.25),(1.,0)):
            for q in range(m): a=2*np.pi*(q+.5)/m; P.append(c+ax*r*np.cos(a)+ay*r*np.sin(a)+az*h); U.append((.5+.45*np.cos(a)*r,.5+.45*np.sin(a)*r))
        F=[(0,1+q,1+(q+1)%m) for q in range(m)]
        for r in range(2):
            for q in range(m): a=1+r*m+q; b=1+r*m+(q+1)%m; F+=[(a,a+m,b),(b,a+m,b+m)]
        F=np.array(F); 
        if np.linalg.det(np.stack([ax,ay,az]))<0: F=F[:,::-1]
        s.add(P,F,cell,U,flat=True,**k)
    def ball(s,c,r,cell,m=8,h=5,**k):
        P=[];U=[]
        for i in range(h+1):
            for q in range(m+1): a=2*np.pi*q/m; b=np.pi*i/h; P.append(c+np.array([np.sin(b)*np.cos(a),np.cos(b),np.sin(b)*np.sin(a)])*r); U.append((q/m,i/h))
        F=[]
        for i in range(h):
            for q in range(m): a=i*(m+1)+q; b=a+m+1; F+=[(a,a+1,b),(a+1,b+1,b)]
        s.add(P,F,cell,U,**k)
    def slab(s,out,place,h,bev,cell,**k):   # 판: out = 테두리(2D), place(x,y,z)->자리, 가운데가 솟는다
        out=np.asarray(out,float); c=out.mean(0); n=len(out); P=[];U=[]; R=[(1.,-.0018),(1.,h*.55),(1-bev,h),(.55,h*1.22),(.0,h*1.34)]
        e=np.abs(out-c).max(0)
        for r,z in R:
            for p in out: q=c+(p-c)*r; P.append(place(q[0],q[1],z)); U.append((.5+.48*(q[0]-c[0])/e[0],.5+.48*(q[1]-c[1])/e[1]))
        F=[]
        for i in range(len(R)-1):
            for q in range(n): a=i*n+q; b=i*n+(q+1)%n; F+=[(a,b,a+n),(b,b+n,a+n)]
        P=np.array(P); F=np.array(F); t=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]).sum(0); u=np.array(place(c[0],c[1],h*2))-np.array(place(c[0],c[1],0))
        if t@u<0: F=F[:,::-1]
        s.add(P,F,cell,U,**k)
    def save(s,name,skinned):
        P=np.concatenate(s.P); N=np.concatenate(s.N); U=np.concatenate(s.U); F=np.concatenate(s.F); Z=np.array(s.Z); n=len(P); kq=float(np.abs(P).max()); pos=np.zeros((n,4),'<i2'); pos[:,:3]=np.round(P/kq*32767); nor=np.zeros((n,4),'i1'); nor[:,:3]=np.round(N*127); uv=np.round(np.clip(U,0,1)*65535).astype('<u2'); rg=[];ix=[];o=0
        for z in (range(4) if skinned else (0,)): f=F[Z==z] if skinned else F; rg.append([o,int(f.size)]); o+=f.size; ix.append(f)
        b=io.BytesIO(); Image.fromarray((np.clip(s.T,0,1)*255).astype(np.uint8)).save(b,'WEBP',quality=92); it={'pos':pos.tobytes(),'nor':nor.tobytes(),'uv':uv.tobytes(),'idx':np.concatenate(ix).astype('<u2').tobytes()}
        if skinned: it['J']=np.concatenate(s.J).tobytes(); it['W']=np.concatenate(s.W).tobytes()
        it['webp']=b.getvalue(); it['man']=json.dumps({'n':n,'q':kq,'ranges':rg}).encode(); write_bin(O+'t.bin',it); bin_to_wasm(O+'t.bin',O+f'g_{name}.wasm'); os.remove(O+'t.bin'); print(name,n,'점',len(F),'면',os.path.getsize(O+f'g_{name}.wasm')//1024,'K')
# ---- 재질
_r=np.random.default_rng(5); NO=cv2.GaussianBlur(_r.random((512,512)).astype(np.float32),(0,0),1.1); NO=(NO-NO.min())/(NO.max()-NO.min()); NB=cv2.GaussianBlur(_r.random((512,512)).astype(np.float32),(0,0),9); NB=(NB-NB.min())/(NB.max()-NB.min()); ns=lambda B,x:B[:x.shape[0],:x.shape[1]]
def metal(c,rim=None): return lambda u,v:np.clip((C(*c)*(.62+.50*sm(1.1,.0,np.hypot(u-.4,v-.35))+.22*(ns(NO,u)-.5)+.18*(ns(NB,u)-.5))[...,None])+(C(.55,.52,.46)*(sm(.030,.0,np.minimum(np.minimum(u,1-u),np.minimum(v,1-v))-.03)*.5)[...,None] if rim is None else np.asarray(rim)*sm(.09,.05,np.minimum(np.minimum(u,1-u),np.minimum(v,1-v)))[...,None]*.9),0,1)
def leather(c): return lambda u,v:np.clip(C(*c)*(.72+.34*ns(NB,u)+.34*(ns(NO,u)-.5))[...,None],0,1)
def wrapm(c,d): return lambda u,v:np.clip(np.where((np.mod(v*9+u*1.3,1)<.12)[...,None],C(*d),C(*c))*(.76+.30*np.sin(np.mod(v*9+u*1.3,1)*np.pi)+.2*(ns(NO,u)-.5))[...,None],0,1)
def gemm(c): return lambda u,v:np.clip(C(*c)*(.55+.75*sm(.9,.1,np.hypot(u-.36,v-.30)))[...,None]+C(1,1,1)*(sm(.17,.05,np.hypot(u-.34,v-.28))*.75)[...,None],0,1)
def feath(a,b): return lambda u,v:np.clip((C(*a)*(1-v[...,None])+C(*b)*v[...,None])*(.80+.16*np.sin(v*60+np.abs(u-.5)*30)+.2*(np.abs(u-.5)<.06))[...,None],0,1)
def clothm(c,l): return lambda u,v:np.clip(np.where(((np.abs(v-.14)<.035)|(np.abs(v-.86)<.035))[...,None],C(*l),C(*c))*(.80+.18*np.sin(v*np.pi)+.16*(ns(NO,u)-.5)+.10*np.sin(u*70+v*6))[...,None],0,1)
Q=dict(N=dict(le=(.27,.17,.10),me=(.50,.50,.52),ac=(.40,.31,.20),gm=(.45,.20,.12),cl=(.075,.070,.075),li=(.45,.42,.36),bd=(.30,.17,.09)),
       R=dict(le=(.06,.12,.30),me=(.70,.77,.86),ac=(.40,.56,.78),gm=(.14,.58,1.),cl=(.05,.15,.42),li=(.78,.85,.95),bd=(.12,.34,.80)),
       E=dict(le=(.13,.07,.20),me=(.34,.26,.44),ac=(.62,.52,.76),gm=(.70,.24,1.),cl=(.21,.085,.36),li=(.74,.50,.95),bd=(.50,.18,.80)),
       L=dict(le=(.26,.045,.030),me=(.80,.55,.18),ac=(.93,.70,.28),gm=(1.,.30,.05),cl=(.44,.045,.035),li=(.92,.66,.24),bd=(.78,.50,.14)),
       M=dict(le=(.065,.050,.055),me=(.16,.13,.145),ac=(.40,.045,.035),gm=(1.,.16,.05),cl=(.065,.050,.056),li=(.72,.06,.04),bd=(.42,.03,.03)),
       S=dict(le=(.60,.62,.58),me=(.86,.87,.84),ac=(.80,.60,.22),gm=(.06,.86,.58),cl=(.78,.82,.79),li=(.78,.58,.20),bd=(.05,.62,.44)))
def cells(m,k):
    q=Q[k]; m.cell('le',leather(q['le']),2,2); m.cell('me',metal(q['me'],C(*q['ac'])),2,2); m.cell('ac',metal(q['ac'])); m.cell('gm',gemm(q['gm'])); m.cell('dk',metal([c*.45 for c in q['me']])); m.cell('wr',wrapm(q['cl'],[c*.55 for c in q['cl']]),2,2); m.cell('cl',clothm(q['cl'],q['li']),4,1); m.cell('bd',gemm(q['bd']))
    m.cell('fe',feath((.92,.95,1.) if k=='R' else (1.,1.,.97),(.35,.55,.92) if k=='R' else (.70,.92,.84))); m.cell('cw',feath((1.,.95,.82) if k=='L' else (.55,.10,.06),(.62,.42,.16) if k=='L' else (.09,.05,.055))); m.cell('cr',gemm((.66,.28,.98)))
# ---- 권갑: 주먹 겉면을 떠서 씌운다
def fist(sd):
    s=sd; j=JP(s+'_Wrist'); G=np.vstack([np.array(DM['grip'][s]).reshape(3,4),[0,0,0,1]]); Gi=np.linalg.inv(G); q=(np.c_[BP-j,np.ones(len(BP))]@Gi.T)[:,:3]; n=BN@Gi[:3,:3].T; w=(BW/255.*(BJ==BO.index(s+'_Wrist'))).sum(1); F=BI[(w[BI]>.55).all(1)]; g,iv=np.unique(F,return_inverse=True); return q[g],n[g],iv.reshape(-1,3)
def gaunt(k,sd):
    m=MB(); cells(m,k); b=-1. if sd=='R' else 1.   # b = 손등 쪽 (Z)
    P,N,F=fist(sd); r=np.round(P*2e4).astype(int); _,iv=np.unique(r,axis=0,return_inverse=True); iv=iv.ravel(); A=np.zeros((iv.max()+1,3)); np.add.at(A,iv,N); N=A[iv]; N/=np.maximum(np.linalg.norm(N,axis=1),1e-9)[:,None]
    x0,x1=P[:,0].min(),P[:,0].max(); y0,y1=P[:,1].min(),P[:,1].max(); zb=np.percentile(P[:,2]*b,96); cy=(y0+y1)/2; cz=(P[:,2].min()+P[:,2].max())/2
    S=P+N*.0030; an=np.arctan2(S[:,2]-cz,S[:,1]-cy)/(2*np.pi)+.5; m.add(S,F,'wr' if k in 'N' else 'le',np.stack([np.abs(an*2-1),(S[:,0]-x0)/(x1-x0)],1))
    top=lambda x,y:(lambda d,kk:np.percentile(P[kk,2]*b,90) if kk.sum()>2 else zb)(0,np.hypot(P[:,0]-x,P[:,1]-y)<.012)
    ZT={}
    def T(x,y):
        q=(round(x/.004),round(y/.004)); 
        if q not in ZT: ZT[q]=top(x,y)
        return ZT[q]
    zc=T(.006,cy); bend=9.
    def back(x,y,z): return np.array([x,y,b*(zc-bend*((y-cy)**2)-3.5*max(0,x-.012)**1.0*0-6*(max(0,x-.02))**2+.0030+z)])
    # 손목 고리
    rw=np.array([[np.hypot(P[kk,1]-cy,P[kk,2]-cz).max() if (kk:=(np.abs(np.angle(np.exp(1j*(np.arctan2(P[:,2]-cz,P[:,1]-cy)-a))))<.35)&(P[:,0]<x0+.016)).sum()>1 else .024] for a in np.linspace(0,2*np.pi,24,endpoint=False)])[:,0]; rw=np.convolve(np.r_[rw[-2:],rw,rw[:2]],np.ones(5)/5,'valid')
    pr=[(-.004,.0030),(-.005,.0062),(.0,.0076),(.010,.0070),(.013,.0040)]; Pp=[];Uu=[]
    for dx,dr in pr:
        for q in range(25): a=2*np.pi*(q%24)/24; R_=rw[q%24]+dr; Pp.append((x0+dx+.002,cy+R_*np.cos(a),cz+R_*np.sin(a))); Uu.append((q/24*4%1 if 0 else abs(((q/24*3)%1)*2-1),(dx+.005)/.018))
    Fr=[]
    for i in range(len(pr)-1):
        for q in range(24): a=i*25+q; c=a+25; Fr+=[(a,c,a+1),(a+1,c,c+1)]
    m.add(Pp,Fr,'ac' if k!='M' else 'me',Uu)
    kx=x1; ky=np.linspace(cy-.026,cy+.024,4); fz=lambda y:np.median(P[(np.abs(P[:,1]-y)<.008)&(P[:,0]>x1-.012)][:,2]) if ((np.abs(P[:,1]-y)<.008)&(P[:,0]>x1-.012)).any() else cz; fx=lambda y:P[np.abs(P[:,1]-y)<.008][:,0].max()
    # 손등 판
    w_=.026; L=[(-.016,-.020),(.006,-.029),(.026,-.027),(.034,-.016),(.036,.0),(.034,.016),(.026,.027),(.006,.029),(-.016,.020),(-.022,.0)]
    if k in 'M': L=[(-.026,.0),(-.012,-.018),(.004,-.030),(.022,-.024),(.040,-.026),(.034,-.010),(.040,.0),(.034,.010),(.040,.026),(.022,.024),(.004,.030),(-.012,.018)]
    if k in 'RS': L=[(-.026,.0),(-.012,-.022),(.012,-.030),(.030,-.022),(.038,.0),(.030,.022),(.012,.030),(-.012,.022)]
    if k=='N': L=[(x*.80+.004,y*.80) for x,y in L]
    m.slab([(x,cy+y) for x,y in L],back,.0046 if k!='N' else .0030,.16,'me')
    if k!='N': m.slab([(x*.62+.004,cy+y*.58) for x,y in L],lambda x,y,z:back(x,y,z+.0048),.0032,.2,'ac')
    if k!='N': m.gem(back(.006,cy,.0088),(.0098,0,0),(0,.0098,0),(0,0,b*.0066),'gm')
    else: [m.ball(back(x,cy+y,.0040),.0030,'ac',6,4) for x,y in ((-.008,-.012),(-.008,.012),(.024,-.014),(.024,.014))]
    # 주먹 앞 징·발톱
    for i,y in enumerate(ky):
        x,z=fx(y)+.002,fz(y)
        if k=='N': m.tube([(x-.002,y,z),(x+.003,y,z),(x+.007,y,z),(x+.0085,y,z)],[.0072,.0066,.0040,.0004],'me',8)
        elif k=='R': m.tube([(x-.002,y,z),(x+.004,y,z),(x+.012,y,z+b*.001),(x+.019,y,z+b*.002)],[.0076,.0070,.0042,.0003],'me',6)
        elif k=='E':
            for u,l,rr in ((0,.021,.0062),(.004,.013,.0042)): m.tube([(x-.004,y+u,z),(x+l*.62,y+u*1.6,z+b*.001),(x+l,y+u*1.9,z+b*.002)],[rr*.8,rr,.0002],'cr',6,flat=True)
            m.tube([(x-.003,y,z),(x+.003,y,z),(x+.005,y,z)],[.0078,.0074,.0050],'me',8)
        elif k=='L':
            m.tube([(x-.003,y,z),(x+.003,y,z),(x+.006,y,z)],[.0082,.0078,.0052],'me',8); t=np.linspace(0,1,9); m.tube([(x+.030*u,y,z+b*(.008*np.sin(u*2.2)-.016*u*u)) for u in t],[.0062*(1-u)**.75+.0002 for u in t],'cw',8,.85,up=(0,1,0))
        elif k=='M':
            m.tube([(x-.003,y,z),(x+.003,y,z),(x+.0055,y,z)],[.0088,.0084,.0060],'me',8); m.tube([(x+.002,y,z),(x+.009,y,z),(x+.018,y,z)],[.0070,.0052,.0003],'cw',6)
        else: m.tube([(x-.002,y,z),(x+.004,y,z),(x+.010,y,z),(x+.020,y,z)],[.0076,.0070,.0050,.0003],'ac',8)
    # 등급 장식: 손목 쪽으로 눕는 깃·수정·뿔 (손처럼 벌어지지 않게 짧고 납작하게)
    if k in 'RS':
        for i in range(4 if k=='R' else 5):
            u=(i-(1.5 if k=='R' else 2))*(.34 if k=='R' else .27); l=.050-.0035*abs(u)*4; t=np.linspace(0,1,7); m.tube([back(-.012-l*v*np.cos(u*.9),cy+(.011*u/.3)+l*v*np.sin(u*.9),.0052+.004*np.sin(v*2.4)+.0012*(i%2)) for v in t],[.0052*np.sin(np.pi*min(.98,.18+v*.82))**.7+.0003 for v in t],'fe',6,.28,up=(0,0,1))
    if k=='E': [m.tube([back(-.010,cy+s*.014,.003),back(-.026,cy+s*(.018+.003*j),.010+.004*j),back(-.040+.006*j,cy+s*(.021+.005*j),.013+.005*j)],[.0048,.0052,.0002],'cr',6,flat=True) for s in (1,-1) for j in (0,1)]
    if k=='L': [m.tube([back(.026-.017*j,cy+s*.0265,.0055),back(.020-.017*j,cy+s*.015,.0092),back(.018-.017*j,cy+s*.011,.0090)],[.0026,.0022,.0004],'dk',5) for s in (1,-1) for j in range(3)]
    if k=='M': [m.tube([back(-.012,cy+s*.017,.004),back(-.026,cy+s*.022,.012),back(-.036,cy+s*.021,.022)],[.0060,.0042,.0003],'cw',7) for s in (1,-1)]
    m.save(('kg' if sd=='R' else 'kf')+k,False); return m
# ---- 도복 장식
HV=BP[zv[3]]
def hr(a,y,dy=.007,pc=97):
    d=np.abs(np.angle(np.exp(1j*(np.arctan2(HV[:,0]+.004,HV[:,2]-.008)-a)))); k=(d<.16)&(np.abs(HV[:,1]-y)<dy); return np.percentile(np.hypot(HV[k,0]+.004,HV[k,2]-.008),pc) if k.sum()>2 else np.nan
def headband(m,k):
    n=48; A=np.linspace(0,2*np.pi,n,endpoint=False); ys=np.array([.2430,.2460,.2610,.2765,.2810]); TL=lambda a:-.023*(1-np.cos(a))/2; R=np.zeros((5,n))   # TL: 뒤통수로 갈수록 낮아지는 띠
    for i,y in enumerate(ys):
        r=np.array([hr(a,y+TL(a)+(.004 if i==4 else 0),.006,55 if i==4 else 90) for a in A]); ix=np.where(~np.isnan(r))[0]; r=np.interp(np.arange(n),ix,r[ix],period=n); r=np.minimum(r,np.median(r)*1.32); r=r if i==4 else np.maximum(r,np.maximum(np.roll(r,1),np.roll(r,-1))-.002); r=np.convolve(np.r_[r[-2:],r,r[:2]],np.ones(5)/5,'valid'); R[i]=r+[.0016,.0034,.0042,.0030,.0004][i]
    pt=lambda i,q:np.array([-.004+R[i,q%n]*np.sin(A[q%n]),ys[i]+TL(A[q%n]),.008+R[i,q%n]*np.cos(A[q%n])]); P=[pt(i,q) for i in range(5) for q in range(n+1)]; U=[(abs(((q/n*4)%1)*2-1),1-i/4) for i in range(5) for q in range(n+1)]; F=[]
    for i in range(4):
        for q in range(n): a=i*(n+1)+q; b=a+n+1; F+=[(a,a+1,b),(a+1,b+1,b)]
    m.add(P,F,'cl',U,zone=3,bone='Head',two=True)
    # 앞 장식판
    zf=lambda x,y:(lambda a:.008+np.interp(a%(2*np.pi),np.r_[A,2*np.pi],np.r_[R[2],R[2][0]])*np.cos(a))(math.atan2(x,.075)); fr=lambda x,y,z:np.array([-.004+x*(1+z*3),.260+y,zf(x,y)+z])
    SH=dict(R=[(0,.021),(.012,.013),(.034,.014),(.024,.000),(.014,-.008),(0,-.017)],E=[(0,.024),(.010,.012),(.022,.010),(.018,-.004),(.008,-.012),(0,-.019)],L=[(0,.018),(.014,.017),(.030,.021),(.028,.002),(.018,-.010),(0,-.018)],M=[(0,.016),(.012,.013),(.034,.022),(.026,.002),(.016,-.010),(0,-.020)],S=[(0,.024),(.012,.014),(.032,.017),(.026,.001),(.014,-.009),(0,-.018)])
    if k in SH:
        L=SH[k]; out=L+[(-x,y) for x,y in L[::-1] if x]; m.slab(out,fr,.0042,.16,'me',zone=3,bone='Head'); m.slab([(x*.55,y*.60) for x,y in out],lambda x,y,z:fr(x,y,z+.0042),.0026,.2,'ac',zone=3,bone='Head'); m.gem(fr(0,0,.0078),(.0068,0,0),(0,.0086,0),(0,0,.0056),'gm',zone=3,bone='Head')
    if k=='E': [m.tube([fr(s*.010,.010,.004),fr(s*.014,.024,.007),fr(s*.018,.036,.005)],[.0036,.0040,.0002],'cr',6,zone=3,bone='Head',flat=True) for s in (1,-1)]; m.tube([fr(0,.014,.004),fr(0,.032,.008),fr(0,.048,.005)],[.0044,.0050,.0002],'cr',6,zone=3,bone='Head',flat=True)
    if k=='M': [m.tube([fr(s*.026,.014,.003),fr(s*.034,.030,.010),fr(s*.034,.048,.010),fr(s*.029,.062,.002)],[.0062,.0052,.0034,.0003],'cw',8,zone=3,bone='Head') for s in (1,-1)]
    if k=='L': [m.tube([fr(s*.018*(1-.2*j),-.004+.010*j,.0044),fr(s*.010,.000+.010*j,.0064)],[.0018,.0003],'dk',5,zone=3,bone='Head') for s in (1,-1) for j in range(3)]
    # 뒤 매듭과 두 끈
    zb=.008-np.max(R[2][n//2-2:n//2+3]); m.ball(np.array([-.004,.232,zb-.004]),.0092,'cl',8,6,zone=3,bone='Head')
    for s,l,tw in ((1,.100,.0),(-1,.080,.6)):
        t=np.linspace(0,1,12); P=[];U=[]
        for i,u in enumerate(t):
            c=np.array([-.004+s*(.006+.030*u+.005*np.sin(u*6+tw)),.231-l*u,zb-.006-.020*np.sin(u*2.2)-.004*np.sin(u*8+tw)]); w=.0070+.0030*u; d=nz(np.array([1.,.25*s,.35*np.sin(u*4+tw)]))
            for e in (-1,1): P.append(c+d*w*e); U.append(((u*2)%1 if 0 else abs(((u*1.5)%1)*2-1),.5+.47*e))
        F=[]
        for i in range(11): a=i*2; F+=[(a,a+1,a+2),(a+1,a+3,a+2)]
        m.add(P,F,'cl',U,zone=3,bone='Head',two=True)
def orn(k):
    m=MB(); cells(m,k); headband(m,k)
    if k!='N':
        # 띠 매듭의 보석
        v=BP[zv[0]]; kk=(np.hypot(v[:,0]-.006,v[:,1]+.037)<.012)&(v[:,2]>0); z=np.percentile(v[kk,2],92); fr=lambda x,y,z_:np.array([.005+x,-.0365+y,z+z_]); m.slab([(.0135*np.cos(a),.0135*np.sin(a)) for a in np.linspace(0,2*np.pi,12,endpoint=False)],fr,.0040,.18,'me',zone=0,bone='near'); m.gem(fr(0,0,.0052),(.0078,0,0),(0,.0078,0),(0,0,.0056),'gm',zone=0,bone='near')
        # 손목 염주 · 정강이 매듭
        for s in 'RL':
            e,w=JP(s+'_Elbow'),JP(s+'_Wrist'); ax=nz(w-e); c=w-ax*.026; g=zv[1]; q=BP[g]-c; h=q@ax; lat=q-h[:,None]*ax; kk=(np.abs(h)<.008); u=nz(np.cross(ax,[0,0,1])); vv=np.cross(ax,u); cc=lat[kk].mean(0); aa=np.arctan2((lat[kk]-cc)@vv,(lat[kk]-cc)@u); rr=np.linalg.norm(lat[kk]-cc,axis=1); n=16
            for i in range(n):
                a=2*np.pi*i/n; d=np.abs(np.angle(np.exp(1j*(aa-a)))); r=np.percentile(rr[d<.4],90) if (d<.4).sum()>1 else np.median(rr); m.ball(c+cc+(u*np.cos(a)+vv*np.sin(a))*(r+.0022),.0062 if i else .0088,'bd' if i else 'ac',7,5,zone=1,bone=s+'_Elbow')
            kn,ak=JP(s+'_Knee'),JP(s+'_Ankle'); y=-.372; g=zv[2] if (np.abs(BP[zv[2]][:,1]-y)<.01).sum()>20 else np.arange(len(BP)); q=BP[g]; sx=np.sign(kn[0]); kk=(np.abs(q[:,1]-y)<.008)&(np.sign(q[:,0])==sx); c=np.array([q[kk,0].mean(),y,q[kk,2].mean()]); aa=np.arctan2(q[kk,0]-c[0],q[kk,2]-c[2]); rr=np.hypot(q[kk,0]-c[0],q[kk,2]-c[2]); n=28; P=[];U=[]; ys=[-.007,-.0055,0,.0055,.007]; dr=[.0008,.0030,.0036,.0030,.0008]
            RR=[np.percentile(rr[np.abs(np.angle(np.exp(1j*(aa-a))))<.35],92) if (np.abs(np.angle(np.exp(1j*(aa-a))))<.35).sum()>1 else np.median(rr) for a in np.linspace(0,2*np.pi,n,endpoint=False)]
            for i in range(5):
                for j in range(n+1): a=2*np.pi*(j%n)/n; r=RR[j%n]+dr[i]; P.append((c[0]+r*np.sin(a),y+ys[i],c[2]+r*np.cos(a))); U.append((abs(((j/n*3)%1)*2-1),1-i/4))
            F=[]
            for i in range(4):
                for j in range(n): a=i*(n+1)+j; b=a+n+1; F+=[(a,a+1,b),(a+1,b+1,b)]
            m.add(P,F,'cl',U,zone=2,bone=s+'_Knee'); m.gem((c[0],y,c[2]+RR[0]+.0034),(.0062,0,0),(0,.0078,0),(0,0,.0048),'gm',zone=2,bone=s+'_Knee')
    m.save('ow'+k,True)
if __name__=='__main__':
    for k in sys.argv[1:] or 'NRELMS': gaunt(k,'R'); gaunt(k,'L'); orn(k)
