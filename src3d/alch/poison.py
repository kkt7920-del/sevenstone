# 맹독 웅덩이: 걸쭉하고 탁한 독물(가장자리는 누런 초록, 깊은 곳은 검은 올리브) + 부풀어 터지는 거품 + 젖은 반사 → al_poison(24장) · al_pstain(타들어 간 땅) · al_fume(피어오르는 독기 20장)
import numpy as np, cv2, sys
from PIL import Image
rg=np.random.default_rng(11); G=rg.random((64,64,64)).astype(np.float32)
def vn(x,y,z):
    xi,yi,zi=[np.floor(v).astype(int) for v in (x,y,z)]; f=[v-np.floor(v) for v in (x,y,z)]; u,v,w=[t*t*t*(t*(t*6-15)+10) for t in f]; g=lambda a,b,c:G[(xi+a)&63,(yi+b)&63,(zi+c)&63]
    l=lambda a,b,t:a+(b-a)*t; return l(l(l(g(0,0,0),g(1,0,0),u),l(g(0,1,0),g(1,1,0),u),v),l(l(g(0,0,1),g(1,0,1),u),l(g(0,1,1),g(1,1,1),u),v),w)
def fbm(x,y,z,o=5):
    s=0;a=.5;t=0
    for i in range(o): s=s+a*vn(x*2**i+i*17.3,y*2**i+i*9.1,z*(1.6**i)+i*5.7);t+=a;a*=.5
    return s/t
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); mix=lambda a,b,t:a*(1-t)+b*t; C=lambda *v:np.array(v,np.float32)/255
W,H,CY,RX=480,280,146,206; py,px=np.mgrid[0:H,0:W].astype(np.float32); gx=(px-W/2)/RX; gy=(py-CY)/(RX/2); r=np.hypot(gx,gy); an=np.arctan2(gy,gx)
def shape():
    e=.80+.33*(fbm(np.cos(an)*1.7+7,np.sin(an)*1.5+3,np.zeros_like(r)+2.2,3)-.5)*2*.62+.10*(fbm(gx*5+30,gy*5,np.zeros_like(r)+8.8,3)-.5)
    f=(e-r)/.8
    R=np.random.default_rng(5)      # 튄 자국: 바깥으로 길쭉한 방울
    for i in range(34):
        a=R.random()*2*np.pi; d=.80+R.random()*.27; s=.016+.045*R.random()**2.2; q=1+R.random()*1.4; cx,cy=np.cos(a)*d,np.sin(a)*d; u=(gx-cx)*np.cos(a)+(gy-cy)*np.sin(a); v=-(gx-cx)*np.sin(a)+(gy-cy)*np.cos(a); f=np.maximum(f,(s-np.hypot(u/q,v))*1.5)
    return f
F=shape(); mask=ss(F,0,.012); dep0=ss(F,.0,.42)
R=np.random.default_rng(8); BB=[]
while len(BB)<30:
    a,d=R.random()*2*np.pi,.78*np.sqrt(R.random()); x,y=np.cos(a)*d,np.sin(a)*d; s=3.2+10.5*R.random()**1.9
    if all(np.hypot((x-b[0])*RX,(y-b[1])*RX)>(s+b[2])*1.25 for b in BB): BB.append((x,y,s,R.random(),1+(R.random()<.35)))
FO=[]      # 가장자리에 모인 잔거품
for i in range(2600):
    a=R.random()*2*np.pi; x,y=[(np.cos(a),np.sin(a))[k]*np.sqrt(R.random()) for k in (0,1)]; X,Y=int(W/2+x*RX),int(CY+y*RX/2)
    if 0<X<W and 0<Y<H and .015<F[Y,X]<.40 and fbm(np.float32(x*3+4),np.float32(y*3+9),np.float32(1.),3)>.61+.22*(F[Y,X]>.12): FO.append((x,y,(.55+1.7*R.random()**2.6),R.random()*6.28))
FO=FO[:330]
def frame(i,n):
    t=i/n; c,s=np.cos(2*np.pi*t),np.sin(2*np.pi*t); wx=fbm(gx*2+c*.35,gy*2+s*.35,np.zeros_like(r)+3,3)-.5; wy=fbm(gx*2+9+s*.35,gy*2+c*.35,np.zeros_like(r)+6,3)-.5
    sw=fbm(gx*3.2+wx*3.4,gy*3.2+wy*3.4,np.zeros_like(r)+1.4,5); fine=fbm(gx*9+wx*6+c*.2,gy*9+wy*6+s*.2,np.zeros_like(r)+5,4)
    dep=np.clip(dep0*(.55+.95*sw),0,1); h=np.sqrt(np.clip(F/.055,0,1))*5.2+(sw-.5)*5+(fine-.5)*2.2+ (fbm(gx*4+c*.6,gy*4+s*.6,np.zeros_like(r)+12,3)-.5)*5
    glow=np.zeros_like(r); film=np.zeros_like(r); rim=np.zeros_like(r); spec=np.zeros_like(r); dark=np.zeros_like(r)
    for x,y,z,ph,k in BB:
        u=(t*k+ph)%1; X,Y=W/2+x*RX,CY+y*RX/2; 
        if u<.74:
            q=z*(1-(1-u/.74)**2.2)*(1+.03*np.sin(u*40)); 
            if q<1: continue
            dx,dy=px-X,py-(Y-q*.42); e=np.hypot(dx/q,dy/(q*np.where(dy>0,.62,.92))); ins=ss(-e,-1.0,-.90); film=np.maximum(film,ins*(.35+.65*e**2)); rim=np.maximum(rim,np.exp(-((e-.93)/.09)**2)*ss(-(dx/q+dy/q),-1.1,.9)); spec=np.maximum(spec,np.exp(-(((dx/q+.36)/.16)**2+((dy/q+.42)/.12)**2))*(q>2.4)); spec=np.maximum(spec,.35*np.exp(-(((dx/q-.38)/.22)**2+((dy/q-.22)/.07)**2))*(q>4)); dark=np.maximum(dark,.5*np.exp(-(np.hypot(dx/q,(py-Y-q*.2)/(q*.5))-1.02)**2/.02)); glow=np.maximum(glow,ins*.5)
        else:
            v=(u-.74)/.26; D=np.hypot(px-X,(py-Y)*2); h=h+(1-v)**1.5*z*.42*np.cos((D-v*z*4.2)/(z*.30))*np.exp(-((D-v*z*4.2)/(z*.8))**2); glow=np.maximum(glow,.6*(1-v)**2*np.exp(-(D/(z*1.3))**2))
    h=h.astype(np.float32); hx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)/8; hy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)/8; N=np.stack([-hx*1.25,-hy*2.1,np.ones_like(h)],-1); N/=np.linalg.norm(N,axis=-1,keepdims=True)
    L=np.array([-.46,-.62,.64]); L/=np.linalg.norm(L); Vv=np.array([0,.42,.91]); Hh=(L+Vv)/np.linalg.norm(L+Vv); nh=np.clip((N*Hh).sum(-1),0,1); df=np.clip((N*L).sum(-1),0,1)
    col=mix(C(150,158,52),C(88,108,26),ss(dep,.02,.30)[...,None]); col=mix(col,C(42,58,14),ss(dep,.28,.58)[...,None]); col=mix(col,C(17,25,8),ss(dep,.55,.92)[...,None])
    vein=ss(1-np.abs(sw-.5)*9,.35,1)*ss(dep0,.2,.7); col=mix(col,C(120,142,36),(vein*.38)[...,None]); scum=ss(fine,.60,.74)*ss(sw,.42,.62); col=mix(col,C(134,128,70),(scum*.30)[...,None])
    col=col*(.62+.55*df)[...,None]; rf=np.clip(-N[...,1]*1.5+N[...,0]*-.6,0,1); col+=C(118,134,96)*(rf**1.4*.42)[...,None]        # 하늘빛 반사
    col+=C(255,255,226)*(nh**90*.85+nh**22*.16)[...,None]; col=col*(1-dark*.55)[...,None]
    col=mix(col,C(150,176,60),(film*.50)[...,None]); col+=C(150,190,60)*(glow*.16)[...,None]; col+=C(226,236,150)*(rim*.55)[...,None]; col=mix(col,C(255,255,240),np.clip(spec,0,1)[...,None])
    al=mask*np.clip(.66+.32*ss(dep,.0,.4),0,1); al=np.maximum(al,film*.80); al=np.maximum(al,spec)
    a=np.concatenate([np.clip(col,0,1),al[...,None]],-1)
    ov=np.ascontiguousarray((a*255).astype(np.uint8)); S=8
    for x,y,z,p in FO:
        X,Y=W/2+(x+.006*np.sin(2*np.pi*t+p))*RX,CY+(y+.006*np.cos(2*np.pi*t+p))*RX/2; cc=(int(X*S),int(Y*S)); cv2.circle(ov,cc,int(z*S),(128,138,70,200),-1,cv2.LINE_AA,3); cv2.circle(ov,(int((X-z*.3)*S),int((Y-z*.3)*S)),int(z*.42*S),(206,212,150,225),-1,cv2.LINE_AA,3)
    return ov
def save(nm,S,cols): 
    h,w=S[0].shape[:2]; rows=-(-len(S)//cols); A=np.zeros((h*rows,w*cols,4),np.uint8)
    for i,s in enumerate(S): A[i//cols*h:i//cols*h+h,i%cols*w:i%cols*w+w]=s
    Image.fromarray(A).save(f'/home/claude/alch/fx/al_{nm}.webp',quality=88,method=5); return A
if __name__=='__main__':
    n=24; S=[frame(i,n) for i in ([0,8] if len(sys.argv)>1 else range(n))]
    if len(S)==n: save('poison',S,4)
    # 타들어 간 땅
    e=ss(F+.21*(fbm(gx*4+3,gy*4,np.zeros_like(r)+4,4)-.30),-.10,.10); ck=ss(1-np.abs(fbm(gx*6,gy*6+4,np.zeros_like(r)+9,4)-.5)*14,.2,1); g=fbm(gx*14,gy*14,np.zeros_like(r)+2,4); col=mix(C(30,27,14),C(62,56,26),ss(g,.4,.7)[...,None]); col=mix(col,C(10,10,5),(ck*.8)[...,None]); fl=ss(g,.66,.76)*ss(-np.abs(F),-.12,-.01); col=mix(col,C(170,164,84),(fl*.7)[...,None]); st=np.concatenate([col,(e*(.66+.28*ck+.2*fl))[...,None]],-1); st=(np.clip(st,0,1)*255).astype(np.uint8); save('pstain',[st],1)
    # 독기
    FW,FH=150,220; y,x=np.mgrid[0:FH,0:FW].astype(np.float32); U=(x-FW/2)/(FW/2); V=1-y/FH; Q=[]
    for i in range(20):
        t=i/20; def_=0
        def lay(t):
            o=t*2.2; w=(fbm(U*1.2+3,V*2.2-o,np.zeros_like(U)+t*1.1,3)-.5); q=U+w*(.5+2.0*V)-.12*np.sin(V*5-t*3); wd=.20+.55*V; b=np.exp(-(q/wd)**2); d=fbm(q*2.2+w*2,V*3.6-o*1.7,np.zeros_like(U)+t*1.4+5,5); k=ss(d,.34,.70)*b; return k
        life=np.sin(np.pi*min(1,t*1.0+.0))**.8; top=ss(-(V-(.35+t*1.4)),-.30,.22)*ss(V-(t*1.35-.72),-.10,.38); k=lay(t)*top*life*ss(V,.0,.08)*ss(-V,-1,-.78)*ss(-np.abs(U),-1,-.72)
        c=mix(C(84,96,36),C(176,186,104),np.clip(k*1.6,0,1)[...,None]); Q.append((np.concatenate([c,(k*.95)[...,None]],-1)*255).clip(0,255).astype(np.uint8))
    save('fume',Q,10)
    bg=np.asarray(Image.open('/dev/shm/c6/v1/0100.jpg').convert('RGB').crop((560,330,760,380)).resize((W,H))).astype(np.float32)/255 if 0 else np.ones((H,W,3),np.float32)*C(112,82,56)*(.8+.4*fbm(gx*6,gy*6,np.zeros_like(r),5))[...,None]
    def over(b,s,a=1): s=s.astype(np.float32)/255; return b*(1-s[...,3:]*a)+s[...,:3]*s[...,3:]*a
    A=[over(over(bg,st),s) for s in (S[0],S[8 if len(S)>8 else 1])]; T=np.vstack(A); f=np.hstack([over(np.ones((FH,FW,3),np.float32)*C(112,82,56),Q[i]) for i in (3,7,10,14)]); f=cv2.copyMakeBorder(f,0,H*2-FH,0,0,cv2.BORDER_CONSTANT); Image.fromarray((np.hstack([T,f])*255).clip(0,255).astype(np.uint8)).save('/tmp/f1.jpg',quality=93)
