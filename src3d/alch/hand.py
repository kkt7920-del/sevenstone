# 어둠의 손: 가늘고 날카로운 손. 뼈마디가 드러난 긴 손가락과 칼끝 같은 손톱, 가는 팔뚝 → fx/al_hand.webp (16방향 × 두 모양: 뻗음 · 움켜쥠)
import sys; sys.argv=['x']; exec(open('/home/claude/alch/steel.py').read().split("if __name__")[0])
def tube(P,R,sides=8):   # 점을 잇는 관
    P=np.array(P,float); V=[];F=[]; T=np.gradient(P,axis=0); T=nrm(T); up=np.array([0,1,0.]); a=nrm(np.cross(up,T[0])); n=len(P)
    for i in range(n):
        a=nrm(a-T[i]*(a@T[i])); b=np.cross(T[i],a)
        for j in range(sides): q=2*np.pi*j/sides; V.append(P[i]+(a*np.cos(q)+b*np.sin(q))*R[i])
    for i in range(n-1):
        for j in range(sides): p,q=i*sides+j,i*sides+(j+1)%sides; F+=[[p,q,p+sides],[q,q+sides,p+sides]]
    return np.array(V),np.array(F)
def smooth(P,k=5): P=np.array(P,float); t=np.linspace(0,len(P)-1,(len(P)-1)*k+1); o=[]
def cr(P,k=6):
    P=np.array(P,float); Q=np.r_[P[:1]*2-P[1:2],P,P[-1:]*2-P[-2:-1]]; o=[]
    for i in range(len(P)-1):
        for s in range(k): u=s/k; a,b,c,d=Q[i:i+4]; o.append(.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
    return np.array(o+[P[-1]])
def model(grab):
    L=[]; A=cr([[0,0,-1.0],[.0,.02,-.7],[.01,.02,-.4],[0,0,-.13],[0,.0,.02]],7); L.append(tube(A,np.interp(np.linspace(0,1,len(A)),[0,.3,.6,.85,1],[.100,.088,.066,.044,.060]),12))
    # 손바닥: 다섯 갈래 뼈
    for i,x in enumerate((-.115,-.042,.038,.112)):
        ln=(.52,.60,.57,.46)[i]; k=np.array([x*1.05,.012,.16+(.02,.045,.035,.0)[i]]); base=np.array([x*.38,0,-.02]); L.append(tube(cr([base,(base+k)/2+[0,.018,0],k],6),np.interp(np.linspace(0,1,13),[0,.5,1],[.036,.026,.034]),8))
        c=1.0 if grab else .34; an=[.15,.15+c*.55,.15+c*1.15,.15+c*1.75]; sp=x*(.9 if grab else 1.5); p=k.copy(); pts=[p.copy()]; 
        for j,(d,l) in enumerate(zip(an[:3],(.40,.30,.30))): p=p+ln*l*np.array([np.sin(sp)*np.cos(d),-np.sin(d)+(.30 if j==0 else .02),np.cos(sp)*np.cos(d)]); pts.append(p.copy())
        q=cr(pts,7); t=np.linspace(0,1,len(q)); r=np.interp(t,[0,.16,.33,.50,.67,.80,1],[.031,.020,.027,.017,.021,.014,.0012]); L.append(tube(q,r,8))
        # 손톱: 더 길고 휜 칼끝
        d=an[3]; e=p+ln*.34*np.array([np.sin(sp)*np.cos(d),-np.sin(d),np.cos(sp)*np.cos(d)]); q=cr([pts[2]*.25+p*.75,p,(p+e)/2+[0,.008,0],e],6); L.append(tube(q,np.interp(np.linspace(0,1,len(q)),[0,.4,1],[.013,.012,.0006]),6))
    q=[np.array([-.03,-.005,-.02]),np.array([-.15,-.03,.07]),np.array([-.215,-.05,.20]),np.array([-.20 if grab else -.25,-.09 if grab else -.05,.34]),np.array([-.13 if grab else -.27,-.15 if grab else -.07,.47])]; q=cr(q,6); L.append(tube(q,np.interp(np.linspace(0,1,len(q)),[0,.25,.45,.7,1],[.040,.028,.026,.016,.0008]),8))
    V,F=join(L); N=np.zeros_like(V); fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); [np.add.at(N,F[:,j],fn) for j in range(3)]; return V,nrm(N),F
def slim(X,n,r,v,_):
    g=1-np.abs(fbm(X*np.array([22,22,7])+3,4)-.5)*2; a=ss(g,.985,.999)*.8; s=vn(X*np.array([90,90,14])); L=np.clip(n@nrm(np.array([-.55,.75,.45])),0,1); H=np.clip(r@nrm(np.array([-.5,.7,.5])),0,1)**18; fr=(1-np.clip(n@v,0,1))**3.2; c=np.stack([.020+.035*s+.075*L,.018+.026*s+.065*L,.026+.045*s+.090*L],1)+H[:,None]*np.array([.42,.40,.52]); c=c+fr[:,None]*np.array([.34,.16,.70])*.55; tip=ss(X[:,2],.62,.95); return mix(mix(c,[.70,.42,1.],a*.9),[.62,.40,.95],tip*.35)
def go():
    S=[]
    for g in (0,1): P,N,F=model(g); P=P-np.array([0,0,.12]); S+=yaws(P,N,F,16,240,200,112,120,98,slim)
    save('hand',S,8)
go()
