# 손·소매만 오려 내기 → img/hand_a.png (화면 1920x1080)
import cv2,numpy as np
v=cv2.VideoCapture('/home/claude/ch2b/vid/11b.mp4'); f=v.read()[1]; g=cv2.flip(cv2.resize(f[40:554,330:1230],(1920,1080),interpolation=cv2.INTER_LANCZOS4),1); cv2.imwrite('/tmp/g0.png',g)
s=cv2.resize(g,(960,540),interpolation=cv2.INTER_AREA); lab=cv2.cvtColor(s,cv2.COLOR_BGR2Lab).astype(int); hsv=cv2.cvtColor(s,cv2.COLOR_BGR2HSV)
m=np.full((540,960),cv2.GC_PR_BGD,np.uint8); red=(lab[...,1]>139); m[red]=cv2.GC_PR_FGD
P=lambda *p:np.int32([(x*960/737,y*540/415) for x,y in p])
cv2.fillPoly(m,[P((155,75),(230,75),(290,40),(420,40),(490,95),(440,180),(395,250),(340,240),(270,150),(290,115),(170,110))],cv2.GC_FGD)
for q in (((215,190),(290,150),(330,200),(180,285)),((270,225),(330,215),(225,330)),((330,240),(370,250),(275,345)),((385,265),(410,260),(350,335))): cv2.fillPoly(m,[P(*q)],cv2.GC_FGD)
cv2.fillPoly(m,[P((590,140),(690,130),(710,200),(655,350),(620,290),(500,300),(480,260),(540,170))],cv2.GC_FGD); cv2.fillPoly(m,[P((420,305),(560,300),(600,330),(560,412),(340,412),(370,350))],cv2.GC_FGD)
cv2.fillPoly(m,[P((410,32),(540,2),(736,2),(736,200),(712,205),(690,120),(600,120),(640,70),(570,75),(520,120))],cv2.GC_PR_FGD); cv2.fillPoly(m,[P((640,85),(736,40),(736,170),(700,120))],cv2.GC_FGD); cv2.fillPoly(m,[P((450,20),(500,5),(545,60),(520,95))],cv2.GC_FGD)
for q in (((0,0),(400,0),(270,45),(140,60),(130,120),(250,135),(200,180),(150,260),(150,320),(190,350),(320,370),(300,412),(0,412)),((715,240),(736,230),(736,412),(690,412),(700,340)),((610,350),(630,372),(660,385),(690,412),(585,412))): cv2.fillPoly(m,[P(*q)],cv2.GC_BGD)
cv2.fillPoly(m,[P((490,150),(545,100),(560,130),(520,170),(470,235),(440,280),(400,300),(425,250))],cv2.GC_PR_BGD)
b,fg=np.zeros((1,65)),np.zeros((1,65)); cv2.grabCut(s,m,None,b,fg,8,cv2.GC_INIT_WITH_MASK); a=((m==1)|(m==3)).astype(np.uint8)
n,l,st,_=cv2.connectedComponentsWithStats(a); a=np.isin(l,[i for i in range(1,n) if st[i,4]>1500]).astype(np.uint8); c,_=cv2.findContours(a,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
cv2.imwrite('/tmp/mt.jpg',np.hstack([s,(s*(a[...,None])+(1-a[...,None])*np.uint8([200,60,200]))])); cv2.imwrite('img/hand_raw.png',a*255)
K=lambda r:cv2.getStructuringElement(2,(2*r+1,2*r+1))
cuff=np.zeros_like(a); cv2.fillPoly(cuff,[P((398,22),(540,0),(736,0),(736,225),(700,200),(684,128),(640,112),(588,130),(580,118),(560,112),(530,140),(505,148),(490,90),(450,40))],1)
bad=np.zeros_like(a)   # 땅이 잘못 붙은 자리
for q in (((232,117),(282,113),(286,134),(270,142)),((180,205),(214,182),(207,200),(186,232)),((225,268),(238,262),(236,280),(222,284)),((722,190),(737,190),(737,390),(664,390),(669,370),(686,342),(701,308),(712,268),(718,228)),((412,298),(438,286),(430,302),(410,318)),((305,336),(330,334),(325,350))): cv2.fillPoly(bad,[P(*q)],1)
a=np.where(bad>0,0,a).astype(np.uint8); 
for q in (((600,300),(612,288),(660,270),(728,256),(742,300),(735,330)),((530,560),(538,490),(604,478),(560,522)),((600,700),(625,672),(664,648),(652,686),(616,720)),((800,880),(822,838),(850,824),(862,880)),((1000,840),(1040,790),(1078,742),(1100,740),(1080,822)),((655,880),(668,846),(680,850),(668,880))): cv2.fillPoly(bad,[np.int32([(x/2,y/2) for x,y in q])],1)
a=np.where(bad>0,0,a).astype(np.uint8); sm_=cv2.GaussianBlur(a.astype(np.float32),(0,0),3.2); a=((sm_>.5)&(sm_>0)).astype(np.uint8)
gap=np.zeros_like(a); cv2.fillPoly(gap,[np.int32([(x/2,y/2) for x,y in ((1552,0),(1880,0),(1862,60),(1795,118),(1700,180),(1630,235),(1562,306),(1532,342),(1500,375),(1440,370),(1415,300),(1455,240),(1520,130))])],1); a[gap>0]=0
fgm=cv2.erode(a,K(5)); bgm=1-cv2.dilate(a,K(4)); fgm[(cuff>0)&(cv2.erode(a,K(2))>0)]=1; tri=np.full(a.shape,.5); tri[fgm>0]=1; tri[bgm>0]=0; tri[(gap>0)&(cv2.erode(gap,K(2))>0)]=0; tri[bad>0]=np.where(cv2.erode(bad,K(3))[bad>0]>0,0,tri[bad>0])
from pymatting import estimate_alpha_cf,estimate_foreground_ml
I=s[...,::-1]/255.; al=estimate_alpha_cf(I,tri).astype(np.float32); al=al*.5+cv2.GaussianBlur(a.astype(np.float32),(0,0),1.6)*.5   # 색으로 찾은 가장자리와 매끈한 윤곽을 반씩
al=cv2.GaussianBlur(al,(0,0),1.0); al=np.clip((al-.34)/.42,0,1); F_=estimate_foreground_ml(I,np.clip((al-.25)/.75,0,1).astype(np.float64)); np.savez_compressed('img/hand_m.npz',a=(al*255).astype(np.uint8),f=(F_[...,::-1]*255).clip(0,255).astype(np.uint8))
o=F_[...,::-1]*255*al[...,None]+(1-al[...,None])*np.array([90,60,70]); cv2.imwrite('/tmp/mt.jpg',cv2.resize(o.astype(np.uint8),(1920,1080)))
