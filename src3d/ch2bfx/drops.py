# "비는… 한 번도 내리지 않았다": 깨끗하던 손바닥에 붉은 방울이 하나둘 떨어져 튄다.  → vid/hands2.mp4 (1920x1080 30fps 4.3초), drops.json(닿는 때)
import cv2,numpy as np,subprocess,json,sys
D='/home/claude/ch2b/'; v=cv2.VideoCapture(D+'vid/11b.mp4'); F=[v.read()[1] for _ in range(12)]; h0,w0=F[0].shape[:2]
W,H,N,FPS=1920,1080,130,30; X0,X1,Y0,Y1=330,1230,40,554; KX=W/(X1-X0); KY=H/(Y1-Y0)
rng=np.random.default_rng(31)
# 손 자리(원본 좌표) → 화면 좌표
hsv=cv2.cvtColor(F[0],cv2.COLOR_BGR2YCrCb); skin=((hsv[...,1]>146)&(hsv[...,1]<176)&(hsv[...,2]>95)&(hsv[...,2]<128)&(hsv[...,0]>85)).astype(np.uint8); reg=np.zeros((h0,w0),np.uint8)
cv2.fillPoly(reg,[np.int32([(360,300),(430,190),(560,230),(690,380),(835,560),(780,620),(560,540),(400,480)])],1); cv2.fillPoly(reg,[np.int32([(610,150),(700,90),(860,80),(1040,110),(1030,170),(890,190),(990,360),(920,400),(760,400),(640,250)])],1)
skin=cv2.morphologyEx(cv2.morphologyEx(skin&reg,cv2.MORPH_OPEN,np.ones((5,5))),cv2.MORPH_CLOSE,np.ones((15,15)))
view=lambda f,i=cv2.INTER_LANCZOS4:cv2.flip(cv2.resize(f[Y0:Y1,X0:X1],(W,H),interpolation=i),1)
ct,_=cv2.findContours(skin,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); cv2.fillPoly(skin,[c for c in ct if cv2.contourArea(c)>400],1); SK=(view(skin*255,cv2.INTER_LINEAR)>127).astype(np.uint8); FAR=cv2.dilate(cv2.morphologyEx(SK,cv2.MORPH_CLOSE,np.ones((121,121),np.uint8)),np.ones((41,41),np.uint8)); IN=cv2.erode(SK,np.ones((31,31))); G=[view(f) for f in F[:11]]; SKs=cv2.GaussianBlur(cv2.dilate(SK,np.ones((9,9))).astype(np.float32),(0,0),2.5)*cv2.resize(np.load(D+'img/hand_m.npz')['a'],(W,H)).astype(np.float32)/255
g=[cv2.resize(cv2.cvtColor(f,6),(W//3,H//3),interpolation=cv2.INTER_AREA) for f in G]; dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); Q=[np.zeros((H//3,W//3,2),np.float32)]
for i in range(1,11): Q.append(cv2.GaussianBlur(dis.calc(g[i],g[0],None),(0,0),14))
print('손 떨림(점)',[round(float(np.abs(q).max()*3),1) for q in Q])
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
# 떨어지는 때와 자리
ys,xs=np.where(IN>0); hits=[]
def spot(r,near=None):
    for _ in range(4000):
        if near is None: i=rng.integers(len(xs)); x,y=float(xs[i]),float(ys[i])
        else: x,y=near
        if y>930 or any(np.hypot(x-a['x'],y-a['y'])<(r+a['r'])*1.35 for a in hits if a['skin']):
            if near is None: continue
        return x,y
    return x,y
T=[.42,1.02,1.38,1.66,1.88,2.06]; t=2.06
while t<4.2: t+=rng.uniform(.04,.095); T.append(t)
for k,t in enumerate(T):
    r=(25 if k==0 else 19 if k==1 else 6+15*rng.random()**1.7); near=(1010,560) if k==0 else (1500,560) if k==1 else None
    gr=k>5 and rng.random()<0
    if gr:
        while 1:
            x,y=rng.uniform(40,W-40),rng.uniform(60,H-60)
            if not FAR[int(y),int(x)] and not(x>1000 and y<420) and (x<360 or y>900) and not(x>250 and y<330): break
    else: x,y=spot(r,near)
    hits.append(dict(t=float(t),x=float(x),y=float(y),r=float(r),skin=not gr,ph=rng.uniform(0,6.28,3).tolist(),el=float(1+.35*rng.random()),a=float(rng.uniform(1.9,2.6)),run=bool((not gr) and r>9 and rng.random()<.6) or k==0,L=float(rng.uniform(60,130)),c=float(rng.uniform(-.4,.4)),
      sp=[(float(rng.uniform(0,6.28)),float(rng.uniform(.5,1.)),float(rng.uniform(1.6,3.8))) for _ in range(6+int(r/3))]))
json.dump([(h['t'],h['r'],h['skin'],h['x']/W) for h in hits],open(D+'drops.json','w')); print('방울',len(hits),'손',sum(h['skin'] for h in hits))
def dome(Z,x,y,r,el=1.,a=0.,ph=(0,0,0),wob=1.,ht=1.):   # 표면장력으로 볼록한 방울 높이
    R=int(r*el*1.6+3); xa,xb,ya,yb=max(0,int(x)-R),min(W,int(x)+R+1),max(0,int(y)-R),min(H,int(y)+R+1)
    if xa>=xb or ya>=yb: return
    X,Y=xx[ya:yb,xa:xb]-x,yy[ya:yb,xa:xb]-y; U=(X*np.cos(a)+Y*np.sin(a))/el; V_=-X*np.sin(a)+Y*np.cos(a); th=np.arctan2(V_,U); q=r*(1+wob*(.07*np.sin(2*th+ph[0])+.045*np.sin(3*th+ph[1])+.03*np.sin(5*th+ph[2])+.018*np.sin(9*th+ph[0]*2))); d=np.hypot(U,V_)/q
    z=np.clip(1-d**2.6,0,1)**.62*(r**.8)*1.05*ht; Z[ya:yb,xa:xb]=np.maximum(Z[ya:yb,xa:xb],z)
def flat(M,x,y,r,k): 
    R=int(r*1.8+3); xa,xb,ya,yb=max(0,int(x)-R),min(W,int(x)+R+1),max(0,int(y)-R),min(H,int(y)+R+1); X_,Y_=xx[ya:yb,xa:xb]-x,yy[ya:yb,xa:xb]-y; t_=np.arctan2(Y_,X_); d=np.hypot(X_/1.35,Y_/.82)/(r*(1+.10*np.sin(3*t_+x)+.07*np.sin(7*t_+y))); M[ya:yb,xa:xb]=np.maximum(M[ya:yb,xa:xb],np.clip((1.05-d)/.18,0,1)*k)
LD=np.float32([-.42,-.62,.66]); LD/=np.linalg.norm(LD); HV=LD+np.float32([0,0,1]); HV/=np.linalg.norm(HV)
GR=cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype(np.float32),(0,0),2.2); GR/=GR.std()
def blood(f,Z,k=1.):   # 높이 → 얇은 가장자리는 비치고 가운데는 검붉다
    a=np.clip(Z/1.15,0,1); a=cv2.GaussianBlur(a,(0,0),.95)
    if a.max()<=0: return f
    ya,yb=np.where(a.max(1)>.01)[0][[0,-1]]; xa,xb=np.where(a.max(0)>.01)[0][[0,-1]]; sl=(slice(max(0,ya-14),yb+15),slice(max(0,xa-14),xb+15)); a=a[sl]; z=cv2.GaussianBlur(Z[sl]*(1+.05*GR[sl]),(0,0),1.15); f0=f[sl].astype(np.float32)
    dx=cv2.Sobel(z,cv2.CV_32F,1,0,ksize=3)/8; dy=cv2.Sobel(z,cv2.CV_32F,0,1,ksize=3)/8; n=1/np.sqrt(dx*dx+dy*dy+1); nh=np.clip((-dx*HV[0]-dy*HV[1]+HV[2])*n,0,1)
    sh=cv2.GaussianBlur(np.roll(a,(4,3),(0,1)),(0,0),3.2)*.34*np.clip(z/5,0,1).max(); f1=f0*(1-(sh*(1-a))[...,None])   # 닿은 자리 그늘
    th=np.clip(z/7.5,0,1)[...,None]; tr=np.exp(-np.float32([5.2,5.6,.62])*(.42+1.5*th)); thru=f1*tr*np.float32([.9,.8,1.0])   # 빛이 피를 지나며 붉게 남는다
    lit=(1.0+.34*np.clip(dx*.55+dy*.85,-.8,1.2))[...,None]; body=np.float32([13,9,64])*(.45+.6*cv2.GaussianBlur(f0,(0,0),6).mean(2,keepdims=True)/255); col=(thru*(1-.62*th)+body*(.35+.65*th))*lit
    o=f1*(1-a[...,None]*k)+col*a[...,None]*k; s=(np.clip((nh-.965)/.03,0,1)**1.6*.85+nh**22*.07)*a*np.clip(z/2.6,0,1); s=cv2.GaussianBlur(s,(0,0),.7); o=o+s[...,None]*np.float32([205,218,240])*k; f=f.copy(); f[sl]=np.clip(o,0,255).astype(np.uint8); return f
def streak(f,x0,y0,x1,y1,w,k):   # 떨어지는 방울(움직임 번짐)
    S=4; pad=int(w*3+4); xa,xb=int(min(x0,x1))-pad,int(max(x0,x1))+pad; ya,yb=int(min(y0,y1))-pad,int(max(y0,y1))+pad; xa,ya=max(0,xa),max(0,ya); xb,yb=min(W,xb),min(H,yb)
    if xa>=xb or ya>=yb: return f
    X,Y=xx[ya:yb,xa:xb],yy[ya:yb,xa:xb]; dx,dy=x1-x0,y1-y0; L2=dx*dx+dy*dy+1e-6; u=np.clip(((X-x0)*dx+(Y-y0)*dy)/L2,0,1); d=np.hypot(X-x0-u*dx,Y-y0-u*dy); ww=w*(.35+.65*np.sin(np.clip(u*.86+.10,0,1)*np.pi)**.6); m=np.clip((ww-d)/(w*.45),0,1)*(.12+.88*u**1.3); m=cv2.GaussianBlur(m,(0,0),max(.8,w*.14))
    hl=np.clip(1-np.abs(((X-x0)*dy-(Y-y0)*dx)/np.sqrt(L2)-w*.28)/(w*.22),0,1)*m*.45; o=f[ya:yb,xa:xb].astype(np.float32); o=o*(1-m[...,None]*k)+np.float32([12,10,132])*m[...,None]*k+hl[...,None]*np.float32([150,165,235])*k; f=f.copy(); f[ya:yb,xa:xb]=np.clip(o,0,255).astype(np.uint8); return f
# 서 있는 자세: 손 뒤는 그의 옷자락과 제단(앞 장면의 그림을 흐리게)
z_=np.load(D+'img/hand_m.npz'); HA=cv2.resize(z_['a'],(W,H),interpolation=cv2.INTER_CUBIC); HF=cv2.resize(z_['f'],(W,H),interpolation=cv2.INTER_CUBIC)
v_=cv2.VideoCapture(D+'vid/10.mp4'); v_.set(1,8); b_=v_.read()[1].astype(np.float32); m_=np.zeros(b_.shape[:2],np.float32); cv2.fillPoly(m_,[np.int32([(190,360),(300,392),(392,410),(400,470),(402,600),(380,740),(352,745),(340,560),(280,520),(190,470)])],1); m_=cv2.GaussianBlur(m_,(0,0),9)[...,None]
b_=b_*(1-m_)+np.roll(b_,190,1)*m_; BG=cv2.GaussianBlur(cv2.resize(b_[392:768,235:903],(int(W*1.06),int(H*1.06)),interpolation=cv2.INTER_CUBIC),(0,0),21).clip(0,255).astype(np.uint8)
SH=cv2.GaussianBlur(HA,(0,0),46)
def stand(f,q,n):
    m=cv2.resize(q,(W,H),interpolation=cv2.INTER_LINEAR)*3; mx,my=xx+m[...,0],yy+m[...,1]; a=cv2.remap(HA,mx,my,cv2.INTER_LINEAR); hf=cv2.remap(HF,mx,my,cv2.INTER_LINEAR); u=n/130; ox,oy=20+70*u,20+22*u
    bg=cv2.warpAffine(BG,np.float32([[1,0,-ox],[0,1,-oy]]),(W,H),flags=cv2.INTER_LINEAR); bg=cv2.multiply(bg,cv2.cvtColor(255-(SH*.30).astype(np.uint8),cv2.COLOR_GRAY2BGR),scale=1/255.)
    k=np.clip((a.astype(np.float32)-238)/14,0,1)[...,None]; fr=f*k+hf*(1-k); A=(a.astype(np.float32)/255)[...,None]; return (fr*A+bg*(1-A)).clip(0,255).astype(np.uint8)
V=78.; FL=14   # 한 칸에 내려오는 거리, 보이는 칸 수
def base(n):
    p=(n/FPS)*24/2.36; p=p%20; p=20-p if p>10 else p; i=min(9,int(p)); u=p-i; return cv2.addWeighted(G[i],1-u,G[i+1],u,0),Q[i]*(1-u)+Q[i+1]*u
def render(n):
    f,q=base(n); f=stand(f,q,n); t=n/FPS; Z=np.zeros((H,W),np.float32); GM=np.zeros((H,W),np.float32); fly=[]
    for h in hits:
        d=(t-h['t'])*FPS
        if d<0: continue
        e=1-np.exp(-d/1.5); r=h['r']; 
        if h['skin']:
            sq=1+.30*np.exp(-d/2.2); dome(Z,h['x'],h['y'],r*(.45+.55*e)*sq,h['el'],h['a'],h['ph'],1+1.2*np.exp(-d/3),.62-.22*np.exp(-d/3))
            if d<5: 
                R_=r*(1.0+.42*d); w=max(1.,r*.20*(1-d/5)); th=np.linspace(0,6.283,90)
                for q_ in th: rr=R_*(1+.09*np.sin(3*q_+h['ph'][0])+.08*np.sin(5*q_+h['ph'][1])+.06*np.sin(11*q_+h['ph'][2])); ww=w*(.55+.75*np.sin(2*q_+h['ph'][1])*np.sin(5*q_+h['ph'][2])+.3*np.sin(13*q_+h['ph'][0])); ww>.7 and dome(Z,h['x']+rr*np.cos(q_),h['y']+rr*.82*np.sin(q_),ww,ht=.7)
            if h['run'] and d>9:   # 손금을 따라 흘러내린다
                s=1-np.exp(-(d-9)/34); L=h['L']*s; a0=2.05+h['c']; px,py=h['x'],h['y']; m_=max(2,int(L/1.5))
                for j in range(m_):
                    u=j/m_; a=a0+.55*np.sin(u*L/26+h['ph'][0])+.25*np.sin(u*L/9+h['ph'][1]); px+=1.5*np.cos(a); py+=1.5*np.sin(a); dome(Z,px,py,max(1.,r*(.13+.07*np.sin(u*L/11+h['ph'][2]))),ht=.42)
                dome(Z,px,py,r*.34,1.35,a,h['ph'],1,.75)
        else: flat(GM,h['x'],h['y'],r*(.6+.75*e),.80)
        for (b,sz,sd) in h['sp']:   # 튀어 오르는 잔방울
            T_=5+3*sz; dist=r*sd*(1.25 if h['skin'] else .8); u=min(1,d/T_); x=h['x']+dist*u*np.cos(b); y=h['y']+dist*.85*u*np.sin(b)-r*2.6*sz*4*u*(1-u); rr=r*.13*sz+.8
            if d<T_: fly.append((x,y,rr))
            elif h['skin']: dome(Z,x,y,rr*1.05,1.+.9*sz*(sd/3.8),b,ht=.5)
            else: flat(GM,x,y,rr*1.2,.75)
    m=cv2.resize(q,(W,H),interpolation=cv2.INTER_LINEAR)*3; mx,my=xx+m[...,0],yy+m[...,1]
    if GM.max()>0:
        a=cv2.remap(cv2.GaussianBlur(GM,(0,0),1.2),mx,my,cv2.INTER_LINEAR)*(1-SKs); a=a[...,None]; f=np.clip(f*(1-a)+f*np.float32([.17,.16,.46])*a,0,255).astype(np.uint8)
    if Z.max()>0: f=blood(f,cv2.remap(Z*SKs,mx,my,cv2.INTER_LINEAR))
    if fly:
        Z2=np.zeros((H,W),np.float32)
        for x,y,r in fly: dome(Z2,x,y,r,ht=1.)
        f=blood(f,Z2)
    for h in hits:
        d=(h['t']-t)*FPS
        if 0<d<=FL+1: x,y=h['x']+d*4.,h['y']-d*V*(1-.012*d); w=max(8.5,h['r']*.72)*(1+.03*d); f=streak(f,x+2.6,y-w*3.2-40,x,y-w*.4,w,.97)
    return f
if __name__=='__main__':
    if len(sys.argv)>1:
        L=[cv2.resize(render(int(float(t)*30)),(960,540),interpolation=cv2.INTER_AREA) for t in sys.argv[1].split(',')]
        while len(L)%3: L.append(L[0]*0)
        cv2.imwrite('/tmp/dr.jpg',np.vstack([np.hstack(L[i:i+3]) for i in range(0,len(L),3)])); cv2.imwrite('/tmp/dr1.jpg',render(int(float(sys.argv[1].split(',')[-1])*30))[300:900,700:1700])
    else:
        p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-crf','8','-preset','medium','-pix_fmt','yuv420p',D+'vid/hands2.mp4'],stdin=subprocess.PIPE)
        for n in range(N): p.stdin.write(render(n).tobytes())
        p.stdin.close(); p.wait()
