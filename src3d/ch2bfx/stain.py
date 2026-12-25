# 손바닥에 묻은 붉은 방울: 11b 영상의 손 움직임을 따라가게 얹는다.  hands.mp4(가까이 본 손) / 11bs.mp4(빗물에 씻겨 내려감)
import cv2,numpy as np,subprocess
v=cv2.VideoCapture('/home/claude/ch2b/vid/11b.mp4'); F=[]
while 1:
    r,f=v.read()
    if not r: break
    F.append(f)
H,W=F[0].shape[:2]; print(len(F),W,H); S=3
rng=np.random.default_rng(12)
hsv=cv2.cvtColor(F[0],cv2.COLOR_BGR2YCrCb); skin=((hsv[...,1]>146)&(hsv[...,1]<176)&(hsv[...,2]>95)&(hsv[...,2]<128)&(hsv[...,0]>85)).astype(np.uint8); reg=np.zeros((H,W),np.uint8)
cv2.fillPoly(reg,[np.int32([(360,300),(430,190),(560,230),(690,380),(835,560),(780,620),(560,540),(400,480)])],1); cv2.fillPoly(reg,[np.int32([(610,150),(700,90),(860,80),(1040,110),(1030,170),(890,190),(990,360),(920,400),(760,400),(640,250)])],1)
skin=cv2.morphologyEx(skin&reg,cv2.MORPH_OPEN,np.ones((5,5))); skin=cv2.erode(cv2.morphologyEx(skin,cv2.MORPH_CLOSE,np.ones((15,15))),np.ones((9,9)))
M=np.zeros((H*S,W*S),np.uint8); SPm=np.zeros((H*S,W*S),np.uint8); ys,xs=np.where(skin>0); pts=[]
def blob(x,y,r,el=1.,a=0.):
    n=18; ph=rng.uniform(0,6.28,3); p=[]
    for i in range(n):
        t=i/n*6.283; q=r*(1+.14*np.sin(2*t+ph[0])+.10*np.sin(3*t+ph[1])+.05*np.sin(5*t+ph[2])); X=q*el*np.cos(t); Y=q*np.sin(t); p.append(((x+X*np.cos(a)-Y*np.sin(a))*S,(y+X*np.sin(a)+Y*np.cos(a))*S))
    cv2.fillPoly(M,[np.int32(p)],255,cv2.LINE_AA)
k=0
while k<70:
    i=rng.integers(len(xs)); x,y=xs[i],ys[i]; r=1.3+7.5*rng.random()**3.2
    if any(np.hypot(x-a,y-b)<r+c+3 for a,b,c in pts): continue
    pts.append((x,y,r)); a=rng.uniform(.55,.95); blob(x,y,r,1+rng.random()*.5,a); k+=1
    if r>3: cv2.ellipse(SPm,(int((x-r*.35)*S),int((y-r*.4)*S)),(max(1,int(r*.26*S)),max(1,int(r*.15*S))),-35,0,360,255,-1,cv2.LINE_AA)
    if r>4.5 and rng.random()<.45:   # 흘러내린 가는 자국
        L=rng.uniform(26,60); c=rng.uniform(-.5,.5); px,py=x,y
        for q in np.linspace(0,1,40): blob(x+L*q*np.cos(a+c*q),y+L*q*np.sin(a+c*q),1.1+r*.18*(1-q))
        blob(x+L*np.cos(a+c),y+L*np.sin(a+c),r*.42)
    for _ in range(int(r/2)): b=rng.uniform(0,6.28); d=r*rng.uniform(1.5,3.6); blob(x+d*np.cos(b),y+d*np.sin(b),rng.uniform(.6,1.4))
m0=cv2.resize(M,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255*cv2.GaussianBlur((cv2.dilate(skin,np.ones((9,9)))>0).astype(np.float32),(0,0),2)
# 방울 두께와 반짝임
th=cv2.GaussianBlur(m0,(0,0),2.2)*m0; sp=cv2.GaussianBlur(cv2.resize(SPm,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255,(0,0),.6)*(m0>.3)
g=[cv2.cvtColor(f,cv2.COLOR_BGR2GRAY) for f in F]; dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); yy,xx=np.mgrid[0:H,0:W].astype(np.float32); mx,my=xx.copy(),yy.copy(); Q=[]
for i in range(len(F)):
    if i:
        fl=dis.calc(g[i],g[i-1],None); fl=cv2.GaussianBlur(fl,(0,0),16); nx,ny=xx+fl[...,0],yy+fl[...,1]; mx,my=cv2.remap(mx,nx,ny,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE),cv2.remap(my,nx,ny,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    Q.append((mx.copy(),my.copy()))
def put(i,k,wash=0.,spk=1.):
    f=F[i].astype(np.float32); a=cv2.remap(m0,*Q[i],cv2.INTER_LINEAR); t=cv2.remap(th,*Q[i],cv2.INTER_LINEAR); s=cv2.remap(sp,*Q[i],cv2.INTER_LINEAR)
    if wash>0: a=np.clip(cv2.GaussianBlur(a,(0,0),.1+wash*7)*(1+wash*.4),0,1)*(1-wash)**.8; s=s*max(0,1-wash*3)
    a=a[...,None]*k; L=f.mean(2,keepdims=True)/255; red=np.float32([13,9,150])*(.28+.95*L)*(1.05-.45*t[...,None]); o=f*(1-a*.86)+red*a*.86; o=o+s[...,None]*spk*k*np.float32([225,232,255])*.8; return np.clip(o,0,255).astype(np.uint8)
def wr(name,fr):
    p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-c:v','libx264','-crf','8','-preset','medium','-pix_fmt','yuv420p',name],stdin=subprocess.PIPE)
    for f in fr: p.stdin.write(f.tobytes())
    p.stdin.close(); p.wait()
wr('/home/claude/ch2b/vid/hands.mp4',(cv2.flip(cv2.resize(put(i,1.)[40:554,330:1230],(1344,768),interpolation=cv2.INTER_LANCZOS4),1) for i in (list(range(0,11))+list(range(9,0,-1)))*2))
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(min(1,max(0,(x-a)/(b-a))))
wr('/home/claude/ch2b/vid/11bs.mp4',(put(i,.92,sm(8,78,i)) for i in range(len(F))))
cv2.imwrite('/tmp/st.jpg',np.vstack([np.hstack([put(0,1.),put(25,1.)]),np.hstack([put(18,.92,sm(8,78,18)),put(34,.92,sm(8,78,34))])]))
