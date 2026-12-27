import cv2,numpy as np,subprocess,sys
R='/home/claude/ch4v'
def rd(p):
    c=cv2.VideoCapture(p); F=[]
    while 1:
        ok,f=c.read()
        if not ok: return F
        F.append(f)
def wr(p,F):
    q=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1344x768','-r','24','-i','-','-c:v','libx264','-crf','6','-preset','veryfast','-pix_fmt','yuv420p',p],stdin=subprocess.PIPE)
    for f in F: q.stdin.write(f.tobytes())
    q.stdin.close(); q.wait()
sm=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
def nine():   # 저절로 붙은 등잔 불꽃 지우기
    F=rd(R+'/vid/9.mp4'); K=[(33,214,104),(42,218,98),(51,206,84),(60,195,63),(69,184,55),(78,178,53),(87,165,55),(96,157,68),(105,153,80),(114,151,102),(123,143,118),(132,128,127),(141,94,145),(150,71,108),(159,58,52),(168,45,53),(177,44,105),(186,67,135),(195,82,150),(204,66,147),(213,50,148),(226,43,143)]
    k=np.array(K,float); O=[]
    for i,f in enumerate(F):
        if i>=33:
            x=int(np.interp(i,k[:,0],k[:,1]))+520; y=int(np.interp(i,k[:,0],k[:,2]))+300; r=f[y-36:y+30,x-34:x+34].astype(int)
            B=np.median(np.concatenate([r[:30,:9].reshape(-1,3),r[:30,-9:].reshape(-1,3)]),0); m=((r[...,2]-r[...,0]>62)&(r[...,2]>135)).astype(np.uint8) if i<56 else ((r[...,2]>B[2]+20)|(r[...,2]-r[...,0]>B[2]-B[0]+16)).astype(np.uint8); w=np.zeros_like(m); cv2.ellipse(w,(34,34),(19,34),0,0,360,1,-1); m&=w; m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
            m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9))); p=f[y-66:y+60,x-64:x+64]; M=np.zeros(p.shape[:2],np.uint8); M[30:96,30:98]=m; f=f.copy(); f[y-66:y+60,x-64:x+64]=cv2.inpaint(p,M*255,5,cv2.INPAINT_TELEA)
        O.append(f)
    return O
def eight():   # 황금 상의 얼굴이 빛에 묻히지 않게: 상은 움직이지 않으므로 첫 그림의 얼굴을 맞춰 입힌다
    F=rd(R+'/vid/8.mp4'); s=cv2.resize(cv2.imread(R+'/img/8g.png'),(1344,768),interpolation=cv2.INTER_AREA)
    h=cv2.cvtColor(s,cv2.COLOR_BGR2HSV).astype(int); red=(cv2.cvtColor(s,cv2.COLOR_BGR2LAB)[...,1]>146)&(h[...,0]<13)|(h[...,0]>165)&(h[...,1]>60)   # 목 안쪽의 붉은 천도 금빛으로
    yy,xx=np.mgrid[0:768,0:1344]; red=red&(yy<172)&(yy>118)&(abs(xx-672)<90); a=cv2.GaussianBlur(cv2.dilate(red.astype(np.uint8),np.ones((5,5)))*1.,(0,0),1.5)[...,None]; g=cv2.cvtColor(s,cv2.COLOR_BGR2GRAY)[...,None]*1.35; s=np.clip(s*(1-a)+a*g*np.array([.42,.78,1.05]),0,255).astype(np.uint8)
    g0=cv2.cvtColor(s,cv2.COLOR_BGR2GRAY); m=np.zeros_like(g0); m[140:640,440:910]=255; T=[]
    sift=cv2.SIFT_create(1500); k0,d0=sift.detectAndCompute(g0,m)
    for i in list(range(0,len(F),5))+[len(F)-1]:
        k1,d1=sift.detectAndCompute(cv2.cvtColor(F[i],cv2.COLOR_BGR2GRAY),None); q=[a for a,b in cv2.BFMatcher().knnMatch(d0,d1,k=2) if a.distance<.75*b.distance]
        M,inl=cv2.estimateAffinePartial2D(np.float32([k0[a.queryIdx].pt for a in q]),np.float32([k1[a.trainIdx].pt for a in q]),ransacReprojThreshold=3)
        T.append((i,*M[0],*M[1])); 
        if i%45==0: print(i,len(q),int(inl.sum()),M.round(3).tolist())
    T=np.array(T); ok=np.ones(len(T),bool)
    for _ in range(6):
        P=np.stack([np.polyval(np.polyfit(T[ok,0]/200,T[ok,j],4),np.arange(len(F))/200) for j in range(1,7)],1); e=P[T[:,0].astype(int)]-T[:,1:]; e=np.hypot((e[:,:3]*[676,96,1]).sum(1),(e[:,3:]*[676,96,1]).sum(1)); ok=e<max(1.2,np.median(e)*2.5)
    print('머리 위치 오차(px)',np.median(e).round(2),e[ok].max().round(2),int(ok.sum()),len(ok))
    O=[]
    for i,f in enumerate(F):
        M=P[i].reshape(2,3); W=cv2.warpAffine(s,M,(1344,768),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); z=np.hypot(M[0,0],M[1,0]); c=M@np.array([676,96,1.]); d=np.hypot(xx-c[0],(yy-c[1])*.92)/z
        w=1-sm(48,150,d); n=cv2.warpAffine(np.uint8(yy*0+255)*0+255,M,(1344,768)); w=(w*.96)[...,None].astype(np.float32)
        pul=1.05+.10*np.sin(i/24*1.9); o=f*(1-w)+np.clip(W*pul,0,255)*w; O.append(np.clip(o,0,255).astype(np.uint8))
    return O
for n,fn in (('9',nine),('8',eight)):
    if len(sys.argv)>1 and n not in sys.argv[1]: continue
    O=fn(); wr(f'{R}/vid2/{n}.mp4',O)
    if n=='9': cv2.imwrite('/tmp/d9.jpg',np.vstack([np.hstack([O[i][300:560,520:860] for i in L]) for L in ((36,42,48,60,72),(87,105,123,141,150),(159,177,190,204,222))]))
    else: cv2.imwrite('/tmp/d8.jpg',np.vstack([np.hstack([O[i][0:330,400:950] for i in L]) for L in ((0,40,90),(130,180,225))]))
