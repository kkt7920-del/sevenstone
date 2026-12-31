# 연금술사 머리: 뒷머리 색을 앞머리(붉은 갈색)에 맞추고 결을 살린다 → /tmp/hd_alc.npz 를 고쳐 쓴다
import sys; sys.path[:0]=['/home/claude/gear3d/cls/face','/home/claude/gear3d/cls/head']; from pk import *; import cv2; from pview import view
import os,shutil
if not os.path.exists('/tmp/hd_alc_0.npz'): shutil.copy('/tmp/hd_alc.npz','/tmp/hd_alc_0.npz')
z=dict(np.load('/tmp/hd_alc_0.npz')); P,N,UV,F,L=[z[q] for q in ('P','N','UV','F','L')]; T=z['T'].astype(np.float32); H,W=T.shape[:2]
c=P[F].mean(1); n=N[F].mean(1); chin=L[152,1]; ex=(L[33,0]+L[263,0])/2
nk=P[(P[:,1]<P[:,1].min()+.18)]; xc=nk[:,0].mean(); zc=np.median(nk[:,2]); r=np.hypot(c[:,0]-xc,c[:,2]-zc); print('chin',chin,'목 반지름',np.percentile(np.hypot(nk[:,0]-xc,nk[:,2]-zc),[10,50,90]),'z',P[:,2].min(),P[:,2].max())
uv=UV[F].mean(1); col=T[np.clip((uv[:,1]*H).astype(int),0,H-1),np.clip((uv[:,0]*W).astype(int),0,W-1)]
s=np.minimum(1,col.max(1)); band=(col.min(1)>105)&(col[:,2]>col[:,0]*.66)            # 머리띠
skin=(r<np.percentile(np.hypot(nk[:,0]-xc,nk[:,2]-zc),50)*1.12)&(c[:,1]<chin+.22)|(c[:,1]<P[:,1].min()+.22)
eary=(L[33,1]+chin)/2; face=(c[:,2]>L[33,2] if L.shape[1]>2 else c[:,2]>np.percentile(P[:,2],70))
hair=~skin&~band&((n[:,2]<.30)|(np.abs(c[:,0]-ex)>abs(L[263,0]-ex)*2.05)|(c[:,1]>L[10,1]+.12)); ear=(np.abs(c[:,0]-ex)<abs(L[263,0]-ex)*2.15)&(c[:,1]<L[33,1]+.06)&(c[:,1]>L[33,1]-.36)&(c[:,2]>zc+.05); hair&=~ear&((c[:,2]<.08)|(c[:,1]>.1)|(np.abs(c[:,0]-ex)>.47))&~((c[:,2]>.30)&(col[:,2]>95)&(c[:,1]<.62))
dv=np.array([.33,.48])/np.hypot(.33,.48); dd=(c[:,2]-.21)*dv[1]-(c[:,1]-.21)*dv[0]; bnd=(np.abs(dd)<.088)&(c[:,1]>.16)&(hair|band); hair&=~bnd
m=np.zeros((H,W),np.uint8); [cv2.fillConvexPoly(m,t,1) for t in np.round(UV[F[hair]]*[W,H]).astype(np.int32)]; m=cv2.dilate(m,np.ones((3,3),np.uint8)); mf=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.)[...,None]
lum=T@np.array([.3,.59,.11],np.float32); med=np.median(lum[m>0]); q=lum/med; blur=cv2.GaussianBlur(q,(0,0),6); q=np.clip((q/np.maximum(blur,.2))**1.9*blur**.8,.25,1.9)
rng=np.random.RandomState(3)
mb=np.zeros((H,W),np.uint8); [cv2.fillConvexPoly(mb,t,1) for t in np.round(UV[F[bnd]]*[W,H]).astype(np.int32)]; mb=cv2.GaussianBlur(cv2.dilate(mb,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),1.)[...,None]
base=np.array([104,38,18],np.float32); hi=np.array([172,76,38],np.float32); k=np.clip((q-.8)/1.0,0,1)[...,None]; new=base*np.minimum(q,1.15)[...,None]*(1-k)+hi*k
T=T*(1-mf)+new*mf; lb=T@np.array([.3,.59,.11],np.float32); lb=np.clip(cv2.GaussianBlur(lb,(0,0),2)/160,.72,1.05)[...,None]; z['T']=np.clip(T*(1-mb)+np.array([206,186,156],np.float32)*lb*mb,0,255).astype(np.uint8); np.savez('/tmp/hd_alc.npz',**z); print('머리카락 면',hair.sum(),len(F))
o=type('X',(),{})(); o.P,o.N,o.UV,o.F,o.T=P,N,UV,F,z['T']; Image.fromarray(np.concatenate([view(o,0,0,1,480,y)[0] for y in (0,-.8,1.57,3.14,.8)],1)).save('/tmp/hf.jpg',quality=88)
