import sys,numpy as np; from vz import load
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
from scipy.spatial import cKDTree
for k in sys.argv[1:]:
    P=load(f'glb/{k}.glb'); rng=np.random.default_rng(1); Q=P[rng.choice(len(P),4000,replace=False)]
    T=Q[Q[:,1]>-.05]   # 몸통·머리
    best=None
    for a in np.arange(-50,51,2.0):
        r=a*np.pi/180; X=Q[:,0]*np.cos(r)+Q[:,2]*np.sin(r); Z=-Q[:,0]*np.sin(r)+Q[:,2]*np.cos(r); W=np.stack([X,Q[:,1],Z],1); up=W[:,1]>np.percentile(W[:,1],35); W=W[up]
        for x0 in np.arange(np.median(W[:,0])-.04,np.median(W[:,0])+.041,.01):
            m=W.copy(); m[:,0]=2*x0-m[:,0]; e=np.minimum(cKDTree(W).query(m)[0],.05).mean()
            if best is None or e<best[0]: best=(e,a,x0)
    e,a,x0=best; r=a*np.pi/180; W=np.stack([P[:,0]*np.cos(r)+P[:,2]*np.sin(r)-x0,P[:,1],-P[:,0]*np.sin(r)+P[:,2]*np.cos(r)],1); print(k,'yaw',a,'x0',round(x0,3),'오차',round(e,4),W.min(0).round(2),W.max(0).round(2)); np.save(f'/dev/shm/{k}.npy',W)
    f,A=plt.subplots(2,2,figsize=(15,13))
    for ax,(sel,i,j,t) in zip(A.flat,[(W[:,0]>0,2,1,'left +x side'),(W[:,0]<=0,2,1,'right -x side'),(W[:,1]>-9,2,0,'top'),(W[:,1]>-9,0,1,'front')]):
        ax.scatter(W[sel,i],W[sel,j],s=1.2,c=W[sel,1] if t=='top' else W[sel,3-i-j] ,cmap='viridis'); ax.set_aspect('equal'); ax.set_title(k+' '+t); ax.set_xticks(np.arange(-.6,.61,.1) if i==2 else np.arange(-.3,.31,.1)); ax.set_yticks(np.arange(-.5,.51,.05)); ax.grid(alpha=.5); ax.set_xlim(W[:,i].min()-.02,W[:,i].max()+.02); ax.set_ylim(W[:,j].min()-.02,W[:,j].max()+.02)
    plt.tight_layout(); plt.savefig(f'/dev/shm/lm_{k}.jpg',dpi=70); plt.close()
