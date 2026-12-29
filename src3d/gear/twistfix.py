# 비틀림 나누기: 손목 한 곳에 몰린 팔의 비틀림을 위팔·팔뚝·손목이 나눠 받게 한다. 손과 무기의 자리·방향은 그대로다.
# 쓰기: twistfix.py 들어올파일 나갈파일
import sys,json,os,numpy as np
from twist import *
CAP=(62.,88.,38.); al=np.arange(-90,91,10.); be=np.arange(-180,180,10.)
def rax(k,deg):
    t=np.radians(deg); K=np.zeros(k.shape[:-1]+(3,3)); K[...,0,1]=-k[...,2]; K[...,0,2]=k[...,1]; K[...,1,0]=k[...,2]; K[...,1,2]=-k[...,0]; K[...,2,0]=-k[...,1]; K[...,2,1]=k[...,0]
    return np.eye(3)+np.sin(t)[...,None,None]*K+(1-np.cos(t))[...,None,None]*(K@K)
T=lambda M:np.swapaxes(M,-1,-2)
da=np.abs(al[:,None]-al[None]); db=np.abs((be[:,None]-be[None]+180)%360-180); SM=.0016
def solve(S,s,loop):
    N=len(S); B=[IX[s+'_'+n] for n in ('Collar','Shoulder','Elbow','Wrist')]; R=[unit(S[:,i,:,:3]) for i in B]; pt=lambda i,n:np.einsum('fij,j->fi',S[:,i],np.r_[JP[s+'_'+n],1]); n=lambda v:v/np.linalg.norm(v,axis=1)[:,None]
    sh,el,wr=pt(B[1],'Shoulder'),pt(B[2],'Elbow'),pt(B[3],'Wrist'); u,f=n(el-sh),n(wr-el)
    R1=rax(np.repeat(u[:,None],len(al),1),np.repeat(al[None],N,0))@R[1][:,None]; R2=rax(np.repeat(f[:,None],len(be),1),np.repeat(be[None],N,0))@R[2][:,None]
    t1=tw(R1@T(R[0])[:,None],u[:,None]); t3=tw(R[3][:,None]@T(R2),f[:,None]); t2=tw(R2[:,None]@T(R1)[:,:,None],f[:,None,None])
    c=lambda t,k:(t/k)**2+.6*(t/k)**6
    E=c(t1,CAP[0])[:,:,None]+c(t2,CAP[1])+c(t3,CAP[2])[:,None]; E=np.minimum(E,400)
    idx=np.arange(N) if not loop else np.r_[np.arange(N),np.arange(N),np.arange(N)]; V=E[idx[0]]; bk=[]
    for i in idx[1:]:   # 앞뒤 장면이 부드럽게 이어지는 길을 고른다
        X=V[:,None]+SM*da.T[:,:,None]**2; ai=X.argmin(0); Y=np.take_along_axis(X,ai[None],0)[0]
        Z=Y[:,:,None]+SM*db[None]**2; bi=Z.argmin(1); V=np.take_along_axis(Z,bi[:,None],1)[:,0]+E[i]; bk.append((ai,bi))
    a,b=np.unravel_index(V.argmin(),V.shape); path=[(a,b)]
    for ai,bi in bk[::-1]: b0=bi[a,b]; a0=ai[a,b0]; a,b=a0,b0; path.append((a,b))
    path=A(path[::-1]); a,b=al[path[:,0]],np.degrees(np.unwrap(np.radians(be[path[:,1]])))
    k=A([.06,.24,.40,.24,.06]); g=lambda v:np.convolve(np.pad(v,2,'edge'),k,'valid'); a,b=g(a),g(b)
    if loop: a,b=a[N:2*N],b[N:2*N]
    for i,q,x,o in ((B[1],a,u,sh),(B[2],b,f,el)): Q=rax(x,q); S[:,i,:,3]=np.einsum('fij,fj->fi',Q,S[:,i,:,3]-o)+o; S[:,i,:,:3]=Q@S[:,i,:,:3]
def main(src,out):
    c=read_wasm(src); M=json.loads(c['man']); w0=[];w1=[];w2=[];jp=[]
    for cl,C in M['clip'].items():
        N=C['n']; S=(np.frombuffer(c[f'{cl}.skin'],'<i2')*C['s']).reshape(N,C['bones'],3,4).copy(); loop=cl in('walk','run','runb','idle','walkH','runH','idleH')
        for s in 'RL':
            t=measure(S,s); w0.append((np.abs(t[2]).max(),cl+s)); S0=S.copy(); solve(S,s,loop); t=measure(S,s); w1.append((np.abs(t[2]).max(),cl+s)); w2.append((np.abs(t[1]).max(),cl+s))
            if N>1:
                r=unit(S[:,IX[s+'_Elbow'],:,:3]); jp.append((np.degrees(np.arccos(np.clip((np.einsum('fij,fij->f',r[1:],r[:-1])-1)/2,-1,1))).max(),cl+s))
        q=max(np.abs(S).max(),C['s']*32767)/32767; V={'skin':S}
        for kk in ('Head','R_Wrist','L_Wrist'): V[kk]=np.frombuffer(c[f'{cl}.{kk}'],'<i2')*C['s']
        for kk,x in V.items(): c[f'{cl}.{kk}']=np.round(x/q).astype('<i2').tobytes()
        C['s']=float(q)
    f=lambda w:' '.join(f'{b}:{a:.0f}' for a,b in sorted(w,reverse=True)[:4]); print(os.path.basename(src),'손목',f(w0),'→',f(w1),'| 팔꿈치',f(w2),'| 장면 사이',f(jp),flush=True)
    c['man']=json.dumps(M).encode(); write_bin('/tmp/t%d.bin'%os.getpid(),c); bin_to_wasm('/tmp/t%d.bin'%os.getpid(),out); os.remove('/tmp/t%d.bin'%os.getpid())
if __name__=='__main__': main(*sys.argv[1:])
