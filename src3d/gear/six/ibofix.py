# 아이언봇 몸: 긴 목을 줄이고 머리를 조금 키운다 → g_ibo.  메카닉이 쓰는 전투 헬멧(모양만) → g_ckm
import sys; sys.path[:0]=['/home/claude/gear3d/cls/face','/home/claude/gear3d/cls/head']; from pk import *
def put(b,P,name): q=float(np.abs(P).max()); b.M['q']=q; b.M['n']=len(P); b.it['pos']=np.concatenate([np.round(P/q*32767).astype('<i2'),np.zeros((len(P),1),'<i2')],1).tobytes(); b.it['man']=json.dumps(b.M).encode(); wr(b,O+f'g_{name}.wasm')
b=B('bdibo'); P=b.P.copy(); F=b.F; a,n=b.r[3]; hv=np.unique(F[a//3:(a+n)//3]); print('머리 구역',P[hv].min(0).round(3),P[hv].max(0).round(3))
y=P[:,1]; ax=np.hypot(P[:,0]+.002,P[:,2]); hd=(y>.150)&(ax<.085)&(np.abs(P[:,0])<.075); cut=lambda y:np.where(y<.150,y,np.where(y<.212,.150+(y-.150)*.50,y-.031)); P[hd,1]=cut(y[hd])
h2=hd&(b.P[:,1]>.205); c=np.array([-.002,.176,.004]); P[h2]=c+(P[h2]-c)*[1.10,1.06,1.10]; put(b,P,'ibo')
# 헬멧
m=B('bdibo'); f=m.F[a//3:(a+n)//3]; f=f[m.P[f].mean(1)[:,1]>.212]; u,ix=np.unique(f,return_inverse=True); Q=m.P[u]; lo,hi=Q.min(0),Q.max(0); h=B('hdmec'); T=h.P[h.P[:,1]>.17]; print('머리',T.min(0).round(3),T.max(0).round(3),'헬멧',lo.round(3),hi.round(3))
s=np.array([1.16,1.28,1.28]); c0=np.array([(lo[0]+hi[0])/2,hi[1],(lo[2]+hi[2])/2]); Q=(Q-c0)*s+np.array([-.004,.318,.002]); N=m.N[u]/s; N/=np.linalg.norm(N,axis=1,keepdims=True); print('→',Q.min(0).round(3),Q.max(0).round(3))
for kk,w in (('uv',4),): m.it[kk]=np.frombuffer(m.it[kk],np.uint8).reshape(-1,w)[u].tobytes()
nor=np.zeros((len(u),4),np.int8); nor[:,:3]=np.round(N*127); m.it['nor']=nor.tobytes(); J=np.zeros((len(u),4),np.uint8); J[:,0]=5; W=np.zeros((len(u),4),np.uint8); W[:,0]=255; m.it['J']=J.tobytes(); m.it['W']=W.tobytes(); ix=ix.reshape(-1,3); m.it['idx']=ix.astype('<u2').tobytes(); m.M['ranges']=[[0,0],[0,0],[0,0],[0,ix.size]]; m.M.pop('grip',None)
im=Image.fromarray(m.T).resize((64,64)); bb=io.BytesIO(); im.save(bb,'webp',quality=60); m.it['webp']=bb.getvalue(); put(m,Q,'ckm')
