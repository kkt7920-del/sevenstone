# 6번 마지막: 소년이 투명해지고 루비만 남는다 → 배경판·가리개 만들기
import cv2,numpy as np
a=cv2.imread('/home/claude/ch3o/fx/6last.png'); h,w=a.shape[:2]; print(w,h)
m=np.full((h,w),cv2.GC_PR_BGD,np.uint8); m[:, :210]=cv2.GC_BGD; m[:,1060:]=cv2.GC_BGD; m[:330,860:]=cv2.GC_BGD; m[:300,:420]=cv2.GC_BGD
poly=np.array([[500,60],[640,30],[780,80],[800,230],[760,330],[900,420],[1000,767],[270,767],[330,520],[430,400],[540,330],[490,200]]); t=np.zeros((h,w),np.uint8); cv2.fillPoly(t,[poly],1); m[(t>0)&(m!=cv2.GC_BGD)]=cv2.GC_PR_FGD
c=cv2.erode(t,np.ones((71,71))); m[c>0]=cv2.GC_FGD
b,f=np.zeros((1,65)),np.zeros((1,65)); cv2.grabCut(a,m,None,b,f,8,cv2.GC_INIT_WITH_MASK)
M=((m==1)|(m==3)).astype(np.uint8); n,l,s,_=cv2.connectedComponentsWithStats(M); M=(l==1+np.argmax(s[1:,4])).astype(np.uint8); M=cv2.morphologyEx(M,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8)); cv2.imwrite('fx/m0.png',M*255)
B=a[...,0].astype(int); R=a[...,2].astype(int); G=a[...,1].astype(int); r=((R-G>70)&(R-B>60)&(R>90)).astype(np.uint8); n,l,s,ct=cv2.connectedComponentsWithStats(cv2.morphologyEx(r,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))); i=1+np.argmax(s[1:,4]); print('ruby',s[i],ct[i]); r=(l==i).astype(np.uint8); cv2.imwrite('fx/ruby.png',r*255)
o=a.copy(); o[M>0]=(o[M>0]*.6+np.array([0,90,0])).astype(np.uint8); o[r>0]=(255,0,255); cv2.imwrite('/tmp/v6.jpg',np.hstack([a,o])[::2,::2])
# 배경판: 널빤지 벽은 왼쪽 벽을, 밤 풍경은 오른쪽 끝을 거울처럼 이어 붙인다
D=cv2.dilate(M,np.ones((15,15),np.uint8)); st=np.zeros((h,w),np.uint8); cv2.fillPoly(st,[np.array([[925,195],[985,215],[1045,330],[1125,625],[850,625],[850,270]])],1)
D2=((D>0)|(st>0)).astype(np.uint8); A=a.astype(np.float32); xs=np.arange(w)
def refl(x,n): q=np.mod(x,2*n); return np.where(q<n,q,2*n-1-q)
WL=A[:,refl(xs,232)]; WL=cv2.GaussianBlur(WL,(0,0),1.5)
NR=A[:,(w-1-refl(w-1-xs,205)).clip(0,w-1)]; NR=cv2.GaussianBlur(NR,(0,0),3.)
k=np.clip((xs-822)/16,0,1)[None,:,None]; P=WL*(1-k)+NR*k
# 기둥: 머리 오른쪽에 보이는 토막을 아래로 잇는다
post=cv2.GaussianBlur(A[250:360,800:862],(0,0),2.); ph=np.concatenate([post,post[::-1]]); g=np.clip(np.minimum(np.arange(62),61-np.arange(62))/14,0,1)[None,:,None]
for y in range(0,640): v=float(1-np.clip((y-560)/80,0,1))*.8; P[y,800:862]=P[y,800:862]*(1-g[0]*v)+ph[y%220]*g[0]*v
al=cv2.GaussianBlur(D2.astype(np.float32),(0,0),6)[...,None]; al=np.maximum(al,D2[...,None]*.85); al=cv2.GaussianBlur(al,(0,0),3)[...,None]
pl=A*(1-al)+P*al; pl=np.clip(pl+np.random.default_rng(1).normal(0,1.2,(h,w,1)),0,255).astype(np.uint8); cv2.imwrite('fx/plate.png',pl)
e=np.zeros((h,w),np.float32); cv2.ellipse(e,(686,632),(44,53),0,0,360,1,-1,cv2.LINE_AA); cv2.imwrite('fx/rubym.png',(cv2.GaussianBlur(e,(0,0),1.5)*255).astype(np.uint8))
cv2.imwrite('/tmp/v6.jpg',np.hstack([a,pl])[::2,::2])
