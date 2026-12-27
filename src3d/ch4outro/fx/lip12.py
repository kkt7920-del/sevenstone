import sys; sys.path.insert(0,'/home/claude/ch4o/fx'); from fix import *
F,e,P,o=mouth(); h,w=F[0].shape[:2]
SY=[(.43,.75,1),(.56,.38,1),(.70,.42,1),(.83,.62,1),(.96,.32,.95),(1.09,.55,.78),(1.80,.80,1),(1.92,1.,1),(2.04,.68,.95),(2.17,.36,.95),(2.40,1.,1),(2.53,.58,1),(2.72,.95,1)]   # 엘의 능력으로 / 내가 너를 살렸다: (때, 벌림, 너비)
yy,xx=np.mgrid[0:h,0:w].astype(np.float32); S=lambda a:np.clip(a,0,1)**2*(3-2*np.clip(a,0,1)); O=[]
for i,f in enumerate(F):
    t=i/24; q=max([a*np.exp(-((t-c)/.066)**2) for c,a,_ in SY]); base=.22 if (.38<t<1.17 or 1.74<t<2.8) else 0; q=max(q,base*min(1,e[i]*1.5)); wd=min((abs(t-c),b) for c,a,b in SY)[1] if q>.05 else 1
    H0=q*12.5
    if H0<.5: O.append(f); continue
    px,py,s=P[i]; mx,my=px+98*s,py+60*s; u=(xx-mx)/s; v=(yy-my)/s; hw=35*wd; c=np.clip(1-(u/hw)**2,0,1)**.75; up=.20*H0*c; lo=.80*H0*c; J=.80*H0*np.exp(-(u/58)**4)
    sh=(lo+(J-lo)*S((v-lo)/16))*S((128-v)/78); vs=np.where(v>=0,np.maximum(v-sh,.4),0); su=up*S((24+v)/22); vs=np.where(v<0,np.minimum(v+su,-.4),vs)
    g=cv2.remap(f,xx,(vs*s+my).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    m=((v>-up)&(v<lo)&(np.abs(u)<hw)).astype(np.float32); m=cv2.GaussianBlur(m,(0,0),1.1*s)[...,None]; d=np.clip((v+up)/(H0+1e-3),0,1)[...,None]
    ins=np.float32([20,18,34])*(1-d)+np.float32([34,34,74])*d*.8; th=np.clip((H0-6)/5,0,1)*np.exp(-((v+up-1.6)/1.7)**2)*np.clip(1-(u/(hw*.62))**2,0,1); ins=ins*(1-th[...,None]*.55)+np.float32([118,132,146])*th[...,None]*.55
    O.append(np.clip(g*(1-m)+ins*m,0,255).astype(np.uint8))
wr(R+'/vid/L12Ak.mp4',O)
L=[]
for i in range(8,72,2):
    px,py,s=P[i]; mx,my=int(px+98*s),int(py+60*s); L.append(cv2.resize(O[i][my-90:my+110,mx-110:mx+110],(330,300)))
cv2.imwrite('/tmp/mo.jpg',np.vstack([np.hstack(L[k:k+8]) for k in (0,8,16,24)]))
