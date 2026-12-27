# 유리처럼 비치는 몸(2번 보통). make(정지화면) → 1920x1080 float32 투명한 형체 화면
import cv2,numpy as np
R='/home/claude/ch3o'; W,H=1920,1080
def make(still=None,k=1.0):
    up=lambda n,m=1:cv2.resize(cv2.imread(f'{R}/fx/{n}.png',m),(W,H),interpolation=cv2.INTER_CUBIC)
    a=(up('6last') if still is None else still).astype(np.float32); p=up('plate').astype(np.float32); m=(up('m0',0)>127).astype(np.uint8); rb=(up('rubym',0)/255.).astype(np.float32)[...,None]
    q=cv2.GaussianBlur(p,(0,0),34); y,x=np.mgrid[0:H,0:W].astype(np.float32); hd=np.clip((560-y)/140,0,1)[...,None]; src=p*(1-hd*.85)+q*hd*.85     # 머리에 지붕이 겹쳐 비치지 않게 위쪽은 부드럽게
    ms=cv2.GaussianBlur(m.astype(np.float32),(0,0),3); g=cv2.cvtColor(np.clip(a,0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY).astype(np.float32)
    hh=cv2.GaussianBlur(np.minimum(cv2.distanceTransform(m,cv2.DIST_L2,5),100)/100,(0,0),10)+cv2.GaussianBlur(g,(0,0),7)/255*.8
    gx,gy=cv2.Sobel(hh,cv2.CV_32F,1,0,ksize=5)/48,cv2.Sobel(hh,cv2.CV_32F,0,1,ksize=5)/48; ref=cv2.remap(src,x-gx*1800,y-gy*1800,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    det=g-cv2.GaussianBlur(g,(0,0),13); d=cv2.distanceTransform(m,cv2.DIST_L2,5); rim=cv2.GaussianBlur((np.exp(-d/7.)*m).astype(np.float32),(0,0),1.7); r2=(np.exp(-d/37.)*m).astype(np.float32)
    body=ref*1.06+a*.10*k+np.clip(det,-30,60)[...,None]*np.float32([1.25,1.1,.95])*.42*k+(rim*80*k+r2*17*k)[...,None]*np.float32([1.15,1.0,.82])
    f=p*(1-ms[...,None])+body*ms[...,None]; f=f+np.exp(-(np.hypot(x-980,y-903)/240)**2)[...,None]*np.float32([11,8,57]); return f*(1-rb)+a*rb
if __name__=='__main__': cv2.imwrite('/tmp/g2.jpg',cv2.resize(np.clip(make(),0,255).astype(np.uint8),(960,540),interpolation=cv2.INTER_AREA))
