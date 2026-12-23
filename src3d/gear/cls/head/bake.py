# 따로 만든 머리에 원본 사진의 얼굴을 입힌다
import sys; sys.path.insert(0,'/home/claude/gear3d/cls/face'); from lib import *; import cv2
from scipy.interpolate import RBFInterpolator
D='/home/claude/gear3d/cls/head/'
# (3D 자리 x,y → 사진 자리 x,y), 1000칸 눈금. 왼쪽 절반만 적고 좌우 대칭으로 쓴다
P={'spr':dict(map=(754.281,383.5,399.247),half=[(305,385,303,430),(355,347,363,393),(455,375,460,428),(343,408,346,455),(390,392,388,433),(390,405,388,450),(390,420,388,466),(434,415,443,463),(365,440,365,490),(442,550,443,600),(470,562,475,630),(405,645,408,707),(450,622,455,692),(300,300,305,300),(265,700,288,700),(330,790,345,815),(440,833,440,885),(300,520,300,560),(245,560,262,560),(250,400,262,400),(262,900,287,870),(232,300,250,300),(290,60,290,60)],
 mid=[(300,300),(380,432),(510,592),(566,640),(622,692),(642,708),(664,742),(720,785),(835,892),(930,950),(60,60),(200,200)])}
def ss(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def rm(a,x,y): return np.concatenate([cv2.remap(a,x[i:i+20000,None].astype(np.float32),y[i:i+20000,None].astype(np.float32),cv2.INTER_LINEAR)[:,0] for i in range(0,len(x),20000)])
def run(k,S=1000):
    c=P[k]; g=G(D+k+'0.glb'); V=g.at('POSITION').astype(float); N=g.at('NORMAL').astype(float); UV=g.at('TEXCOORD_0').astype(float); F=g.acc(g.pr['indices']).reshape(-1,3).astype(np.int64); T=np.asarray(g.tex()).astype(np.float32); H,W=T.shape[:2]
    p=np.stack([V[:,0]/.52*S/2+S/2,S/2-V[:,1]/.52*S/2],1); _,_,zb=raster(p,V[:,2],F,S,S)
    idx,bc,_=raster(UV*[W,H],np.zeros(len(V)),F,W,H,both=True); m=idx>=0; f=F[idx[m]]; b=bc[m][...,None]; xy=(p[f]*b).sum(1); z=(V[f][...,2]*b[...,0]).sum(1); n=(N[f]*b).sum(1); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
    a=np.array([(x,y,u,v) for x,y,u,v in c['half']]+[(S-x,y,S-u,v) for x,y,u,v in c['half']]+[(500,y,500,v) for y,v in c['mid']],float); rb=RBFInterpolator(a[:,:2],a[:,2:],smoothing=20,kernel='thin_plate_spline'); q=rb(xy)
    im=Image.open(D+k+'_src.webp').convert('RGBA'); A=np.asarray(im).astype(np.float32); al=A[...,3]; R=A[...,:3]; h,cx,cy=c['map']; r=.52*h; sx=cx-r+q[:,0]*2*r/S; sy=cy-r+q[:,1]*2*r/S
    if al.min()<10: a8=(al>200).astype(np.uint8)
    else: a8=(np.abs(R-R[2,2]).sum(2)>40).astype(np.uint8); a8=cv2.morphologyEx(a8,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))
    dt=cv2.distanceTransform(a8,cv2.DIST_L2,5); K=3; Rk=cv2.resize(R,None,fx=K,fy=K,interpolation=cv2.INTER_LANCZOS4); col=np.clip(rm(Rk,(sx+.5)*K-.5,(sy+.5)*K-.5),0,255)
    xi=np.clip(xy[:,0].astype(int),0,S-1); yi=np.clip(xy[:,1].astype(int),0,S-1); vis=z>zb[yi,xi]-.02
    w=ss(n[:,2],.12,.42)*vis*ss(rm(dt,sx,sy),4,22)*ss(xy[:,1],930,860); old=T[m]
    # 그림자·하이라이트를 조금 눌러 게임 조명과 겹치지 않게, 색은 원래 칠과 이어지게
    sk=(w>.9)&(col.min(1)>60)&(old.min(1)>60)&(xy[:,1]>420)&(xy[:,1]<560); gain=np.median(old[sk],0)/np.median(col[sk],0); print(k,'texel',int((w>.5).sum()),'gain',gain.round(2)); gain=gain**.35
    lo=cv2.GaussianBlur(Rk,(0,0),40*K/3); L=rm(lo,(sx+.5)*K-.5,(sy+.5)*K-.5).mean(1); med=np.median(L[sk]); col=col*gain*((med/np.maximum(L,40))**.5).clip(.75,1.25)[:,None]
    T2=T.copy(); T2[m]=old*(1-w[:,None])+np.clip(col,0,255)*w[:,None]
    # 목·귀처럼 새로 칠하지 않은 피부의 분홍빛을 얼굴색에 맞춘다
    skin=lambda c:(c[:,0]>95)&(c[:,0]>c[:,1]*1.15)&(c[:,1]>c[:,2]*1.0)&(c[:,2]>55)
    fs=np.median(T2[m][(w>.9)&skin(T2[m])&(xy[:,1]>420)&(xy[:,1]<600)],0); ns=(w<.05)&skin(old)&(xy[:,1]>560); os_=np.median(old[ns],0); g2=np.clip(fs/os_,.75,1.35); g2=g2/g2.mean()*.97; print('neck',os_.round(),fs.round(),g2.round(2)); sm=ss(old[:,0]-old[:,2],25,60)*ss(old[:,0],80,130)*(1-w); T2[m]=T2[m]*(1+(g2-1)*sm[:,None])
    # 새로 칠하지 않은 피부의 붉은 점을 지운다
    big=cv2.medianBlur(np.clip(T2,0,255).astype(np.uint8),21).astype(np.float32); d=(T2[...,0]-T2[...,1])-(big[...,0]-big[...,1]); red=np.zeros((H,W),np.float32); red[m]=(1-w); s=ss(d,8,22)*red*(big.min(2)>70); s=cv2.GaussianBlur(s,(0,0),1.5)[...,None]; T2=T2*(1-s)+big*s
    # 코·눈·입의 자리를 사진 비율로 옮긴다 (정수리와 뒤통수, 목 끝은 그대로)
    d=(rb(p)-p)*(.52*2/S); d[:,1]*=-1; keep=ss(V[:,2],-.12,.10)*ss(V[:,1],-.47,-.36)*(1-ss(V[:,1],.36,.46)); V2=V.copy(); V2[:,:2]+=d*keep[:,None]; print('move',np.abs(d*keep[:,None]).max(0).round(3))
    # 얼굴의 잔 굴곡을 조금 고른다 (그늘 얼룩 방지)
    key=np.round(V/.0005).astype(np.int64); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel(); nv=inv.max()+1; X=np.zeros((nv,3)); X[inv]=V2; f2=inv[F]; fn=np.cross(X[f2[:,1]]-X[f2[:,0]],X[f2[:,2]]-X[f2[:,0]]); M=np.zeros((nv,3)); [np.add.at(M,f2[:,j],fn) for j in range(3)]; M/=np.linalg.norm(M,axis=1,keepdims=True)+1e-12
    from scipy.sparse import csr_matrix
    I=np.concatenate([f2[:,0],f2[:,1],f2[:,2]]); J=np.concatenate([f2[:,1],f2[:,2],f2[:,0]]); A=csr_matrix((np.ones(2*len(I)),(np.r_[I,J],np.r_[J,I])),(nv,nv)); A.data[:]=1; dg=np.asarray(A.sum(1)).ravel()[:,None]; s0=M.copy(); s1=M
    for _ in range(10): s1=.4*s1+.6*(A@s1)/np.maximum(dg,1); s1/=np.linalg.norm(s1,axis=1,keepdims=True)+1e-12
    kf=(ss(X[:,2],.05,.2)*.75)[:,None]; M=s0*(1-kf)+s1*kf; M/=np.linalg.norm(M,axis=1,keepdims=True)+1e-12; N2=M[inv]; flip=(N2*N).sum(1)<-.2; N2[flip]=N[flip]
    return V2,N2,UV,F,np.clip(T2,0,255).astype(np.uint8)
if __name__=='__main__':
    from pview import *
    k=sys.argv[1]; o=type('X',(),{})(); o.P,o.N,o.UV,o.F,o.T=run(k); np.savez('/tmp/hd_'+k+'.npz',P=o.P,N=o.N,UV=o.UV,F=o.F,T=o.T); Image.fromarray(np.concatenate([view(o,0,0,.55,800,y)[0] for y in (0,-.6,.9)],1)).save('/tmp/hd2.jpg',quality=93)
