# 제단 장면: 두 사람만 서서히 사라진다 (안개는 그대로). vid/6c.mp4 → vid/6v.mp4
import cv2,numpy as np,subprocess,sys
D='/home/claude/ch2b/vid/'; v=cv2.VideoCapture(D+'6c.mp4'); F=[]
while 1:
    r,f=v.read()
    if not r: break
    F.append(f)
H,W=F[0].shape[:2]; n=len(F); fps=24.; ref=n-3
KT=[0,3,4.5,5.2,6,7.1,8]   # 어른·아이가 선 자리(눈으로 잰 값): 왼쪽 위 오른쪽 아래
KM=[(560,20,860,600),(670,105,852,492),(713,140,868,482),(735,130,890,470),(767,132,908,432),(770,170,898,432),(775,165,905,425)]
KC=[(420,250,625,600),(580,280,705,492),(636,298,745,484),(655,295,780,478),(688,274,795,436),(700,285,795,430),(700,280,795,425)]
def fig(i,p=0):
    t=i/fps; m=np.zeros((H,W),np.uint8)
    for K in(KM,KC): x0,y0,x1,y1=[int(np.interp(t,KT,[k[j] for k in K])) for j in range(4)]; cv2.rectangle(m,(x0-14-p,y0-14-p),(x1+14+p,y1+12+p),255,-1)
    return m
g=lambda f:cv2.GaussianBlur(cv2.cvtColor(f,6),(0,0),1.5); G0=g(F[ref]); st=np.zeros((H,W),np.uint8); st[330:]=255
def reg(i):
    M=np.eye(2,3,dtype=np.float32); m=cv2.bitwise_and(st,cv2.bitwise_not(fig(i,14))); m=cv2.bitwise_and(m,cv2.bitwise_not(fig(ref,14)))
    try: _,M=cv2.findTransformECC(G0,g(F[i]),M,cv2.MOTION_AFFINE,(3,60,1e-5),m,5)
    except cv2.error as e: print('맞춤 실패',i)
    return M
T={i:reg(i) for i in range(0,n)}
P=F[ref].astype(np.float32); hole=(fig(ref,8)>0).astype(np.uint8)
# 두 사람이 선 자리는 오른쪽 계단·하늘을 기울기에 맞춰 옮겨 와 이음매 없이 메운다
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); yb=480.; sf=lambda k,c:(-k*np.clip((yb-yy)/(yb-300),-.3,1.15)+c).astype(np.float32)
x,y,w,h=cv2.boundingRect(hole); dx=w+26; GP=cv2.GaussianBlur(P,(0,0),1.2); best=None
for k in np.arange(.06,.17,.004):
    for c in np.arange(-.04,.045,.004):
        q=cv2.remap(GP,xx+dx,yy+sf(k,c)*dx,cv2.INTER_LINEAR); e=sum(np.abs(q[300:y+h,u:u+14]-GP[300:y+h,u:u+14]).mean() for u in (x-20,x+w+6)); best=min(best,(e,k,c)) if best else (e,k,c)
print('기울기',best); sl=sf(*best[1:]); a=cv2.remap(P,xx+dx,yy+sl*dx,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255).astype(np.uint8)
hh=np.zeros((H,W),np.uint8); cv2.rectangle(hh,(x-6,y-6),(x+w+6,y+h+4),255,-1); u8=P.astype(np.uint8); PL=cv2.seamlessClone(a,u8,hh,(x+w//2,y+h//2-1),cv2.NORMAL_CLONE).astype(np.float32); print('옮김',x,y,w,h,dx)
cv2.imwrite('/tmp/pl.jpg',PL.clip(0,255).astype(np.uint8))
t0,t1=float(sys.argv[1]),float(sys.argv[2]); sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(min(1,max(0,(x-a)/(b-a))))
p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-c:v','libx264','-crf','8','-preset','medium','-pix_fmt','yuv420p',D+'6v.mp4'],stdin=subprocess.PIPE)
for i,f in enumerate(F):
    u=sm(t0,t1,i/fps)
    if u>0:
        q=cv2.warpAffine(PL.astype(np.float32),T[i],(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); m=cv2.GaussianBlur(fig(i,4).astype(np.float32)/255,(0,0),5)
        d=np.abs(cv2.GaussianBlur(f,(0,0),1.2).astype(np.float32)-cv2.GaussianBlur(q,(0,0),1.2)).max(2); d=cv2.dilate(np.clip((d-7)/12,0,1),np.ones((9,9),np.uint8)); d=cv2.GaussianBlur(d,(0,0),2.5); a=(m*np.maximum(d,sm(.6,1,u))*u)[...,None]
        f=(f*(1-a)+q*a).clip(0,255).astype(np.uint8)
    p.stdin.write(f.tobytes())
p.stdin.close(); p.wait()
