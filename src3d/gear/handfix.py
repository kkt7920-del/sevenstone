# 손목·팔꿈치 함께 풀기: 무기는 제자리에 두고, 손이 자루를 축으로 돌고(φ) 주먹 안에서 비스듬히 쥐고(σ) 팔꿈치가 어깨-손목 축으로 돌아(ψ) 손목이 사람 범위에 들게 한다.
# 방패·한손 무기는 조금 기울이는 것(ρ)도 허락한다. 쓰기: handfix.py 몸 들어올파일 나갈파일 R방식,L방식   방식: bar 자루 | bar2 두손 자루 | gun | shield | free 빈손 | keep
import sys,json,os,numpy as np
from twist import *
T=lambda M:np.swapaxes(M,-1,-2); nn=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1),1e-9)[...,None]; dot=lambda a,b:(a*b).sum(-1)
def rv(v):
    t=np.linalg.norm(v,axis=-1); k=v/np.maximum(t,1e-9)[...,None]; K=np.zeros(v.shape[:-1]+(3,3)); K[...,0,1]=-k[...,2]; K[...,0,2]=k[...,1]; K[...,1,0]=k[...,2]; K[...,1,2]=-k[...,0]; K[...,2,0]=-k[...,1]; K[...,2,1]=k[...,0]
    return np.eye(3)+np.sin(t)[...,None,None]*K+(1-np.cos(t))[...,None,None]*(K@K)
def al(a,b):
    v=np.cross(a,b); K=np.zeros(v.shape[:-1]+(3,3)); K[...,0,1]=-v[...,2]; K[...,0,2]=v[...,1]; K[...,1,0]=v[...,2]; K[...,1,2]=-v[...,0]; K[...,2,0]=-v[...,1]; K[...,2,1]=v[...,0]
    return np.eye(3)+K+(K@K)/np.maximum(1+dot(a,b),1e-3)[...,None,None]
mv=lambda M,v:np.einsum('...ij,...j->...i',M,v)
#        φ      σ    ρ    ψ      (이 각도쯤에서 값이 1)
MODE={'bar':(75,24,13,38),'bar2':(75,24,0,38),'gun':(22,14,9,38),'shield':(0,0,15,38),'free':(0,0,24,60)}
FL,LA=12.,12.
class Arm:
    def __init__(s,S,WR,sd,grip,mode,ref=None):
        s.mode=mode; s.N=len(S); p=lambda b,j:np.einsum('fij,j->fi',S[:,IX[sd+b]],np.r_[JP[sd+j],1]); s.sh,s.el,s.wr=p('_Shoulder','_Shoulder'),p('_Elbow','_Elbow'),p('_Wrist','_Wrist'); s.a,s.b=np.linalg.norm(s.el-s.sh,axis=1),np.linalg.norm(s.wr-s.el,axis=1)
        s.f0=nn(JP[sd+'_Wrist']-JP[sd+'_Elbow']) if ref is None else ref; s.Rw=unit(S[:,IX[sd+'_Wrist'],:,:3]); s.free=mode=='free'
        G=np.array(grip).reshape(3,4); a0=nn(G[:,1]); s.a0=a0; h0=nn(s.f0-a0*(s.f0@a0)); s.h0=h0; s.n0=np.cross(a0,h0)
        RW=unit(WR[:,:,:3]); s.a_=mv(RW,a0); s.g=np.einsum('fij,j->fi',WR,np.r_[G[:,3],1]) if not s.free else s.wr
        # 지금 손이 자루 둘레에서 어디 있나: 무기 틀을 축으로 돌린 각(φ0)과 기울기(σ0)
        s.R0=RW if not s.free else s.Rw; Q=s.Rw@T(s.R0); s.gl=G[:,3] if not s.free else np.zeros(3)   # 손목 뼈 원점은 관절에 있다
        s.off=np.einsum('fji,fj->fi',s.Rw,s.wr-np.einsum('fij,j->fi',S[:,IX[sd+'_Wrist']],np.r_[JP[sd+'_Wrist'],1])); u=nn(s.wr-s.sh); q=(s.el-s.sh)-dot(s.el-s.sh,u)[:,None]*u; s.q=nn(q); s.u=u
        k=mv(Q,s.a_*0+s.a_); w=mv(Q,mv(s.R0,h0)); e1=mv(s.R0,h0); w=w-dot(w,s.a_)[:,None]*s.a_; s.phi0=np.arctan2(dot(np.cross(e1,w),s.a_),dot(e1,w)) if not s.free else np.zeros(s.N)
    def pose(s,x):   # x: φ,σ,ψ,ρ3 (라디안)
        Rr=rv(x[...,3:6]); a=mv(Rr,s.a_); R=rv(a*x[...,0:1])@Rr@s.R0; n=mv(R,s.n0); R=rv(n*x[...,1:2])@R; w=s.g-mv(R,s.gl) if not s.free else s.wr
        v=w-s.sh; L=np.linalg.norm(v,axis=-1); u=v/L[...,None]; lim=(s.a+s.b)*.995; over=np.maximum(L-lim,0)/(s.a+s.b); L=np.minimum(L,lim); L=np.maximum(L,np.abs(s.a-s.b)*1.05); q=mv(al(np.broadcast_to(s.u,u.shape),u),s.q); q=mv(rv(u*x[...,2:3]),q)
        c=(s.a**2-s.b**2+L*L)/(2*L); h=np.sqrt(np.maximum(s.a**2-c*c,1e-9)); e=s.sh+u*c[...,None]+q*h[...,None]; w2=s.sh+u*L[...,None]; fo=nn(w2-e); l=mv(T(R),fo); return R,w2,e,fo,l,over
    def bend(s,l):   # 앞뒤(손바닥 면 밖)와 좌우(손날)로 나눈 꺾임, 도
        cz=np.arccos(np.clip(l@s.f0,-1,1)); ax=l-(l@s.f0)[...,None]*s.f0; ax=ax/np.maximum(np.linalg.norm(ax,axis=-1),1e-9)[...,None]; return np.degrees(cz)[...],np.degrees(cz)*(ax@s.n0),np.degrees(cz)*(ax@s.a0)
    def cost(s,x):
        R,w,e,fo,l,over=s.pose(x); b,F,A=s.bend(l); D=np.degrees; P,Si,Rh,Ps=MODE[s.mode]; c=(F/FL)**2+(A/LA)**2+(b/34)**6
        z=lambda v,k:(v/k)**2 if k else (v*50)**2
        c=c+(z(D(np.mod(x[...,0]-s.phi0*.0+np.pi,2*np.pi)-np.pi),P)*.5 if P else z(x[...,0],0))+(z(D(x[...,1]),Si)+(D(x[...,1])/34)**8 if Si else z(x[...,1],0))+z(D(x[...,2]),Ps)*.6+(z(D(np.linalg.norm(x[...,3:6],axis=-1)),Rh) if Rh else z(np.linalg.norm(x[...,3:6],axis=-1),0))+(over*60)**2
        # 팔꿈치가 어깨 위로 솟거나 몸통 안으로 들어가지 않게
        up=np.maximum((e-s.el)[...,1]-.012,0)/.016; ins=np.maximum(np.abs(s.el[:,0]-s.sh[:,0])*0+(-(e-s.sh)[...,0]*s.sg-.05),0)/.03; return c+up**2+ins**2
def solve(A,loop,sm=6.):
    N=A.N; P,Si,Rh,Ps=MODE[A.mode]; ph=np.radians(np.arange(-180,180,15.)) if P>30 else np.radians(np.arange(-30,31,10.)) if P else np.zeros(1); sg=np.radians([-24,-12,0,12,24.]) if Si else np.zeros(1); ps=np.radians(np.arange(-75,76,25.))
    g=np.array([(a,b,c,0,0,0) for a in ph for b in sg for c in ps]); E=np.stack([A.cost(np.broadcast_to(q,(N,6))) for q in g]).T.reshape(N,len(ph),-1); bi=E.argmin(2); Em=np.minimum(E.min(2),300)
    d=np.abs((ph[:,None]-ph[None]+np.pi)%(2*np.pi)-np.pi); B=(np.degrees(d)/28)**2; idx=np.r_[np.arange(N),np.arange(N),np.arange(N)] if loop else np.arange(N); V=Em[idx[0]]; bk=[]
    for i in idx[1:]: X=V[:,None]+B; j=X.argmin(0); V=X[j,np.arange(len(ph))]+Em[i]; bk.append(j)
    k=V.argmin(); path=[k]
    for j in bk[::-1]: k=j[k]; path.append(k)
    path=np.array(path[::-1]); path=path[N:2*N] if loop else path; sub=g.reshape(len(ph),-1,6); x=sub[path,bi[np.arange(N),path]].copy(); x[:,0]=np.unwrap(x[:,0]); x[:,3:]=1e-3
    # σ·ψ 를 고르게 한 뒤 전체를 매끄럽게 다듬는다
    m=np.zeros_like(x); v=np.zeros_like(x); h=1e-3; W=np.array([1,1.5,1,2,2,2.])*sm
    act=[i for i in range(6) if (i==0 and P) or (i==1 and Si) or i==2 or (i>2 and Rh)]
    def nb(x): 
        if loop: r=np.roll(x,1,0); l=np.roll(x,-1,0); w=round((x[-1,0]-x[0,0])/(2*np.pi))*2*np.pi; r[0,0]-=w; l[-1,0]+=w; return r,l
        return np.r_[x[:1],x[:-1]],np.r_[x[1:],x[-1:]]
    for it in range(420):
        gr=np.zeros_like(x)
        for i in act: d=np.zeros(6); d[i]=h; gr[:,i]=(A.cost(x+d)-A.cost(x-d))/(2*h)
        gr=np.clip(gr,-60,60); r,l=nb(x); gr+=W*(2*x-r-l)*2*4; m=.9*m+.1*gr; v=.99*v+.01*gr*gr; lr=.03*(1-it/420)+.002; x=x-lr*(m/(1-.9**(it+1)))/(np.sqrt(v/(1-.99**(it+1)))+1e-8)*np.isin(np.arange(6),act)
    return x
def refdir(b,m,body):   # 손이 곧아 보이는 방향: 주먹 살의 중심선. 쥔 손은 손바닥 쪽으로 8도쯤 치우친 것이 자연스럽다
    P=np.frombuffer(b['pos'],'<i2').reshape(-1,4)[:,:3]/32767*m['q']; n=len(P); J=np.frombuffer(b['J'],np.uint8).reshape(n,-1); W=np.frombuffer(b['W'],np.uint8).reshape(n,-1)/255; W=W/np.maximum(W.sum(1),1e-6)[:,None]; r={}; P,g=armline(body,P,J,W,m['grip'])
    for s in 'RL':
        f=nn(JP[s+'_Wrist']-JP[s+'_Elbow']); h=nn(P[np.where(J==IX[s+'_Wrist'],W,0).sum(1)>.9].mean(0)-JP[s+'_Wrist']); an=np.degrees(np.arccos(f@h)); k=nn(np.cross(f,h)); r[s]=rv(k*np.radians(max(0,min(an-8,30))))@f
    return r,g
def main(body,src,out,modes):
    b=read_wasm(f'/home/claude/deploy2/anim/gear/g_{body}.wasm'); man=json.loads(b['man']); REF,grip=refdir(b,man,body); c=read_wasm(src); M=json.loads(c['man']); md=dict(zip('RL',modes.split(','))); w0=[];w1=[];mvw=[];sl=[];ov=[]
    for cl,C in M['clip'].items():
        N=C['n']; S=(np.frombuffer(c[f'{cl}.skin'],'<i2')*C['s']).reshape(N,C['bones'],3,4).copy(); X={q:(np.frombuffer(c[f'{cl}.{q}'],'<i2')*C['s']).reshape(N,3,4).copy() for q in ('Head','R_Wrist','L_Wrist')}; loop=cl in('walk','run','runb','idle','walkH','runH','idleH')
        for s in 'RL':
            if md[s]=='keep': continue
            A=Arm(S,X[s+'_Wrist'],s,grip[s],md[s],REF[s]); A.sg=-1 if s=='R' else 1; b0=np.degrees(np.arccos(np.clip(dot(mv(A.Rw,A.f0),nn(A.wr-A.el)),-1,1))); x=solve(A,loop); R,w,e,fo,l,over=A.pose(x); b1=A.bend(l)[0]; w0.append((b0.max(),cl+s)); w1.append((b1.max(),cl+s)); ov.append((over.max(),cl+s)); mvw.append((np.degrees(np.linalg.norm(x[:,3:],axis=1)).max(),cl+s)); sl.append((np.degrees(np.abs(x[:,1])).max(),cl+s))
            iS,iE,iW=[IX[s+q] for q in('_Shoulder','_Elbow','_Wrist')]; Ru=al(nn(A.el-A.sh),nn(e-A.sh)); Rf=al(nn(A.wr-A.el),nn(w-e)); Rh=R@T(A.Rw)
            for i,Q,o,q in ((iS,Ru,A.sh,A.sh),(iE,Rf,A.el,e),(iW,Rh,A.wr,w)): S[:,i,:,3]=mv(Q,S[:,i,:,3]-o)+q; S[:,i,:,:3]=Q@S[:,i,:,:3]
            Rr=rv(x[:,3:]); Y=X[s+'_Wrist']
            if A.free: Y[:,:,3]=mv(Rh,Y[:,:,3]-A.wr)+w; Y[:,:,:3]=Rh@Y[:,:,:3]
            else: Y[:,:,3]=mv(Rr,Y[:,:,3]-A.g)+A.g; Y[:,:,:3]=Rr@Y[:,:,:3]
        V={'skin':S,**X}; q=max(np.abs(v).max() for v in V.values())/32767
        for kk,v in V.items(): c[f'{cl}.{kk}']=np.round(v/q).astype('<i2').tobytes()
        C['s']=float(q)
    f=lambda w,d=0:' '.join(f'{b}:{a:.{d}f}' for a,b in sorted(w,reverse=True)[:6]); print(os.path.basename(src),'손목',f(w0),'→',f(w1),'| 무기 기울임',f(mvw),'| 쥔 기울기',f(sl),'| 모자람',f(ov,3),flush=True)
    c['man']=json.dumps(M).encode(); write_bin('/tmp/t%d.bin'%os.getpid(),c); bin_to_wasm('/tmp/t%d.bin'%os.getpid(),out); os.remove('/tmp/t%d.bin'%os.getpid())
if __name__=='__main__': main(*sys.argv[1:])
