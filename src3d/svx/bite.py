# 물린 상처(이빨 구멍 · 찢긴 살 · 젖은 피) 3종 + 흩뿌려진 핏줄기 3종 + 바닥 핏자국 2종 → 높이맵 조명
import numpy as np,cv2
from PIL import Image
def nz(S,f,seed,o=4):
    g=np.random.default_rng(seed); r=np.zeros((S,S),np.float32); a=1.;t=0
    for i in range(o): n=max(2,int(f*2**i)); r+=a*cv2.resize(g.random((n+1,n+1)).astype(np.float32),(S,S),interpolation=cv2.INTER_CUBIC); t+=a; a*=.55
    return r/t
def lit(h,S,k): gy,gx=np.gradient(h,1/S); N=np.dstack([-gx*k,-gy*k,np.ones_like(h)]); N/=np.linalg.norm(N,axis=-1,keepdims=True); L=np.array([-.5,-.62,.6]); L/=np.linalg.norm(L); H=L+np.array([0,.2,.98]); H/=np.linalg.norm(H); return np.clip(N@L,0,1),np.clip(N@H,0,1)
def wound(seed,S=480):
    g=np.random.default_rng(seed); y,x=np.mgrid[0:S,0:S].astype(np.float32); x=x/S*2-1; y=y/S*2-1; wx=x+(nz(S,7,seed)-.5)*.10; wy=y+(nz(S,7,seed+1)-.5)*.10
    hole=np.zeros((S,S),np.float32); tear=np.zeros_like(hole); wet=np.zeros_like(hole); T=[]
    for row in (-1,1):
        for j in np.linspace(-1,1,7):
            cx=j*.60; cy=row*(.46-.30*j*j)*(1 if row<0 else .9)+g.normal(0,.012); big=abs(abs(j)-2/3)<.05; r=(.058 if big else .026)*g.uniform(.8,1.25); T.append((cx,cy,r,row,big))
    for cx,cy,r,row,big in T:   # 이빨은 안쪽으로 파고들며 살을 끌고 간다
        L=(.20 if big else .07)*g.uniform(.6,1.3); an=np.arctan2(-cy,-cx*.35)+g.uniform(-.25,.25); ux,uy=np.cos(an),np.sin(an); u=(wx-cx)*ux+(wy-cy)*uy; v=-(wx-cx)*uy+(wy-cy)*ux; q=np.clip(u/L,0,1); w=r*(1-q*.82); d=np.sqrt((u-np.clip(u,0,L))**2+v**2)
        hole=np.maximum(hole,np.clip((w-d)/.022,0,1)); tear=np.maximum(tear,np.clip((w*1.4+.008-d)/.030,0,1)); wet=np.maximum(wet,np.exp(-(d/(r*1.7+.018))**2))
        for _ in range(2 if big else int(g.random()<.45)):   # 흘러내리는 피
            X=cx+g.uniform(-1,1)*r; ln=g.uniform(.25,.62)*(1.2 if big else .7); w2=g.uniform(.010,.021); yy=np.clip((y-cy)/ln,0,1); dx=np.abs(x-X-.035*np.sin(y*9+X*7)); s=np.clip((w2*(1-.35*yy)-dx)/.010,0,1)*((y>cy)&(y<cy+ln)); wet=np.maximum(wet,s*1.0); dr=np.hypot(x-X-.035*np.sin((cy+ln)*9+X*7),(y-cy-ln)*.8); wet=np.maximum(wet,np.clip((w2*1.8-dr)/.012,0,1))
    n=nz(S,18,seed+4); A=np.clip(np.maximum(tear,np.clip((wet-.42-(n-.5)*.5)/.18,0,1)),0,1); A=cv2.GaussianBlur(A,(0,0),1.1)
    h=.10*tear-.30*hole+.075*np.clip(wet,0,1)+(n-.5)*.030*tear; h=cv2.GaussianBlur(h.astype(np.float32),(0,0),2.0); dif,sp=lit(h,S,3.0); sp2=sp**42
    skin=np.array([.40,.075,.055]); deep=np.array([.055,.002,.004]); bl=np.array([.27,.008,.010]); fib=nz(S,46,seed+9,2)[...,None]
    c=bl*(.45+.9*dif[...,None]); t=(tear*(1-hole))[...,None]; c=c*(1-t)+(skin*(.45+1.0*dif[...,None])*(.7+.6*fib))*t; c=c*(1-hole[...,None])+deep*hole[...,None]*(.6+dif[...,None]); c=c+(sp2*.85*(1-hole*.6))[...,None]*np.array([1,.86,.82])
    a=A*(.88+.12*tear); return Image.fromarray(np.dstack([np.clip(c,0,1)**(1/1.75)*255,np.clip(a,0,1)*255]).astype(np.uint8)).resize((160,160),Image.LANCZOS)
def field(seed,kind,S=520):   # 핏줄기·핏자국: 덩어리를 합쳐 두께를 만든다
    g=np.random.default_rng(seed); y,x=np.mgrid[0:S,0:S].astype(np.float32); x=x/S*2-1; y=y/S*2-1; F=np.zeros((S,S),np.float32); add=lambda cx,cy,r,sx=1,sy=1,an=0:(lambda u,v:np.exp(-((u/(r*sx))**2+(v/(r*sy))**2)*1.6))((x-cx)*np.cos(an)+(y-cy)*np.sin(an),-(x-cx)*np.sin(an)+(y-cy)*np.cos(an))
    if kind=='spray':   # 왼쪽 가운데에서 오른쪽으로 뿜어 나감
        for i in range(17):
            a=g.normal(0,.36); L=g.uniform(.5,1.75); w=g.uniform(.022,.058); bend=g.uniform(-.28,.28)
            for k in np.linspace(0,1,90): px=-.88+np.cos(a)*L*k; py=np.sin(a)*L*k+bend*k*k; F=np.maximum(F,add(px,py,w*(1-.62*k)*(1+.45*np.sin(k*13+i)),1.5,1,a+bend*2*k)*g.uniform(.75,1.15))
            for _ in range(4): k=g.uniform(.75,1.3); F=np.maximum(F,add(-.88+np.cos(a)*L*k+g.normal(0,.03),np.sin(a)*L*k+bend*k*k+g.normal(0,.04),g.uniform(.012,.036),1.5,1,a)*1.3)
        F=np.maximum(F,add(-.84,0,.13))
    else:
        for _ in range(8): a=g.uniform(0,6.28); d=g.uniform(0,.26); F+=add(np.cos(a)*d,np.sin(a)*d,g.uniform(.12,.22))*.8
        for i in range(11):
            a=i/11*6.28+g.uniform(-.4,.4); L=g.uniform(.30,.80); w=g.uniform(.03,.075)
            for k in np.linspace(.15,1,60): F=np.maximum(F,add(np.cos(a+.12*k)*L*k,np.sin(a+.12*k)*L*k,w*(1.35-k)+.010,1.3,1,a)*1.1)
            for _ in range(3): q=L*g.uniform(1.0,1.45); F=np.maximum(F,add(np.cos(a)*q+g.normal(0,.05),np.sin(a)*q+g.normal(0,.05),g.uniform(.014,.045),1.4,1,a)*1.3)
    F*=.80+.45*nz(S,9,seed+3); A=np.clip((F-.36)/.13,0,1); h=cv2.GaussianBlur((np.sqrt(np.clip(F-.34,0,1))*.13*A).astype(np.float32),(0,0),2.4); dif,sp=lit(h,S,3.4); th=np.clip((F-.36)*1.7,0,1)[...,None]
    c=(np.array([.42,.020,.016])*(1-th)+np.array([.13,.003,.006])*th)*(.5+.85*dif[...,None])+(sp**46*.95)[...,None]*np.array([1,.86,.82]); a=A*(.80+.2*th[...,0]); return Image.fromarray(np.dstack([np.clip(c,0,1)**(1/1.75)*255,np.clip(a,0,1)*255]).astype(np.uint8)).resize((160,160),Image.LANCZOS)
L=[wound(3),wound(11),wound(24),field(5,'spray'),field(13,'spray'),field(29,'spray'),field(8,'pool'),field(19,'pool')]
o=Image.new('RGBA',(160*8,160)); [o.paste(q,(i*160,0)) for i,q in enumerate(L)]; o.save('/home/claude/deploy3/art/bite.webp',quality=92,method=6); b=Image.new('RGB',o.size,(150,140,125)); b.paste(o,(0,0),o); b.save('/tmp/bite.png')
