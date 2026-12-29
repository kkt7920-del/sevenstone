# 돌이 바닥에 떨어지고, 투명하던 몸이 실제 모습으로 돌아온다 (14n → 14m), 그리고 빵을 쥔 손으로 다가가며 어두워지는 장면(14 → 14d)
import cv2,numpy as np,subprocess,sys
sys.path.insert(0,'/home/claude/ch3o/fx'); import glass2 as G
D=G.D; W,H=1344,768; sm=lambda a,b,t:(lambda u:u*u*(3-2*u))(float(np.clip((t-a)/(b-a),0,1)))
def rd(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','rawvideo','-pix_fmt','bgr24','-'],stdin=subprocess.DEVNULL,capture_output=True).stdout; return np.frombuffer(r,np.uint8).reshape(-1,H,W,3)
def wr(o): return subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-c:v','libx264','-preset','veryfast','-crf','12','-pix_fmt','yuv420p',o],stdin=subprocess.PIPE)
X=rd(D+'vid/14n.mp4'); N=54
P0=np.int32([(545,20),(660,50),(730,90),(735,190),(710,250),(760,330),(800,440),(960,530),(1080,610),(1180,625),(1215,690),(1090,720),(700,735),(290,735),(260,690),(330,640),(300,560),(285,450),(330,260),(430,200),(490,60)])
g0=np.zeros((H,W),np.uint8); cv2.fillPoly(g0,[P0],1); prev=cv2.resize(g0,(W//2,H//2),interpolation=cv2.INTER_NEAREST); k=np.ones((3,3),np.uint8); ms=[]
S0=np.zeros((H,W),np.uint8); cv2.fillPoly(S0,[np.int32([(560,600),(700,525),(860,525),(960,612),(1055,628),(1195,636),(1200,685),(1080,730),(1000,730),(840,690),(560,690)])],1); cv2.ellipse(S0,(606,130),(62,80),0,0,360,1,-1); S1=cv2.resize(S0,(W//2,H//2),interpolation=cv2.INTER_NEAREST)
for i in range(N):
    s=cv2.resize(X[i],(W//2,H//2),interpolation=cv2.INTER_AREA); g=np.zeros(s.shape[:2],np.uint8); g[cv2.dilate(prev,k,iterations=12)>0]=3; g[cv2.erode(prev,k,iterations=20)>0]=1; g[372:]=0; g[S1>0]=1
    b,f=np.zeros((1,65)),np.zeros((1,65)); cv2.grabCut(s,g,None,b,f,4 if i==0 else 2,cv2.GC_INIT_WITH_MASK); q=((g==1)|(g==3)).astype(np.uint8); q=cv2.morphologyEx(q,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); c,l,st,_=cv2.connectedComponentsWithStats(q); q=(l==1+np.argmax(st[1:,4])).astype(np.uint8); q=cv2.morphologyEx(q,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); prev=q; ms.append(q.astype(np.float32))
ms=np.array(ms)
def plate(fr,m):   # 몸 자리 뒤의 벽과 바닥을 옆 색으로 메운다
    a=cv2.dilate(m,np.ones((19,19),np.uint8)); s=cv2.resize(fr,(W//4,H//4),interpolation=cv2.INTER_AREA); q=cv2.inpaint(s,cv2.resize(a,(W//4,H//4),interpolation=cv2.INTER_NEAREST),7,cv2.INPAINT_TELEA); q=cv2.GaussianBlur(q,(0,0),3); q=cv2.resize(q,(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32); return G.comp(fr.astype(np.float32),q,a,4)
# 돌
sx,sy,sr=549,724,43; st=X[0].astype(np.float32); yy,xx=np.mgrid[0:H,0:W].astype(np.float32); sa=np.clip((sr-np.hypot(xx-sx,yy-sy))/2.5,0,1)[...,None]
def nostone(fr): m=(np.hypot(xx-sx,(yy-sy))<sr+13).astype(np.uint8); y0=640; s=fr[y0:]; q=cv2.inpaint(s,m[y0:],7,cv2.INPAINT_TELEA); o=fr.copy(); o[y0:]=q; return o
def stone(fr,dy,sx_=0):   # dy 만큼 위에 있는 돌
    T=np.float32([[1,0,sx_],[0,1,-dy]]); a=cv2.warpAffine(sa[...,0],T,(W,H))[...,None]; c=cv2.warpAffine(st,T,(W,H),borderMode=cv2.BORDER_REPLICATE); sh=np.exp(-((xx-sx)/70)**2-((yy-764)/12)**2)[...,None]*.5*np.clip(1-dy/260,0,1); f=fr.astype(np.float32)*(1-sh); return f*(1-a)+c*a
t0,t1,t2,t3=.42,.72,.92,1.04
def hgt(t):
    if t<t1: return 330*(1-max(0,(t-t0)/(t1-t0))**2)
    if t<t2: u=(t-t1)/(t2-t1); return 34*4*u*(1-u)
    if t<t3: u=(t-t2)/(t3-t2); return 8*4*u*(1-u)
    return 0
if __name__=='__main__':
    pr=len(sys.argv)>1; P=None if pr else wr(D+'vid/14m.mp4'); L=[]
    for i in range(0,len(X) if not pr else N,1 if not pr else 6):
        t=i/24; f=X[i]
        if t<t3 : f=nostone(f)
        f=f.astype(np.float32); w=1-sm(.85,2.1,t)
        if i<N and w>0:
            m=(cv2.resize(ms[max(0,i-2):i+3].mean(0),(W,H),interpolation=cv2.INTER_CUBIC)>.5).astype(np.uint8); g=G.glass(f,plate(nostone(X[i]),m),m,1.0,bright=.88,own=.20,det_k=.55,rimk=.8); f=f*(1-w)+g*w
        if t<t3 and t>.2: f=stone(f,hgt(t))
        if t>=t3 and w>0: f=f*(1-sa)+X[i].astype(np.float32)*sa
        gl=np.exp(-((t-t1-.1)/.35)**2)*(t>t1)   # 부딪히며 붉은 빛이 한 번 번진다
        if gl>.02: f=f+np.exp(-(np.hypot(xx-sx,(yy-sy)*1.8)/230)**2)[...,None]*np.float32([14,10,95])*gl
        f=np.clip(f,0,255).astype(np.uint8)
        if pr: L.append(cv2.resize(f,(640,366)))
        else: P.stdin.write(f.tobytes())
    if pr: cv2.imwrite('/tmp/m14.jpg',np.vstack([np.hstack(L[j:j+3]) for j in (0,3,6)]))
    else:
        P.stdin.close(); P.wait(); Y=rd(D+'vid/14.mp4')[60:]; P=wr(D+'vid/14d.mp4'); n=len(Y)
        for i in range(n):
            u=i/(n-1); z=1.32+.30*sm(0,1,u); cx,cy=600+30*u,300+45*u; w,h=W/z,H/z; T=np.float32([[z,0,W/2-cx*z],[0,z,H/2-cy*z]]); f=cv2.warpAffine(Y[i],T,(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
            b=cv2.GaussianBlur(f,(0,0),1.6); f=cv2.addWeighted(f,1.45,b,-.45,0).astype(np.float32); d=1-.62*sm(.35,1,u); g=f.mean(2,keepdims=True); f=(f*(1-.45*sm(.3,1,u))+g*.45*sm(.3,1,u))*d; P.stdin.write(np.clip(f,0,255).astype(np.uint8).tobytes())
        P.stdin.close(); P.wait(); print('끝',n)
