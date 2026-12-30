# 부서진 행성 조각(겉은 갈라진 껍질, 안은 녹은 속) 일곱 + 금이 간 행성 하나
import sys
exec(open('/home/claude/svx/sdf/sdf.py').read().split("E_=.42")[0]); DIR='/home/claude/gear3d/out/sdf2/'
X=np.maximum
def piece(seed,n,sq):
    g=np.random.default_rng(seed); R=1.5; ax=g.normal(size=3); ax[2]=abs(ax[2])*.5; ax/=np.linalg.norm(ax); C=np.array(-ax*(R-.62),np.float32); PL=[]
    for i in range(n):
        v=g.normal(size=3); v/=np.linalg.norm(v); v=v-ax*max(0,v@ax)*1.2; v/=np.linalg.norm(v); PL.append((np.array(v,np.float32),g.uniform(.34,.78)))
    s=np.array(sq,np.float32)
    def f(p):
        q=p/s; d=np.linalg.norm(q-C,axis=-1)-R-(fbm(q*3+seed)-.5)*.10
        for v,h in PL: d=X(d,q@v-h-(fbm(q*2.6+h*9)-.5)*.42)
        return (d-(fbm(q*7+seed)-.5)*.05)*.55*min(sq)
    def m(P,N,dif,rim,up,sp,ao):
        q=P/s; dep=R-np.linalg.norm(q-C,axis=-1); n=fbm(q*4+seed)[...,None]; n2=fbm(q*11+3)[...,None]
        cr=np.array([.07,.06,.065])*(1-n)+np.array([.30,.25,.22])*n; cont=np.clip((fbm(q*1.7+seed*2)-.5)*9,0,1)[...,None]; cr=cr*(1-cont*.6)+np.array([.10,.15,.17])*cont*.6*(.5+n)
        crack=np.clip(1-np.abs(fbm(q*2.7+seed+5)-.5)*34,0,1)[...,None]; base=cr*(.22+dif[...,None]*1.5)*(.4+.6*ao[...,None])
        t=np.clip((dep-.10-(n[...,0]-.5)*.16)/.10,0,1)[...,None]; hot=np.clip(dep*1.05+(n2[...,0]-.5)*1.25,0,1)[...,None]
        mol=np.array([.34,.035,.008])*(1-hot)+np.array([1.9,.62,.09])*hot+np.array([1.2,1.05,.5])*np.clip(hot-.55,0,1)*2; cl=np.clip((n2-.55)*7,0,1); mol=mol*(1-cl*.86)+np.array([.05,.03,.03])*(.4+dif[...,None])*cl
        c=base*(1-t)+mol*t+crack*(1-t)*np.array([2.0,.62,.10])+rim[...,None]*np.array([.7,.2,.05])*.5
        return np.power(np.clip(c,0,None),1/1.6)
    return f,m
def world(seed):
    def f(p): d=np.linalg.norm(p,axis=-1); k=np.clip(1-np.abs(fbm(p*1.7+seed)-.5)*16,0,1); return (d-.84-(fbm(p*4+seed)-.5)*.07+k*.085)*.6
    def m(P,N,dif,rim,up,sp,ao):
        n=fbm(P*4+seed)[...,None]; k=np.clip(1-np.abs(fbm(P*1.7+seed)-.5)*15,0,1)[...,None]; k2=np.clip(1-np.abs(fbm(P*3.9+seed+4)-.5)*40,0,1)[...,None]*.6; cont=np.clip((fbm(P*1.5+seed*3)-.5)*10,0,1)[...,None]
        b=np.array([.06,.055,.065])*(1-n)+np.array([.32,.27,.23])*n; b=b*(1-cont*.65)+np.array([.09,.16,.19])*cont*.65*(.5+n)
        return np.power(np.clip(b*(.2+dif[...,None]*1.5)*(.45+.55*ao[...,None])+np.maximum(k**1.3,k2)*np.array([2.1,.72,.13])+(k**5)*np.array([.6,.8,.5])+rim[...,None]*np.array([.9,.28,.07])*.6,0,None),1/1.6)
    return f,m
J=[('plA',)+piece(3,5,(1,1,1)),('plB',)+piece(8,6,(1.25,.8,.9)),('plC',)+piece(14,4,(.85,1.15,.9)),('plD',)+piece(21,7,(1,.75,1)),('plE',)+piece(33,5,(1.35,.7,.8)),('plF',)+piece(47,6,(.8,1.1,1)),('plG',)+piece(58,4,(1.1,.95,.9)),('plW',)+world(2.3)]
pick=sys.argv[1].split(',') if len(sys.argv)>1 else None
for k,f,m in J:
    if not pick or k in pick: S=200 if k!='plW' else 230; down(render(f,S*2,S*2,S*2*({'plW':.52,'plB':.40,'plD':.44}.get(k,.30)),(0,0,0),.25,.4,m)).save(DIR+k+'.png'); print(k,flush=True)
