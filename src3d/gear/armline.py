# 팔 살의 중심선을 뼈에 맞추는 표를 만든다 → gr_body.js 의 GR_ARMF. 표: [위팔 .5 .75 | 팔뚝 0 .25 .5 .75 1 | 손] × xyz (천분의 1)
import sys,json,re; sys.path.insert(0,'/tmp')
from cline import *
F=('prs','spr'); out={}
for body in 'prs iqb war lan arc rog fit rng spr mag dru mec ibo tam elm'.split():
    b,m,P,J,W,I=load(body); r={}
    for s in 'RL':
        sh,el,wr=[JP[s+x] for x in('_Shoulder','_Elbow','_Wrist')]; w=lambda x:np.where(J==IX[s+x],W,0).sum(1); arm=w('_Shoulder')+w('_Elbow')+w('_Wrist'); fu,ff=nn(el-sh),nn(wr-el); Lu,Lf=np.linalg.norm(el-sh),np.linalg.norm(wr-el)
        S=lambda o,f,ts:np.mean([x[0] for x in (sec(P,I,arm,o,f,t) for t in ts) if x],axis=0)
        if body in F: T=[S(sh,fu,[.45*Lu,.55*Lu]),S(sh,fu,[.7*Lu,.8*Lu])]+[S(el,ff,[Lf*(c-.1),Lf*c,Lf*(c+.1)]) for c in (.08,.27,.5,.75,.93)]
        else: T=[np.zeros(3)]*7
        T=np.array(T); T2=T.copy(); T2[1:-1]=.25*T[:-2]+.5*T[1:-1]+.25*T[2:]; T=T2
        if body=='prs': T[0]*=0; T[1]*=.3; T[2]*=.8
        h=S(wr,ff,[.03,.045,.06]); n=np.linalg.norm(h); hs=h*(1-min(1,.009/n)) if n>.012 else h*0; r[s]=np.round(np.r_[T,[hs]]*1000,1)
    if max(np.abs(v).max() for v in r.values())>4: out[body]={s:v.tolist() for s,v in r.items()}
print({k:{s:v[s][-1] for s in v} for k,v in out.items()}); json.dump(out,open('/home/claude/gear3d/out/armline.json','w'))
