# 옛 몸에 맞춰 만든 장식(어깨판·무릎·모자)을 새 몸과 새 머리에 다시 맞춘다: refit.py <직업>
import sys,os; sys.path[:0]=['/home/claude/gear3d/cls/face','/home/claude/gear3d/cls/head']; from pk import *; import pk,cv2
from scipy.spatial import cKDTree; from scipy.sparse import csr_matrix; from scipy.sparse.csgraph import connected_components
OLD='/home/claude/gear3d/cls/face/old/'
def L(k,old=0): o_=pk.O; pk.O=OLD if old else O; b=B(k); pk.O=o_; return b
class Surf:
    def __init__(s,P,F,N): C=P[F].mean(1); n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); a=np.linalg.norm(n,axis=1); ok=a>1e-10; s.C=C[ok]; n=n[ok]/a[ok][:,None]; s.n=n*np.sign((n*N[F].mean(1)[ok]).sum(1)+1e-9)[:,None]; s.t=cKDTree(s.C)
    def sd(s,q,k=10): d,i=s.t.query(q,k=k); w=1/(d+.002); w/=w.sum(1,keepdims=True); nn=(s.n[i]*w[...,None]).sum(1); nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9; return (((q[:,None]-s.C[i])*s.n[i]).sum(2)*w).sum(1),nn,d[:,0]
def comps(P,F): _,inv=np.unique(np.round(P/.0003).astype(int),axis=0,return_inverse=True); f=inv.ravel()[F]; nc,l=connected_components(csr_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),(f.max()+1,)*2),False); return np.unique(l[f[:,0]],return_inverse=True)[1]
def zone(o,i): a,n=o.r[i]; return o.F[a//3:(a+n)//3]
def cluster(P,F,gap=.022):   # 가까이 붙은 조각끼리 한 덩어리로 본다
    c=comps(P,F); n=c.max()+1; cen=[P[np.unique(F[c==i])] for i in range(n)]; T=[cKDTree(x) for x in cen]; A=np.eye(n)
    for i in range(n):
        for j in range(i): 
            if np.linalg.norm(cen[i].mean(0)-cen[j].mean(0))<.16 and T[i].query(cen[j])[0].min()<gap*.35: A[i,j]=1
    return connected_components(csr_matrix(A),False)[1][c]
def body(o,P,oldS,newS):
    for i in range(3):
        F=zone(o,i)
        if not len(F): continue
        g=cluster(o.P,F); 
        for j in range(g.max()+1):
            v=np.unique(F[g==j]); q=o.P[v]; so,no,do=oldS.sd(q); m=do<np.percentile(do,40)+.004; tgt=np.percentile(so[m],15); d=np.zeros(3)
            for _ in range(5): sn,nn,dn=newS.sd(q+d); mm=dn<np.percentile(dn,40)+.004; ax=nn[mm].mean(0); ax/=np.linalg.norm(ax)+1e-9; e=tgt-np.percentile(sn[mm],15); d+=ax*np.clip(e,-.02,.02)
            P[v]=q+d; print('  구역',i,'면',int((g==j).sum()),'옮김',d.round(3).tolist())
def headbox(P,y,h=.012): q=P[np.abs(P[:,1]-y)<h]; return (q[:,0].min()+q[:,0].max())/2,(q[:,2].min()+q[:,2].max())/2,(q[:,0].max()-q[:,0].min())/2,(q[:,2].max()-q[:,2].min())/2
def head(q,PA,eA,PB,eB,rim,sy=None,dy=0,mul=1.):
    tA,tB=np.percentile(PA[:,1],99.5),np.percentile(PB[:,1],99.5); rB=eB+(rim-eA)/(tA-eA)*(tB-eB)+dy; a=headbox(PA,rim); b=headbox(PB,rB); sx,sz=b[2]/a[2]*mul,b[3]/a[3]*mul; sy=sy or (sx+sz)/2; print('  머리 배율',round(sx,3),round(sz,3),'테 높이',round(rim,3),'→',round(rB,3)); return np.stack([(q[:,0]-a[0])*sx+b[0],(q[:,1]-rim)*sy+rB,(q[:,2]-a[1])*sz+b[1]],1),rB
def clear(P,ids,F,S,gap=.0018,deep=.02,it=3,smooth=3):
    _,inv=np.unique(np.round(P[ids]/.0002).astype(int),axis=0,return_inverse=True); inv=inv.ravel(); pos={v:i for i,v in enumerate(ids)}; E_=inv[np.searchsorted(ids,F)]
    for _ in range(it):
        q=P[ids]; sd,nn,d=S.sd(q); need=np.where((sd<gap)&(sd>-deep)&(d<.03),gap-sd,0); m=np.zeros(inv.max()+1); np.maximum.at(m,inv,need); m0=m.copy()
        for _ in range(smooth): z_=np.zeros_like(m); w_=np.zeros_like(m); [(np.add.at(z_,E_[:,a_],m[E_[:,b_]]),np.add.at(w_,E_[:,a_],1)) for a_ in range(3) for b_ in range(3) if a_!=b_]; m=np.maximum(m0*.9,.5*m+.5*z_/np.maximum(w_,1))
        N_=np.zeros((len(m),3)); np.add.at(N_,inv,nn); N_/=np.linalg.norm(N_,axis=1,keepdims=True)+1e-9; P[ids]=q+N_[inv]*m[inv][:,None]
def save(o,P,name): q=np.abs(P).max(); ps=np.frombuffer(o.it['pos'],np.int16).reshape(len(P),4).copy(); ps[:,:3]=np.round(P/q*32767); o.it['pos']=ps.tobytes(); o.M['q']=float(q); o.it['man']=json.dumps(o.M).encode(); wr(o,O+f'g_{name}.wasm')
EY={'war':.2344,'lan':.216,'arc':.2337,'inq':.2554,'rng':.2412,'prs':.2472}; EO={'lan':.2714,'arc':.2787,'inq':.245,'rng':.2468}
R={'lan':dict(pre='ol',body='lan',rim=.318,hide=None,dy=.013),'arc':dict(pre='oa',body='arc',rim=.325,hide=None),'inq':dict(pre='oq',body='iqb',rim=.20,hide='full',dy=-.010),'rng':dict(pre='od',body='rng',rim=.318,hide='hat',dy=-.008,mul=1.13)}
def sethat(k,mask):   # 모자를 쓰면 가릴 머리 면을 뒤로 모은다
    h=B('hd'+k); F=h.F; hd=mask(h.P[F]); h.it['idx']=np.concatenate([F[~hd],F[hd]]).astype('<u2').tobytes(); h.M['hatn']=int((~hd).sum())*3; h.it['man']=json.dumps(h.M).encode(); wr(h,O+f'g_hd{k}.wasm'); print('  가리는 면',int(hd.sum()),'/',len(F))
def go(k,tiers='NRELMS'):
    r=R[k]; ob=L(r['body'],1) if False else L(r['body']+'_2',1); nb=L(r['body']); h=L('hd'+k); oS=Surf(ob.P,ob.F,ob.N); nS=Surf(nb.P,nb.F,nb.N); hS=Surf(h.P,h.F,h.N); a,n=ob.r[3]; PA=ob.P[np.unique(ob.F[a//3:(a+n)//3])]; 
    for t in tiers:
        o=L(r['pre']+t,1); P=o.P.copy(); print(r['pre']+t); body(o,P,oS,nS); F=zone(o,3); v=np.unique(F); rim=r['rim']; q,rB=head(P[v],PA,EO[k],h.P,EY[k],rim,dy=r.get('dy',0),mul=r.get('mul',1.)); P[v]=q
        if r['hide'] is None: clear(P,v,F,hS)
        save(o,P,r['pre']+t)
    if r['hide']=='full': y0=P[v][:,1].min()+.006; sethat(k,lambda T:(T[...,1]>y0).all(1))
    if r['hide']=='hat': sethat(k,lambda T:(T[...,1]>rB+.006).all(1))
def war():
    # 전사·견습기사: 사제의 등급 투구와 판금 장식을 전사 몸과 머리에 옮긴다 (가슴 문장은 뺀다) → g_ox<등급>
    ob=L('prs_2',1); nb=L('war'); hA=L('hdprs'); h=L('hdwar'); oS=Surf(ob.P,ob.F,ob.N); nS=Surf(nb.P,nb.F,nb.N); hS=Surf(h.P,h.F,h.N)
    for t in 'NRELMS':
        o=L('op'+t,1); P=o.P.copy(); print('ox'+t); body(o,P,oS,nS); F=zone(o,3); v=np.unique(F); P[v],rB=head(P[v],hA.P,EY['prs'],h.P,EY['war'],.262,sy=1.,mul=1.)
        q=P[v]; kp=np.array([.0,0,0]); F0=zone(o,0); g=cluster(o.P,F0); drop=np.zeros(len(F0),bool)
        for j in range(g.max()+1):
            c=P[np.unique(F0[g==j])]
            if abs(c[:,0].mean())<.04: drop|=g==j
            if c[:,0].mean()>.04: drop|=g==j   # 왼쪽 어깨에는 이미 몸에 견갑이 있다
        cc=comps(o.P,F); em=np.zeros(len(F),bool)
        for j in range(cc.max()+1):
            c=P[np.unique(F[cc==j])]; m_=c.mean(0)
            if abs(m_[0])<.016 and m_[2]>.045 and (cc==j).sum()<1600 and np.ptp(c[:,0])<.05: em|=cc==j
        F=F[~em]; F1=zone(o,1); F2=zone(o,2); A=[F0[~drop],F1,F2,F]; r=[];p=0
        for f in A: r.append([p,len(f)*3]); p+=len(f)*3
        o.it['idx']=np.concatenate(A).astype('<u2').tobytes(); o.M['ranges']=r; save(o,P,'ox'+t)
    a=headbox(h.P,rB); T=cKDTree(P[v])
    def m(T_):   # 투구 껍데기 밖으로 나오는 머리카락과 정수리는 숨긴다
        c=T_.mean(1); C0=P[v].mean(0); r0=np.linalg.norm((c-C0)[:,[0,2]],axis=1); d,i=T.query(c); r1=np.linalg.norm((P[v][i]-C0)[:,[0,2]],axis=1); return ((c[:,1]>rB+.004)|((d<.02)&(r0>r1*.93)&(c[:,1]>rB-.06)))
    sethat('war',m)
if __name__=='__main__' and sys.argv[1:]==['war']: war(); sys.exit()
if __name__=='__main__': [go(k) for k in sys.argv[1:]]
