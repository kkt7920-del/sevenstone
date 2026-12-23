# 게임에 든 몸(g_*.wasm)의 얼굴을 다시 입힌다. python3 fix2.py arc rng spr
from pview import *; from look import S; import cv2,os,shutil
from scipy.interpolate import RBFInterpolator
from scipy.sparse import csr_matrix
from scipy.spatial import cKDTree
PD=200
P={'arc':([(55,270,135,265),(165,310,230,310),(230,330,297,330),(392,310,455,310),(458,300,530,300),(590,250,640,245),(180,195,195,205),(255,225,290,245),(360,215,400,232),(560,168,585,175),(323,420,335,415),(316,465,335,458),(245,540,280,520),(318,540,350,522),(408,552,438,533),(318,582,350,562),(320,672,400,665),(30,480,165,470),(115,620,250,610),(612,480,680,480),(545,610,610,610),(440,20,440,20)],
 [(345,60),(440,10),(520,60),(560,200),(615,300),(618,450),(555,590),(440,655),(320,668),(200,645),(95,570),(42,470),(38,330),(62,262),(200,200),(290,120)]),
'rng':([(400,278,420,325),(475,272,497,310),(545,250,585,282),(355,265,370,318),(560,165,590,222),(455,210,475,262),(270,285,285,328),(345,300,345,332),(335,410,340,450),(290,410,300,456),(382,415,400,456),(335,446,345,482),(250,525,262,518),(335,530,345,523),(412,532,430,528),(335,566,345,558),(335,700,345,634),(110,480,190,440),(160,600,250,545),(580,470,628,420),(530,600,555,535),(450,40,455,95)],
 [(385,35),(450,12),(540,40),(555,200),(585,300),(578,460),(530,600),(430,685),(345,690),(265,650),(212,590),(158,480),(175,440),(220,425),(285,385),(325,310),(352,240),(358,180)]),
'spr':([(150,102,452,375),(255,115,405,395),(370,112,335,410),(465,106,228,412),(550,105,178,410),(605,78,125,400),(170,85,475,345),(390,108,290,395),(440,104,218,397),(595,50,110,365),(415,150,262,430),(430,245,257,530),(335,275,325,545),(505,275,215,547),(430,292,265,572),(310,405,385,620),(425,398,280,613),(530,402,205,620),(425,437,282,652),(425,690,285,755),(110,400,560,560),(200,560,525,690),(642,400,105,575),(600,520,155,690),(90,230,562,470),(650,230,87,470),(400,-20,270,280)],
 [(135,60),(200,20),(400,-10),(610,20),(625,150),(615,380),(585,510),(520,620),(425,675),(330,630),(230,555),(165,430),(135,270),(125,120)])}
LIFT={'arc':1.,'rng':.9,'spr':.8}; SAT={'arc':1.1,'rng':1.05,'spr':1.05}
def rm(a,x,y): return np.concatenate([cv2.remap(a,x[i:i+20000,None].astype(np.float32),y[i:i+20000,None].astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)[:,0] for i in range(0,len(x),20000)])
LU=np.array([.3,.59,.11],np.float32)
def texel(b,F,yaw=0):
    H,W=b.T.shape[:2]; idx,bc,_=raster(b.UV*[W,H],np.zeros(len(b.P)),F,W,H,both=True); m=idx>=0; return m,F[idx[m]],bc[m]
def smooth(b,q,k,front=None,it=25):
    V=b.P; F=b.F; key=np.round(V*8000).astype(int); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel(); nv=inv.max()+1; s=np.zeros((nv,3)); np.add.at(s,inv,b.N); s/=np.linalg.norm(s,axis=1,keepdims=True)+1e-9
    E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); E=E[(q[E]>0).all(1)]; a,c=inv[E[:,0]],inv[E[:,1]]; A=csr_matrix((np.ones(len(a)*2),(np.r_[a,c],np.r_[c,a])),(nv,nv)); A.data[:]=1; dg=np.asarray(A.sum(1)).ravel()[:,None]
    for _ in range(it): t=A@s; t=np.where(dg>0,.4*s+.6*t/np.maximum(dg,1),s); s=t/(np.linalg.norm(t,axis=1,keepdims=True)+1e-9)
    w=(q*k)[:,None]; N=b.N*(1-w)+s[inv]*w; setnor(b,N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-9))
def skin(c): return (c[:,0]>95)&(c[:,0]>c[:,1]*1.08)&(c[:,1]>c[:,2]*.95)&(c[:,1]/(c[:,0]+1)>.48)
def member(xy,old,col,w,k,p=2.2):
    r=(w>.02)&(w<(.55 if k=='spr' else 9))&skin(old)&skin(col)&((old@LU>135)|(k=='spr'))&((col@LU>130)|(k=='spr')); i=np.where(r)[0]; i=np.random.default_rng(1).permutation(i)[:1500]; d=np.log((old[i]+8)/(col[i]+8)); md=np.median(d,0); d=np.clip(d,md-.35,md+.35); print(k,'테두리',r.sum(),np.exp(md).round(2)); out=np.empty_like(col)
    for a in range(0,len(col),8000): D=((xy[a:a+8000,None]-xy[i][None])**2).sum(-1)+(900. if k=='spr' else 2500.); W=D**(-p/2); out[a:a+8000]=(col[a:a+8000]+8)*np.exp((W@d)/W.sum(1,keepdims=True))-8
    return np.clip(out,0,255)
def bleed(b,T,m0,px=5):
    H,W=T.shape[:2]; own,_,_=raster(b.UV*[W,H],np.zeros(len(b.P)),b.F,W,H); free=(own<0)&~m0; d,l=cv2.distanceTransformWithLabels((~m0).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); yx=np.argwhere(m0); lab=np.zeros(l.max()+1,int); lab[l[m0]]=np.arange(m0.sum()); f=free&(d<=px); s=yx[lab[l[f]]]; T[f]=T[s[:,0],s[:,1]]; return T
def project(b,M,poly,fn,erode=14,nz_=(-.75,.3)):
    """fn(xy)->색. 정면에서 본 poly 안의 텍셀을 다시 칠한다"""
    V=b.P; p=np.stack([(V[:,0]-M['cx'])/M['w']*S/2+S/2+PD,(M['cy']-V[:,1])/M['w']*S/2+S/2+PD],1); Z=V[:,2]; SZ=S+2*PD; c=p[b.F]; Fk=b.F[((c.max(1)>0)&(c.min(1)<SZ)).all(1)]; _,_,zb=raster(p,Z,Fk,SZ,SZ)
    mk=np.zeros((SZ,SZ),np.uint8); (cv2.fillPoly(mk,[np.array(poly,np.int32)+PD],255) if isinstance(poly,list) else mk.__setitem__((slice(PD,PD+S),slice(PD,PD+S)),cv2.resize(poly,(S,S),interpolation=cv2.INTER_AREA))); wt=np.clip(cv2.distanceTransform(mk,cv2.DIST_L2,5)/erode,0,1); wt=(wt*wt*(3-2*wt)).astype(np.float32)
    q=rm(wt,p[:,0],p[:,1])*((p>0)&(p<SZ)).all(1); cr=np.cross(V[Fk[:,1]]-V[Fk[:,0]],V[Fk[:,2]]-V[Fk[:,0]]); n=cr/(np.linalg.norm(cr,axis=1,keepdims=True)+1e-12); se=(q[Fk]>0).any(1)&(n[:,2]>nz_[0]); Fs=Fk[se]
    m,f,bc=texel(b,Fs); H,W=b.T.shape[:2]; idx,_,_=raster(b.UV*[W,H],np.zeros(len(V)),Fs,W,H,both=True); nz=n[se][idx[m]][:,2]; xy=(p[f]*bc[...,None]).sum(1); z=(Z[f]*bc).sum(1); xi=np.clip(xy.astype(int),0,SZ-1); vis=z>zb[xi[:,1],xi[:,0]]-M['w']*np.where(nz>.08,.06,.25); w=rm(wt,xy[:,0],xy[:,1])*vis*np.clip((nz-nz_[0])/nz_[1],0,1)
    old=b.T[m].astype(np.float32); col=fn(xy-PD,old,w); T=b.T.astype(np.float32).copy(); T[m]=old*(1-w[:,None])+col*w[:,None]; m0=np.zeros((H,W),bool); m0[m]=w>.3; T=bleed(b,T,m0)
    fr=V[:,2]>zb[np.clip(p[:,1].astype(int),0,SZ-1),np.clip(p[:,0].astype(int),0,SZ-1)]-M['w']*.12; return T,q*fr
# 스피릿: 원본의 또렷한 오른쪽 반을 좌우에 똑같이 쓴다 (가운데 선은 함께 쓴다)
SPM=[(410,20,262,330),(413,85,258,385),(416,150,262,430),(424,200,260,485),(430,245,259,530),(430,292,265,572),(425,345,270,592),(425,398,280,613),(425,437,282,652),(425,520,284,695),(425,690,285,762),(400,-20,262,280)]
SPL=[(150,104,455,378),(255,113,405,394),(370,114,335,410),(170,82,480,345),(280,72,388,336),(390,104,290,392),(335,275,325,545),(310,408,385,622),(110,400,560,560),(200,560,520,680),(90,230,562,470),(140,-10,450,270)]
SPR=[(612,92,455,378),(550,102,405,394),(466,112,335,410),(604,56,480,345),(535,54,388,336),(442,100,290,392),(505,275,325,545),(530,404,385,622),(642,400,560,560),(600,545,520,680),(650,230,562,470),(610,-10,450,270)]
def spmap():
    f=[RBFInterpolator((a:=np.array(SPM+q,float))[:,:2],a[:,2:],smoothing=12,kernel='thin_plate_spline') for q in (SPL,SPR)]; ml=np.array(sorted([(y,x) for x,y,_,_ in SPM]))
    def g(xy): d=xy[:,0]-np.interp(xy[:,1],ml[:,0],ml[:,1]); w=np.clip(d/16+.5,0,1)[:,None]; return f[0](xy)*(1-w)+f[1](xy)*w
    return g
def face(k,q=90):
    M=json.load(open('meta2.json'))[k]; pts,poly=P[k]; old=f'old/g_{k}.wasm'; os.makedirs('old',exist_ok=True); os.path.exists(old) or shutil.copy(O+f'g_{k}.wasm',old); shutil.copy(old,O+f'g_{k}.wasm'); b=B(k)
    a=np.array(pts,float); rb=RBFInterpolator(a[:,:2],a[:,2:],smoothing=40,kernel='thin_plate_spline') if k!='spr' else spmap(); im=Image.open('../'+{'arc':'archer','rng':'ranger','spr':'spirit'}[k]+'_front.webp').convert('RGBA'); bg=Image.new('RGBA',im.size,(200,150,120,255)); bg.alpha_composite(im); K=4; R=cv2.resize(np.asarray(bg.convert('RGB')).astype(np.float32),None,fx=K,fy=K,interpolation=cv2.INTER_LANCZOS4); R=np.clip(R+.45*(R-cv2.GaussianBlur(R,(0,0),3)),0,255)
    def fn(xy,old,w):
        u=rb(xy); col=rm(R,(M['ix']-M['iw']+u[:,0]*2*M['iw']/S)*K,(M['iy']-M['iw']+u[:,1]*2*M['iw']/S)*K); return member(xy,old,col,w,k)
    T,qq=project(b,M,poly,fn); smooth(b,qq,1. if k=='spr' else .85,it=60 if k=='spr' else 25); settex(b,T,q); wr(b,O+f'g_{k}.wasm')
if __name__=='__main__':
    for k in sys.argv[1:] or P: face(k)
