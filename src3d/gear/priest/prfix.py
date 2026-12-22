import numpy as np, cv2
from PIL import Image
K=3; R='/home/claude/gear3d/cls/'
def load(f): a=Image.open(R+f).convert('RGBA'); a=np.array(a).astype(np.float32); al=a[...,3:]/255; rgb=a[...,:3]*al; u=lambda x:cv2.resize(x,None,fx=K,fy=K,interpolation=cv2.INTER_CUBIC); return np.clip(u(rgb),0,255),np.clip(u(al[...,0]),0,1)
C,A=load('priest_front.webp'); H,W=A.shape   # 미리 곱한 색
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); X=xx/K; Y=yy/K
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
poly=lambda P,b=1.2:cv2.GaussianBlur(cv2.fillPoly(np.zeros((H,W),np.uint8),[(np.array(P)*K).astype(np.int32)],255,cv2.LINE_AA).astype(np.float32)/255,(0,0),b)
def over(c,a,c2,a2): return c2+c*(1-a2)[...,None],a2+a*(1-a2)
# ---- 치마: y0 아래를 줄이고 폭도 조금 모은다
y0,y1,yh=402.,584.,478.; cx=393.
belt=Y<y0
sy=np.where(Y<y0,Y,y0+(Y-y0)*(y1-y0)/(yh-y0)); k=1-.13*sm(y0,yh,Y); sx=np.where(Y<y0,X,cx+(X-cx)/k)
SC=cv2.remap(C,(sx*K).astype(np.float32),(sy*K).astype(np.float32),cv2.INTER_AREA if 0 else cv2.INTER_LINEAR,borderValue=0); SA=cv2.remap(A,(sx*K).astype(np.float32),(sy*K).astype(np.float32),cv2.INTER_LINEAR,borderValue=0)
# 장화 윗선(원본 574 근처)부터는 원본, 치마는 줄인 것 가운데 장화가 아닌 곳만
lum=C.mean(2)/np.maximum(A,1e-3); 
hem=lambda x:583-10*np.exp(-((np.abs(x-cx)-0)/40)**2)*0
boot=(SA>.5)&(sy>570)&(SC[...,2]/np.maximum(SA,.01)<95)&(SC[...,0]/np.maximum(SA,.01)<150); bm=cv2.dilate(cv2.morphologyEx(boot.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8)),np.ones((7,7),np.uint8)).astype(bool)
SA2=SA*(Y<yh-1.5)*(~(bm&(Y>yh-9)));  SA2=np.where((X>205)&(X<585)&(Y>330),SA2,0)
# ---- 다리: 바지
rng=np.random.default_rng(3); n=cv2.resize(rng.random((26,40)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC); n2=cv2.resize(rng.random((90,34)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)
def leg(P,xc0,xc1,w0,w1,s):
    m=poly(P); t=np.clip((Y-440)/135,0,1); c=xc0+(xc1-xc0)*t; w=w0+(w1-w0)*t; u=np.clip((X-c)/w,-1,1); sh=.50+.44*np.sqrt(np.clip(1-(u*.98+.18*s)**2,0,1)); fold=1+.12*(n2-.5)+(.10*np.sin((Y*.30+u*2.4*s+n*7))+.06*np.sin(Y*.52-u*1.6*s+n*9))*(.35+.65*sm(500,570,Y))-.22*sm(488,474,Y); col=np.array([212,204,186],np.float32)*np.clip(sh*fold,0,1.1)[...,None]; return np.clip(col,0,255)*m[...,None],m
L1=leg([(301,440),(380,440),(376,520),(373,585),(314,585),(306,520)],341,343,41,31,1); L2=leg([(407,440),(486,440),(481,520),(474,585),(416,585),(411,520)],446,445,41,31,-1)
out=np.zeros_like(C); oa=np.zeros_like(A)
for c_,a_ in (L1,L2): out,oa=over(out,oa,c_,a_)
# 장화: 원본에서 y>572 이고 갈색/금장
st=(Y>568)*1.; brown=(C[...,2]/np.maximum(A,.01)<120)&(A>.3)&(Y>566)&(((np.abs(X-343)<44)|(np.abs(X-446)<44))|(Y>590)); blue_=(C[...,2]>C[...,0]+5); cream=(C[...,0]/np.maximum(A,.01)>165)&(C[...,2]/np.maximum(A,.01)>110)&(Y<588)
keep=cv2.morphologyEx((brown&~blue_&~cream).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); keep=np.where(Y>595,1,0)
nl,lb,stt,_=cv2.connectedComponentsWithStats(keep.astype(np.uint8)); keep=np.isin(lb,[i for i in range(1,nl) if stt[i,4]>4000]); top=np.where(np.abs(X-343)<44,580+.0*X,580); 
# 장화 윗선은 새로 고르게: 원본의 접힌 띠(접은 가죽)를 y 590에서 위로 복사
km=cv2.GaussianBlur(keep.astype(np.float32),(0,0),1.0)
out,oa=over(out,oa,C*km[...,None],A*km)
for x0,x1 in ((310,373),(415,480)):   # 접은 윗단
    m=poly([(x0+2,572),(x0+18,569.5),(x1-18,569.5),(x1-2,572),(x1,602),(x0,602)],1.2); u=(X-(x0+x1)/2)/((x1-x0)/2); c=np.array([70,38,22],np.float32)*(.55+.75*np.sqrt(np.clip(1-(u+.15)**2,0,1)))[...,None]*(1-.45*sm(579,574.5,Y)*0-0.*Y)[...,None]; m=m*(1-km*sm(596,603,Y)); c=c*(1-.40*np.exp(-((Y-574.5)/1.3)**2))[...,None]; out,oa=over(out,oa,c*m[...,None],m)
# 허리 위 몸통(원본) → 치마(줄인 것)
up=(Y<y0)*1.; arm=((X<300)|(X>495))&(Y<440)&(Y>330); 
out,oa=over(out,oa,C*np.where(arm|(Y<=y0),1,0)[...,None],A*np.where(arm|(Y<=y0),1,0))
sk=np.where((Y>y0)&~arm,SA2,0); ex=np.where((Y>y0)&~arm&(SA2>0),1,0); a_=sk; out,oa=over(out,oa,SC*np.where(SA>1e-3,sk/np.maximum(SA,1e-3),0)[...,None],a_)
# ---- 주먹: 스피릿의 주먹을 갈색으로
S,B=load('spirit_front.webp'); 
def fist(box,ang,sc,src,dst,cut,gain=1.):
    global out,oa
    x0,y0_,x1,y1_=[v*K for v in box]; s=S[y0_:y1_,x0:x1]; b=B[y0_:y1_,x0:x1]; q=s/np.maximum(b,.02)[...,None]; bl=((q[...,2]>q[...,0]*1.55)&(q[...,2]>38))|((q.max(2)<60)); 
    dark=q[...,2]<q[...,0]*1.75+8; m=((b>.4)&(q[...,2]>q[...,0]*1.9)&(q[...,2]-q[...,0]>34)).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((23,23),np.uint8)); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((13,13),np.uint8)); nl,lb,st_,_=cv2.connectedComponentsWithStats(m); m=(lb==1+st_[1:,4].argmax()).astype(np.uint8); ct,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); m=cv2.drawContours(m*0,ct,-1,1,-1); m=cv2.dilate(m,np.ones((5,5),np.uint8)).astype(np.float32); m=cv2.GaussianBlur(m,(0,0),1.2)*b
    l=q.max(2)/255; l=np.clip(l*1.02,0,1); l=np.clip(l*gain,0,1); g=l**1.15; c=np.stack([g*158+5,g*84+3,g*46+2],-1); hi=sm(.72,.98,l); c=c*(1-hi[...,None]*.45)+np.array([225,176,130],np.float32)*hi[...,None]*.45
    M=cv2.getRotationMatrix2D((src[0]*K-x0,src[1]*K-y0_),ang,sc); M[0,2]+=dst[0]*K-(src[0]*K-x0); M[1,2]+=dst[1]*K-(src[1]*K-y0_)
    c2=cv2.warpAffine(c*m[...,None],M,(W,H),flags=cv2.INTER_AREA); m2=np.clip(cv2.warpAffine(m,M,(W,H),flags=cv2.INTER_LINEAR),0,1)
    k=poly(cut,1.0); out=out*(1-k)[...,None]; oa=oa*(1-k); return c2,m2
h=[fist((125,325,275,460),16,.94,(192,367),(211,346),[(180,343),(196,344),(207,351),(218,353),(240,352),(245,440),(170,440)],1.35),
   fist((610,340,760,480),-16,.94,(690,386),(577,344),[(608,343),(592,344),(581,351),(570,353),(549,352),(545,440),(620,440)],1.15)]
back,ba=out,oa; out=np.zeros_like(C); oa=np.zeros_like(A)
for c2,m2 in h: out,oa=over(out,oa,c2,m2)
out,oa=over(out,oa,back,ba)
o=np.dstack([np.clip(out/np.maximum(oa,1e-3)[...,None],0,255),oa*255]).astype(np.uint8)
im=Image.fromarray(o,'RGBA').resize((1184,1184),Image.LANCZOS); im.save(R+'priest_fix.png'); g=Image.new('RGBA',im.size,(120,112,96,255)); g.alpha_composite(im); g.convert('RGB').save('/tmp/prf.jpg',quality=93)
