# 불새 세 장(날개 위·가운데·아래): 깃 한 장 한 장을 그려 불길 결로 일그러뜨린다
import numpy as np, cv2
src=open('sdf.py').read().split('def cell')[0]; exec(src)
def down(o,s=2):
    a=o[...,3:]/255; o[...,:3]*=a; q=cv2.resize(o,(o.shape[1]//s,o.shape[0]//s),interpolation=cv2.INTER_AREA); al=np.maximum(q[...,3:],1)/255; q[...,:3]=np.clip(q[...,:3]/al,0,255); return Image.fromarray(q.astype(np.uint8))
S=4; W,H=300,300; D='/home/claude/gear3d/out/sdf2/'
def feather(lay,a,b,bend,w,c0,c1,k=1.):   # a 뿌리 → b 끝, bend 휨
    a=np.array(a,float); b=np.array(b,float); n=np.array([-(b-a)[1],(b-a)[0]]); ts=np.linspace(0,1,26); C=[a+(b-a)*t+n*bend*np.sin(t*np.pi*.8) for t in ts]; T=np.gradient(np.array(C),axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); N=np.stack([-T[:,1],T[:,0]],1)
    for q,(m,cc) in enumerate([(1.,c0),(.72,tuple((np.array(c0)+np.array(c1))/2)),(.40,c1),(.10,(255,250,225))]):
        ww=w*m*np.sin(np.clip(ts*1.02+.05,0,1)**.62*np.pi)**.8; L=[C[i]+N[i]*ww[i] for i in range(26)]; R=[C[i]-N[i]*ww[i]*.8 for i in range(26)][::-1]; P=(np.array(L+R)*S).astype(np.int32); M=np.zeros(lay.shape[:2],np.uint8); cv2.fillPoly(M,[P],255,cv2.LINE_AA); al=(M/255.*k)[...,None]; lay[...,:3]=lay[...,:3]*(1-al)+np.array(cc)*al; lay[...,3:]=lay[...,3:]*(1-al)+255*al
R_=(150,26,8); O_=(240,96,18); Y_=(255,190,70)
for fi,ph in enumerate((1.,.25,-.75)):
    L=np.zeros((H*S,W*S,4),np.float32); cx,cy=172,158
    def wing(sh,sgn,sc,c0,c1):
        up=ph; bx,by=cx+sh,cy-4; el=np.array([bx-14,by-34*up*sc-6]); tip=np.array([bx-46,by-96*up*sc-4*(1-abs(up))])
        for i in range(12):   # 칼깃
            t=i/11; r=np.array([bx,by])*(1-t)**2+2*el*t*(1-t)+tip*t*t; an=np.pi*(.985-.26*t*up) if up>0 else np.pi*(1.0+.24*t*abs(up)); ln=(44+40*np.sin(t*2.2))*sc; e=r+np.array([np.cos(an),-np.sin(an)])*ln; feather(L,r,e,.07*np.sign(up+.01),6.2*sc,c0,c1)
        for i in range(10):   # 덮깃
            t=i/9; r=np.array([bx+4,by-2])*(1-t)**2+2*(el+[4,-2])*t*(1-t)+(tip+[5,-2])*t*t; an=np.pi*(.93-.22*t*up); e=r+np.array([np.cos(an),-np.sin(an)])*26*sc; feather(L,r,e,.05,5.2*sc,O_,Y_)
    wing(8,1,.82,(110,18,8),(200,60,14))
    for i in range(7): t=(i-3)/3; feather(L,(cx-26,cy+4),(cx-120-22*(1-abs(t)),cy+14+t*22+8*np.sin(i)),.10*t+.04,5.5,R_,O_ if i%2 else Y_)
    feather(L,(cx-44,cy+3),(cx+44,cy-5),-.05,15,(196,60,14),(250,160,50)); 
    for i in range(16): x=cx-30+rng.random()*58; y=cy-7+rng.random()*14; feather(L,(x,y),(x-13,y+2),.05,3.4,(224,86,18),(255,190,80))
    feather(L,(cx+26,cy-4),(cx+64,cy-19),-.12,9.5,(214,76,16),(255,196,84)); feather(L,(cx+48,cy-16),(cx+76,cy-20),.02,7.6,(236,110,26),(255,216,120))
    for i in range(3): feather(L,(cx+54,cy-22),(cx+30-i*6,cy-36+i*6),.18,2.6,O_,(255,230,140))
    P=np.array([[cx+72,cy-24],[cx+90,cy-17],[cx+73,cy-15]])*S; cv2.fillPoly(L,[P.astype(np.int32)],(255,226,150,255),cv2.LINE_AA); cv2.circle(L,(int((cx+66)*S),int((cy-21.5)*S)),int(1.9*S),(60,8,0,255),-1,cv2.LINE_AA)
    wing(0,1,1.,R_,O_)
    y,x=np.mgrid[0:H*S,0:W*S].astype(np.float32); q=np.stack([x/S/17,y/S/9,np.full_like(x,fi*5.+2)],-1); n1=(fbm(q,3)-.45).astype(np.float32); n2=(fbm(q+31,3)-.45).astype(np.float32); body=np.clip(1-((x/S-cx-40)/60)**2-((y/S-cy+14)/24)**2,0,1); k=11*S*(1-body**.4*.95); L=cv2.remap(L,(x+n1*k*1.6).astype(np.float32),(y+n2*k).astype(np.float32),cv2.INTER_LINEAR)
    f=fbm(np.stack([x/S/11,y/S/6,np.full_like(x,fi*3.)],-1),3)[...,None]; L[...,:3]=np.clip(L[...,:3]*(.62+.85*f),0,255); dist=np.clip((cx-10-x/S)/150,0,1)+np.clip(np.abs(y/S-cy)/170-.2,0,1); L[...,3]*=np.clip(1.25-dist*.9*(1.5*(1-f[...,0])+.35),0,1)
    down(L,S).save(D+f'pb{fi+1}.png')
