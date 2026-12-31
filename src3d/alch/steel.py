# 연금술사 강철·어둠 그림: 게임이 가진 3D 모양을 강철/어둠 재질로 다시 그린다 (크레딧 0) → fx/al_{steel,fist,blade,saw,hand}.webp
import sys,os; sys.path[:0]=['/home/claude/evenstone/src3d/gear/cls','/home/claude/gear3d/cls/face','/home/claude/gear3d/cls/head','/home/claude/gear3d','/home/claude/alch']; from cv import *; import cv2; from ultra import fbm,vn,ss,mix; from twist import IX,JP
OUT='/home/claude/alch/fx/'; SS=2
def nrm(v): return v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-9)
def env(r,n):   # 하늘은 밝고 지평선에 어두운 띠, 땅은 따뜻한 갈색
    y=r[:,1]; sky=np.clip(.30+.75*ss(y,-.05,.75),0,1); band=np.exp(-((y+.02)/.16)**2); L=nrm(np.array([-.55,.75,.45])); s=np.clip(r@L,0,1); sd=ss(-r[:,0]*.8+r[:,2]*.25,-.35,.75); k=(.16+.60*sky+.52*sd)*(1-.42*band)+1.5*s**24+.5*s**5; c=np.stack([k*.90,k*.97,k*1.08],1); g=ss(-y,.05,.7)[:,None]; return c*(1-g)+np.array([.30,.24,.19])*g*(.6+.6*np.abs(n[:,1:2]))
def rend(P,N,F,W,H,sc,cx,cy,mat,pitch=.5236,uv=None):
    cp,sp=np.cos(pitch),np.sin(pitch); R=np.array([[1,0,0],[0,cp,-sp],[0,sp,cp]]); Q=P@R.T; w,h=W*SS,H*SS; p=np.stack([Q[:,0]*sc*SS+cx*SS,cy*SS-Q[:,1]*sc*SS,Q[:,2]],1); idx,bc,z=fast(p,F,w,h); m=idx>=0; f=F[idx[m]]; b=bc[m][...,None]; n=nrm((N[f]*b).sum(1)); X=(P[f]*b).sum(1); v=R.T@np.array([0,0,1.]); fl=(n@v)<0; n[fl]=-n[fl]; r=2*(n@v)[:,None]*n-v; c=mat(X,n,r,v,(f,b)); im=np.zeros((h,w,4),np.float32); im[m,:3]=np.clip(c,0,1); im[m,3]=1; im[...,:3]*=im[...,3:]
    o=im.reshape(H,SS,W,SS,4).mean((1,3)); o[...,:3]/=np.maximum(o[...,3:],1e-4); return (np.clip(o,0,1)*255).astype(np.uint8)
def steel(rough=.10,dark=1.):
    def m(X,n,r,v,_):
        k=fbm(X*np.array([18,2.2,18]),3); n2=nrm(n+rough*(np.stack([vn(X*40),vn(X*40+9),vn(X*40+17)],1)-.5)); r2=2*(n2@v)[:,None]*n2-v; c=env(r2,n2)*(.80+.42*(k-.5))[:,None]*dark; d=ss(fbm(X*9,4),.62,.76)*.22; c=mix(c,[.24,.19,.15],d); fr=(1-np.clip(n@v,0,1))**3; return np.clip(c+fr[:,None]*np.array([.30,.33,.40]),0,1)**(1/1.12)
    return m
def darkm(X,n,r,v,_):
    q=X*15; g=1-np.abs(fbm(q+fbm(X*8,3)[:,None]*2.4,4)-.5)*2; a=ss(g,.955,.995); s=fbm(X*50,3); L=np.clip(n@nrm(np.array([-.55,.75,.45])),0,1); fr=(1-np.clip(n@v,0,1))**2.2; c=np.stack([.035+.06*s+.05*L,.028+.04*s+.035*L,.055+.09*s+.08*L],1); c=c+fr[:,None]*np.array([.42,.20,.80])*.75; return mix(c,[.74,.44,1.],a*.95)
def flat(V,F): P=V[F].reshape(-1,3); fn=nrm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])); return P,np.repeat(fn,3,0),np.arange(len(P)).reshape(-1,3)
def spike(base,tip,r,rs,sides=5):   # 날이 선 강철 가시
    d=tip-base; L=np.linalg.norm(d); u=d/L; a=nrm(np.cross(u,[.3,.1,1.])); b=np.cross(u,a); V=[];F=[]; ph=rs.rand()*6; K=[(0,1.),(.18,.94),(.62,.52),(1.,0.)]
    for t,w in K:
        for i in range(sides): an=ph+2*np.pi*i/sides; rr=r*w*(1+.25*((i%2)*2-1)*(t<1)); V.append(base+d*t+a*np.cos(an)*rr+b*np.sin(an)*rr*.72)
    for k in range(3):
        for i in range(sides): p,q=k*sides+i,k*sides+(i+1)%sides; F+=[[p,q,p+sides],[q,q+sides,p+sides]]
    return np.array(V),np.array(F)
def join(L): V=[];F=[];n=0
def join(L):
    V=[];F=[];n=0
    for v,f in L: V.append(v); F.append(f+n); n+=len(v)
    return np.concatenate(V),np.concatenate(F)
def save(k,S,cols):
    while len(S)%cols: S.append(S[0]*0)
    im=np.vstack([np.hstack(S[i:i+cols]) for i in range(0,len(S),cols)]); Image.fromarray(im,'RGBA').save(OUT+f'al_{k}.webp',quality=90,method=6); print(k,im.shape,os.path.getsize(OUT+f'al_{k}.webp')//1024,'K')
def steels():   # 땅에서 솟는 강철 창 무리 6가지 (칸 300×440, 발 자리 .5,.89)
    S=[]
    for i in range(6):
        rs=np.random.RandomState(20+i); L=[]; H=rs.uniform(3.0,3.5); L.append(spike(np.array([0,-.3,0]),np.array([rs.uniform(-.25,.25),H,rs.uniform(-.1,.2)]),.25,rs))
        for j in range(6): an=j/6*6.283+rs.uniform(-.3,.3); r=rs.uniform(.30,.52); h=rs.uniform(.8,2.0); L.append(spike(np.array([np.cos(an)*r,-.3,np.sin(an)*r*.8]),np.array([np.cos(an)*(r+h*.34),h,np.sin(an)*(r+h*.30)*.8]),rs.uniform(.10,.155),rs))
        P,N,F=flat(*join(L)); N=nrm(N+.22*nrm(P*np.array([1,0,1]))); S.append(rend(P,N,F,300,440,118,150,392,lambda *q: np.clip(steel(.05)(*q)*1.42-.05,0,1)))
        a=S[-1]; yy=np.arange(440)[:,None]; a[...,3]=(a[...,3]*np.clip((404-yy)/10,0,1)).astype(np.uint8)
    save('steel',S,6)
def limb(side,body='alcu',claw=True,cut=.045):   # 주먹과 팔뚝을 떼어 앞(+z)을 보게 눕힌다
    b=B(body); J=np.frombuffer(b.it['J'],np.uint8).reshape(-1,4); W=np.frombuffer(b.it['W'],np.uint8).reshape(-1,4)/255.; w=np.array(JP[side+'_Wrist']); e=np.array(JP[side+'_Elbow']); f=nrm(w-e); ok=np.where((J==IX[side+'_Wrist'])|(J==IX[side+'_Elbow']),W,0).sum(1)>.55; d=(b.P-w)@f; ok&=d>-cut; F=b.F[ok[b.F].all(1)]
    if not claw: n0=21886-336; F=F[(F<n0).all(1)] if len(b.P)==21886 else F
    up=nrm(np.array([0,1,0])-f*f[1]); rt=np.cross(up,f); R=np.stack([rt,up,f]); P=(b.P-w)@R.T; N=b.N@R.T; return P,N,F
def yaws(P,N,F,n,W,H,sc,cx,cy,mat):
    S=[]
    for i in range(n): a=2*np.pi*i/n; c,s=np.cos(a),np.sin(a); R=np.array([[c,0,s],[0,1,0],[-s,0,c]]); S.append(rend(P@R.T,N@R.T,F,W,H,sc,cx,cy,mat_yaw(mat,R)))
    return S
def mat_yaw(mat,R): return lambda X,n,r,v,q: mat(X@R,n,r,v,q)      # 무늬는 물건을 따라 돈다
def fist():   # 가시 달린 강철 권갑 (게임의 무쇠 권갑 모양)
    b=B('pfN'); P=b.P-(b.P.min(0)+b.P.max(0))/2; P=P/np.abs(P).max(); Q=np.array([[0,0,-1.],[0,1,0],[1,0,0]]); P=P@Q.T; N=b.N@Q.T; T=cv2.resize(b.T,(512,512)); st=steel(.08); UV=b.UV; S=[]
    def mt(X,n,r,v,q): f,b_=q; uv=(UV[f]*b_).sum(1); t=T[np.clip((uv[:,1]*512).astype(int),0,511),np.clip((uv[:,0]*512).astype(int),0,511)]/255.; L=t.mean(1,keepdims=True); return np.clip(st(X,n,r,v,q)*(.30+1.25*L)+t*.12,0,1)
    for i in range(16): y=2*np.pi*i/16; c,s=np.cos(y),np.sin(y); R=np.array([[c,0,s],[0,1,0],[-s,0,c]]); S.append(rend(P@R.T,N@R.T,b.F,220,200,86,110,100,mt))
    save('fist',S,8)
def hand():
    P,N,F=limb('R',claw=True,cut=.06); P=P/np.abs(P[F]).max(); save('hand',yaws(P,N,F,16,220,200,96,110,100,darkm),8)
def blades():   # 하늘에서 떨어지는 검: 게임의 대검·장검 모양을 강철로. 끝이 아래
    S=[]
    for i,k in enumerate(('great','gs2','gs3','gs4')):
        for yaw in (.5,1.3):
            b=B(k); P=b.P.copy(); P=P-(P.min(0)+P.max(0))/2; ax=np.argmax(P.max(0)-P.min(0)); P=P/(np.abs(P[:,ax]).max()); 
            if ax!=1: o=[0,1,2]; o[1],o[ax]=ax,1; P=P[:,o]; N=b.N[:,o]
            else: N=b.N
            wd=np.array([np.abs(P[(P[:,1]>y)&(P[:,1]<y+.25)][:,[0,2]]).max() if ((P[:,1]>y)&(P[:,1]<y+.25)).any() else 0 for y in (-1,.75)])
            P=P*[1,-1,1]; N=N*[1,-1,1]; c,s=np.cos(yaw),np.sin(yaw); R=np.array([[c,0,s],[0,1,0],[-s,0,c]]); T=cv2.resize(b.T,(512,512)); UV=b.UV; st=steel(.08)
            def mt(X,n,r,v,q,T=T,UV=UV,st=st): f,b_=q; uv=(UV[f]*b_).sum(1); t=T[np.clip((uv[:,1]*512).astype(int),0,511),np.clip((uv[:,0]*512).astype(int),0,511)]/255.; sat=(t.max(1)-t.min(1))/np.maximum(t.max(1),.05); c=st(X,n,r,v,q); g=ss(sat,.25,.5); return c*(1-g[:,None])+t*(.5+.9*c.mean(1,keepdims=True))*g[:,None]
            S.append(rend(P@R.T,N@R.T,b.F,120,300,136,60,150,mt,pitch=.15))
    save('blade',S,8)
def saw():   # 위에서 본 톱날 (납작하게 눌러 그린다)
    S=320; y,x=np.mgrid[0:S*2,0:S*2]; x=(x-S+.5)/S; y=(y-S+.5)/S; r=np.hypot(x,y); a=np.arctan2(y,x); T=18; ph=(a/(2*np.pi)*T)%1; edge=.80+.18*(1-ph)**1.2; al=np.clip((edge-r)*S/1.6,0,1)*np.clip((r-.10)*S/1.6,0,1)
    br=.5+.5*np.sin(a*2+.6); k=.34+.34*br**3+.24*(.5+.5*np.sin(a*2+2.6))**8+.10*np.sin(r*190)*.5+.05*np.random.RandomState(1).randn(S*2,S*2)*.5; k=k*(1-.45*np.exp(-((r-.74)/.012)**2))*(1-.5*np.exp(-((r-.34)/.014)**2))*(1-.6*np.exp(-((r-.16)/.02)**2)); bev=np.clip((r-.78)/.05,0,1)*(.25+.45*(1-ph)); k=k+bev*.7; hole=np.zeros_like(k)
    for i in range(6): q=i/6*2*np.pi+.3; hole=np.maximum(hole,np.clip((.055-np.hypot(x-np.cos(q)*.54,y-np.sin(q)*.54))*S/1.6,0,1))
    al*=1-hole; c=np.stack([k*.92,k*.98,k*1.08],2); im=np.dstack([np.clip(c,0,1),al]); im[...,:3]*=im[...,3:]; o=im.reshape(S,2,S,2,4).mean((1,3)); o[...,:3]/=np.maximum(o[...,3:],1e-4); Image.fromarray((np.clip(o,0,1)*255).astype(np.uint8),'RGBA').save(OUT+'al_saw.webp',quality=92,method=6); print('saw')
if __name__=='__main__': [globals()[k]() for k in (sys.argv[1:] or ['steels','fist','hand','blades','saw'])]
