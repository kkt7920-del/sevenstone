# 강철 주먹: 가늘고 매끈한 여성의 주먹을 강철로 (아래로 내리찍는 모습, 8방향) → fx/al_fist.webp
src=open('/home/claude/alch/hand.py').read(); exec(src[:src.index("def model(grab)")])
def ell(c,r,n=14,m=10,p=2.6):   # 모서리가 둥근 상자
    V=[];F=[]
    for i in range(m+1):
        a=np.pi*i/m-np.pi/2
        for j in range(n): b=2*np.pi*j/n; g=lambda v:np.sign(v)*abs(v)**(2/p); V.append(np.array(c)+np.array(r)*np.array([g(np.cos(a))*g(np.cos(b)),g(np.cos(a))*g(np.sin(b)),g(np.sin(a))]))
    for i in range(m):
        for j in range(n): q,s=i*n+j,i*n+(j+1)%n; F+=[[q,s,q+n],[s,s+n,q+n]]
    return np.array(V),np.array(F)
def model():
    L=[]; A=cr([[0,.0,-1.25],[0,.01,-.9],[0,.0,-.6],[0,0,-.36],[0,.005,-.22]],8); t=np.linspace(0,1,len(A)); r=np.interp(t,[0,.25,.5,.78,1],[.150,.158,.135,.094,.100]); r=r*(1+.0*t)
    v,f=tube(A,r,20); v[:,1]*=.86; L.append(('arm',v,f))
    for z,w,k in ((-.33,.108,.020),(-.40,.118,.012),(-.86,.170,.016),(-1.16,.166,.018)): v,f=tube([[0,0,z-k],[0,0,z-k*.6],[0,0,z+k*.6],[0,0,z+k]],[w*.96,w*1.05,w*1.05,w*.96],20); v[:,1]*=.86; L.append(('ring',v,f))
    v,f=ell([0,.002,-.07],[.178,.098,.215]); v[:,0]*=1-.18*np.clip((-.07-v[:,2])/.2,0,1); L.append(('palm',v,f))
    X=(-.132,-.045,.042,.122); R=(.050,.053,.050,.043); Y=(.055,.066,.058,.034); Z=(.135,.150,.138,.108)
    for x,rr,y,z in zip(X,R,Y,Z):
        q=cr([[x*.86,y*.75,-.10],[x*.95,y+.012,z-.03],[x,y-.01,z+.045],[x*1.02,y-.085,z+.075],[x*1.0,y-.155,z+.050],[x*.98,y-.175,z-.03],[x*.95,y-.165,z-.115],[x*.9,y-.115,z-.150]],6); t=np.linspace(0,1,len(q)); L.append(('fing',*tube(q,rr*np.interp(t,[0,.17,.24,.33,.45,.55,.62,.8,.9,1],[.55,.86,1.10,.98,.93,1.07,.97,.92,.88,.45]),12)))
    q=cr([[-.09,-.03,-.20],[-.160,-.060,-.08],[-.158,-.112,.03],[-.105,-.172,.075],[-.03,-.200,.085],[.035,-.196,.075]],7); t=np.linspace(0,1,len(q)); L.append(('fing',*tube(q,np.interp(t,[0,.3,.45,.55,.75,.92,1],[.052,.060,.053,.054,.048,.040,.018]),12)))
    V=[];F=[];K=[];n=0
    for k,v,f in L: V.append(v);F.append(f+n);K+=[{'arm':0,'ring':1,'palm':0,'fing':0}[k]]*len(v);n+=len(v)
    V,F,K=np.concatenate(V),np.concatenate(F),np.array(K); N=np.zeros_like(V); fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); [np.add.at(N,F[:,j],fn) for j in range(3)]; return V,nrm(N),F,K
def ao(V,F,N):   # 가까운 살끼리 만나는 틈은 어둡게
    t=cKDTree(V); d,i=t.query(V+N*.030,k=6); return 1-np.clip((.030-d.mean(1))/.022,0,1)*.0
from scipy.spatial import cKDTree
P,N,F,K=model(); T=cKDTree(P); sh=np.ones(len(P))
for s in (.02,.045,.08): q=P+N*s; d,i=T.query(q,k=1); sh*=np.clip(d/(s*.92),.35,1)
Q=np.array([[1,0,0],[0,0,-1.],[0,1,0]]); P=P@Q.T; N=N@Q.T; S=[]     # 앞(+z)을 아래로 (손등은 앞을 본다)
base=steel(.03)
def mt(X,n,r,v,q):
    f,b_=q; a=(sh[f][...,None]*b_).sum(1); k=(K[f][...,None]*b_).sum(1); c=base(X,n,r,v,q); c=c*(.25+.75*a); L=np.clip(n@nrm(np.array([-.55,.6,.6])),0,1); c=c*(.95+.85*L[:,None])+.05*L[:,None]; g=ss(k[:,0] if k.ndim>1 else k,.4,.7); return np.clip(mix(c,c*np.array([1.25,1.02,.62])*1.05,g*.85),0,1)
for i in range(8):
    y=2*np.pi*i/8; c,s=np.cos(y),np.sin(y); R=np.array([[c,0,s],[0,1,0],[-s,0,c]]); a=rend(P@R.T,N@R.T,F,220,340,232,110,268,mt); yy=np.arange(340)[:,None]; a[...,3]=(a[...,3]*np.clip((yy-14)/170,0,1)**1.3).astype(np.uint8); S.append(a)
save('fist',S,8)
im=np.hstack(S)/255.; Image.fromarray(((im[...,:3]*im[...,3:]+np.array([.36,.33,.30])*(1-im[...,3:]))*255).astype(np.uint8)).save('/tmp/f1.jpg')
