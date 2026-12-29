# 손목 바로잡기: 내보낸 동작에서 팔뚝과 손이 이루는 각도를 사람 손목 범위로 줄인다.
# 손은 손목을 축으로 돌리고, 무기는 주먹을 따라가되 원래 방향을 되도록 지킨다(주먹 안에서 SL도까지 비스듬히).
# 쓰기: wristfix.py 몸 동작묶음 나갈파일 손(R,L) [동작,동작|*] [R기울기,L기울기]
import sys,json,os,numpy as np
sys.path.insert(0,'/home/claude/deploy3'); from bundle import read_wasm,write_bin,bin_to_wasm
D='/home/claude/deploy2/anim/gear/'; A=np.array; BJ=json.load(open('/home/claude/gear3d/out/bind_war.json')); JP={n:-A(BJ['b'][n][12:15]) for n in BJ['o']}; IX={n:i for i,n in enumerate(BJ['o'])}
LO,HI=[float(x) for x in os.environ.get('LIM','28,45').split(',')]
def soft(a): return np.where(a<LO,a,LO+(HI-LO)*np.tanh((a-LO)/(HI-LO)*.8))
def rot(v):   # 축·각 벡터 → 행렬
    t=np.linalg.norm(v,axis=-1); k=v/np.maximum(t,1e-9)[...,None]; K=np.zeros(v.shape[:-1]+(3,3)); K[...,0,1]=-k[...,2]; K[...,0,2]=k[...,1]; K[...,1,0]=k[...,2]; K[...,1,2]=-k[...,0]; K[...,2,0]=-k[...,1]; K[...,2,1]=k[...,0]
    return np.eye(3)+np.sin(t)[...,None,None]*K+(1-np.cos(t))[...,None,None]*(K@K)
def main(body,clips,out,sides,only='*',sl='32,180'):
    b=read_wasm(D+f'g_{body}.wasm'); m=json.loads(b['man']); c=read_wasm(clips); M=json.loads(c['man']); P=np.frombuffer(b['pos'],'<i2').reshape(-1,4)[:,:3]/32767*m['q']; n=len(P)
    J=np.frombuffer(b['J'],np.uint8).reshape(n,-1); W=np.frombuffer(b['W'],np.uint8).reshape(n,-1)/255; SL=dict(zip('RL',map(float,sl.split(','))))
    for cl,C in M['clip'].items():
        if only!='*' and cl not in only.split(','): continue
        N=C['n']; S=(np.frombuffer(c[f'{cl}.skin'],'<i2')*C['s']).reshape(N,C['bones'],3,4).copy(); H=np.frombuffer(c[f'{cl}.Head'],'<i2')*C['s']; WR={s:(np.frombuffer(c[f'{cl}.{s}_Wrist'],'<i2')*C['s']).reshape(N,3,4).copy() for s in 'RL'}; rep=[]
        for s in sides.split(','):
            wi,ei=IX[s+'_Wrist'],IX[s+'_Elbow']; k=(np.where(J==wi,W,0).sum(1))/np.maximum(W.sum(1),1e-6)>.9; hc=np.r_[P[k].mean(0),1]
            p=np.einsum('fij,j->fi',S[:,wi],np.r_[JP[s+'_Wrist'],1]); h=np.einsum('fij,j->fi',S[:,wi],hc)-p; f=p-np.einsum('fij,j->fi',S[:,ei],np.r_[JP[s+'_Elbow'],1]); h/=np.linalg.norm(h,axis=1)[:,None]; f/=np.linalg.norm(f,axis=1)[:,None]
            a=np.degrees(np.arccos(np.clip((h*f).sum(1),-1,1))); ax=np.cross(h,f); L=np.linalg.norm(ax,axis=1)
            for i in range(N):
                if L[i]<.25 and i: ax[i]=ax[i]/max(L[i],1e-9)*L[i]/.25+ax[i-1]*(1-L[i]/.25)
                ax[i]/=max(np.linalg.norm(ax[i]),1e-9)
            v=ax*np.radians(a-soft(a))[:,None]; loop=cl in('walk','run','runb','idle','walkH','runH','idleH'); q=np.zeros_like(v)   # 장면 사이가 튀지 않게 고른다
            for d,w in ((-2,.08),(-1,.24),(0,.36),(1,.24),(2,.08)): q+=w*v[(np.arange(N)+d)%N if loop else np.clip(np.arange(N)+d,0,N-1)]
            R=rot(q); t=np.degrees(np.linalg.norm(q,axis=1)); keep=np.minimum(1,SL[s]/np.maximum(t,1e-6)); Sw=rot(q*(1-keep)[:,None])
            g=np.einsum('fij,j->fi',WR[s],A(m['grip'][s]).reshape(3,4)[:,3].tolist()+[1]) if m.get('grip') else p
            S[:,wi,:,3]=np.einsum('fij,fj->fi',R,S[:,wi,:,3]-p)+p; S[:,wi,:,:3]=R@S[:,wi,:,:3]
            g2=np.einsum('fij,fj->fi',R,g-p)+p; WR[s][:,:,3]=np.einsum('fij,fj->fi',Sw,WR[s][:,:,3]-g)+g2; WR[s][:,:,:3]=Sw@WR[s][:,:,:3]
            h2=np.einsum('fij,fj->fi',R,h); rep.append(f"{s} {a.max():.0f}→{np.degrees(np.arccos(np.clip((h2*f).sum(1),-1,1))).max():.0f}")
        V={'skin':S,'Head':H,'R_Wrist':WR['R'],'L_Wrist':WR['L']}; q=max(np.abs(x).max() for x in V.values())/32767
        for kk,x in V.items(): c[f'{cl}.{kk}']=np.round(x/q).astype('<i2').tobytes()
        C['s']=float(q); print(cl,*rep,end=' | ')
    print(); c['man']=json.dumps(M).encode(); write_bin('/tmp/t%d.bin'%os.getpid(),c); bin_to_wasm('/tmp/t%d.bin'%os.getpid(),out); os.remove('/tmp/t%d.bin'%os.getpid())
if __name__=='__main__': main(*sys.argv[1:])
