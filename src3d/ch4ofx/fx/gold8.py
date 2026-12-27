import cv2,numpy as np
D='/home/claude/ch4v/'; a=cv2.imread(D+'img/8b.webp'); h,w=a.shape[:2]; f=a.astype(np.float32); hsv=cv2.cvtColor(a,cv2.COLOR_BGR2HSV); L=f@np.float32([.114,.587,.299])
r=f[int(h*.45):int(h*.6),int(w*.46):int(w*.51)].reshape(-1,3); c=r.mean(0)/(r@np.float32([.114,.587,.299])).mean(); print(c)
def comp(q,n):
    q=cv2.morphologyEx(q,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); q=cv2.morphologyEx(q,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); k,l,s,_=cv2.connectedComponentsWithStats(q); o=np.zeros_like(q)
    for i in 1+np.argsort(-s[1:,4])[:n]: o[l==i]=1
    return cv2.GaussianBlur(cv2.dilate(o,np.ones((5,5),np.uint8)).astype(np.float32),(0,0),1.4)[...,None]
z=np.zeros((h,w),np.uint8); z[int(h*.165):int(h*.50),int(w*.44):int(w*.57)]=1
s=comp((((hsv[...,0]<10)|(hsv[...,0]>165))&(hsv[...,1]>95)&(hsv[...,2]>28)).astype(np.uint8)*z,3)
z2=np.zeros((h,w),np.uint8); z2[int(h*.30):int(h*.42),int(w*.355):int(w*.42)]=1; z2[int(h*.30):int(h*.42),int(w*.585):int(w*.65)]=1
z2=cv2.GaussianBlur(z2.astype(np.float32),(0,0),5)[...,None]; q=((hsv[...,2]<150)&(hsv[...,0]>20)&(hsv[...,0]<80)&(hsv[...,1]>75)&(L>12)).astype(np.uint8); q=cv2.morphologyEx(q,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8)); q=cv2.morphologyEx(q,cv2.MORPH_OPEN,np.ones((9,9),np.uint8)).astype(np.float32); g=cv2.GaussianBlur(q,(0,0),1.5)[...,None]*z2
e=np.zeros((h,w),np.float32); cv2.ellipse(e,(int(w*.503),int(h*.125)),(int(w*.024),int(h*.066)),0,0,360,1,-1); 
for x,y in((.362,.385),(.644,.385)): cv2.ellipse(e,(int(w*x),int(h*y)),(int(w*.024),int(h*.036)),0,0,360,1,-1)
e=cv2.GaussianBlur(e,(0,0),5)[...,None]*.75
G=lambda k:np.clip((L*k)[...,None]*c,0,255); o=f*(1-e)+G(1.05)*e; o=o*(1-s)+G(1.95)*s; o=o*(1-g)+G(1.9)*g
o=np.clip(o,0,255).astype(np.uint8); cv2.imwrite(D+'img/8g.png',o); cv2.imwrite('/tmp/g8.jpg',o)
