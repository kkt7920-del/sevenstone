# 몬스터·보스 속성 공격의 실제 같은 물건: 얼음 결정 · 가시덤불 · 뼈 가시 · 핏빛 가시 (SDF) + 오물 웅덩이·덩어리, 물 웅덩이 (높이맵) → out/sdf2/*.png
import sys,os
exec(open('/home/claude/svx/sdf/sdf.py').read().split("E_=.42")[0]); DIR='/home/claude/gear3d/out/sdf2/'
U=np.minimum; X=np.maximum
def shard(p,b,dr,h,w,ph,tip=.34):   # 여섯 모 결정
    dr=np.array(dr,np.float32); dr/=np.linalg.norm(dr); q=p-np.array(b,np.float32); y=q@dr; a=np.cross(dr,[0,0,1.]); a/=np.linalg.norm(a); c=np.cross(dr,a); u,v=q@a,q@c; an=np.arctan2(v,u)+ph; k=np.pi/3; r=np.sqrt(u*u+v*v)*np.cos((an%k)-k/2)
    ty=np.clip(y/h,0,1); W=w*np.where(ty<1-tip,1-.16*ty,(1-.16*(1-tip))*(1-ty)/tip); return X((r-W)*.72,y-h)
def icef(seed,n):
    g=np.random.default_rng(seed); S=[((0,-.05,0),(g.uniform(-.1,.1),1,g.uniform(-.1,.1)),g.uniform(1.5,1.75),.2,g.uniform(0,1))]
    for i in range(n): a=i/n*2*np.pi+g.uniform(-.3,.3); l=g.uniform(.25,.8); S.append(((np.cos(a)*.2,-.05,np.sin(a)*.2),(np.cos(a)*l,1,np.sin(a)*l),g.uniform(.5,1.25),g.uniform(.09,.16),g.uniform(0,1)))
    def f(p):
        d=9.
        for s in S: d=U(d,shard(p,*s))
        return X(d-(fbm(p*4,3)-.5)*.014,-p[...,1]-.02)
    return f
def icem(P,N,dif,rim,up,sp,ao):
    n=fbm(P*3.2)[...,None]; ck=(np.clip(1-np.abs(fbm(P*np.array([2.6,1.5,2.6])+3.1)-.5)*42,0,1)*np.clip(fbm(P*5+9)*2.6-.9,0,1)+np.clip(1-np.abs(fbm(P*np.array([4.4,2.2,4.4])+11.7)-.5)*60,0,1)*.6)[...,None]; deep=np.clip((N[...,2:3]-.35)*1.5,0,1)*np.clip(P[...,1:2]*1.4,0,1); fr=np.clip(1-np.abs(N[...,2:3]),0,1); b=np.array([.17,.30,.38])*(1-n)+np.array([.50,.66,.74])*n; b=b*(1-.42*deep); snow=np.clip(1-P[...,1:2]*2.6+(fbm(P*7)[...,None]-.5)*1.3,0,1)
    c=b*(.42+dif[...,None]*.75)+np.array([.75,.88,.95])*(fr**2.4*.42+ck*.30)+(sp**60*1.3)[...,None]+np.array([.5,.65,.8])*(rim[...,None]*.25); c=c*(1-snow)+np.array([.86,.92,.96])*(.45+.6*dif[...,None])*snow; return np.power(np.clip(c,0,None),1/1.7)
def horn(p,b,dr,bend,h,w,n=9,pw=.85):   # 휘어 올라가는 가시
    d=9.; q=np.array(b,float); v=np.array(dr,float); v/=np.linalg.norm(v); bd=np.array(bend,float)
    for i in range(n): r0=w*(1-i/n)**pw; r1=w*(1-(i+1)/n)**pw; e=q+v*h/n; d=U(d,cap(p,q,e,r0,max(r1,.004))); q=e; v=v+bd/n; v/=np.linalg.norm(v)
    return d
def thorn(seed):
    g=np.random.default_rng(seed); S=[]
    for i in range(5):
        a=i/5*2*np.pi+g.uniform(-.4,.4); b=(np.cos(a)*.26*(i>0),-.05,np.sin(a)*.22*(i>0)); dr=(np.cos(a)*.55*(i>0)+.05,1,np.sin(a)*.5*(i>0)); bend=(-np.cos(a)*1.3*(i>0)+g.uniform(-.5,.5),.2,-np.sin(a)*.9*(i>0)); h=1.75 if i==0 else g.uniform(.8,1.35); S.append((b,dr,bend,h,.15 if i==0 else g.uniform(.09,.125)))
    B=[]
    for b,dr,bend,h,w in S:
        q=np.array(b,float); v=np.array(dr,float); v/=np.linalg.norm(v); n=9
        for k in range(n):
            q=q+v*h/n; v=v+np.array(bend)/n; v/=np.linalg.norm(v)
            if 1<=k<=6: s=g.normal(size=3); s-=s@v*v; s/=np.linalg.norm(s); B.append((q-s*.01,q+s*(.2-.018*k)+v*.09,w*.42*(1-k/9)))
    def f(p):
        d=9.
        for s in S: d=U(d,horn(p,*s))
        for a,e,r in B: d=smin(d,cap(p,a,e,r,.004),.03)
        an=np.arctan2(p[...,2],p[...,0]); return X((d-(fbm(p*np.array([9,3,9],np.float32))-.5)*.03)*.85,-p[...,1]-.02)
    return f
def thornm(P,N,dif,rim,up,sp,ao):
    n=fbm(P*np.array([11,3.4,11]))[...,None]; b=np.array([.050,.036,.040])*(1-n)+np.array([.25,.17,.15])*n; red=np.clip(P[...,1:2]*.55-.35,0,.6); b=b*(1-red)+np.array([.30,.07,.10])*red
    return np.power(np.clip(b*(.25+dif[...,None]*2.1)*(.4+.6*ao[...,None])+(sp**22*.22)[...,None]+rim[...,None]*np.array([.20,.13,.32])*.7,0,None),1/1.7)
def bonef(seed):
    g=np.random.default_rng(seed); S=[]
    for i in range(4): a=i/4*2*np.pi+g.uniform(-.5,.5); k=(i>0); S.append(((np.cos(a)*.27*k,-.08,np.sin(a)*.2*k),(np.cos(a)*.6*k,1,np.sin(a)*.4*k),(-np.cos(a)*1.7*k+.35*(1-k),.1,-np.sin(a)*1.1*k),1.7 if not k else g.uniform(.9,1.4),.145 if not k else .1))
    def f(p):
        d=9.
        for s in S: d=U(d,horn(p,*s,n=10,pw=.62))
        return X((d-(fbm(p*5)-.5)*.035)*.85,-p[...,1]-.02)
    return f
def bonem(P,N,dif,rim,up,sp,ao):
    n=fbm(P*np.array([7,2.2,7]))[...,None]; ck=np.clip((fbm(P*np.array([17,4,17]))-.60)*7,0,1)[...,None]; b=np.array([.50,.42,.30])*(1-n)+np.array([.86,.80,.66])*n; dirt=np.clip(1.05-P[...,1:2]*1.5+(fbm(P*6)[...,None]-.5)*.9,0,1); b=b*(1-.55*ck); b=b*(1-dirt*.72)+np.array([.17,.12,.08])*dirt*.72
    return np.power(np.clip(b*(.25+dif[...,None]*1.05)*(.35+.65*ao[...,None])+(sp**18*.10)[...,None]+rim[...,None]*np.array([.16,.18,.22]),0,None),1/1.7)
def bloodf(seed):
    a=bonef(seed); return lambda p:a(p)-.012
def bloodm(P,N,dif,rim,up,sp,ao):
    n=fbm(P*4)[...,None]; b=np.array([.055,.004,.006])*(1-n)+np.array([.25,.014,.014])*n; return np.power(np.clip(b*(.35+dif[...,None]*1.7)*(.4+.6*ao[...,None])+(sp**46*.85)[...,None]*np.array([1,.86,.82])+rim[...,None]*np.array([.42,.06,.06]),0,None),1/1.65)
E=-.42*1.0
J=[('icA',icef(3,6),icem,.3),('icB',icef(8,7),icem,1.1),('icC',icef(21,5),icem,2.2),('thA',thorn(2),thornm,.2),('thB',thorn(7),thornm,1.2),('bnA',bonef(4),bonem,.2),('bnB',bonef(11),bonem,1.0),('bsA',bloodf(6),bloodm,.4),('bsB',bloodf(15),bloodm,1.3)]
def vn(x,y,s,k): return noise(np.stack([x*s+k,y*s+k*2.3,np.full_like(x,k*1.7)],-1))
def fb2(x,y,s,k,o=4): return sum(vn(x,y,s*2**i,k+i*3.1)*.5**(i+1) for i in range(o))
def decal(seed,kind,S=300):   # 바닥에 퍼진 웅덩이: 덩어리·물기·튄 자국
    g=np.random.default_rng(seed); y,x=np.mgrid[0:S,0:S].astype(np.float32); x=(x/S-.5)*2.3; y=(y/S-.5)*2.3; F=np.zeros_like(x); add=lambda cx,cy,r,w=1.: r*r*w/((x-cx)**2+(y-cy)**2+1e-3)
    for _ in range(9): a=g.uniform(0,6.28); d=g.uniform(0,.34); F+=add(np.cos(a)*d,np.sin(a)*d,g.uniform(.13,.24))
    for i in range(15):   # 사방으로 튄 줄기와 방울
        a=i/15*6.28+g.uniform(-.2,.2); L=g.uniform(.5,1.0)
        for k in range(5): d=.38+(L-.38)*k/4; F+=add(np.cos(a)*d,np.sin(a)*d,.062*(1-k*.13)*g.uniform(.6,1.15),.55)
        F+=add(np.cos(a)*L,np.sin(a)*L,g.uniform(.035,.07),1.1)
    F=F*(.72+.6*fb2(x,y,2.6,seed*1.3)); e=np.clip((F-1.)/.22,0,1); A=e*e*(3-2*e); h=(1-np.exp(-np.clip(F-1.,0,None)*1.3))**.6*.24
    if kind=='muck': lum=np.clip(fb2(x,y,4.2,seed+3,3)-.48,0,1)*2.2; h=h+cv2.GaussianBlur((lum*.24+fb2(x,y,9,seed+5,2)*.035)*A,(0,0),S/130)
    else: h=h+fb2(x,y,3,seed+3,3)*.035
    gy,gx=np.gradient(h,2.3/S); N=np.dstack([-gx,-gy,np.ones_like(h)]); N/=np.linalg.norm(N,axis=-1,keepdims=True); L=np.array([-.55,-.5,.67]); L/=np.linalg.norm(L); H=L+np.array([0,.35,.94]); H/=np.linalg.norm(H); dif=np.clip(N@L,0,1); sp=np.clip(N@H,0,1)
    n=fb2(x,y,4,seed+9)[...,None]; sh=np.clip(h*4,0,1)[...,None]
    if kind=='muck': c=np.array([.060,.048,.018])*(1-n)+np.array([.27,.225,.075])*n; gr=np.clip(fb2(x,y,2.2,seed+21)-.42,0,1)[...,None]*2.2; c=c*(1-gr)+np.array([.20,.235,.06])*gr; c=c*(.30+1.25*dif[...,None])*(.55+.45*sh)+(sp**90*.62+sp**16*.10)[...,None]*np.array([1,.97,.82]); al=A*.97
    else: c=np.array([.10,.15,.17])*(.5+.6*dif[...,None])+(sp**50*1.1+sp**10*.10)[...,None]*np.array([.9,.97,1.]); al=A*(.46+.5*np.clip(sp**30,0,1))
    return np.dstack([np.power(np.clip(c,0,1),1/1.6)*255,np.clip(al,0,1)*255]).astype(np.float32)
def glob(seed,S=120):   # 날아가는 오물 덩어리
    f=lambda p:smin(smin(np.linalg.norm(p,axis=-1)-.50,np.linalg.norm(p-np.array([.36,.14,.1],np.float32),axis=-1)-.30,.16),smin(np.linalg.norm(p-np.array([-.34,-.2,.15],np.float32),axis=-1)-.28,cap(p,[-.3,.1,0],[-.78,.26,0],.16,.05),.12),.14)-(fbm(p*2.8+seed,3)-.5)*.34
    def m(P,N,dif,rim,up,sp,ao): n=fbm(P*4+seed)[...,None]; b=np.array([.06,.048,.018])*(1-n)+np.array([.28,.24,.08])*n; return np.power(np.clip(b*(.3+dif[...,None]*1.5)*(.4+.6*ao[...,None])+(sp**40*.5)[...,None],0,None),1/1.6)
    return down(render(lambda p:f(p)*.7,S*2,S*2,S*2*.40,(0,0,0),.2,.3,m))
pick=sys.argv[1].split(',') if len(sys.argv)>1 else None
for k,f,m,yw in J:
    if not pick or k in pick: down(render(f,200*2,250*2,120*2*.62*1.55,(0,.80,0),-.42*1.6*.62,yw,m)).save(DIR+k+'.png'); print(k,flush=True)
for k,s,q in [('mkA',3,'muck'),('mkB',12,'muck'),('wtA',5,'water')]:
    if not pick or k in pick: Image.fromarray(np.clip(decal(s,q,520),0,255).astype(np.uint8)).resize((250,250),Image.LANCZOS).save(DIR+k+'.png'); print(k)
for k,s in [('mgA',1.3),('mgB',7.9)]:
    if not pick or k in pick: glob(s).save(DIR+k+'.png'); print(k)
