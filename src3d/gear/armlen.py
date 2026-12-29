# 팔 길이 바로잡기: 위팔·팔뚝을 사람 비율로 늘리고(굵기도 함께), 손을 어깨에서 그만큼 바깥으로 옮긴 뒤 팔꿈치를 다시 구한다. 손 크기와 무기 방향은 그대로.
# 쓰기: armlen.py 들어올파일 나갈파일 목표배율 [두손=1] [머리배율]
import sys,json,os,numpy as np
from twist import *
def al(a,b):   # a 방향을 b 방향으로 돌리는 가장 짧은 회전
    v=np.cross(a,b); c=(a*b).sum(-1); K=np.zeros(v.shape[:-1]+(3,3)); K[...,0,1]=-v[...,2]; K[...,0,2]=v[...,1]; K[...,1,0]=v[...,2]; K[...,1,2]=-v[...,0]; K[...,2,0]=-v[...,1]; K[...,2,1]=v[...,0]
    return np.eye(3)+K+(K@K)/np.maximum(1+c,1e-3)[...,None,None]
def main(src,out,tgt,two='0',head='1'):
    tgt,two,head=float(tgt),int(two),float(head); c=read_wasm(src); M=json.loads(c['man']); rep=[]; n=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1),1e-9)[...,None]
    for cl,C in M['clip'].items():
        N=C['n']; S=(np.frombuffer(c[f'{cl}.skin'],'<i2')*C['s']).reshape(N,C['bones'],3,4).copy(); X={q:(np.frombuffer(c[f'{cl}.{q}'],'<i2')*C['s']).reshape(N,3,4).copy() for q in ('Head','R_Wrist','L_Wrist')}
        pt=lambda b,j:np.einsum('fij,j->fi',S[:,IX[b]],np.r_[JP[j],1]); G={}
        for s in 'RL':
            sh,el,wr=pt(s+'_Shoulder',s+'_Shoulder'),pt(s+'_Elbow',s+'_Elbow'),pt(s+'_Wrist',s+'_Wrist'); k=tgt/np.linalg.norm(S[0,IX[s+'_Shoulder']][:,0]); G[s]=[sh,el,wr,k,(k-1)*(wr-sh)]
        if two: m=(G['R'][4]+G['L'][4])/2; G['R'][4]=G['L'][4]=m
        for s in 'RL':
            sh,el,wr,k,d=G[s]; a,b=np.linalg.norm(el-sh,axis=1)*k,np.linalg.norm(wr-el,axis=1)*k; W=wr+d; v=W-sh; L=np.linalg.norm(v,axis=1); lim=(a+b)*.992; over=np.maximum(L-lim,0); u=n(v); W0=W; 
            u0=n(wr-sh); p=(el-sh)-((el-sh)*u0).sum(1)[:,None]*u0; p=np.einsum('fij,fj->fi',al(u0,u),p); L=np.clip(L,abs(a-b)*1.02,lim); x=(a*a-b*b+L*L)/(2*L); h=np.sqrt(np.maximum(a*a-x*x,0)); E=sh+u*x[:,None]+n(p)*h[:,None]; W=sh+u*L[:,None]
            rep.append((over.max(),cl+s)); Ru=al(n(el-sh),n(E-sh)); Rf=al(n(wr-el),n(W-E)); iS,iE,iW=[IX[s+q] for q in('_Shoulder','_Elbow','_Wrist')]
            for i,R,o,q in ((iS,Ru,sh,sh),(iE,Rf,el,E)): S[:,i,:,3]=k*np.einsum('fij,fj->fi',R,S[:,i,:,3]-o)+q; S[:,i,:,:3]=k*(R@S[:,i,:,:3])
            S[:,iW,:,3]+=W-wr; X[s+'_Wrist'][:,:,3]+=W-wr
        if head!=1:   # 목 위 뿌리를 축으로 머리만
            o=pt('Head','Head'); S[:,IX['Head'],:,3]=(S[:,IX['Head'],:,3]-o)*head+o; S[:,IX['Head'],:,:3]*=head; X['Head'][:,:,3]=(X['Head'][:,:,3]-o)*head+o; X['Head'][:,:,:3]*=head
        V={'skin':S,**X}; q=max(np.abs(x).max() for x in V.values())/32767
        for kk,x in V.items(): c[f'{cl}.{kk}']=np.round(x/q).astype('<i2').tobytes()
        C['s']=float(q)
    print(os.path.basename(src),'팔 배율',tgt,'모자란 거리',' '.join(f'{b}:{a:.3f}' for a,b in sorted(rep,reverse=True)[:3]),flush=True)
    c['man']=json.dumps(M).encode(); write_bin('/tmp/t%d.bin'%os.getpid(),c); bin_to_wasm('/tmp/t%d.bin'%os.getpid(),out); os.remove('/tmp/t%d.bin'%os.getpid())
if __name__=='__main__': main(*sys.argv[1:])
