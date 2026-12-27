import cv2,numpy as np
a=cv2.imread('img/9a.webp').astype(np.float32); h,w=a.shape[:2]; y,x=np.mgrid[0:h,0:w].astype(np.float32)
row=cv2.GaussianBlur(a[int(h*.236):int(h*.262)].mean(0,keepdims=True),(41,1),12); hz=int(h*.316)
side=cv2.GaussianBlur(a[:,int(w*.50):int(w*.56)].mean(1,keepdims=True),(1,5),1).reshape(h,1,3)
m=np.clip((x-w*.57)/(w*.05),0,1)*np.clip((y-h*.24)/(h*.02),0,1)*np.clip((hz-2-y)/3,0,1); m=m[...,None]; b=a*(1-m)+side*m
lt=(np.abs(y-hz-4)<16)&(a.max(2)>95)&(x>w*.47); lt=cv2.GaussianBlur(cv2.dilate(lt.astype(np.uint8),np.ones((5,5),np.uint8)).astype(np.float32),(0,0),1.5)[...,None]; b=b*(1-lt)+cv2.medianBlur(a.astype(np.uint8),31).astype(np.float32)*.8*lt
c=cv2.imread('img/8g.png').astype(np.float32); T,B=int(h*.045),int(h*.715); s=c[T:B]; cw=int(w*.30); ch=int(s.shape[0]*cw/w); t=cv2.resize(s,(cw,ch),interpolation=cv2.INTER_AREA)
g=cv2.resize(cv2.GaussianBlur(s.max(2),(0,0),2),(cw,ch),interpolation=cv2.INTER_AREA); al=np.clip((g-70)/55,0,1); L=int(ch*(.545-.045)/.67); al[L:]=np.maximum(al[L:],np.clip((np.arange(ch-L)/3.),0,1)[:,None]); e=np.clip(np.minimum(np.arange(cw),cw-1-np.arange(cw))/45,0,1)[None]; al=al*e; al[-8:]*=np.linspace(1,0,8)[:,None]; al[:16]*=np.linspace(0,1,16)[:,None]**1.5; al=al[...,None]
X=int(w*.757)-cw//2; Y=hz+9-ch; t=np.clip(t*1.12+np.float32([10,22,34]),0,255); b[Y:Y+ch,X:X+cw]=b[Y:Y+ch,X:X+cw]*(1-al)+t*al
cx,cy=w*.757,hz-14; gl=np.exp(-((x-cx)/(w*.13))**2-((y-cy)/(h*.05))**2); g2=np.exp(-((x-cx)/(w*.27))**2-((y-cy)/(h*.17))**2); g2=np.where(y>hz,g2*.7,g2); b=b+(gl*.22+g2*.24)[...,None]*np.float32([85,165,228])*np.clip(1-b/300,0,1)
cv2.imwrite('img/9g.png',np.clip(b,0,255).astype(np.uint8))
