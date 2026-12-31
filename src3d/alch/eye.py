# 어둠의 눈: 갈라진 어둠 속에서 뜨이는 거대한 눈 (12장: 감김 → 완전히 뜸) → fx/al_eye.webp 420×260
import numpy as np, cv2; from PIL import Image
src=open('/home/claude/alch/poison.py').read(); exec(src[:src.index("W,H,CY,RX=")])
W,H=420,260; SS=2; w,h=W*SS,H*SS; py,px=np.mgrid[0:h,0:w].astype(np.float32); X=(px/SS-W/2)/150; Y=(py/SS-H/2)/150; z=np.zeros_like(X); r0=np.hypot(X,Y*1.35)
fold=fbm(X*3+4,Y*3,z+2,4); grain=fbm(X*22,Y*22,z+5,3); scale=fbm(X*9+3,Y*14,z+7,3); smoke=fbm(X*2.2+8,Y*2.2,z+3,5)
def frame(o):
    u=np.clip(np.abs(X-.02)/1.0,0,1); base=np.clip(1-u**2.0,0,1)**.78; skew=.10*X; top=-(.50*base*o)+skew*.5-.02+.05*(1-o); bot=(.36*base*o)+skew*.5+.05*(1-o)+.02*0; top=np.minimum(top,bot-.004); ins=ss(Y-top,-.004,.010)*ss(bot-Y,-.004,.010)*(np.abs(X)<1.0)
    # 눈알
    ey=Y-.03; R=np.hypot(X,ey); nzv=np.sqrt(np.clip(1.25**2-X**2-ey**2,0,None))/1.25; ir=.40; q=R/ir; an=np.arctan2(ey,X); fib=fbm(np.cos(an)*10+q*.8,np.sin(an)*10,z+3,4); f2=fbm(np.cos(an)*30,np.sin(an)*30+q*1.2,z+7,3)
    scl=mix(C(66,30,60),C(18,6,24),ss(np.abs(X),.25,.95)[...,None]); vein=ss(1-np.abs(fbm(X*5+2,ey*7,z+9,4)-.5)*13,.35,1)*ss(R,.42,.75); scl=mix(scl,C(150,24,60),(vein*.65)[...,None])
    c1=mix(C(255,214,255),C(188,84,255),ss(q,.18,.55)[...,None]); c1=mix(c1,C(64,16,140),ss(q,.60,.98)[...,None]); c1=c1*(.30+1.15*fib+.55*(f2-.4))[...,None]; ring=np.exp(-((q-1.0)/.07)**2); col=mix(scl,c1,ss(-q,-1.03,-.97)[...,None]); col*=(1-.75*ring)[...,None]
    pw=.050*np.sqrt(np.clip(1-(ey/.37)**2,0,1))*(1.35-.35*o); pup=ss(pw-np.abs(X),-.006,.006)*(np.abs(ey)<.37); col+=C(236,170,255)*(np.exp(-((np.abs(X)-pw-.008)/.020)**2)*(np.abs(ey)<.38)*.8)[...,None]; col=mix(col,C(2,0,5),pup[...,None])
    ao=ss(Y-top,0,.20)*.75+.25; ao*=ss(bot-Y,-.02,.09)*.5+.5; col*=(ao*(.55+.6*nzv))[...,None]; sp=np.exp(-(((X+.15)/.055)**2+((ey+.17)/.035)**2))+.45*np.exp(-(((X-.17)/.05)**2+((ey-.16)/.018)**2)); col+=sp[...,None]*np.array([.95,.92,1.])*o; wet=np.exp(-((bot-Y-.012)/.010)**2)*ins; col+=C(214,180,240)*(wet*.45)[...,None]
    # 눈꺼풀: 주름진 어둠의 살
    dT=np.where(Y<=top,top-Y,0); dB=np.where(Y>=bot,Y-bot,0); d=dT+dB; hgt=np.exp(-(d/.055)**2)*.9+.55*np.exp(-((d-.15-.05*fold)/.045)**2)+.40*np.exp(-((d-.27-.07*fold)/.055)**2)+.5*scale*np.exp(-d*2)+.18*grain; hgt=hgt.astype(np.float32); gx=cv2.Sobel(hgt,cv2.CV_32F,1,0,ksize=3)*2.2; gy=cv2.Sobel(hgt,cv2.CV_32F,0,1,ksize=3)*2.2; N=np.stack([-gx,-gy,np.full_like(gx,.42)],-1); N/=np.linalg.norm(N,axis=-1,keepdims=True); L=np.array([-.45,-.70,.55]); L/=np.linalg.norm(L); df=np.clip((N*L).sum(-1),0,1); Hh=nz_(L+np.array([0,0,1.])); sp2=np.clip((N*Hh).sum(-1),0,1)**22
    up=np.clip((N*np.array([0,.9,.3])).sum(-1),0,1)*(Y<top)+np.clip((N*np.array([0,-.9,.3])).sum(-1),0,1)*(Y>bot); lid=C(20,11,28)*(.45+1.5*df)[...,None]+C(150,120,190)*(sp2*.42)[...,None]+C(150,70,250)*(up*np.exp(-d/.10)*1.0*o)[...,None]; lid*=(1-.6*np.exp(-(d/.012)**2))[...,None]
    c=mix(lid,col,ins[...,None]); fall=1.0-ss(np.hypot(X/1.18,(Y-.0)/(.40+.34*o))+ (smoke-.5)*.75,.62,1.02); a=np.maximum(ins,fall); im=np.dstack([np.clip(c,0,1)*a[...,None],a]).astype(np.float32); im=cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA); im[...,:3]/=np.maximum(im[...,3:],1e-4); return (np.clip(im,0,1)*255).astype(np.uint8)
nz_=lambda v:v/np.linalg.norm(v)
S=[frame(o) for o in (.0,.06,.16,.30,.46,.62,.76,.87,.94,.98,1.0,.80)]; Image.fromarray(np.vstack([np.hstack(S[i:i+4]) for i in (0,4,8)])).save('/home/claude/alch/fx/al_eye.webp',quality=92,method=6)
B=Image.new('RGBA',(1680,520),(110,80,56,255)); [B.alpha_composite(Image.fromarray(S[i]),((j%4)*420,j//4*260)) for j,i in enumerate((0,2,4,5,6,8,10))]; B.convert('RGB').save('/tmp/fe.jpg',quality=92)
