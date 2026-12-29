import sys,json,os,numpy as np
sys.path.insert(0,'/home/claude/deploy3'); from bundle import read_wasm,write_bin,bin_to_wasm
D='/home/claude/deploy2/anim/gear/'; A=np.array; BJ=json.load(open('/home/claude/gear3d/out/bind_war.json')); JP={n:-A(BJ['b'][n][12:15]) for n in BJ['o']}; IX={n:i for i,n in enumerate(BJ['o'])}
def unit(R): return R/np.linalg.norm(R[...,:,0],axis=-1)[...,None,None]
def tw(R,k):   # 회전 R 에서 축 k 둘레 비틀림(도)
    v=np.stack([R[...,2,1]-R[...,1,2],R[...,0,2]-R[...,2,0],R[...,1,0]-R[...,0,1]],-1); w=1+np.trace(R,axis1=-2,axis2=-1); return np.degrees(2*np.arctan2((v*k).sum(-1),w)+np.pi)%360-180 if False else (np.degrees(2*np.arctan2((v*k).sum(-1),w))+180)%360-180
def measure(S,s):
    B=[IX[s+'_'+n] for n in ('Collar','Shoulder','Elbow','Wrist')]; R=[unit(S[:,i,:,:3]) for i in B]; pt=lambda i,n:np.einsum('fij,j->fi',S[:,i],np.r_[JP[s+'_'+n],1])
    sh,el,wr=pt(B[1],'Shoulder'),pt(B[2],'Elbow'),pt(B[3],'Wrist'); n=lambda v:v/np.linalg.norm(v,axis=1)[:,None]; u,f=n(el-sh),n(wr-el); T=lambda M:M.transpose(0,2,1)
    return tw(R[1]@T(R[0]),u),tw(R[2]@T(R[1]),f),tw(R[3]@T(R[2]),f)
if __name__=='__main__':
    for k in sys.argv[1:]:
        c=read_wasm(D+f'g_{k}.wasm' if '/' not in k else k); M=json.loads(c['man'])['clip']; o=[]; big=[]
        for cl,C in M.items():
            S=(np.frombuffer(c[f'{cl}.skin'],'<i2')*C['s']).reshape(C['n'],C['bones'],3,4)
            for s in 'RL':
                t=measure(S,s); m=np.abs(t[2]).max(); big.append((round(float(m)),cl+s,int(np.abs(t[2]).argmax())))
                if cl in('idle','run') : o.append(f"{cl}{s} 어깨{t[0].mean():.0f} 팔꿈치{t[1].mean():.0f} 손목{t[2].mean():.0f}")
        big.sort(reverse=True); print(k.split('/')[-1],'|',' · '.join(o),'\n    손목 비틀림 큰 것',big[:7])
# 팔 살 중심선 보정 (게임의 grArmF 와 같은 셈)
def armline(body,P,J,W,grip=None):
    import json as _j; t=_j.load(open('/home/claude/gear3d/out/armline.json')).get(body); P=np.array(P,float); g={k:list(v) for k,v in grip.items()} if grip else None
    if not t: return P,g
    for s in 'RL':
        T=np.array(t[s])/1000; sh,el,wr=[JP[s+x] for x in('_Shoulder','_Elbow','_Wrist')]; w=lambda x:np.where(J==IX[s+x],W,0).sum(1); a=w('_Shoulder')+w('_Elbow')+w('_Wrist'); fu=el-sh; Lu=np.linalg.norm(fu); fu=fu/Lu; ff=wr-el; Lf=np.linalg.norm(ff); ff=ff/Lf
        u=(P-el)@ff/Lf; v=(P-sh)@fu/Lu; x=np.where(u>0,u,v-1); X=[-.75,-.5,-.25,0,.25,.5,.75,.88,1.12]; Y=np.r_[[np.zeros(3)],T[:7],T[7:8]]; o=np.stack([np.interp(x,X,Y[:,k]) for k in range(3)],1); P=P-o*a[:,None]
        if g: 
            for i in range(3): g[s][i*4+3]-=T[7][i]
    return P,g
