# 현자의 돌: 볼록한 결정을 빛줄기로 따라가며(굴절·속 반사) 그린 루비 → al_gem(12장 회전) · al_shell(몸을 감싸는 결정) · al_rshard(부서진 조각 8)
import numpy as np, cv2; from PIL import Image
nz=lambda v:v/np.linalg.norm(v,axis=-1,keepdims=True)
def planes(kind,rs):
    N=[];D=[]
    if kind=='gem':
        for i in range(8): a=i*np.pi/4+.2; N+=[[np.cos(a),0,np.sin(a)],[np.cos(a+.39)*.80,.60,np.sin(a+.39)*.80],[np.cos(a)*.74,-.67,np.sin(a)*.74]]; D+=[.62,.80,.78]
        for i in range(4): a=i*np.pi/2+.5; N+=[[np.cos(a)*.45,.89,np.sin(a)*.45],[np.cos(a)*.38,-.92,np.sin(a)*.38]]; D+=[.93,.95]
        N.append([0.05,1,0]);D.append(.98)
    elif kind=='shell':
        for i in range(6): a=i*np.pi/3+.3+rs.uniform(-.08,.08); N.append([np.cos(a),rs.uniform(-.05,.05),np.sin(a)]);D.append(rs.uniform(.50,.58)); N.append([np.cos(a+.3)*.76,.65,np.sin(a+.3)*.76]);D.append(rs.uniform(.92,1.08))
        N.append([.12,.98,.1]);D.append(1.22);N.append([0,-1,0]);D.append(.98)
    else:
        for i in range(5): a=i*1.2566+rs.uniform(-.3,.3); N.append([np.cos(a),rs.uniform(-.15,.15),np.sin(a)]);D.append(rs.uniform(.17,.27)); 
        for i in range(3): a=i*2.09+rs.uniform(-.4,.4); N.append([np.cos(a)*.90,.42,np.sin(a)*.90]);D.append(rs.uniform(.34,.44)); N.append([np.cos(a+1)*.92,-.38,np.sin(a+1)*.92]);D.append(rs.uniform(.30,.40))
    return nz(np.array(N,float)),np.array(D,float)
def env(d):
    y=d[...,1]; k=.10+.75*np.clip((y+.1)/1.1,0,1)**1.4; s=lambda v,p,g:g*np.clip((d@nz(np.array(v,float))),0,1)[...]**p
    e=k+s([-.6,.7,.45],26,5.5)+s([-.6,.7,.45],5,.9)+s([.75,.35,.5],40,3.2)+s([.1,-.5,.85],14,.8)+s([-.2,.2,-1],10,1.3)+.8*(np.abs(np.sin(np.arctan2(d[...,2],d[...,0])*5))>.86)*np.clip(1-np.abs(y-.15)*3,0,1); return e
def refr(d,n,eta):
    c=-(d*n).sum(-1,keepdims=True); k=1-eta**2*(1-c*c); t=eta*d+(eta*c-np.sqrt(np.clip(k,0,None)))*n; return t,k[...,0]<0
def render(kind,W,H,sc,yaw,rs,ab,cy=0,pitch=.35,ss=3,tilt=0):
    N,D=planes(kind,rs); c,s=np.cos(yaw),np.sin(yaw); R=np.array([[c,0,s],[0,1,0],[-s,0,c]]); ct,st=np.cos(tilt),np.sin(tilt); R=np.array([[ct,-st,0],[st,ct,0],[0,0,1]])@R; N=N@R.T
    w,h=W*ss,H*ss; py,px=np.mgrid[0:h,0:w]; x=(px+.5-w/2)/(sc*ss); y=(h/2-py-.5)/(sc*ss)+cy; cp,sp=np.cos(pitch),np.sin(pitch); f=np.array([0,-sp,-cp]); up=np.array([0,cp,-sp]); O=x[...,None]*np.array([1.,0,0])+y[...,None]*up-f*6; dr=np.broadcast_to(f,O.shape)
    def enter(o,d):
        dn=d@N.T; on=D-o@N.T; t=on/np.where(np.abs(dn)<1e-9,1e-9,dn); t0=np.where(dn<0,t,-1e9); t1=np.where(dn>0,t,1e9); return t0.max(-1),t0.argmax(-1),t1.min(-1),t1.argmin(-1)
    a,ia,b,ib=enter(O,dr); hit=a<b; n=N[ia]; p=O+dr*a[...,None]; cs=np.clip(-(dr*n).sum(-1),0,1); F=.06+.94*(1-cs)**5; rf=dr+2*cs[...,None]*n; col=np.clip(env(rf)-.55,0,None)*F*1.5; col=np.stack([col,col*.86,col*.86],-1)
    d,_=refr(dr,n,1/1.76); T=np.ones(hit.shape); L=np.zeros(hit.shape); acc=np.zeros(hit.shape+(3,)); o=p+d*1e-4
    for k in range(6):
        _,_,t1,i1=enter(o,d); t1=np.clip(t1,0,6); L=L+t1; o2=o+d*t1[...,None]; n1=N[i1]; ex,tir=refr(d,-n1,1.76); cc=np.clip((d*n1).sum(-1),0,1); Fr=np.where(tir,1.,.06+.94*(1-cc)**5); e=env(nz(ex+1e-9))*(1-Fr)*T; acc+=e[...,None]*np.exp(-np.outer(L.ravel(),ab).reshape(L.shape+(3,))); T=T*Fr; d=d-2*(d*n1).sum(-1,keepdims=True)*n1; o=o2+d*1e-4
    col=col+acc*1.35+hit[...,None]*np.array([.115,.006,.012])*np.clip(L,0,1.6)[...,None]; ed=np.zeros(hit.shape); 
    for q in ((0,1),(1,0)): ed=np.maximum(ed,((ia!=np.roll(ia,1,q))&hit&np.roll(hit,1,q)).astype(float))
    ed=cv2.GaussianBlur(cv2.dilate(ed,np.ones((2,2))),(0,0),.8); return col,hit.astype(float),ed,L
def out(col,al,W,H,ss=3):
    c=np.clip(col/(1+col*.22),0,1)**(1/1.9); im=np.dstack([c*al[...,None],al]).astype(np.float32); im=cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA); im[...,:3]/=np.maximum(im[...,3:],1e-4); return (np.clip(im,0,1)*255).astype(np.uint8)
AB=np.array([.10,2.6,2.0]); rs=lambda:np.random.RandomState(3); G=[]
for i in range(12): c,h,e,_=render('gem',180,230,92,i/12*np.pi/2*1.0,rs(),AB,pitch=.30); c=c+e[...,None]*np.array([1.,.35,.35])*.9; G.append(out(c,h,180,230))
Image.fromarray(np.hstack(G)).save('/home/claude/alch/fx/al_gem.webp',quality=94,method=6)
c,h,e,L=render('shell',260,420,176,.35,np.random.RandomState(8),np.array([.04,1.9,1.35]),cy=.14,pitch=.35); lum=c.max(-1); al=h*np.clip(.26+.26*np.clip(L/1.4,0,1)+.60*np.clip(lum-.7,0,1),0,.92); al=np.maximum(al,e*.95); c=c*1.15+e[...,None]*np.array([1.6,.9,.8]); SH=out(c,al,260,420); Image.fromarray(SH).save('/home/claude/alch/fx/al_shell.webp',quality=94,method=6)
S=[]
for i in range(8): c,h,e,_=render('sh',110,150,68,i*.9,np.random.RandomState(20+i),AB*.9,pitch=.2,tilt=0); c=c+e[...,None]*np.array([1.,.4,.4])*.9; S.append(out(c,h,110,150))
Image.fromarray(np.hstack(S)).save('/home/claude/alch/fx/al_rshard.webp',quality=94,method=6)
B=Image.new('RGBA',(1500,700),(110,80,56,255)); [B.alpha_composite(Image.fromarray(G[i]),(j*185,5)) for j,i in enumerate((0,2,4,6,8,10))]; B.alpha_composite(Image.fromarray(SH),(1200,20)); [B.alpha_composite(Image.fromarray(S[i]),(i*140,300)) for i in range(8)]; B.convert('RGB').save('/tmp/fa.jpg',quality=92)
