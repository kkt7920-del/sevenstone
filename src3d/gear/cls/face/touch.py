# 원본 그림이 없거나 거의 멀쩡한 얼굴: 얼룩·잡티만 지우고 다시 그린다
from fix2 import *; from pview import view,head
Z=2
def base(k):
    old=f'old/g_{k}.wasm'; os.makedirs('old',exist_ok=True); os.path.exists(old) or shutil.copy(O+f'g_{k}.wasm',old); shutil.copy(old,O+f'g_{k}.wasm'); return B(k),json.load(open('meta2.json'))[k]
def heal(b,bad,k=10,neutral=0):
    """머리의 잘못된 색 텍셀을 3차원에서 가까운 성한 텍셀 색으로 바꾼다"""
    m,f,bc=texel(b,head(b)); X=(b.P[f]*bc[...,None]).sum(1); c=b.T[m].astype(np.float32); q=bad(c,X); g=~q; gray=None; i=np.where(g)[0][::3]; _,j=cKDTree(X[i]).query(X[q],k=k); c2=c.copy(); c2[q]=np.median(c[i][j],1) if not neutral else (c[q]@LU)[:,None]*np.array([.98,1.,1.01],np.float32); print('지운 점',q.sum()); T=b.T.astype(np.float32).copy(); T[m]=c2; m0=np.zeros(m.shape,bool); m0[m]=q; T=bleed(b,T,m0,4); settex(b,T,92)
def paint(b,M,mask,E,nz=(-.75,.3)):
    E=E.astype(np.float32); fn=lambda xy,old,w:rm(E,xy[:,0]*Z,xy[:,1]*Z); T,q=project(b,M,cv2.dilate(mask,np.ones((25,25),np.uint8)),fn,erode=5,nz_=nz); settex(b,T,92); return q
def unlit(b,M): return view(b,M['cx'],M['cy'],M['w'],S*Z)[1]
def blank(): return np.zeros((S*Z,S*Z),np.uint8)
def poly(m,p): cv2.fillPoly(m,[(np.array(p)*Z).astype(np.int32)],255); return m
def grow(m,r): return cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1)))
def curve(E,pts,col,wd,al):
    """부드러운 붓선: 가운데가 굵고 끝이 가늘다"""
    p=np.array(pts,float)*Z; t=np.linspace(0,1,len(p)); u=np.linspace(0,1,160); q=np.stack([np.polyval(np.polyfit(t,p[:,i],min(4,len(p)-1)),u) for i in (0,1)],1); a=np.zeros(E.shape[:2],np.float32); w=wd*Z*(np.sin(np.pi*np.clip(u,.03,.97))**.6)
    yy,xx=np.mgrid[:E.shape[0],:E.shape[1]].astype(np.float32); x0,y0=(q.min(0)-30).astype(int); x1,y1=(q.max(0)+30).astype(int); X,Y=xx[y0:y1,x0:x1],yy[y0:y1,x0:x1]
    for (x,y),r in zip(q,w): a[y0:y1,x0:x1]=np.maximum(a[y0:y1,x0:x1],np.clip(1.15-np.hypot(X-x,Y-y)/max(r,.6),0,1))
    a=(cv2.GaussianBlur(a,(0,0),1.6)*al)[...,None]; return E*(1-a)+np.array(col,np.float32)*a,(a[...,0]>.02).astype(np.uint8)*255
def lan():
    b,M=base('lan'); U=unlit(b,M); m=blank()
    for p in ([(378,150),(436,150),(436,198),(378,192)],[(383,382),(440,382),(440,416),(383,412)],[(410,452),(442,452),(442,492),(410,492)],[(488,452),(522,452),(522,472),(488,472)]): poly(m,p)
    E=cv2.inpaint(U,m,9,cv2.INPAINT_TELEA); q=paint(b,M,m,E); smooth(b,q*0+facew(b,M,[(60,390),(650,390),(620,560),(470,690),(220,690),(60,560)]),.75); wr(b,O+'g_lan.wasm')
def facew(b,M,pl):
    m=np.zeros((S,S),np.uint8); cv2.fillPoly(m,[np.array(pl,np.int32)],255); d=np.clip(cv2.distanceTransform(m,cv2.DIST_L2,5)/20,0,1).astype(np.float32); p=np.stack([(b.P[:,0]-M['cx'])/M['w']*S/2+S/2,(M['cy']-b.P[:,1])/M['w']*S/2+S/2],1); i=((p>=0)&(p<S)).all(1)&(b.P[:,2]>0); w=np.zeros(len(p)); w[i]=rm(d,p[i,0],p[i,1]); return w
def iqb():
    b,M=base('iqb'); heal(b,lambda c,X:((c[:,1]>c[:,0]*1.0)&(c[:,1]>c[:,2]*1.035)&(c.max(1)>45))|((c[:,0]-c[:,2]>10)&(c[:,1]>=c[:,0]*.93)&(c.max(1)<185)),neutral=1)
    U=unlit(b,M); m=poly(blank(),[(235,455),(430,455),(440,520),(400,565),(270,565),(235,520)]); E=cv2.inpaint(U,m,15,cv2.INPAINT_TELEA).astype(np.float32); E2=cv2.GaussianBlur(E,(0,0),14); a=cv2.GaussianBlur(m,(0,0),10)[...,None]/255.; E=E*(1-a)+E2*a
    E,_=curve(E,[(295,522),(340,530),(388,521)],(214,140,118),7,.55); E,_=curve(E,[(302,503),(340,500),(380,502)],(222,150,128),5,.45); E,_=curve(E,[(284,512),(312,508),(340,509),(368,508),(396,511)],(110,48,40),2.6,.95); E,_=curve(E,[(318,545),(340,548),(364,545)],(205,150,122),4,.35)
    m2=poly(m,[(305,405),(380,405),(380,450),(305,450)]); E,_=curve(E,[(322,432),(342,439),(362,432)],(188,122,100),4,.55); E,_=curve(E,[(340,400),(343,412),(344,424)],(250,226,205),6,.5)
    paint(b,M,m2,E); smooth(b,facew(b,M,[(130,400),(520,400),(540,480),(400,610),(290,610),(160,500)]),.8); wr(b,O+'g_iqb.wasm')
def prs():
    b,M=base('prs')   # 턱에 난 실틈(뒤의 목도리가 비쳐 보임)을 양쪽 점을 모아 닫는다
    p=np.stack([(b.P[:,0]-M['cx'])/M['w']*S/2+S/2,(M['cy']-b.P[:,1])/M['w']*S/2+S/2],1); H=head(b); key=np.round(b.P*30000).astype(int); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel(); e=np.sort(np.concatenate([inv[H[:,[0,1]]],inv[H[:,[1,2]]],inv[H[:,[2,0]]]]),1); u,c=np.unique(e,axis=0,return_counts=True); bd=np.unique(u[c==1]); rep=np.zeros(inv.max()+1,int); rep[inv]=np.arange(len(inv)); r=rep[bd]; q=(p[r,0]>295)&(p[r,0]<410)&(p[r,1]>535)&(p[r,1]<585)&(b.P[r,2]>0); bd=bd[q]; r=r[q]; print('틈 가장자리',len(bd),p[r].round(0).tolist())
    ps=np.frombuffer(b.it['pos'],np.int16).reshape(b.M['n'],-1).copy(); up=p[r,1]<np.median(p[r,1])
    ce=u[c==1]; ce=ce[np.isin(ce,bd).any(1)]
    P0=b.P[rep]; cur=ce
    # 틈의 아래쪽 점을 가장 가까운 위쪽 변 위로 옮긴다
    x=P0[bd]; mid=np.interp(x[:,0],np.sort(x[:,0]),x[np.argsort(x[:,0]),1]); 
    for i,v in enumerate(bd):
        o=[(w1,w2) for w1,w2 in ce if v not in (w1,w2)]; best=None
        for w1,w2 in o:
            a,bb=P0[w1],P0[w2]; d=bb-a; t=np.clip(((P0[v]-a)@d)/(d@d+1e-12),0,1); z=a+t*d; L=np.linalg.norm(z-P0[v]); best=(L,z) if best is None or L<best[0] else best
        if best and best[0]<.006: ps[inv==v,:3]=np.round(((P0[v]+best[1])/2)/b.M['q']*32767)
    b.it['pos']=ps.tobytes(); wr(b,O+'g_prs.wasm')
def rog():
    b,M=base('rog'); U=unlit(b,M); R=U.astype(int); reg=poly(blank(),[(452,262),(585,262),(565,328),(520,322),(455,292)]); reg=poly(reg,[(398,240),(445,262),(445,285),(400,282)]); V=cv2.GaussianBlur(U,(0,0),14).astype(int); m=((reg>0)&((R[...,2]>R[...,0]*.80)|(R.sum(2)<V.sum(2)-14))).astype(np.uint8)*255; m=grow(m,4)&reg; E=cv2.inpaint(U,m,7,cv2.INPAINT_TELEA); paint(b,M,m,E); wr(b,O+'g_rog.wasm')
def war():
    b,M=base('war'); heal(b,lambda c,X:(c.min(1)>95)&(c.max(1)-c.min(1)<np.where(X[:,1]>.215,45,34))&~((X[:,2]>.03)&(abs(X[:,0])<.1)&(X[:,1]>.14)&(X[:,1]<.31))); heal(b,lambda c,X:((X[:,1]<.235)|((X[:,1]<.262)&(abs(X[:,0])>.055)))&(c.min(1)>70)&(c[:,2]>c[:,0]*.80)); U=unlit(b,M); m=poly(blank(),[(235,425),(425,425),(425,488),(235,488)]); E=U.astype(np.float32); E,_=curve(E,[(290,478),(332,484),(372,477)],(205,128,112),6,.5); E,_=curve(E,[(262,452),(300,457),(332,455),(364,457),(402,450)],(112,52,44),2.4,.9); paint(b,M,m,E); wr(b,O+'g_war.wasm')
if __name__=='__main__':
    for k in sys.argv[1:] or ['lan','iqb','prs','rog','war']: print(k); globals()[k]()
