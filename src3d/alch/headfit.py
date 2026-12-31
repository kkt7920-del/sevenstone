# 연금술사: 몸이 가진 머리카락·머리띠는 그대로 두고 얼굴만 새로 만든 것으로 바꾼다 → out/g_alc.wasm + g_hdalc.wasm
import sys; sys.path[:0]=['/home/claude/gear3d/cls/face','/home/claude/gear3d/cls/head']; from attach2 import *; import attach2 as A
z=dict(np.load('/tmp/hd_alc_0.npz')); P,N,F,L,UV,T=[z[q] for q in ('P','N','F','L','UV','T')]; c=P[F].mean(1); n=N[F].mean(1); ex=(L[33,0]+L[263,0])/2; ew=abs(L[263,0]-L[33,0])
# 새 머리에서는 얼굴·귀·목만 쓴다
nk=P[(P[:,1]<P[:,1].min()+.18)]; xc=nk[:,0].mean(); zc=np.median(nk[:,2]); r=np.hypot(c[:,0]-xc,c[:,2]-zc); H,W=T.shape[:2]; u_=UV[F].mean(1); col=T[np.clip((u_[:,1]*H).astype(int),0,H-1),np.clip((u_[:,0]*W).astype(int),0,W-1)].astype(float)
neck=(c[:,1]<L[152,1]+.12)&(r<.44)|(c[:,1]<P[:,1].min()+.25); face=(c[:,2]>-.10)&(np.abs(c[:,0]-ex)<ew*.98)&(c[:,1]<L[10,1]+.30)&(c[:,1]>L[152,1]-.1); k=neck|face; z['F']=F[k]; np.savez('/tmp/hd_alc.npz',**z); print('쓰는 면',k.sum(),len(F))
hair=lambda c:(c[:,0]>c[:,2]*2.3)&(c[:,0]>c[:,1]*1.55)|(c.max(1)<70)&(c[:,0]>c[:,2]*1.5)
top=lambda p:.264-9*p[:,0]**2
fr=lambda p:(p[:,2]>.018)&(np.abs(p[:,0])<.042)&(p[:,1]<top(p))&(p[:,1]>.150)
band=lambda c,p:(c.min(1)>62)&(c[:,0]<c[:,2]*1.9)&(((p[:,1]>.235)&~fr(p))|((p[:,2]<-.02)&(p[:,1]>.150)&(np.abs(c[:,0]-c[:,2])>18)&(c[:,0]>c[:,2])))
A.C['alc']=dict(src='bdalc',body='alc',new=1,hat=None,neck=.80,ext=.045,skin=0,s=None,tris=8500,dz=.9,
  keep3=lambda c,p:((hair(c)&(p[:,1]>.128)&~((np.abs(p[:,0])<.030)&(p[:,2]>.03)&(p[:,1]<.235)))|band(c,p)),
  gone=lambda c,p:fr(p)|(sk2(c)&~hair(c)&(p[:,1]>.118)&(np.abs(p[:,0])<.026)&(p[:,2]>-.01)&(p[:,1]<.2)))
A.go('alc')
from hv3 import *
