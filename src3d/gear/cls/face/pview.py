from pk import *; from lib import raster
from PIL import ImageDraw
def head(b):
    a,n=b.r[3]; return b.F[a//3:(a+n)//3]
def shade(N,A):
    a=(A/255.)**2; l=np.array([-.55,.8,.62]); l/=np.linalg.norm(l); v=np.array([0,.5,.866]); h=l+v; h/=np.linalg.norm(h); d=np.clip(N@l,0,None)[:,None]; r=(1-np.clip(N@v,0,None))**3*np.clip(N[:,1]*.5+.6,0,None); s=np.clip(N@h,0,None)**26
    t=(N[:,1:2]*.5+.5); amb=np.array([.24,.2,.22])*(1-t)+np.array([.5,.48,.52])*t; c=a*(amb+np.array([1.75,1.6,1.56])*d)+np.array([1.,.9,.86])*(s[:,None]*.12+r[:,None]*.1*(.35+a)); c=np.minimum(np.sqrt(c/(1+c*.16)),1); c=c*.55+c*c*(3-2*c)*.45; return (c*255).astype(np.uint8)
def view(b,cx,cy,w,S=700,yaw=0,F=None,tex=None,nor=None,shape=False):
    F=b.F if F is None else F; T=b.T if tex is None else tex; N=b.N if nor is None else nor; P=b.P; ca,sa=np.cos(yaw),np.sin(yaw); R=np.array([[ca,0,sa],[0,1,0],[-sa,0,ca]]); P=P@R.T; Nr=N@R.T
    p=np.stack([(P[:,0]-cx)/w*S/2+S/2,(cy-P[:,1])/w*S/2+S/2],1); c=p[F]; k=((c.min(1)<S)&(c.max(1)>0)).all(1); G=F[k]; idx,bc,_=raster(p,P[:,2],G,S,S); m=idx>=0; f=G[idx[m]]; q=bc[m][...,None]; uv=(b.UV[f]*q).sum(1); n=(Nr[f]*q).sum(1); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
    H,W=T.shape[:2]; x=uv[:,0]*W-.5; y=uv[:,1]*H-.5; x0=np.clip(np.floor(x).astype(int),0,W-2); y0=np.clip(np.floor(y).astype(int),0,H-2); fx=np.clip(x-x0,0,1)[:,None]; fy=np.clip(y-y0,0,1)[:,None]; t=T.astype(np.float32); col=(t[y0,x0]*(1-fx)+t[y0,x0+1]*fx)*(1-fy)+(t[y0+1,x0]*(1-fx)+t[y0+1,x0+1]*fx)*fy
    L=np.full((S,S,3),(138,122,102),np.uint8); L[m]=shade(n,col); U=np.full((S,S,3),120,np.uint8); U[m]=col.astype(np.uint8); C=np.full((S,S,3),40,np.uint8); C[m]=shade(n,np.full((len(n),3),190.)); return L,U,C
if __name__=='__main__':
    W=Image.new('RGB',(3*640,3*640)); 
    for i,k in enumerate(['war','lan','arc','rog','fit','prs','iqb','rng','spr']):
        b=B(k); h=b.P[np.unique(head(b))]; y0,y1=h[:,1].min(),h[:,1].max(); f=h[(h[:,2]>0)&(h[:,1]<y0+.17)&(h[:,1]>y0+.06)]; cx=np.median(f[:,0]); L,_,_=view(b,cx,y0+.09,.085,640); W.paste(Image.fromarray(L),(i%3*640,i//3*640)); print(k,cx.round(3))
        ImageDraw.Draw(W).text((i%3*640+8,i//3*640+8),k,(255,255,0))
    W.save('/tmp/faces_now.jpg',quality=90)
