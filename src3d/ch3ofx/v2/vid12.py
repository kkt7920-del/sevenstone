import cv2,numpy as np,subprocess,sys
sys.path.insert(0,'/home/claude/ch3o/fx'); import glass2 as G
D=G.D; G.s12(); p=cv2.imread(D+'fx/p12.png').astype(np.float32); m0=G.M('12B'); W,H=1344,768
def rd(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','rawvideo','-pix_fmt','bgr24','-'],stdin=subprocess.DEVNULL,capture_output=True).stdout; return np.frombuffer(r,np.uint8).reshape(-1,H,W,3)
X=rd(D+'vid/12n.mp4'); n=len(X); print(n); tor=np.zeros((H,W),bool); tor[430:740,230:430]=1; lum=np.array([f[tor].mean() for f in X]); a=np.clip((lum[:4].mean()-lum)/(lum[:4].mean()-np.median(lum[-60:])),0,1); a=np.maximum.accumulate(a); print(a[::12].round(2))
ms=[]; prev=cv2.resize(m0,(W//2,H//2),interpolation=cv2.INTER_NEAREST); k=np.ones((3,3),np.uint8)
for i,f in enumerate(X):   # 몸 가리개를 장면마다 따라간다
    if a[i]<.6: ms.append(cv2.resize(m0,(W//2,H//2),interpolation=cv2.INTER_NEAREST).astype(np.float32)); continue
    s=cv2.resize(f,(W//2,H//2),interpolation=cv2.INTER_AREA); g=np.full(s.shape[:2],0,np.uint8); g[cv2.dilate(prev,k,iterations=9)>0]=3; g[cv2.erode(prev,k,iterations=14)>0]=1; g[:,300:]=np.where(s[:,300:].mean(2)>95,0,g[:,300:])
    b,fg=np.zeros((1,65)),np.zeros((1,65)); cv2.grabCut(s,g,None,b,fg,2,cv2.GC_INIT_WITH_MASK); q=((g==1)|(g==3)).astype(np.uint8); c,l,st,_=cv2.connectedComponentsWithStats(q); q=(l==1+np.argmax(st[1:,4])).astype(np.uint8); q=cv2.morphologyEx(q,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8)); prev=q; ms.append(q.astype(np.float32))
ms=np.array(ms); P=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-i',D+'vid/12n.mp4','-map','0:v','-map','1:a?','-c:v','libx264','-preset','veryfast','-crf','10','-pix_fmt','yuv420p','-c:a','copy',D+'vid/12g.mp4'],stdin=subprocess.PIPE)
for i,f in enumerate(X):
    m=(cv2.resize(ms[max(0,i-2):i+3].mean(0),(W,H),interpolation=cv2.INTER_CUBIC)>.5).astype(np.uint8); fr=f.astype(np.float32)
    o=G.comp(fr,p,cv2.dilate(m,np.ones((13,13),np.uint8)),3); o[:, 640:]=fr[:,640:]; g=G.glass(fr,o,m,1.0,bright=.70,rimk=.7,det_k=.62,own=.34,dark=14); w=float(np.clip((a[i]-.02)/.8,0,1)); P.stdin.write(np.clip(fr*(1-w)+g*w,0,255).astype(np.uint8).tobytes())
P.stdin.close(); P.wait()
