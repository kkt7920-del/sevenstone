import cv2,numpy as np,subprocess,sys
R='/home/claude/ch4o'
def rd(p):
    c=cv2.VideoCapture(p); F=[]
    while 1:
        ok,f=c.read()
        if not ok: return F
        F.append(f)
def wr(p,F):
    h,w=F[0].shape[:2]; q=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{w}x{h}','-r','24','-i','-','-c:v','libx264','-crf','8','-preset','veryfast','-pix_fmt','yuv420p',p],stdin=subprocess.PIPE)
    for f in F: q.stdin.write(f.tobytes())
    q.stdin.close(); q.wait()
def hood():   # 두건 안은 끝까지 새까맣게 (얼굴은 7장까지 보이지 않는다)
    F=rd(R+'/vid/8g.mp4')[:86]; O=[]
    for f in F:
        g=cv2.GaussianBlur(cv2.cvtColor(f,cv2.COLOR_BGR2GRAY),(0,0),3); h,w=g.shape; m=(g<20).astype(np.uint8); m[:int(h*.12)]=0
        n,l,s,ce=cv2.connectedComponentsWithStats(m); b=None
        for j in range(1,n):
            if s[j,4]>w*h*.008 and abs(ce[j][0]-w*.6)<w*.28 and h*.25<ce[j][1]<h*.85 and (b is None or s[j,4]>s[b,4]): b=j
        k=(l==b).astype(np.uint8); k=cv2.morphologyEx(k,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61))); k=cv2.erode(k,np.ones((9,9),np.uint8)); a=cv2.GaussianBlur(k.astype(np.float32),(0,0),7)[...,None]
        O.append((f*(1-a)+np.float32([9,8,8])*a).astype(np.uint8))
    return O
def mouth():   # 목소리의 세기에 맞춰 아래턱과 입술을 연다
    F=rd(R+'/vid/L12A.mp4'); h,w=F[0].shape[:2]; x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','/home/claude/evenstone/src3d/ch4outro/lip/L12A.mp3','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
    e=np.array([np.sqrt((x[max(0,int((i/24-.03)*16000)):int((i/24+.045)*16000)]**2).mean()+1e-12) if i/24*16000<len(x) else 0 for i in range(len(F))]); e=e/np.percentile(e,96); e=np.clip((e-.10)/.9,0,1)**.7; e=np.convolve(np.pad(e,1,'edge'),[.22,.56,.22],'valid')
    x0,y0,x1,y1=[int(v) for v in (w*.455,h*.66,w*.605,h*.80)]; T=cv2.cvtColor(F[0],cv2.COLOR_BGR2GRAY)[y0:y1,x0:x1]; P=[]
    for f in F:
        g=cv2.cvtColor(f,cv2.COLOR_BGR2GRAY); b=(-1,)
        for s in np.linspace(.96,1.14,10):
            t=cv2.resize(T,None,fx=s,fy=s); r=cv2.matchTemplate(g[int(h*.5):int(h*.95),int(w*.36):int(w*.70)],t,cv2.TM_CCOEFF_NORMED); _,v,_,p=cv2.minMaxLoc(r)
            if v>b[0]: b=(v,p[0]+int(w*.36),p[1]+int(h*.5),s)
        P.append(b[1:])
    P=np.array(P,float); i=np.arange(len(F)); P=np.stack([np.polyval(np.polyfit(i,P[:,j],4),i) for j in range(3)],1); return F,e,P,(x0,y0)
if __name__=='__main__':
    if 'hood' in sys.argv: O=hood(); wr(R+'/vid/8gk.mp4',O); cv2.imwrite('/tmp/h.jpg',np.vstack([np.hstack([cv2.convertScaleAbs(cv2.resize(O[i],(480,270)),alpha=2.2) for i in L]) for L in ((2,14,20,24),(28,36,50,60),(66,72,80,85))]))
    if 'loc' in sys.argv:
        F,e,P,o=mouth(); print(np.round(e,2).tolist()); print(P[::16].round(2).tolist(),o,F[0].shape); f=F[0]; cv2.imwrite('/tmp/h.jpg',f[int(f.shape[0]*.6):int(f.shape[0]*.95),int(f.shape[1]*.40):int(f.shape[1]*.66)])
