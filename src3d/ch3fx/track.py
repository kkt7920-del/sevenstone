# 6번 장면 눈 자리를 앞뒤로 따라간다 → eyes.npy (24fps 칸, 눈, x y 믿음)
import cv2,numpy as np
c=cv2.VideoCapture('/home/claude/ch3v/vid/6.mp4'); F=[]
while 1:
    ok,f=c.read()
    if not ok: break
    F.append(cv2.createCLAHE(3,(8,8)).apply(cv2.cvtColor(f,cv2.COLOR_BGR2GRAY)))
E=[(341,150),(459,208),(582,207),(616,215),(719,224),(750,222),(825,207),(853,202),(950,154)]; n0=int(4.5*24); O=np.zeros((len(F),len(E),3)); r,s=26,14
for i,(x,y) in enumerate(E):
    for d in (1,-1):
        p=np.array([x,y],float); k=n0; O[k,i]=(*p,1)
        while 0<=k+d<len(F):
            a=cv2.getRectSubPix(F[k],(2*r+1,2*r+1),tuple(map(float,p))); b=cv2.getRectSubPix(F[k+d],(2*(r+s)+1,)*2,tuple(map(float,p))); m=cv2.matchTemplate(b,a,cv2.TM_CCOEFF_NORMED); _,v,_,q=cv2.minMaxLoc(m)
            g=lambda A,j:0 if j<1 or j>=len(A)-1 else (A[j-1]-A[j+1])/(2*(A[j-1]-2*A[j]+A[j+1])+1e-9)
            p=p+[q[0]-s+g(m[q[1]],q[0]),q[1]-s+g(m[:,q[0]],q[1])]; k+=d; O[k,i]=(*p,v)
for i in range(len(E)): O[:,i,0]=cv2.GaussianBlur(O[:,i,0].reshape(1,-1),(0,0),1.6)[0]; O[:,i,1]=cv2.GaussianBlur(O[:,i,1].reshape(1,-1),(0,0),1.6)[0]
np.save('eyes.npy',O); W=[]
for t in (3.2,3.8,4.5,5.3,6.2):
    n=int(t*24); c.set(1,n); f=cv2.convertScaleAbs(c.read()[1],alpha=1.6)
    for x,y,v in O[n]: cv2.circle(f,(int(x),int(y)),5,(0,0,255) if v>.8 else (0,255,255),2)
    W.append(f[60:320])
cv2.imwrite('/tmp/trk.jpg',np.vstack(W)); print(O[:,:,2].min(0).round(2))
