# 회색 바탕 그림판 → 칸마다 투명 배경 그림. cut(path, cols, rows) → [[RGBA 정사각 그림]]
import numpy as np
from PIL import Image
from scipy import ndimage as nd
def matte(im):
    a=np.asarray(im.convert('RGB')).astype(np.float32); H,W=a.shape[:2]; yy,xx=np.mgrid[0:H,0:W]; X=np.stack([np.ones(H*W),xx.ravel()/W,yy.ravel()/H,(xx.ravel()/W)**2,(yy.ravel()/H)**2,(xx*yy).ravel()/W/H],1).astype(np.float32)
    m=np.zeros((H,W),bool); m[:14]=m[-14:]=1; m[:,:14]=m[:,-14:]=1
    med=np.median(a[m],0); ok=np.abs(a-med).max(2)<16
    for _ in range(4):
        i=np.flatnonzero(ok.ravel())[::7]; C=np.linalg.lstsq(X[i],a.reshape(-1,3)[i],rcond=None)[0]; bg=(X@C).reshape(H,W,3); d=np.abs(a-bg).max(2); ok=nd.uniform_filter((d<7).astype(np.float32),5)>.9
    c=d<7.5; c=nd.binary_opening(c,iterations=1); lab,n=nd.label(c); sz=nd.sum(c,lab,range(1,n+1)); sd=nd.mean(d,lab,range(1,n+1)); dd=nd.binary_erosion(c,iterations=2); core=nd.sum(dd,lab,range(1,n+1))
    big=np.zeros(n+1,bool); border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    for k in range(1,n+1): big[k]= k in border or (sz[k-1]>110 and core[k-1]>.42*sz[k-1] and sd[k-1]<3.2)
    B=big[lab]; B=nd.binary_dilation(B,iterations=1)&(d<14)|B
    # 가장자리: 바탕에서 얼마나 멀어졌는지로 부드럽게
    F=~B; F=nd.binary_opening(F,iterations=1); edge=F&nd.binary_dilation(B,iterations=2); al=F.astype(np.float32); al[edge]=np.clip((d[edge]-4)/22,.0,1); al=np.where(F&~edge,1,al)
    al=np.maximum(al,0); rgb=a.copy(); e=(al>0.02)&(al<.98); A=al[...,None]; un=(a-bg*(1-A))/np.maximum(A,.25); rgb[e]=np.clip(un,0,255)[e]
    return rgb,al
def cut(path,cols,rows,size=288,pad=.03):
    im=Image.open(path) if isinstance(path,str) else path; rgb,al=matte(im); H,W=al.shape; lab,n=nd.label(nd.binary_dilation(al>.3,iterations=2)); own=np.zeros(n+1,int)-1; cw,ch=W/cols,H/rows
    ob=nd.find_objects(lab); ar=nd.sum(al>.3,lab,range(1,n+1)); com=nd.center_of_mass(al>.3,lab,range(1,n+1))
    spl=np.zeros_like(lab)-1
    for k in range(n):
        if ar[k]<40: continue
        sy,sx=ob[k]; hh,ww=sy.stop-sy.start,sx.stop-sx.start
        if hh>1.35*ch or ww>1.35*cw:   # 두 물건이 붙었으면 칸 가운데서 가까운 쪽으로 나눈다
            yy,xx=np.where(lab==k+1); spl[yy,xx]=np.minimum(rows-1,(yy/ch).astype(int))*cols+np.minimum(cols-1,(xx/cw).astype(int)); continue
        own[k+1]=min(rows-1,int(com[k][0]/ch))*cols+min(cols-1,int(com[k][1]/cw))
    O=own[lab]; O[spl>=0]=spl[spl>=0]; out=[]
    for r in range(rows):
        L=[]
        for c in range(cols):
            m=(O==r*cols+c); A=al*m; ys,xs=np.where(A>.1)
            if len(ys)<200: L.append(None); continue
            y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; q=np.dstack([rgb,A*255])[y0:y1,x0:x1].clip(0,255).astype('uint8'); g=Image.fromarray(q,'RGBA'); k=int(max(g.size)*(1+2*pad)); o=Image.new('RGBA',(k,k),(0,0,0,0)); o.paste(g,((k-g.width)//2,(k-g.height)//2)); L.append(o)
        out.append(L)
    return out
def rs(o,s):   # 알파를 곱해 줄인다 (가장자리 때 방지)
    a=np.asarray(o).astype(np.float32); a[...,:3]*=a[...,3:]/255; ch=[np.asarray(Image.fromarray(a[...,i]).resize((s,s),Image.LANCZOS)) for i in range(4)]; al=np.clip(ch[3],0,255); q=np.stack([np.where(al>1,c*255/np.maximum(al,1),0) for c in ch[:3]]+[al],2); return Image.fromarray(q.clip(0,255).astype('uint8'),'RGBA')
def bag(cells,cols,s=128,rar=None):   # 가방 칸처럼 얹어 보기
    n=len(cells); rows=-(-n//cols); G=8; P=Image.new('RGB',(cols*(s+G)+G,rows*(s+G)+G),(20,15,10)); yy,xx=np.mgrid[0:s,0:s]; r=np.clip(np.hypot(xx/s-.5,yy/s-.42)/.62,0,1)[...,None]; bg=(np.array([141,116,82])*(1-r)+np.array([51,38,26])*r).astype('uint8')
    for i,c in enumerate(cells):
        b=Image.fromarray(bg).convert('RGBA'); 
        if c: b.alpha_composite(rs(c,s))
        b=b.convert('RGB'); q=Image.new('RGB',(s+4,s+4),(rar or [(150,150,150)])[i%len(rar or [0])]); q.paste(b,(2,2)); P.paste(q,(G+i%cols*(s+G)-2,G+i//cols*(s+G)-2))
    return P
