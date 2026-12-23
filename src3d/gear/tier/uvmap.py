# 몸 그림의 점마다 몸 위 자리·구역을 구한다: uvmap.py <몸 파일들>
import sys,numpy as np,cv2; sys.path[:0]=['/home/claude/gear3d/cls/face']; from pk import *
def go(k,S=2048):
    b=B(k); A=b.P.astype(np.float32); M=np.zeros((S,S,3),np.float32); Z=np.full((S,S),255,np.uint8); uv=b.UV*S-.5; zi=np.concatenate([np.full(n//3,z) for z,(a,n) in enumerate(b.r)]); I=b.F[:len(zi)]; q=uv[I]; D=(q[:,1,0]-q[:,0,0])*(q[:,2,1]-q[:,0,1])-(q[:,2,0]-q[:,0,0])*(q[:,1,1]-q[:,0,1])
    ln=np.max([np.linalg.norm(q[:,i]-q[:,j],axis=1) for i,j in((0,1),(1,2),(2,0))],0); pl=np.max([np.linalg.norm(A[I[:,i]]-A[I[:,j]],axis=1) for i,j in((0,1),(1,2),(2,0))],0); rt=ln/np.maximum(pl,1e-5); good=(rt<np.median(rt)*3.2)&(np.abs(D)>1e-9)
    for ti in np.argsort(-np.abs(D)):
        if not good[ti]: continue
        t=I[ti]; Q=q[ti]; x0,y0=np.maximum(np.floor(Q.min(0)).astype(int)-1,0); x1,y1=np.minimum(np.ceil(Q.max(0)).astype(int)+2,S); X,Y=np.meshgrid(np.arange(x0,x1),np.arange(y0,y1)); v0=Q[1]-Q[0];v1=Q[2]-Q[0]; dx,dy=X-Q[0][0],Y-Q[0][1]; b_=(dx*v1[1]-v1[0]*dy)/D[ti]; c=(v0[0]*dy-dx*v0[1])/D[ti]; a_=1-b_-c; m=(a_>-.12)&(b_>-.12)&(c>-.12); w=a_[...,None]*A[t[0]]+b_[...,None]*A[t[1]]+c[...,None]*A[t[2]]; M[y0:y1,x0:x1][m]=w[m]; Z[y0:y1,x0:x1][m]=zi[ti]
    np.savez_compressed(f'/tmp/tx/{k}.npz',M=M.astype(np.float16),Z=Z,T=b.T); print(k,(Z<255).mean().round(3),int((~good).sum()))
if __name__=='__main__': [go(k) for k in sys.argv[1:]]
