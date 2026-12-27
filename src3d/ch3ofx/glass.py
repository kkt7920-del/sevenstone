# 유리처럼 비치는 몸: 배경이 몸 안에서 휘어 보이고, 가장자리에 옅은 빛, 옷 주름이 살짝 비친다
import cv2,numpy as np
a=cv2.imread('fx/6last.png').astype(np.float32); p=cv2.imread('fx/plate.png').astype(np.float32); m=(cv2.imread('fx/m0.png',0)>127).astype(np.uint8); rb=(cv2.imread('fx/rubym.png',0)/255.).astype(np.float32)[...,None]
h,w=m.shape; ms=cv2.GaussianBlur(m.astype(np.float32),(0,0),2.2)
hh=cv2.GaussianBlur(np.minimum(cv2.distanceTransform(m,cv2.DIST_L2,5),70)/70,(0,0),7); gray=cv2.cvtColor(a.astype(np.uint8),cv2.COLOR_BGR2GRAY).astype(np.float32); hh=hh+cv2.GaussianBlur(gray,(0,0),5)/255*.8
gx,gy=cv2.Sobel(hh,cv2.CV_32F,1,0,ksize=5)/48,cv2.Sobel(hh,cv2.CV_32F,0,1,ksize=5)/48
y,x=np.mgrid[0:h,0:w].astype(np.float32); ref=cv2.remap(p,x-gx*900,y-gy*900,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
det=gray-cv2.GaussianBlur(gray,(0,0),9); d=cv2.distanceTransform(m,cv2.DIST_L2,5); rim=np.exp(-d/5.)*m; rim2=np.exp(-d/26.)*m; rim=cv2.GaussianBlur(rim.astype(np.float32),(0,0),1.2)
out=[]
for k in (.55,1.0,1.6):
    body=ref*1.06+a*.10*k+np.clip(det,-30,60)[...,None]*np.float32([1.25,1.1,.95])*.42*k+(rim*80*k+rim2*17*k)[...,None]*np.float32([1.15,1.0,.82])
    f=p*(1-ms[...,None])+body*ms[...,None]; g=np.exp(-(np.hypot(x-686,y-632)/170)**2)[...,None]*np.float32([18,14,95]); f=f+g*.6; f=f*(1-rb)+a*rb; out.append(np.clip(f,0,255).astype(np.uint8))
from PIL import Image,ImageDraw,ImageFont
F=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',40); I=[]
for t,o in zip(('1 · 옅게','2 · 보통','3 · 뚜렷하게'),out):
    i=Image.fromarray(o[:,170:1120,::-1].copy()); ImageDraw.Draw(i).text((20,12),t,font=F,fill=(255,240,200),stroke_width=4,stroke_fill=(0,0,0)); I.append(np.array(i))
Image.fromarray(np.vstack(I)).save('/home/claude/투명한 형체 견본.jpg',quality=90)
