# 새 머리를 게임 몸에 맞춰 크기·자리를 잡고, 머리 뼈에 묶어 out/g_hd<k>.wasm 으로 만든다
import sys,os; sys.path[:0]=['/home/claude/gear3d/cls/face','/home/claude/gear3d/sculpt','/home/claude/gear3d']; from pk import *; import mesh,cv2,importlib
from scipy.spatial import cKDTree
from bundle import write_bin,bin_to_wasm
# s 크기, eye (몸에서 눈 높이), nz 코끝 z, dz 앞뒤 눌림, cx 좌우, neck 목 끝 굵기, ext 목 늘임, hat 모자 모양
C={'spr':dict(s=.214,eye=.2635,eye0=.052,nz=.108,dz=.88,cx=-.002,neck=.80,ext=.045,hat='spirit.hatshape',ring=.965,tris=13000)}
def ss(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def go(k,pack=True):
    c=C[k]; z=np.load(f'/tmp/hd_{k}.npz'); P,N,UV,F,T=[z[q] for q in ('P','N','UV','F','T')]; P=P.astype(float).copy()
    # 떠 있는 머리카락 조각을 뺀다
    from scipy.sparse import csr_matrix; from scipy.sparse.csgraph import connected_components
    _,inv=np.unique(np.round(P/.0005).astype(np.int64),axis=0,return_inverse=True); inv=inv.ravel(); f=inv[F]; I=np.r_[f[:,0],f[:,1]]; J=np.r_[f[:,1],f[:,2]]; nc,lab=connected_components(csr_matrix((np.ones(len(I)),(I,J)),(inv.max()+1,)*2),False); cnt=np.bincount(lab[f[:,0]]); keep=cnt[lab[f[:,0]]]>len(F)*.02; print('조각',nc,'뺀 면',int((~keep).sum())); F=F[keep]
    # 목: 잘린 면을 따라 가늘게 하고 아래로 늘인다
    lo=P[:,1]<-.33; A=P[lo&(np.abs(P[:,0])<.12)]; zf,zb=A[A[:,1].argmin()],A[A[:,2].argmin()]; sl=(zf[1]-zb[1])/(zf[2]-zb[2]); t=P[:,1]-(zf[1]+(P[:,2]-zf[2])*sl); u=1-ss(t,.0,.11); neck=u*(P[:,1]<-.2); zc=(zf[2]+zb[2])/2; kx=1-(1-c['neck'])*neck; P[:,0]*=kx; P[:,2]=zc+(P[:,2]-zc)*kx; P[:,1]-=neck**2*c['ext']/c['s']; print('목',zf.round(3),zb.round(3))
    cap=(N[F].mean(1)[:,1]<-.8)&(t[F].max(1)<.012); F=F[~cap]
    Q=np.stack([P[:,0]*c['s']+c['cx'],(P[:,1]-c['eye0'])*c['s']+c['eye'],(P[:,2]-P[:,2].max())*c['s']*c['dz']+c['nz']],1); N=N.astype(float).copy(); N[:,2]/=c['dz']; N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    if c.get('ring'):   # 모자 띠 안쪽으로 머리카락을 눌러 준다
        HS=importlib.import_module(c['hat']); t_=np.arctan2((Q[:,0]-HS.C[0])/HS.RX,(Q[:,2]-HS.C[2])/HS.RZ); r_=np.hypot((Q[:,0]-HS.C[0])/HS.RX,(Q[:,2]-HS.C[2])/HS.RZ); a_=ss(Q[:,1],HS.y0(t_)-.075,HS.y0(t_)-.002); k_=np.where(r_>c['ring'],1+(c['ring']/np.maximum(r_,1e-6)-1)*a_,1); Q[:,0]=HS.C[0]+(Q[:,0]-HS.C[0])*k_; Q[:,2]=HS.C[2]+(Q[:,2]-HS.C[2])*k_
    # 그림 조각 바깥의 빈 곳을 가까운 색으로 채운다 (잔금 방지)
    from scipy.ndimage import distance_transform_edt; cov=np.zeros(T.shape[:2],np.uint8); H_=T.shape[0]; tri=np.round(UV[F]*H_*16).astype(np.int32); [cv2.fillConvexPoly(cov,q_,1,cv2.LINE_8,4) for q_ in tri]; cov=cv2.erode(cov,np.ones((3,3),np.uint8)); ii=distance_transform_edt(cov==0,return_distances=False,return_indices=True); T=T[ii[0],ii[1]]
    p,n,v,ix=mesh.simp('hd'+k,Q.astype(np.float32),N.astype(np.float32),UV.astype(np.float32),F.astype(np.uint32),c['tris']); print('면',len(ix),'점',len(p),'범위',p.min(0).round(3),p.max(0).round(3))
    import pk; pk.O='/home/claude/gear3d/cls/face/old/'; b=B(k+'_2'); pk.O=O; a0,n0=b.r[3]; h=np.unique(b.F[a0//3:(a0+n0)//3]); J=np.frombuffer(b.it['J'],np.uint8).reshape(-1,4)[h]; W=np.frombuffer(b.it['W'],np.uint8).reshape(-1,4)[h]; bn=np.unique(J); D=np.zeros((len(h),256)); np.put_along_axis(D,J.astype(int),0,1)
    for j in range(4): D[np.arange(len(h)),J[:,j]]+=W[:,j]/255.
    d,i=cKDTree(b.P[h]).query(p,k=8); w=1/(d+.004); w/=w.sum(1,keepdims=True); E=(D[i]*w[...,None]).sum(1); o=np.argsort(-E,1)[:,:4]; e=np.take_along_axis(E,o,1); e[e<.02]=0; e/=e.sum(1,keepdims=True); e8=np.round(e*255).astype(int); e8[:,0]+=255-e8.sum(1); o=np.where(e8>0,o,o[:,:1])
    hn=len(ix)
    if c['hat']: HS=importlib.import_module(c['hat']); hd=np.all([HS.hidden(p[ix[:,j]]) for j in range(3)],0); ix=np.concatenate([ix[~hd],ix[hd]]); hn=int((~hd).sum()); print('모자 아래 면',int(hd.sum()))
    T1=cv2.resize(T,(1024,1024),interpolation=cv2.INTER_AREA); ok,wb=cv2.imencode('.webp',T1[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,92]); q=np.abs(p).max(); pos=np.zeros((len(p),4),'<i2'); pos[:,:3]=np.round(p/q*32767); nor=np.zeros((len(p),4),'i1'); nor[:,:3]=np.round(np.clip(n/np.linalg.norm(n,axis=1,keepdims=True),-1,1)*127)
    it={'pos':pos.tobytes(),'nor':nor.tobytes(),'uv':np.round(np.clip(v,0,1)*65535).astype('<u2').tobytes(),'idx':ix.astype('<u2').tobytes(),'J':o.astype('u1').tobytes(),'W':e8.astype('u1').tobytes(),'webp':wb.tobytes(),'man':json.dumps({'n':len(p),'q':float(q),'ranges':[[0,len(ix)*3]],'hatn':hn*3}).encode()}; write_bin(O+'t.bin',it); bin_to_wasm(O+'t.bin',O+f'g_hd{k}.wasm'); os.remove(O+'t.bin'); print('크기',os.path.getsize(O+f'g_hd{k}.wasm')//1024,'K')
def body(k,src):
    # 몸에서 옛 머리를 뺀다. 머리 묶음에 섞여 있던 옷깃만 남긴다
    import pk; b=B.__new__(B); o_=pk.O; b.__init__(k) if src is None else None
    if src is not None: pk.O=os.path.dirname(src)+'/'; b=B(os.path.basename(src)[2:-5]); pk.O=o_
    a,n=b.r[3]; F=b.F[a//3:(a+n)//3]; uv=b.UV[F].mean(1); H,W=b.T.shape[:2]
    S=[]; 
    for w in ((1/3,1/3,1/3),(.6,.2,.2),(.2,.6,.2),(.2,.2,.6)): q=(b.UV[F]*np.array(w)[None,:,None]).sum(1); S.append(b.T[np.clip((q[:,1]*H).astype(int),0,H-1),np.clip((q[:,0]*W).astype(int),0,W-1)].astype(float))
    c=np.mean(S,0); y=b.P[F].mean(1)[:,1]; cloth=((c[:,2]>c[:,0]*1.12)|((c[:,0]>c[:,1]*2.4)&(c[:,1]<75)&(c[:,0]>70)))&(y<.245)
    # 이웃 다수결로 다듬는다
    _,inv=np.unique(np.round(b.P/.0008).astype(int),axis=0,return_inverse=True); inv=inv.ravel(); f=inv[F]
    for _ in range(4): s=np.zeros(inv.max()+1); m=s.copy(); [np.add.at(s,f[:,j],cloth) for j in range(3)]; [np.add.at(m,f[:,j],1) for j in range(3)]; r=(s/np.maximum(m,1))[f].mean(1); cloth=np.where(r>.62,True,np.where(r<.38,False,cloth))&(y<.25)
    G0=b.F[:b.r[0][1]//3]; q=b.UV[G0].mean(1); c0=b.T[np.clip((q[:,1]*H).astype(int),0,H-1),np.clip((q[:,0]*W).astype(int),0,W-1)].astype(float); m0=b.P[G0].mean(1); sk=(c0[:,0]>110)&(c0[:,0]>c0[:,1]*1.2)&(c0[:,1]>c0[:,2]*1.05)&(c0[:,1]>70)&(m0[:,1]>.150)&(m0[:,1]<.23)&(np.abs(m0[:,0])<.055); print('몸에 남은 옛 목 살',int(sk.sum())); G0=G0.copy(); G0[sk]=0   # 넓이 없는 면으로
    I=np.concatenate([G0,b.F[b.r[0][1]//3:a//3],F[cloth]]); u,ix=np.unique(I,return_inverse=True); ix=ix.reshape(-1,3); print('남긴 옷깃',int(cloth.sum()),'/',len(F),'점',len(b.P),'→',len(u))
    for kk,w_ in (('pos',8),('nor',4),('uv',4),('J',4),('W',4)): b.it[kk]=np.frombuffer(b.it[kk],np.uint8).reshape(-1,w_)[u].tobytes()
    b.it['idx']=ix.astype('<u2').tobytes(); b.M['n']=len(u); b.M['ranges'][3]=[a,int(cloth.sum())*3]; b.M.pop('hatn',None); b.it['man']=json.dumps(b.M).encode(); wr(b,O+f'g_{k}.wasm')
if __name__=='__main__': go(sys.argv[1]); body(sys.argv[1],'/home/claude/gear3d/cls/face/old/g_'+sys.argv[1]+'_2.wasm')
