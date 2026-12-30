# 바위 가시 · 바위 주먹 · 거대 손 · 거대 발을 거리장(SDF)으로 만들어 찍는다 → /home/claude/gear3d/out/sfr.webp
import numpy as np, cv2, json, os
from PIL import Image
rng=np.random.default_rng(5); G=rng.random((32,32,32)).astype(np.float32)
def noise(p):
    i=np.floor(p).astype(int); f=p-i; f=f*f*(3-2*f); r=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1): r=r+G[(i[...,0]+a)&31,(i[...,1]+b)&31,(i[...,2]+c)&31]*np.where(a,f[...,0],1-f[...,0])*np.where(b,f[...,1],1-f[...,1])*np.where(c,f[...,2],1-f[...,2])
    return r
def fbm(p,o=4): return sum(noise(p*2**k+k*7.3)*.5**(k+1) for k in range(o))
def cell(p,s=1.):   # 깨진 면(보로노이) 무늬: 바위의 각진 결
    q=p*s; i=np.floor(q); d1=np.full(q.shape[:-1],9.,np.float32); 
    for a in(-1,0,1):
        for b in(-1,0,1):
            for c in(-1,0,1):
                j=i+np.array([a,b,c]); jj=j.astype(int); o=np.stack([G[jj[...,0]&31,jj[...,1]&31,jj[...,2]&31],G[(jj[...,0]+9)&31,jj[...,1]&31,jj[...,2]&31],G[jj[...,0]&31,(jj[...,1]+13)&31,jj[...,2]&31]],-1)
                d1=np.minimum(d1,np.linalg.norm(q-j-o,axis=-1))
    return d1
def cap(p,a,b,r0,r1=None):
    a=np.array(a,np.float32); b=np.array(b,np.float32); r1=r0 if r1 is None else r1; pa=p-a; ba=b-a; h=np.clip((pa@ba)/(ba@ba),0,1); return np.linalg.norm(pa-h[...,None]*ba,axis=-1)-(r0+(r1-r0)*h)
def box(p,c,b,r): q=np.abs(p-np.array(c,np.float32))-np.array(b,np.float32); return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def rot(p,ax,an):
    c,s=np.cos(an),np.sin(an); x,y,z=p[...,0],p[...,1],p[...,2]
    return np.stack({'x':[x,c*y-s*z,s*y+c*z],'y':[c*x+s*z,y,-s*x+c*z],'z':[c*x-s*y,s*x+c*y,z]}[ax],-1)
def spike(seed,n):
    r=np.random.default_rng(seed); S=[(0,0,1.75,.40,0,0)]+[(r.uniform(-.42,.42),r.uniform(-.2,.35),r.uniform(.6,1.15),r.uniform(.16,.26),r.uniform(-.35,.35),r.uniform(-.2,.2)) for _ in range(n)]
    def f(p):
        d=9.
        for x,z,h,w,lx,lz in S:
            y=np.clip(p[...,1]/h,0,1); q=np.stack([p[...,0]-x-lx*y*h,p[...,2]-z-lz*y*h],-1); an=np.arctan2(q[...,1],q[...,0]); fac=np.cos(((an+seed)%(2*np.pi/5))-np.pi/5); rad=np.linalg.norm(q,axis=-1)*fac; d1=np.maximum((rad-w*(1-y)**.8)*.75,p[...,1]-h); d=np.minimum(d,d1)
        return np.maximum(d-(.5-cell(p,2.6))*.05-(fbm(p*5)-.5)*.05,-p[...,1]-.02)*.8
    return f
def fistsdf(p):
    d=cap(p,[0,-.3,0],[0,.62,0],.34,.27)
    h=box(p,[0,.98,0],[.32,.25,.22],.09); d=smin(d,h,.12)
    for i in range(4):   # 접힌 손가락: 첫 마디(위), 둘째 마디(앞)
        x=-.30+i*.2; d=smin(d,cap(p,[x,1.24,-.05],[x,1.22,.27],.105),.025); d=np.minimum(d,smin(cap(p,[x,1.18,.33],[x,.93,.36],.1),h,.02))
    d=np.minimum(d,smin(cap(p,[-.40,.80,.18],[-.08,.88,.45],.105),h,.03))
    return (d-(.5-cell(p,3.4))*.05-(fbm(p*6)-.5)*.05)*.75
def palmsdf(p):   # 손등이 위(+y), 손가락이 +x 쪽
    d=box(p,[0,0,0],[.34,.09,.36],.12); d=smin(d,cap(p,[-.3,.03,0],[-.95,.06,0],.26,.22),.2)
    for z,l,a in [(-.36,.66,-.16),(-.13,.80,-.05),(.11,.76,.05),(.34,.58,.17)]:
        b=np.array([.36,.02,z]); m=b+np.array([np.cos(a)*l*.5,.09,np.sin(a)*l*.5]); e=b+np.array([np.cos(a)*l,-.02,np.sin(a)*l]); d=smin(d,cap(p,b,m,.125,.112),.07); d=smin(d,cap(p,m,e,.112,.09),.03)
    d=smin(d,cap(p,[-.14,0,-.42],[.16,.05,-.74],.135,.12),.1); d=smin(d,cap(p,[.16,.05,-.74],[.44,-.01,-.80],.12,.095),.04)
    t=np.exp(-((p[...,2,None]-np.array([-.36,-.13,.11,.34]))**2*150)).sum(-1)*np.exp(-((p[...,0]-.33)/.12)**2)*np.clip(p[...,1]*6,0,1)
    return (d-t*.03-(fbm(p*3)-.5)*.02)*.8
def footsdf(p):   # 발등이 위, 발가락이 +x
    d=cap(p,[-.55,.02,0],[.42,-.03,.03],.27,.24); d=smin(d,cap(p,[.42,-.06,-.12],[.5,-.06,.2],.2,.16),.15); d=smin(d,cap(p,[-.48,.1,0],[-.55,1.0,0],.24,.27),.22)
    for z,l,r in [(-.27,.98,.125),(-.07,.95,.09),(.08,.90,.082),(.21,.83,.075),(.32,.74,.07)]: d=smin(d,cap(p,[.52,-.05,z*.85],[l,-.09,z],r,r*.95),.05)
    return (np.maximum(d,p[...,1]-.95)-(fbm(p*3)-.5)*.02)*.8
def render(f,W,H,sc,c,elev,yaw,mat):
    y,x=np.mgrid[0:H,0:W].astype(np.float32); u=(x+.5-W/2)/sc; v=-(y+.5-H/2)/sc; e=elev
    def tocam(q): return rot(rot(q,'x',e),'y',yaw)
    D=tocam(np.array([0,0,-1],np.float32)[None]); D=D[0]; O=tocam(np.stack([u,v,np.full_like(u,4.)],-1))+np.array(c,np.float32); t=np.zeros_like(u); act=np.ones_like(u,bool); near=np.full_like(u,9.)
    for _ in range(90):
        p=O[act]+D*t[act][...,None]; d=f(p); t[act]+=d; near[act]=np.minimum(near[act],d); a=act.copy(); act[a]=(d>.0025)&(t[a]<8)
        if not act.any(): break
    hit=t<8; P=O+D*t[...,None]; h=.006; N=np.stack([f(P+np.eye(3,dtype=np.float32)[i]*h)-f(P-np.eye(3,dtype=np.float32)[i]*h) for i in range(3)],-1); N/=np.linalg.norm(N,axis=-1,keepdims=True)+1e-9
    ao=np.ones_like(u)
    for k,s in((.08,1.6),(.18,1.1),(.35,.6)): ao*=np.clip(1-np.maximum(0,k*.8-f(P+N*k)/.8)*s*1.7,0,1)
    L=tocam(np.array([-.55,.75,.5],np.float32)[None])[0]; L/=np.linalg.norm(L); R=tocam(np.array([.8,.1,-.35],np.float32)[None])[0]; R/=np.linalg.norm(R)
    sh=np.ones_like(u); q=P+N*.02; tt=np.full_like(u,.03)
    for _ in range(22): d=f(q+L*tt[...,None]); sh=np.minimum(sh,np.clip(10*d/tt,0,1)); tt+=np.clip(d,.02,.2)
    dif=np.clip(N@L,0,1)*(.25+.75*sh); rim=np.clip(N@R,0,1)**2; up=.5+.5*N[...,1]; V=-D; Hh=L+V; Hh/=np.linalg.norm(Hh); sp=np.clip(N@Hh,0,1)
    col=mat(P,N,dif,rim,up,sp,ao); al=hit.astype(np.float32); out=np.dstack([np.clip(col,0,1)*255,al*255]).astype(np.float32); return out
def rock(P,N,dif,rim,up,sp,ao):
    n=fbm(P*4)[...,None]; b=np.array([.40,.335,.27])*(1-n)+np.array([.62,.55,.46])*n; cr=np.clip((cell(P,3.1)-.62)*3,0,1)[...,None]; b=b*(1-.35*cr)*(.82+.36*fbm(P*17)[...,None]); dirt=np.clip(1-P[...,1:2]*1.6,0,1); b=b*(1-.35*dirt)
    return np.power(b*(dif[...,None]*np.array([1.5,1.38,1.18])+up[...,None]*np.array([.24,.29,.38])*ao[...,None]+rim[...,None]*np.array([.18,.24,.36]))*(.35+.65*ao[...,None])+(sp**24*.06)[...,None],1/1.7)
def ice(P,N,dif,rim,up,sp,ao):
    n=fbm(P*3)[...,None]; fr=(1-np.abs(N@np.array([0,.4,.9])))[...,None]; b=np.array([.10,.34,.62])*(1-n)+np.array([.42,.74,.95])*n; return np.power(b*(.35+dif[...,None]*.9)+np.array([.55,.8,1.])*(fr**2*.45)+(sp**40*1.1)[...,None]+rim[...,None]*np.array([.25,.45,.6])+np.clip(P[...,1:2]-.9,0,1)*.25,1/1.4)
def gold(P,N,dif,rim,up,sp,ao):   # 기로 된 손: 안에서 비치는 금빛
    n=fbm(P*5)[...,None]; fr=(1-np.clip(N[...,1],0,1))[...,None]; b=np.array([.95,.62,.20])*(1-n)+np.array([1.,.82,.45])*n; return np.power(b*(.28+dif[...,None]*.95)*(.45+.55*ao[...,None])+np.array([1.,.72,.3])*(fr**2.2*.42)+(sp**30*.5)[...,None]+rim[...,None]*np.array([.5,.32,.1]),1/1.5)
def down(o,s=2):
    a=o[...,3:]/255; o[...,:3]*=a; q=cv2.resize(o,(o.shape[1]//s,o.shape[0]//s),interpolation=cv2.INTER_AREA); al=np.maximum(q[...,3:],1)/255; q[...,:3]=np.clip(q[...,:3]/al,0,255); return Image.fromarray(q.astype(np.uint8))
E_=.42
J=[('rk1',spike(1,3),200,330,300,(0,.86,0),E_,.3,rock),('rk2',spike(4,4),200,330,300,(0,.86,0),E_,1.4,rock),('rk3',spike(9,2),200,330,300,(0,.86,0),E_,2.6,rock),('ic1',spike(12,3),200,330,300,(0,.86,0),E_,.3,ice),('ic2',spike(17,4),200,330,300,(0,.86,0),E_,2.0,ice),
   ('fst',fistsdf,240,330,300,(0,.52,0),.35,-.45,rock),('plm',palmsdf,440,330,300,(.05,0,0),.78,.55,gold),('fot',footsdf,440,360,280,(.1,.2,0),.62,.55,gold)]
ims={}
for k,f,W,H,sc,c,e,yw,m in J: ims[k]=down(render(f,W*2,H*2,sc/1.0*1.0,c,e,yw,m)) if False else down(render(f,W*2,H*2,sc*(.62 if k[:2] in('rk','ic') else .68 if k=='fst' else .82 if k=='plm' else .72)*1.0,c,e,yw,m)); print(k,flush=True)
x=0;H=max(i.height for i in ims.values()); W=sum(i.width+4 for i in ims.values()); O=Image.new('RGBA',(W,H),(0,0,0,0)); man={}
for k,i in ims.items(): bb=i.getchannel('A').point(lambda v:255*(v>20)).getbbox(); c=i.crop(bb); O.paste(c,(x,0)); man[k]=[x,0,c.width,c.height]; x+=c.width+4
O=O.crop((0,0,x,H)); O.save('/home/claude/gear3d/out/sfr.webp',quality=88,method=6); json.dump(man,open('/home/claude/gear3d/out/sfr.json','w')); print(O.size,os.path.getsize('/home/claude/gear3d/out/sfr.webp'),man)
b=Image.new('RGBA',O.size,(112,84,60,255)); b.alpha_composite(O); b.convert('RGB').save('/tmp/sfr.jpg',quality=90)
