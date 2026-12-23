# 전사·견습기사: 줄이다가 깨진 머리를 원본(sword1b.glb)에서 다시 떠 온다
exec(open('/tmp/wh.py').read().split('L,U,C=')[0])
vis=np.load('/tmp/war_vis.npy'); HF=o.F[q]
_,pi=np.unique(np.round(o.P*20000).astype(int),axis=0,return_inverse=True); pi=pi.ravel(); E={}
E3=np.sort(np.concatenate([pi[HF[:,[0,1]]],pi[HF[:,[1,2]]],pi[HF[:,[2,0]]]]),1); ek=E3[:,0].astype(np.int64)*10**6+E3[:,1]; n=len(HF); tid=np.tile(np.arange(n),3)
for _ in range(2):
    ve=np.isin(ek,ek[vis[tid]]); cnt=np.bincount(tid,ve,n); vis|=cnt>=2
print('보이는 면',vis.sum()); HF=HF[vis]
b=B('war'); V0=b.M['n']; a,m=b.r[3]; keep=b.F[:a//3]
u,inv=np.unique(keep,return_inverse=True); keep=inv.reshape(-1,3)   # 옛 머리 점 버리기
hv,hi=np.unique(HF,return_inverse=True); hi=hi.reshape(-1,3); Q=b.M['q']
pos=np.zeros((len(hv),4),np.int16); pos[:,:3]=np.round(np.clip(o.P[hv]/Q,-1,1)*32767); nor=np.zeros((len(hv),4),np.int8); nor[:,:3]=np.round(o.N[hv]*127); uv=np.round(np.clip(o.UV[hv],0,1)*65535).astype(np.uint16)
j=J[hv].astype(np.uint8); w=np.round(Wt[hv]*255); w[np.arange(len(hv)),w.argmax(1)]+=255-w.sum(1); w=w.astype(np.uint8); j[w==0]=0
rows=np.concatenate([pos.view(np.uint8).reshape(len(hv),8),nor.view(np.uint8),uv.view(np.uint8).reshape(len(hv),4),j,w],1); ur,ri=np.unique(rows,axis=0,return_inverse=True); ri=ri.ravel(); hi=ri[hi]; print('점',len(hv),'→',len(ur),'합',len(u)+len(ur))
def cat(k,s,c,t): old=np.frombuffer(b.it[k],np.uint8).reshape(V0,-1)[u]; return np.concatenate([old,ur[:,s:s+c]]).tobytes()
for k,s,c in (('pos',0,8),('nor',8,4),('uv',12,4),('J',16,4),('W',20,4)): b.it[k]=cat(k,s,c,0)
F=np.concatenate([keep,hi+len(u)]).astype(np.uint16); b.it['idx']=F.tobytes(); M=b.M; M['n']=len(u)+len(ur); M['ranges'][3]=[a,len(hi)*3]; b.it['man']=json.dumps(M).encode(); assert M['n']<65535
import shutil,os; os.path.exists('/home/claude/gear3d/cls/face/g_war_old.wasm') or shutil.copy(O+'g_war.wasm','/home/claude/gear3d/cls/face/g_war_old.wasm')
wr(b,O+'g_war.wasm')
