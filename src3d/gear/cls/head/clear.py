# 머리 장비가 새 얼굴 속으로 파묻히지 않게 겉으로 밀어낸다: clear.py <머리> <간격> 장비들
import sys; sys.path[:0]=['/home/claude/gear3d/cls/face','/home/claude/gear3d/cls/head']; from pk import *; import pk
from scipy.spatial import cKDTree
OLD='/home/claude/gear3d/cls/face/old/'
def go(k,names,gap=.0018,pre=None,deep=.016,y0=-9):
    h=B('hd'+k); F=h.F; C=h.P[F].mean(1); n=np.cross(h.P[F[:,1]]-h.P[F[:,0]],h.P[F[:,2]]-h.P[F[:,0]]); a=np.linalg.norm(n,axis=1); ok=a>1e-9; C=C[ok]; n=n[ok]/a[ok][:,None]; vn=h.N[F].mean(1)[ok]; n*=np.sign((n*vn).sum(1))[:,None]; t=cKDTree(C)
    for x in names:
        pk.O=OLD; o=B(x); pk.O=O; a0,c0=o.r[3]; 
        if not c0: continue
        ids=np.unique(o.F[a0//3:(a0+c0)//3]); P=o.P.copy()
        if pre: P[ids]=pre(P[ids])
        _,inv=np.unique(np.round(P[ids]/.0002).astype(int),axis=0,return_inverse=True); inv=inv.ravel(); tot=0
        for it in range(3):
            q=P[ids]; d,i=t.query(q,k=12); w=1/(d+.002); w/=w.sum(1,keepdims=True); nn=(n[i]*w[...,None]).sum(1); nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9; sd=(((q[:,None]-C[i])*n[i]).sum(2)*w).sum(1); need=np.where((sd<gap)&(sd>-deep)&(d[:,0]<.022)&(q[:,1]>y0),gap-sd,0); m=np.zeros(inv.max()+1); np.maximum.at(m,inv,need); E_=inv[np.searchsorted(ids,o.F[a0//3:(a0+c0)//3])]; m0=m.copy()
            for _ in range(3): z_=np.zeros_like(m); w_=np.zeros_like(m); [(np.add.at(z_,E_[:,a_],m[E_[:,b_]]),np.add.at(w_,E_[:,a_],1)) for a_ in range(3) for b_ in range(3) if a_!=b_]; m=np.maximum(m0*.9,.5*m+.5*z_/np.maximum(w_,1)) if k=='fit' else m
            N_=np.zeros((inv.max()+1,3)); np.add.at(N_,inv,nn); N_/=np.linalg.norm(N_,axis=1,keepdims=True)+1e-9; P[ids]=q+N_[inv]*m[inv][:,None]; tot=max(tot,m.max())
        q_=np.abs(P).max(); pos=np.frombuffer(o.it['pos'],np.int16).reshape(len(P),4).copy(); pos[:,:3]=np.round(P/q_*32767); o.it['pos']=pos.tobytes(); o.M['q']=float(q_); o.it['man']=json.dumps(o.M).encode(); wr(o,O+f'g_{x}.wasm'); print(x,'민 거리',round(tot,4))
if __name__=='__main__':
    k=sys.argv[1]
    if k=='fit':
        def pre(p):   # 머리띠를 새 띠 폭만큼 넓힌다 (꼬리·매듭은 그대로)
            q=p.copy(); fr=np.clip((p[:,2]+.03)/.06,0,1); mid=.2645*fr+.2415*(1-fr); b=(p[:,1]>.218); q[b,1]=mid[b]+(p[b,1]-mid[b])*1.32+.0015; return q
        go(k,sys.argv[2:],.0022,pre,.016,.215)
    else: go(k,sys.argv[2:])
