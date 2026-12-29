import sys; sys.path.insert(0,'/home/claude/gear3d')
from twist import *
import json,numpy as np
nn=lambda v:v/np.linalg.norm(v)
def load(body):
    b=read_wasm(f'/home/claude/deploy2/anim/gear/g_{body}.wasm'); m=json.loads(b['man']); P=np.frombuffer(b['pos'],'<i2').reshape(-1,4)[:,:3]/32767*m['q']; n=len(P); J=np.frombuffer(b['J'],np.uint8).reshape(n,-1); W=np.frombuffer(b['W'],np.uint8).reshape(n,-1)/255; W=W/np.maximum(W.sum(1),1e-6)[:,None]; raw=b['idx']; I=np.frombuffer(raw,'<u4' if len(raw)//4*1>=0 and n>65535 else '<u2').reshape(-1,3); import os
    if os.environ.get('ARMF'): P,_=armline(body,P,J,W)
    return b,m,P,J,W,I
def sec(P,I,k,o,f,t):
    q=(P-o)@f-t; T=I[(k[I].min(1)>.5)]; s=q[T]; hit=(s.min(1)<0)&(s.max(1)>=0); pts=[]; L=[]
    for tr,sv in zip(T[hit],s[hit]):
        e=[]
        for a,b in ((0,1),(1,2),(2,0)):
            if (sv[a]<0)!=(sv[b]<0): u=sv[a]/(sv[a]-sv[b]); e.append(P[tr[a]]*(1-u)+P[tr[b]]*u)
        if len(e)==2: pts.append((e[0]+e[1])/2); L.append(np.linalg.norm(e[0]-e[1]))
    if len(pts)<6: return None
    pts=np.array(pts); L=np.array(L); c=(pts*L[:,None]).sum(0)/L.sum()-o; c-=f*(c@f); r=np.median(np.linalg.norm(pts-o-f*((pts-o)@f)[:,None]-c,axis=1)); return c,r
if __name__=='__main__':
    for body in sys.argv[1:]:
        b,m,P,J,W,I=load(body)
        for s in 'RL':
            sh,el,wr=[JP[s+x] for x in('_Shoulder','_Elbow','_Wrist')]; w=lambda x:np.where(J==IX[s+x],W,0).sum(1); arm=w('_Shoulder')+w('_Elbow')+w('_Wrist')+w('_Collar')*.0
            out=[]
            for o,e,nm,ts in ((sh,el,'위팔',(.3,.5,.7,.9)),(el,wr,'팔뚝',(.1,.3,.5,.7,.9,1.0)),(wr,None,'손',(.02,.05,.08))):
                f=nn(e-o) if e is not None else nn(wr-el); L=np.linalg.norm(e-o) if e is not None else 1
                for t in ts:
                    r=sec(P,I,arm,o,f,t*L); out.append(f'{nm}{t}:'+('-' if r is None else f'{np.linalg.norm(r[0])*1000:.0f}/{r[1]*1000:.0f}'))
            print(body,s,' '.join(out))
