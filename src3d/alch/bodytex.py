# 몸 그림이 어둡게 구워져 나와 원본 그림의 밝기·색에 맞춘다 (분위수 맞춤) → out/g_bdalc.wasm
import sys; sys.path[:0]=['/home/claude/gear3d/cls/face','/home/claude/gear3d/cls/head']; from pk import *; import cv2,os,shutil; from pview import view
f=O+'g_bdalc.wasm'; f0='/home/claude/alch/g_bdalc_0.wasm'
if not os.path.exists(f0): shutil.copy(f,f0)
shutil.copy(f0,f); b=B('bdalc'); T=b.T.astype(np.float32); H,W=T.shape[:2]
m=np.zeros((H,W),np.uint8); [cv2.fillConvexPoly(m,t,1) for t in np.round(b.UV[b.F]*[W,H]).astype(np.int32)]
A=[np.asarray(Image.open('/home/claude/alch/'+n).convert('RGBA')).astype(np.float32) for n in ('full2.webp','back.webp')]; S=np.concatenate([a[a[...,3]>230][:,:3] for a in A]); q=np.linspace(1,99,40)
o=T.copy(); L=T@np.array([.3,.59,.11],np.float32); s=np.percentile(S@np.array([.3,.59,.11],np.float32),q); t=np.percentile(L[m>0],q); print(np.c_[t,s][::5].round()); L2=np.interp(L,np.r_[0,t,255],np.r_[0,s,255]); o=T*(L2/np.maximum(L,3))[...,None]
g=o.mean(2,keepdims=True); o=np.clip(g+(o-g)*1.0,0,255); hc=((o[...,0]>o[...,2]*2.6)&(o[...,0]>o[...,1]*1.8)&(o[...,0]>60)).astype(np.float32); hc=cv2.GaussianBlur(hc,(0,0),2)[...,None]; o=o*(1-hc)+hc*np.clip(o*np.array([.74,.62,.5],np.float32)+np.array([0,6,12],np.float32),0,255); T=o.astype(np.uint8); ok,wb=cv2.imencode('.webp',T[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,93]); b.it['webp']=wb.tobytes(); wr(b,f); print(T.shape,os.path.getsize(f)//1024,'K')
