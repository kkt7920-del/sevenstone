# 제단 그림: 아이 발 크기 신발 + 허리에 찬 칼(칼집). altar2.webp → altar3.png/jpg
import cv2,numpy as np
D='/home/claude/ch2b/img/'; src=cv2.imread(D+'altar2.webp'); a=cv2.imread(D+'altar2f.png').astype(np.float32); R=np.random.default_rng(7)
# 신발: 조금 더 작게 다시 놓는다
W0=src.astype(np.float32); f=a.copy(); p=W0[640:700,800:975]; p=np.hstack([p,p[:,::-1]])[:,:190]; p=np.vstack([p,p[::-1]])[:92]
y,x=596,445; h,w=p.shape[:2]; lo=cv2.GaussianBlur(cv2.inpaint(a.astype(np.uint8),(lambda m:(cv2.rectangle(m,(464,614),(572,676),255,-1),m)[1])(np.zeros(a.shape[:2],np.uint8)),5,cv2.INPAINT_TELEA),(0,0),7).astype(np.float32)[y:y+h,x:x+w]
q=lo+(p-cv2.GaussianBlur(p,(0,0),12)); m=np.zeros((h,w),np.float32); m[16:-10,16:-60]=1; m=cv2.GaussianBlur(m,(0,0),3)[...,None]; a[y:y+h,x:x+w]=a[y:y+h,x:x+w]*(1-m)+q*m
s=src[600:700,604:774]; k=.53; s=cv2.resize(s,None,fx=k,fy=k,interpolation=cv2.INTER_AREA).astype(np.float32); h,w=s.shape[:2]; x,y=474,614
g=s.mean(2); al=np.clip((np.median(g)-10-g)/22,0,1); al=cv2.morphologyEx(al,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8)); al=cv2.GaussianBlur(al,(0,0),.7); e=np.zeros_like(al); e[4:-4,4:-4]=1; al=(al*cv2.GaussianBlur(e,(0,0),1.6))[...,None]
a[y:y+h,x:x+w]=a[y:y+h,x:x+w]*(1-al)+s*al
# 칼: 축을 따라 그린 뒤 기울여 얹는다 (8배로 그려 줄임)
S=8; L=232; Wd=64; H_,W_=L*S,Wd*S; C=np.zeros((H_,W_,3),np.float32); A=np.zeros((H_,W_),np.float32)
Y,X=np.mgrid[0:H_,0:W_].astype(np.float32); Y/=S; X=X/S-Wd/2
def noise(sx,sy,am):
    n=cv2.GaussianBlur(R.normal(0,1,(H_,W_)).astype(np.float32),(0,0),sigmaX=sx,sigmaY=sy); return n/n.std()*am
N1=noise(6,18,1); N2=noise(2.2,2.2,1); N3=noise(20,30,1)
def part(mask,half,col,spec,rough):   # 둥근 단면 명암: 왼쪽 위에서 오는 흐린 빛
    global C,A
    u=np.clip(X/np.maximum(half,.1),-1,1); nz=np.sqrt(1-u*u*.97); lit=.42+.50*nz-.20*u+spec*np.exp(-((u+.38)/.20)**2); t=lit*(1+rough*(.6*N1+.5*N2+.5*N3))
    c=np.array(col,np.float32)*t[...,None]; mk=np.clip(mask*S+.5,0,1); C=C*(1-mk[...,None])+c*mk[...,None]; A=np.maximum(A,mk)
box=lambda y0,y1,hw:np.minimum(np.minimum(Y-y0,y1-Y),hw-np.abs(X))
bronze=(62,88,104); leather=(47,55,66); dark=(38,43,50)
hs=np.where(Y>52,7.6-.9*(Y-52)/170,7.6); tip=np.where(Y>214,np.sqrt(np.clip(1-((Y-214)/15)**2,0,1)),1)
part(np.minimum(np.minimum(Y-45,229-Y),hs*tip-np.abs(X)),hs*tip,leather,.10,.10)      # 칼집
part(np.minimum(box(45,60,8.5),99),8.5+0*Y,bronze,.42,.13)                              # 칼집 입구 쇠
part(np.minimum(np.minimum(Y-206,230-Y),(hs+.8)*tip-np.abs(X)),(hs+.8)*tip,bronze,.40,.13)   # 끝 쇠
for y0 in (78,): part(box(y0,y0+7,8.6),8.6+0*Y,bronze,.40,.12)                          # 고리 쇠
gr=3.6+.7*np.sin(np.clip((Y-12)/28,0,1)*np.pi); part(np.minimum(np.minimum(Y-11,42-Y),gr-np.abs(X)),gr,dark,.10,.12)
for i in range(9): part(np.minimum(box(12+i*3.2,13.0+i*3.2,4.6),99),4.6+0*Y,(56,66,78),.12,.1)   # 자루 감은 끈
part(7.0-np.hypot(X,(Y-7.4)*1.05),7.0+0*Y,bronze,.45,.12)                                # 칼자루 끝
gu=np.minimum(np.minimum(Y-40-.010*X**2*0-np.abs(X)*.10,46.5-np.abs(X)*.05-Y),20-np.abs(X)); u=X/20; mk=gu
t=(.62+.35*np.clip(1-((Y-42)/3.4)**2,0,1)-.10*u)*(1+.12*N2); mm=np.clip(mk*S+.5,0,1)[...,None]; C=C*(1-mm)+np.array(bronze,np.float32)*t[...,None]*mm; A=np.maximum(A,mm[...,0])
# 배치: 확대 그림 좌표 → 원래 좌표
P0=np.array([580+672/2.6,180+196/2.6]); P1=np.array([580+606/2.6,180+800/2.6]); d=(P1-P0)/np.linalg.norm(P1-P0); n=np.array([d[1],-d[0]])
sc=np.linalg.norm(P1-P0)/L; Q=4; M=np.float32([[n[0]*sc*Q/S,d[0]*sc*Q/S,Q*(P0[0]-740-n[0]*sc*Wd/2)],[n[1]*sc*Q/S,d[1]*sc*Q/S,Q*(P0[1]-200-n[1]*sc*Wd/2)]])
bw,bh=170,330; PC=cv2.warpAffine(C*A[...,None],M,(bw*Q,bh*Q),flags=cv2.INTER_AREA); PA=cv2.warpAffine(A,M,(bw*Q,bh*Q),flags=cv2.INTER_AREA)
PC=cv2.resize(PC,(bw,bh),interpolation=cv2.INTER_AREA); PA=cv2.resize(PA,(bw,bh),interpolation=cv2.INTER_AREA)
B=a[200:200+bh,740:740+bw]
sh=cv2.GaussianBlur(np.roll(PA,(3,-5),(0,1)),(0,0),4)*.42; rob=(B[...,2]-B[...,0]>18).astype(np.float32); rob=cv2.GaussianBlur(rob,(0,0),1.2); B=B*(1-(sh*rob))[...,None]
# 매단 가죽끈: 허리띠 → 고리
st=np.zeros((bh*4,bw*4),np.float32)
def zp(zx,zy): return (int((580+zx/2.6-740)*4*8),int((180+zy/2.6-200)*4*8))
for q0,q1 in (((588,268),(650,392)),((584,300),(646,410))): cv2.line(st,zp(*q0),zp(*q1),1,11,cv2.LINE_AA,3)
st=cv2.resize(st,(bw,bh),interpolation=cv2.INTER_AREA)[...,None]; B=B*(1-st)+np.float32([44,51,60])*st
fog=np.float32([112,116,120]); PCf=PC*.93+fog*.07*PA[...,None]
# 손이 칼자루 앞에 오도록 손 부분은 원래 그림을 남긴다
hand=np.zeros((bh,bw),np.float32); cv2.ellipse(hand,(int(580+604/2.6-740),int(180+258/2.6-200)),(11,10),0,0,360,1,-1); hand=cv2.GaussianBlur(hand,(0,0),1)[...,None]
O=B*(1-PA[...,None])+PCf; O=O*(1-hand)+a[200:200+bh,740:740+bw]*hand
O=O+(cv2.GaussianBlur(R.normal(0,1,O.shape[:2]).astype(np.float32),(0,0),.8)*2.2*PA)[...,None]
a[200:200+bh,740:740+bw]=O; a=a.clip(0,255).astype(np.uint8)
cv2.imwrite(D+'altar3.png',a); cv2.imwrite(D+'altar3.jpg',a,[1,96])
cv2.imwrite('/tmp/z.jpg',np.hstack([cv2.resize(a[180:620,580:940],None,fx=2.4,fy=2.4,interpolation=3),cv2.resize(a[440:700,400:613],(865,1056),interpolation=3)])); cv2.imwrite('/tmp/p2.jpg',a)
