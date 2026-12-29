# 쓰러진 라칸의 몸만 있다가 영혼이 서서히 일어난다 (soul_src → soulm)
import cv2,numpy as np,subprocess,sys
W,H=1344,768; D='/home/claude/ch3o/vid/'; sm=lambda a,b,t:(lambda u:u*u*(3-2*u))(float(np.clip((t-a)/(b-a),0,1)))
r=subprocess.run(['ffmpeg','-v','error','-i',D+'soul_src.mp4','-an','-f','rawvideo','-pix_fmt','bgr24','-'],stdin=subprocess.DEVNULL,capture_output=True).stdout; X=np.frombuffer(r,np.uint8).reshape(-1,H,W,3); n=len(X); f0=X[0]
# 쓰러진 몸 (앞에 있어 가려지지 않는다)
g=np.full((H,W),cv2.GC_BGD,np.uint8)
B=np.int32([(70,650),(140,630),(330,590),(520,555),(640,540),(690,490),(800,445),(880,455),(960,420),(1060,412),(1105,460),(1095,560),(1090,700),(880,712),(720,700),(480,712),(90,705)])
cv2.fillPoly(g,[cv2.dilate(B.reshape(-1,1,2).astype(np.uint8),None).astype(np.int32) if 0 else B],cv2.GC_PR_FGD); e=np.zeros((H,W),np.uint8); cv2.fillPoly(e,[B],1); g[cv2.dilate(e,np.ones((25,25),np.uint8))>0]=np.where(e[cv2.dilate(e,np.ones((25,25),np.uint8))>0]>0,cv2.GC_PR_FGD,cv2.GC_PR_BGD); g[cv2.erode(e,np.ones((45,45),np.uint8))>0]=cv2.GC_FGD
b,f=np.zeros((1,65)),np.zeros((1,65)); cv2.grabCut(f0,g,None,b,f,5,cv2.GC_INIT_WITH_MASK); body=((g==1)|(g==3)).astype(np.uint8); body=cv2.morphologyEx(body,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); c,l,st,_=cv2.connectedComponentsWithStats(body); body=(l==1+np.argmax(st[1:,4])).astype(np.uint8); body=cv2.morphologyEx(body,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))
# 영혼과 빛무리가 덮은 곳: 양옆 벽을 이어 메운 배경판
s1=lambda a,b,t:(lambda q:q*q*(3-2*q))(np.clip((t-a)/(b-a),0,1)); xx=np.arange(W)[None].astype(np.float32); yy=np.arange(H)[:,None].astype(np.float32)
hole=np.zeros((H,W),np.uint8); hole[200:700,196:778]=1; hole[0:200,452:778]=1; hole[132:200,372:452]=1; bd=cv2.dilate(body,np.ones((13,13),np.uint8)); PY=296
src=cv2.GaussianBlur(f0,(0,0),3).astype(np.float32); P=f0.astype(np.float32).copy()
# 벽: 둘레 색이 번지도록 메운다
k=8; h,w=PY//k,W//k; a=cv2.resize(src[:PY],(w,h),interpolation=cv2.INTER_AREA); q=cv2.resize(hole[:PY],(w,h),interpolation=cv2.INTER_NEAREST)>0; dark=np.float32([44,56,70]); a[q]=dark
for _ in range(4000):
    pd=np.pad(a,((1,1),(1,1),(0,0)),'edge'); z=(pd[:-2,1:-1]+pd[2:,1:-1]+pd[1:-1,:-2]+pd[1:-1,2:])/4; a[q]=(z*.9985+dark*.0015)[q]
wall=cv2.resize(a,(W,PY),interpolation=cv2.INTER_CUBIC)
# 아래 판자벽: 왼쪽 끝 색에서 오른쪽 끝 색으로
lc=np.median(src[:,176:196],1); rc=np.median(src[:,780:800],1); lc[:PY]=lc[PY]; g1=lambda c:cv2.GaussianBlur(c.reshape(H,1,3),(1,7),0).reshape(H,1,3); rc[520:]=rc[505:520].mean(0); u=np.clip((xx-196)/(778-196),0,1)[...,None]; low=(g1(lc)*(1-u)*.95+g1(rc)*u*(.55+.45*u**3)); low*=(1-.18*np.sin(np.pi*u))
low*=(1-.10*np.exp(-(((xx-196)%97-48)/2.2)**2))[...,None]   # 판자 이음
fill=np.concatenate([wall,low[PY:]],0); t=s1(PY-3,PY+3,yy)[...,None]; fill=fill
rng=np.random.default_rng(3); no=cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype(np.float32),(0,0),1.0)*4+cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype(np.float32),(0,0),16)*55; fill=fill*(1+no[...,None]/110)
P=np.clip(fill,0,255)
m=cv2.GaussianBlur(cv2.erode(hole,np.ones((9,9),np.uint8)).astype(np.float32),(0,0),7); m=np.where(yy<200,np.maximum(m,0),m); m[0:14,470:760]=1
m=m*(1-cv2.GaussianBlur(body.astype(np.float32),(0,0),1.6))
m3=m[...,None]; plate=lambda F:F*(1-m3)+P*m3
def fr(F,w,dy):
    F=F.astype(np.float32); q=plate(F)
    if w<=0: return q
    S=np.clip(F-q,-60,255) if dy<=.5 else np.clip(cv2.warpAffine(F,np.float32([[1,0,0],[0,1,dy]]),(W,H),borderMode=cv2.BORDER_REPLICATE)*m3+q*(1-m3)-q,-60,255)
    return q+S*w
q=list(range(25))+list(range(23,-1,-1)); seq=q+list(range(1,11))+list(range(9,-1,-1)); pre=len(seq); seq+=list(range(1,n)); W_=lambda i:sm(26,70,i)
if len(sys.argv)>1:
    cv2.imwrite('/tmp/bm.jpg',np.vstack([np.hstack([cv2.resize(np.clip(fr(X[seq[i]],W_(i),46*(1-W_(i))),0,255).astype(np.uint8),(533,305)) for i in I]) for I in ((0,34,44),(52,60,72),(pre+40,pre+70,len(seq)-1))])); print(pre,len(seq))
else:
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-c:v','libx264','-preset','veryfast','-crf','12','-pix_fmt','yuv420p',D+'soulm.mp4'],stdin=subprocess.PIPE)
    for i,k in enumerate(seq[:176]): w=W_(i); p.stdin.write((X[k] if w>=1 else np.clip(fr(X[k],w,46*(1-w)),0,255).astype(np.uint8)).tobytes())
    p.stdin.close(); print(p.wait(),pre)
