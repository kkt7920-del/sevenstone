# 이단심판관 몸의 그림 펼침(UV)마다 몸 위 자리를 구해 둔다
import sys,json,numpy as np,cv2,io
from PIL import Image
sys.path.insert(0,'/home/claude/deploy3'); from bundle import read_wasm
d=read_wasm('/home/claude/gear3d/out/g_iqb.wasm'); m=json.loads(d['man']); P=np.frombuffer(d['pos'],'<i2').reshape(-1,4)[:,:3]/32767*m['q']; N=np.frombuffer(d['nor'],'i1').reshape(-1,4)[:,:3]/127; U=np.frombuffer(d['uv'],'<u2').reshape(-1,2)/65535; I=np.frombuffer(d['idx'],'<u2').reshape(-1,3); S=2048
T=np.array(Image.open(io.BytesIO(d['webp'])).convert('RGB')); print(T.shape,m['ranges'],P.min(0),P.max(0)); Image.fromarray(T).resize((1024,1024)).save('/tmp/iqx/tex.jpg')
A=np.concatenate([P,N],1).astype(np.float32); M=np.zeros((S,S,6),np.float32); Z=np.full((S,S),255,np.uint8); uv=U*S-.5
zi=np.concatenate([np.full(n//3,z) for z,(a,n) in enumerate(m['ranges'])]); I=I[:len(zi)]
ar=lambda a,b,c:np.linalg.norm(np.cross(b-a,c-a),axis=1) if a.shape[1]==3 else np.abs((b-a)[:,0]*(c-a)[:,1]-(b-a)[:,1]*(c-a)[:,0])
ua=ar(U[I[:,0]],U[I[:,1]],U[I[:,2]]); pa=ar(P[I[:,0]],P[I[:,1]],P[I[:,2]]); rt=ua/np.maximum(pa,1e-9); md=np.median(rt[pa>1e-6]); L=lambda a,b:np.linalg.norm(a-b,axis=1); ln=np.max([L(U[I[:,i]],U[I[:,j]])/np.maximum(L(P[I[:,i]],P[I[:,j]]),1e-4) for i,j in((0,1),(1,2),(2,0))],0); good=(rt<md*4)&(ln<np.sqrt(md)*3.2); print('버린 조각',int((~good).sum()),len(I))
for z,_ in ((0,0),):
    for ti in np.argsort(-ua):
        if not good[ti]: continue
        t=I[ti]; z=zi[ti]
        q=uv[t]; x0,y0=np.floor(q.min(0)).astype(int)-1; x1,y1=np.ceil(q.max(0)).astype(int)+2; x0=max(0,x0);y0=max(0,y0);x1=min(S,x1);y1=min(S,y1)
        X,Y=np.meshgrid(np.arange(x0,x1),np.arange(y0,y1)); v0=q[1]-q[0];v1=q[2]-q[0]; D=v0[0]*v1[1]-v1[0]*v0[1]
        if abs(D)<1e-9: continue
        dx,dy=X-q[0][0],Y-q[0][1]; b=(dx*v1[1]-v1[0]*dy)/D; c=(v0[0]*dy-dx*v0[1])/D; a_=1-b-c; k=(a_>-.12)&(b>-.12)&(c>-.12); w=a_[...,None]*A[t[0]]+b[...,None]*A[t[1]]+c[...,None]*A[t[2]]; s=M[y0:y1,x0:x1]; s[k]=w[k]; Z[y0:y1,x0:x1][k]=z
np.savez('/tmp/iqx/uvm.npz',M=M.astype(np.float16),Z=Z); print((Z<255).mean(),[int((Z==z).sum()) for z in range(4)])
