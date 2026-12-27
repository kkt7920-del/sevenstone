import cv2,numpy as np
D='/home/claude/ch3o/'; K=1344/900; a=cv2.imread(D+'img2/11S.webp'); H,W=a.shape[:2]
P=lambda m,pts,v: cv2.fillPoly(m,[np.int32(np.float32(pts))],int(v))   # 확대판(2배, 원점 540,270) 좌표 → 원본
q=lambda pts:[(540+x/2,270+(y-514)/2) for x,y in pts]
m=np.full((H,W),0,np.uint8); P(m,q([(270,790),(345,690),(400,655),(500,640),(575,680),(560,770),(480,850),(405,900),(330,890),(268,870)]),3)
P(m,q([(300,800),(380,700),(520,680),(545,720),(420,850),(390,870),(330,850)]),1); P(m,q([(200,845),(275,845),(335,885),(395,882),(395,960),(200,960)]),0); P(m,q([(448,850),(520,815),(560,820),(560,950),(420,950),(420,905)]),0); P(m,q([(330,515),(410,630),(385,668),(330,690)]),0)
b,f=np.zeros((1,65)),np.zeros((1,65)); cv2.grabCut(a,m,None,b,f,6,cv2.GC_INIT_WITH_MASK); S=((m==1)|(m==3)).astype(np.uint8); n,l,s,_=cv2.connectedComponentsWithStats(S); S=(l==1+np.argmax(s[1:,4])).astype(np.uint8); S=cv2.morphologyEx(S,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
z=.70; cx,cy=q([(400,878)])[0]; T=np.float32([[z,0,cx*(1-z)],[0,z,cy*(1-z)]])
base=cv2.inpaint(a,cv2.dilate(S,np.ones((7,7),np.uint8)),5,cv2.INPAINT_TELEA)
lay=cv2.warpAffine(a,T,(W,H),flags=cv2.INTER_AREA); al=cv2.GaussianBlur(cv2.warpAffine(S.astype(np.float32),T,(W,H)),(0,0),.7)[...,None]
out=base*(1-al)+lay*al; cv2.imwrite(D+'img2/11S2.png',out.astype(np.uint8)); cv2.imwrite(D+'fx/shoe_a.png',(al*255).astype(np.uint8))
cv2.imwrite('/tmp/sh.jpg',np.hstack([cv2.resize(x[270:600,540:960].astype(np.uint8),None,fx=2,fy=2) for x in (np.where(S[...,None]>0,a*.5+np.array([0,110,0]),a),out)]))
