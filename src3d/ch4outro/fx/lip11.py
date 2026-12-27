# 새 입 모양 영상 앞에 0.417초(10장)를 두고, '맞소' 두 음절은 입을 직접 연다
import sys; sys.path.insert(0,'/home/claude/ch4o/fx'); from fix import *
F=rd(R+'/vid/M3A.mp4'); wr(R+'/vid/N3.mp4',[F[0]]*10+F)
F=rd(R+'/vid/M11A.mp4'); h,w=F[0].shape[:2]; F=[F[0]]*10+F
MX,MY,HW,AN=608.,379.0,28.,np.deg2rad(-8.5)      # 첫 그림의 입 가운데, 반너비, 기울기
T0=cv2.cvtColor(F[0],cv2.COLOR_BGR2GRAY)[300:460,560:720]; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); SM=lambda a:np.clip(a,0,1)**2*(3-2*np.clip(a,0,1)); s=HW/35
SY=[(.417+.11,.95,1.,.075),(.417+.36,.72,.66,.085)]; O=[]
for i,f in enumerate(F):
    t=i/24; q=max(a*np.exp(-((t-c)/k)**2) for c,a,_,k in SY); wd=min((abs(t-c),b) for c,a,b,k in SY)[1]; H0=q*12
    if H0<.5 or t>1.2: O.append(f); continue
    g=cv2.cvtColor(f,cv2.COLOR_BGR2GRAY); r=cv2.matchTemplate(g[270:490,530:750],T0,cv2.TM_CCOEFF_NORMED); _,v0,_,p=cv2.minMaxLoc(r); mx,my=MX+p[0]-30,MY+p[1]-30
    dx,dy=xx-mx,yy-my; u=(dx*np.cos(AN)+dy*np.sin(AN))/s; v=(-dx*np.sin(AN)+dy*np.cos(AN))/s; hw=35*wd
    c=np.clip(1-(u/hw)**2,0,1)**.75; up=.20*H0*c; lo=.80*H0*c; J=.80*H0*np.exp(-(u/58)**4); sh=(lo+(J-lo)*SM((v-lo)/16))*SM((110-v)/66); vs=np.where(v>=0,np.maximum(v-sh,.4),0); su=up*SM((24+v)/22); vs=np.where(v<0,np.minimum(v+su,-.4),vs); d=(vs-v)*s
    G=cv2.remap(f,(xx-d*np.sin(AN)).astype(np.float32),(yy+d*np.cos(AN)).astype(np.float32),cv2.INTER_CUBIC,borderMode=1).astype(np.float32)
    m=((v>-up)&(v<lo)&(np.abs(u)<hw)).astype(np.float32); m=cv2.GaussianBlur(m,(0,0),1.1*s)[...,None]; z=np.clip((v+up)/(H0+1e-3),0,1)[...,None]
    ins=np.float32([10,14,26])*(1-z)+np.float32([20,28,58])*z*.8; O.append(np.clip(G*(1-m)+ins*m,0,255).astype(np.uint8))
wr(R+'/vid/N11.mp4',O)
L=[cv2.resize(O[i][300:450,550:720],(255,225),interpolation=cv2.INTER_CUBIC) for i in range(8,29)]
for i,l in zip(range(8,29),L): cv2.putText(l,f'{i/24-.417:.2f}',(3,16),0,.5,(0,255,255),1)
cv2.imwrite('/tmp/m11.jpg',np.vstack([np.hstack(L[i:i+7]) for i in (0,7,14)]))
