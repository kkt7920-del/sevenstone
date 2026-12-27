import cv2,numpy as np,subprocess,os
D='/home/claude/ch3o/vid/'; W,H=1344,768
if not os.path.exists(D+'9psrc.mp4'): os.rename(D+'9pn.mp4',D+'9psrc.mp4')
X=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',D+'9psrc.mp4','-f','rawvideo','-pix_fmt','bgr24','-'],stdin=subprocess.DEVNULL,capture_output=True).stdout,np.uint8).reshape(-1,H,W,3)
k=np.ones((3,3),np.uint8); s=cv2.resize(X[0],(W//2,H//2),interpolation=cv2.INTER_AREA); g=np.zeros((H//2,W//2),np.uint8); g[0:,200:490]=3; g[60:360,270:420]=1; g[:80,200:315]=0; g[:70,440:490]=0; g[90:,:195]=0; cv2.fillPoly(g,[np.array([[190,0],[334,0],[334,72],[312,92],[285,112],[262,128],[190,128]])],0)
b,f=np.zeros((1,65)),np.zeros((1,65)); cv2.grabCut(s,g,None,b,f,8,cv2.GC_INIT_WITH_MASK)
def big(q): c,l,st,_=cv2.connectedComponentsWithStats(q); q=(l==1+np.argmax(st[1:,4])).astype(np.uint8); return cv2.morphologyEx(q,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
prev=big(((g==1)|(g==3)).astype(np.uint8)); ms=[prev.astype(np.float32)]
for fr in X[1:]:
    s=cv2.resize(fr,(W//2,H//2),interpolation=cv2.INTER_AREA); g=np.zeros(prev.shape,np.uint8); g[cv2.dilate(prev,k,iterations=8)>0]=3; g[cv2.erode(prev,k,iterations=11)>0]=1
    b,f=np.zeros((1,65)),np.zeros((1,65)); cv2.grabCut(s,g,None,b,f,2,cv2.GC_INIT_WITH_MASK); prev=big(((g==1)|(g==3)).astype(np.uint8)); ms.append(prev.astype(np.float32))
ms=np.array(ms); P=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-i',D+'9psrc.mp4','-map','0:v','-map','1:a?','-c:v','libx264','-preset','veryfast','-crf','10','-pix_fmt','yuv420p','-c:a','copy',D+'9pn.mp4'],stdin=subprocess.PIPE); O=[]
rows=np.arange(H)
for i,fr in enumerate(X):
    m=cv2.resize(ms[max(0,i-2):i+3].mean(0),(W,H),interpolation=cv2.INTER_CUBIC); m=(m>.5).astype(np.uint8); F=fr.astype(np.float32); wide=cv2.dilate(m,np.ones((21,21),np.uint8))
    # 몸 뒤 바다: 같은 높이의 옆 풍경을 몸 폭만큼 거울처럼 잇는다
    l=np.array([np.argmax(r) if r.any() else W for r in wide]); r=np.array([W-1-np.argmax(q[::-1]) if q.any() else -1 for q in wide]); p=F.copy()
    for y in rows:
        if r[y]<0: continue
        a0,b0=l[y],r[y]; n=b0-a0+1; xs=np.arange(n); L=F[y,np.abs(a0-1-xs)%max(1,a0)] if a0>20 else None; R=F[y,(b0+1+(n-1-xs))%W] if False else F[y,np.clip(b0+1+np.abs(((n-1-xs)%(2*max(1,W-b0-2)))-0),b0+1,W-1)] if b0<W-20 else None
        if L is None and R is None: continue
        if L is None: L=R
        if R is None: R=L
        t=np.clip((xs/n-.35)/.3,0,1)[:,None]; p[y,a0:b0+1]=L*(1-t)+R*t
    p=cv2.GaussianBlur(p,(0,0),2.2); red=np.clip((F[...,2]-np.maximum(F[...,0],F[...,1])-60)/70,0,1); red=cv2.GaussianBlur(red,(0,0),2)[...,None]; mm=cv2.GaussianBlur(m.astype(np.float32),(0,0),2)[...,None]
    gr=cv2.cvtColor(fr,cv2.COLOR_BGR2GRAY).astype(np.float32); det=(gr-cv2.GaussianBlur(gr,(0,0),8))[...,None]; d=cv2.distanceTransform(m,cv2.DIST_L2,5); rim=cv2.GaussianBlur((np.exp(-d/4.)*m).astype(np.float32),(0,0),1.)[...,None]
    body=p*.74+F*.50+np.clip(det,-25,40)*.30+rim*np.float32([44,38,31]); body=body*(1-red*.8)+F*red*.8; o=F*(1-mm)+body*mm; o=np.clip(o,0,255).astype(np.uint8); P.stdin.write(o.tobytes())
    if i%16==0: O.append(cv2.resize(o,(640,366),interpolation=cv2.INTER_AREA))
P.stdin.close(); P.wait(); cv2.imwrite('/tmp/g9.jpg',np.vstack([np.hstack(O[i:i+3]) for i in range(0,9,3)]))
