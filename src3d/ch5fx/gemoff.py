import cv2,numpy as np,subprocess
c=cv2.VideoCapture('vid/s7a.mp4'); fps=c.get(5); F=[]
while 1:
    ok,f=c.read()
    if not ok: break
    F.append(f)
P=[]
for f in F:
    b,g,r=[f[...,i].astype(int) for i in range(3)]; m=((b>r+45)&(b>90)); m[:600]=0; m[:,:900]=0; m[:,1120:]=0
    ys,xs=np.where(m); P.append((np.percentile(xs,2),np.percentile(ys,2)))
P=np.array(P); k=np.ones(15)/15; P=np.stack([np.convolve(np.pad(P[:,i],7,'edge'),k,'valid') for i in (0,1)],1)
H,W=F[0].shape[:2]
O=[]
for f,(x,y) in zip(F,P):
    x0,y0=x-38,y-44; w,h=118,int(min(H-y0,124))   # 덮을 자리
    M=np.float32([[1,0,x0-SX],[0,1,y0-SY]]) if 0 else None
    dx,dy=-124,-1.5
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    src=cv2.remap(f,(xx+dx).astype(np.float32),(yy+dy+np.maximum(0,xx-(x+10))*-.05).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    a=np.zeros((H,W),np.float32); cv2.rectangle(a,(int(x0),int(y0)),(int(x0+w),H),1,-1); a=cv2.GaussianBlur(a,(0,0),2.2)[...,None]
    O.append((f*(1-a)+src*a).clip(0,255).astype(np.uint8))
p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(fps),'-i','-','-i','vid/s7a.mp4','-map','0:v','-map','1:a?','-c:v','libx264','-crf','12','-preset','fast','-pix_fmt','yuv420p','-c:a','copy','vid/s7a_n.mp4'],stdin=subprocess.PIPE)
for o in O: p.stdin.write(o.tobytes())
p.stdin.close(); p.wait()
cv2.imwrite('/tmp/g.jpg',np.vstack([np.hstack([O[i][480:,600:1216] for i in j]) for j in ((0,50,90),(120,145,174))]))
