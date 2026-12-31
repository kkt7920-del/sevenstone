# 변신한 모습의 손끝에 가늘고 긴 칼손톱을 더한다: g_bdalu → g_alu
from ultra import *
def claws2(b):
    V=[];Fa=[];Jj=[];C=[]; Jb=np.frombuffer(b.it['J'],np.uint8).reshape(-1,4); Wb=np.frombuffer(b.it['W'],np.uint8).reshape(-1,4)
    for s in 'RL':
        w=np.array(JP[s+'_Wrist']); e=np.array(JP[s+'_Elbow']); f=(w-e)/np.linalg.norm(w-e); k=IX[s+'_Wrist']; hp=b.P[np.where(Jb==k,Wb,0).sum(1)>200]; q=(hp-w)@f; tip=hp[q>np.percentile(q,88)]; c=tip.mean(0); fr=np.array([0,0,1.]); fr-=f*(fr@f); fr/=np.linalg.norm(fr); z=(tip-c)@fr; ot=np.cross(f,fr); sg=1 if s=='R' else -1
        for j in range(4):
            u=(j-1.5)/1.5; base=c+fr*np.interp((u+1)/2,[0,1],np.percentile(z,[12,88]))-f*.016; ln=.088*(1-.16*abs(u)); d0=f+fr*u*.20; d0/=np.linalg.norm(d0); cur=-ot*sg*.42; n0=len(V); R=5; K=8
            for m in range(K):
                t=m/(K-1); ctr=base+d0*ln*t+cur*ln*t*t; rad=.0052*(1-t)**.7+.0003; a1=fr; a2=np.cross(d0,fr)
                for r in range(R): an=2*np.pi*r/R; V.append(ctr+a1*np.cos(an)*rad*.55+a2*np.sin(an)*rad*1.3); C.append(t); Jj.append(k)
            for m in range(K-1):
                for r in range(R): a=n0+m*R+r; b_=n0+m*R+(r+1)%R; Fa+=[[a,b_,a+R],[b_,b_+R,a+R]]
    return np.array(V),np.array(Fa),np.array(Jj),np.array(C)
b=B('bdalu'); T=b.T.astype(float); H,W=T.shape[:2]; V,Fc,Jc,C=claws2(b); n=np.zeros_like(V); fn=np.cross(V[Fc[:,1]]-V[Fc[:,0]],V[Fc[:,2]]-V[Fc[:,0]]); [np.add.at(n,Fc[:,j],fn) for j in range(3)]; n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; ctr=np.array([V[i//40*40:i//40*40+40].mean(0) for i in range(len(V))])
if (n*(V-ctr)).sum(1).mean()<0: Fc=Fc[:,::-1]; n=-n
occ=np.zeros((H,W),np.uint8); [cv2.fillConvexPoly(occ,t,1) for t in np.round(b.UV[b.F]*[W,H]).astype(np.int32)]; occ=cv2.dilate(occ,np.ones((5,5),np.uint8)); f=cv2.erode(1-occ,np.ones((26,26),np.uint8),anchor=(0,0),borderValue=0); y,x=np.where(f>0); print('빈칸',len(x)); x0,y0=x[0],y[0]
for i in range(26): t=i/25; T[y0+i,x0:x0+26]=np.array([60,62,70])*(1-t)+np.array([236,238,248])*t
Jb=np.frombuffer(b.it['J'],np.uint8).reshape(-1,4); Wb=np.frombuffer(b.it['W'],np.uint8).reshape(-1,4); UVc=np.stack([np.full(len(V),(x0+13)/W),(y0+1.5+C*22)/H],1); n0=len(b.P); Fs=[b.F[a//3:(a+k)//3] for a,k in b.M['ranges']]; Fs[1]=np.r_[Fs[1],Fc+n0]; rng=[];p=0
for f_ in Fs: rng.append([p,len(f_)*3]); p+=len(f_)*3
save(b,'alu',np.r_[b.P,V],np.r_[b.N,n],np.r_[b.UV,UVc],np.concatenate(Fs),np.r_[Jb,np.stack([Jc]*4,1)],np.r_[Wb,np.tile([255,0,0,0],(len(V),1))],T,rng)
