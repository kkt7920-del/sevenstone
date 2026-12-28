# 손목 꺾임: 팔뚝 방향과 손 방향의 각도 (모든 동작·모든 장면)
import sys,json,numpy as np
sys.path.insert(0,'/home/claude/deploy3'); from bundle import read_wasm
O='/home/claude/deploy2/anim/gear/'; A=np.array; BJ=json.load(open('/home/claude/gear3d/out/bind_war.json')); JP={i:-A(BJ['b'][n][12:15]) for i,n in enumerate(BJ['o'])}
def run(body,clipf,sides=('R','L'),only=None,show=8):
    b=read_wasm(f'{O}g_{body}.wasm'); m=json.loads(b['man']); c=read_wasm(clipf if '/' in clipf else f'{O}g_{clipf}.wasm'); CC=json.loads(c['man'])['clip']
    P=np.frombuffer(b['pos'],'<i2').reshape(-1,4)[:,:3]/32767*m['q']; n=len(P); J=np.frombuffer(b['J'],np.uint8).reshape(n,-1); W=np.frombuffer(b['W'],np.uint8).reshape(n,-1)/255; W=W/np.maximum(W.sum(1,keepdims=True),1e-6); H=np.c_[P,np.ones(n)]
    out=[]
    for cl,C in CC.items():
        if only and cl not in only: continue
        S=(np.frombuffer(c[f'{cl}.skin'],'<i2')*C['s']).reshape(C['n'],C['bones'],3,4)
        for sd in sides:
            wi,ei=(13,12) if sd=='R' else (9,8); wr=(np.frombuffer(c[f'{cl}.{sd}_Wrist'],'<i2')*C['s']).reshape(-1,3,4)[:,:,3]
            pick=lambda i,t:np.where((np.where(J==i,W,0).sum(1))>t)[0]; h=pick(wi,.9); e=pick(ei,.9)
            hv=np.einsum('fij,vj->fvi',S[:,wi],H[h]).mean(1)-wr; ev=wr-np.einsum('fij,j->fi',S[:,ei],np.r_[JP[ei],1])
            ang=np.degrees(np.arccos(np.clip((hv*ev).sum(1)/np.linalg.norm(hv,axis=1)/np.linalg.norm(ev,axis=1),-1,1))); out.append((ang.max(),cl,sd,int(ang.argmax()),ang.mean()))
    out.sort(reverse=True); print(body,' '.join(f'{c}{s}:{a:.0f}@{f}(평균{q:.0f})' for a,c,s,f,q in out[:show]),flush=True); return out
if __name__=='__main__':
    for a in sys.argv[1:]: x=a.split(':'); run(*x)
