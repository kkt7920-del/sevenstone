import sys; from lib import *; from PIL import ImageDraw
S=700
def view(k,src,hw=.075,top=.09,cx=None):
    g=G(f'../{k}.glb'); V=g.at('POSITION').astype(float); N=g.at('NORMAL').astype(float); UV=g.at('TEXCOORD_0').astype(float); F=g.acc(g.pr['indices']).reshape(-1,3); T=np.asarray(g.tex())
    y1=V[:,1].max(); h=y1-V[:,1].min(); hd=V[V[:,1]>y1-h*.14]; cx=(hd[:,0].min()+hd[:,0].max())/2 if cx is None else cx; cy=y1-h*top; w=h*hw
    P=np.stack([(V[:,0]-cx)/w*S/2+S/2,(cy-V[:,1])/w*S/2+S/2],1); c=P[F]; keep=((c.min(1)<S)&(c.max(1)>0)).all(1); Fk=F[keep]; idx,bc,_=raster(P,V[:,2],Fk,S,S)
    m=idx>=0; f=Fk[idx[m]]; uv=(UV[f]*bc[m][...,None]).sum(1); n=(N[f]*bc[m][...,None]).sum(1); n/=np.linalg.norm(n,axis=1,keepdims=True)
    A=np.full((S,S,3),120,np.uint8); H,W=T.shape[:2]; A[m]=T[np.clip((uv[:,1]*H).astype(int),0,H-1),np.clip((uv[:,0]*W).astype(int),0,W-1)]
    C=np.full((S,S,3),40,np.uint8); l=np.array([-.5,.5,.7]); l/=np.linalg.norm(l); C[m]=(np.clip(n@l,0,1)*215+40)[:,None]
    im=Image.open(f'../{src}_front.webp').convert('RGBA'); bg=Image.new('RGBA',im.size,(120,120,120,255)); bg.alpha_composite(im); a=bg.convert('RGB'); Q=np.asarray(a).astype(int); mm=abs(Q-Q[2,2]).sum(2)>40; ys=np.where(mm.sum(1)>2)[0]; ih=ys.max()-ys.min(); hy=ys.min(); hb=mm[hy:hy+int(ih*.14)]; xs=np.where(hb.any(0))[0]; ix=(xs.min()+xs.max())/2; iw=ih*hw; iy=hy+ih*top
    B=a.transform((S,S),Image.AFFINE,(2*iw/S,0,ix-iw,0,2*iw/S,iy-iw),Image.BICUBIC)
    meta=dict(cx=cx,cy=cy,w=w,ix=ix,iy=iy,iw=iw); return B,Image.fromarray(A),Image.fromarray(C),meta
if __name__=='__main__':
    M={}
    for k,s,hw,top in [('mech0','mech',.055,.115),('magen0','mage',.045,.125),('tamern0','tamer',.05,.085),('elemn0','elem',.05,.085)]:
        r=view(k,s,hw,top); M[k]=r[3]; W=Image.new('RGB',(S*3,S)); d=ImageDraw.Draw(W)
        for i in range(3): W.paste(r[i],(i*S,0))
        for i in range(3):
            for j in range(0,S,50): c=(255,255,0) if j%100==0 else (90,90,0); d.line([(i*S+j,0),(i*S+j,S)],c); d.line([(i*S,j),(i*S+S,j)],c); j%100==0 and (d.text((i*S+j+2,2),str(j),(255,255,255)),d.text((i*S+2,j+2),str(j),(255,255,255)))
        W.save(f'/tmp/look_{k}.jpg',quality=90)
    json.dump(M,open('meta.json','w'))
