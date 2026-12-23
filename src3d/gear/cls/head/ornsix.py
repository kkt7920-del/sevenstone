# 새 직업의 등급 장식: 이미 새 몸에 맞춘 다른 직업의 장식을 옮긴다. ornsix.py mag tam elm
from refit import *
Q={'dru':dict(src='oq',sb='iqb',pre='og',z=(0,1,2),big=1.5,fix=1),
 'mag':dict(src='ox',sb='war',pre='om',z=(1,2)),
 'tam':dict(src='oa',sb='arc',sh='hdarc',pre='ob',z=(2,3),rim=.300,EA=.2337,EB=.2185),
 'elm':dict(src='ol',sb='lan',sh='hdlan',pre='oe',z=(2,3),ymax=-.27,rim=.285,EA=.216,EB=.2149)}
LO={}
def bigger(o,k,oS,nS,P):   # 덩치가 큰 몸: 장식 덩어리를 제자리에서 키우고, 몸 겉면이 멀어진 만큼 바깥으로
    for i in range(3):
        F=zone(o,i)
        if not len(F): continue
        g=cluster(o.P,F)
        for j in range(g.max()+1): v=np.unique(F[g==j]); c=o.P[v].mean(0); s_=k if i==0 else k*.92; P[v]=c*np.array([1.18 if i<2 else 1.05,1,1.1])+(o.P[v]-c)*s_
    o.P=P.copy()
def one(k):
    q=Q[k]; ob=B(q['sb']); nb=B(k); oS=Surf(ob.P,ob.F,ob.N); nS=Surf(nb.P,nb.F,nb.N); h=B('hd'+k) if 3 in q['z'] else None
    if 3 in q['z']: hA=B(q['sh']); hS=Surf(h.P,h.F,h.N)
    for t in 'NRELMS':
        o=B(q['src']+(t if 'fix' not in q else 'N')); tx_=B(q['src']+t).it['webp']; o.it['webp']=tx_; P=o.P.copy(); print(q['pre']+t); (bigger(o,q['big'],oS,nS,P) if 'big' in q else None); body(o,P,oS,nS)
        if 'fix' in q: P0=P
        A=[zone(o,i) if i in q['z'] else np.zeros((0,3),np.int64) for i in range(4)]
        if 'fix' in q:   # 곰: 어깨판을 안쪽으로 내려 붙이고, 어깨 뿔과 가슴 십자는 뺀다
            c=cluster(o.P,A[0]); keep=np.ones(len(A[0]),bool)
            for j in range(c.max()+1):
                m=c==j; v=np.unique(A[0][m]); s=np.sign(P[v][:,0].mean())
                if abs(P[v][:,0].mean())<.06: keep[m]=False; continue
                P[v]+=np.array([-s*.040,-.026,.0]); print('  어깨',int(m.sum()))
            A[0]=A[0][keep]
        if 'ymax' in q: c=cluster(o.P,A[2]); A[2]=A[2][np.array([P[np.unique(A[2][c==j])][:,1].mean()<q['ymax'] for j in range(c.max()+1)])[c]]
        if 3 in q['z']: v=np.unique(A[3]); P[v],rB=head(P[v],hA.P,q['EA'],h.P,q['EB'],q['rim'],dy=q.get('dy',0),mul=q.get('mul',1.)); clear(P,v,A[3],hS)
        r=[];p=0
        for f in A: r.append([p,len(f)*3]); p+=len(f)*3
        F=np.concatenate(A); u,ix=np.unique(F,return_inverse=True); ix=ix.reshape(-1,3)
        for kk,w_ in (('pos',8),('nor',4),('uv',4),('J',4),('W',4)): o.it[kk]=np.frombuffer(o.it[kk],np.uint8).reshape(-1,w_)[u].tobytes()
        o.it['idx']=ix.astype('<u2').tobytes(); o.M['ranges']=r; o.M['n']=len(u); save(o,P[u],q['pre']+t)
if __name__=='__main__': [one(k) for k in sys.argv[1:]]
