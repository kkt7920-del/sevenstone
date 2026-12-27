import cv2,numpy as np
D='/home/claude/ch3o/'; K=1344/900; H,W=768,1344; y,x=np.mgrid[0:H,0:W].astype(np.float32)
rd=lambda p:cv2.imread(D+p); poly=lambda pts:cv2.fillPoly(np.zeros((H,W),np.uint8),[np.int32(np.float32(pts)*K)],1)
def ell(cx,cy,a,b,r=0): m=np.zeros((H,W),np.float32); cv2.ellipse(m,(int(cx*K),int(cy*K)),(int(a*K),int(b*K)),r,0,360,1,-1,cv2.LINE_AA); return m
def comp(a,b,m,s): m=cv2.GaussianBlur(m.astype(np.float32),(0,0),s)[...,None]; return a*(1-m)+b*m
def glass(a,p,m,k=1.0,bright=1.06,rimk=1.0,det_k=.42,own=.10,dark=0):   # a 원그림, p 빈 배경, m 몸 → 투명한 몸이 든 그림
    a=a.astype(np.float32); p=p.astype(np.float32); g=cv2.cvtColor(np.clip(a,0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY).astype(np.float32); ms=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.6)
    hh=cv2.GaussianBlur(np.minimum(cv2.distanceTransform(m,cv2.DIST_L2,5),55)/55,(0,0),9)+cv2.GaussianBlur(g,(0,0),9)/255*.5
    gx,gy=cv2.Sobel(hh,cv2.CV_32F,1,0,ksize=5)/48,cv2.Sobel(hh,cv2.CV_32F,0,1,ksize=5)/48; ref=cv2.remap(p,x-gx*330,y-gy*330,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    det=g-cv2.GaussianBlur(g,(0,0),8); d=cv2.distanceTransform(cv2.copyMakeBorder(m,0,0,0,0,cv2.BORDER_CONSTANT),cv2.DIST_L2,5); rim=cv2.GaussianBlur((np.exp(-d/4.)*m).astype(np.float32),(0,0),1.); r2=(np.exp(-d/24.)*m).astype(np.float32)
    body=ref*bright+a*own*k+np.clip(det,-34,60)[...,None]*np.float32([1.25,1.1,.95])*det_k*k+(rim*80*k*rimk+r2*17*k*rimk)[...,None]*np.float32([1.15,1.0,.82])-dark*(r2*1.0)[...,None]
    return p*(1-ms[...,None])+body*ms[...,None]
M=lambda k:(cv2.imread(f'{D}fx/m_{k}.png',0)>127).astype(np.uint8)
def dil(m,n): return cv2.dilate(m,np.ones((n,n),np.uint8))
def s11():
    a=rd('img2/11A.webp').astype(np.float32); o=rd('img/11a.webp').astype(np.float32); m=M('11A')
    # 예전 그림의 모래에서 발자국만 지운다
    fp=poly([(395,215),(470,215),(480,300),(510,514),(350,514),(370,300)]); sm=cv2.GaussianBlur(o,(0,0),26); o=comp(o,sm+ (a-cv2.GaussianBlur(a,(0,0),6))*0 +np.random.default_rng(2).normal(0,5,(H,W,1)),fp,9)
    area=dil(np.maximum(m,poly([(266,170),(300,165),(300,440),(280,440),(266,300)])),13); p=comp(a,o,area,3.5)
    bread=np.clip(ell(505,262,17,16)-0,0,1); bm=((a[...,2]>150)&(a[...,2]-a[...,0]>45)).astype(np.float32)*bread; bm=cv2.GaussianBlur(cv2.morphologyEx(bm,cv2.MORPH_CLOSE,np.ones((5,5))),(0,0),1)[...,None]
    f=glass(a,p,m,1.0,bright=.74,own=.42,det_k=.34); return f*(1-bm)+a*bm
def s12():
    a=rd('img2/12B.webp').astype(np.float32); m=M('12B'); area=dil(np.maximum(m,poly([(28,175),(120,175),(60,300),(40,440),(28,440)])),17); p=a.copy()
    r=np.array([ (np.where(area[i]>0)[0][-1] if area[i].any() else 0) for i in range(H)]); l=np.array([ (np.where(area[i]>0)[0][0] if area[i].any() else 0) for i in range(H)])
    hz=int(250*K); bg=np.zeros_like(a); bl=cv2.GaussianBlur(a,(0,0),7)
    for i in range(H):   # 하늘·모래: 왼쪽 끝과 오른쪽 경계 색을 부드럽게 잇는다
        c0=bl[i,2:26].mean(0); c1=bl[i,min(W-1,max(r[i],600 if i<hz else r[i])+12)] if i>=hz else a[i,560:640].mean(0) if i<150 else a[max(0,i-120),560:640].mean(0); t=np.clip(np.arange(W)/max(300,r[i]),0,1)[:,None]; bg[i]=c0*(1-t)+c1*t
    bg=cv2.GaussianBlur(bg,(0,0),5)
    rip=a-cv2.GaussianBlur(a,(0,0),9); rp=np.zeros_like(a); src=rip[hz+60:,640:1010]; n=src.shape[1]; q=np.mod(np.arange(W),2*n); q=np.where(q<n,q,2*n-1-q); rp[hz+60:]=src[:,q]; bg=bg+rp*np.clip((y-hz-60)/50,0,1)[...,None]+np.random.default_rng(3).normal(0,1.5,(H,W,1))
    line=(hz-8+10*np.sin(x/170)); s=np.clip((y-line)/5,0,1)[...,None]   # 모래 언덕 능선
    sky=cv2.GaussianBlur(bg,(1,0) if 0 else (0,0),14); sand=bg.copy(); top=bg[hz+70:hz+90].mean((0),keepdims=True); 
    fill=np.clip((hz+80-y)/70,0,1)[...,None]; sand=sand*(1-fill)+top*fill; skyc=bg[int(hz*.75)-10:int(hz*.75)].mean(0,keepdims=True); f2=np.clip((y-hz*.7)/40,0,1)[...,None]; sk=bg*(1-f2)+skyc*f2; bg=sk*(1-s)+sand*s
    p=comp(a,bg,area,4); cv2.imwrite('/tmp/p12.jpg',p); return glass(a,p,m,1.0,bright=.70,rimk=.7,det_k=.62,own=.34,dark=14)
def s13():
    a=rd('img2/13B.webp').astype(np.float32); o=rd('img/13a.webp').astype(np.float32); m=M('13B'); br=ell(441,238,13,17,20); eo=ell(int(972-1300+1300)*0+1,1,1,1)
    fb=ell((972-652-648)/640*900 if 0 else (972-1300-0)/640*900 if 0 else 455,285,28,22); o=comp(o,cv2.inpaint(o.astype(np.uint8),(fb>0).astype(np.uint8),5,cv2.INPAINT_TELEA).astype(np.float32),fb,2); mb=ell(451,155,20,13); o=comp(o,cv2.inpaint(o.astype(np.uint8),(mb>0).astype(np.uint8),5,cv2.INPAINT_TELEA).astype(np.float32),mb,1.5)
    p=comp(a,o,dil(m,9),3); hd=ell(459,150,44,66); p=comp(p,cv2.GaussianBlur(p,(0,0),22),hd*m,7); f=glass(a,p,m,1.0,bright=.62,own=.62,det_k=.30,rimk=.9); bm=((a[...,2]>120)&(a[...,2]-a[...,0]>55)).astype(np.float32)*ell(462,184,16,17); bm=cv2.GaussianBlur(cv2.morphologyEx(bm,cv2.MORPH_CLOSE,np.ones((7,7))),(0,0),1)[...,None]; return f*(1-bm)+a*bm
def s8():
    a=rd('img2/8A.webp').astype(np.float32); o=rd('img/8a.webp').astype(np.float32); m=M('8A'); B=cv2.ellipse(np.zeros((H,W),np.uint8),(int(431*K),int(339*K)),(int(48*K),int(20*K)),2,0,360,1,-1)
    hole=np.maximum((ell(340,292,44,46)>0),(ell(428,335,55,34,20)>0)).astype(np.uint8); o=comp(o,cv2.inpaint(o.astype(np.uint8),hole,5,cv2.INPAINT_TELEA).astype(np.float32),hole,3)
    area=dil(np.maximum(np.maximum(m,B),poly([(345,300),(462,300),(480,330),(478,366),(440,372),(380,376),(345,360)])),9); area[:,int(484*K):]=0; p=comp(a,o,area,3); h2=area.copy(); h2[:,:int(392*K)]=0; h2[:int(280*K)]=0; q=cv2.inpaint(np.clip(p,0,255).astype(np.uint8),h2,9,cv2.INPAINT_TELEA).astype(np.float32); p=comp(p,q,h2,2)
    z=.86; cx,cy=452*K,478*K; T=np.float32([[z,0,cx*(1-z)],[0,z,cy*(1-z)]]); wa=lambda i,f=cv2.INTER_LINEAR:cv2.warpAffine(i,T,(W,H),flags=f,borderMode=cv2.BORDER_REPLICATE)
    a2=wa(a,cv2.INTER_CUBIC); m2=(wa(m*255)>127).astype(np.uint8); yel=((a[...,2]-a[...,0]>28)&(a[...,2]>75)).astype(np.uint8)*B; yel=cv2.morphologyEx(yel,cv2.MORPH_CLOSE,np.ones((13,13),np.uint8)); b2=cv2.GaussianBlur(wa(yel.astype(np.float32)),(0,0),1.1)[...,None]
    f=glass(a2,p,m2,1.0,bright=.78,own=.36,det_k=.36); return f*(1-b2)+a2*b2
def s7():
    a=rd('img2/7A.webp').astype(np.float32); o=rd('img/7a.webp').astype(np.float32); m=M('7A'); h=((ell(338,317,42,30)>0)|(poly([(255,410),(480,410),(480,514),(200,514),(200,470)])>0)).astype(np.uint8)
    o=comp(o,cv2.inpaint(o.astype(np.uint8),(ell(338,317,42,30)>0).astype(np.uint8),5,cv2.INPAINT_TELEA).astype(np.float32),ell(338,317,42,30),3); sm=cv2.GaussianBlur(o,(0,0),16)+(a-cv2.GaussianBlur(a,(0,0),16))*0; o=comp(o,sm+np.random.default_rng(2).normal(0,3,(H,W,1)),poly([(262,414),(470,414),(500,514),(180,514),(190,475)]),6)
    halo=dil(m,45); halo[int(500*K):]=0; p=comp(a,o,halo,6); cv2.imwrite('/tmp/p7.jpg',p); mm=cv2.erode(m,np.ones((3,3),np.uint8)); f=glass(a,p,mm,1.0,bright=.74,own=.40,det_k=.25,rimk=.75)
    bm=((a[...,2]>110)&(a[...,2]-a[...,0]>45)).astype(np.float32)*ell(336,218,36,38); bm=cv2.GaussianBlur(cv2.morphologyEx(bm,cv2.MORPH_CLOSE,np.ones((9,9))),(0,0),1.1)[...,None]; return f*(1-bm)+a*bm
def s9():
    a=rd('img2/9tA.webp').astype(np.float32); m=M('9tA'); area=dil(m,41); xs=np.arange(W); p=a.copy(); L=int(255*K); R=int(560*K); n=R-L; t=np.clip((xs[L:R]-L)/n,0,1)[None,:,None]
    lf=a[:,L-n:L][:,::-1] if L>=n else a[:,np.abs(np.arange(L-1,L-1-n,-1))]; rf=a[:,R:R+n][:,::-1]; t=t**4; p[:,L:R]=lf*(1-t)+rf*t; p=comp(a,p,area,6); cv2.imwrite('/tmp/p9.jpg',p)
    mm=cv2.erode(m,np.ones((3,3),np.uint8)); f=glass(a,p,mm,1.0,bright=.80,own=.30,det_k=.30,rimk=.8); rb=np.clip((a[...,2]-np.maximum(a[...,0],a[...,1])-25)/50,0,1)*ell(508,202,40,34); rb=cv2.GaussianBlur(rb,(0,0),1.5)[...,None]; return f*(1-rb)+a*rb
if __name__=='__main__':
    R=[]
    for k,fn in (('11',s11),('12',s12),('13',s13),('8',s8),('7',s7),('9t',s9)): f=np.clip(fn(),0,255).astype(np.uint8); cv2.imwrite(f'{D}img2/{k}G.png',f); R.append(cv2.resize(f,(960,549),interpolation=cv2.INTER_AREA))
    cv2.imwrite('/tmp/g4.jpg',np.vstack([np.hstack(R[i:i+2]) for i in (0,2,4)]),[1,92])
