import sys; sys.path.insert(0,'/home/claude/gear3d/cls/face'); from pview import *; from lib import G
k=sys.argv[1]; g=G(f'/home/claude/gear3d/cls/head/{k}0.glb'); o=type('X',(),{})(); o.P=g.at('POSITION').astype(float); o.N=g.at('NORMAL').astype(float); o.UV=g.at('TEXCOORD_0').astype(float); o.F=g.acc(g.pr['indices']).reshape(-1,3).astype(int); o.T=np.asarray(g.tex()); S=1000
L,U,C=view(o,0,0,.52,S); im=Image.open(f'{k}_src.webp').convert('RGBA'); a=np.asarray(im)[...,3]; bg=Image.new('RGBA',im.size,(120,120,120,255)); bg.alpha_composite(im); A=np.asarray(bg.convert('RGB')).astype(int); m=abs(A-A[2,2]).sum(2)>40; ys=np.where(m.sum(1)>3)[0]; xs=np.where(m.sum(0)>3)[0]; print('src box',xs.min(),xs.max(),ys.min(),ys.max(),'mesh',o.P.min(0),o.P.max(0))
h=(ys.max()-ys.min())/(o.P[:,1].max()-o.P[:,1].min()); cx=(xs.min()+xs.max())/2; cy=ys.min()+o.P[:,1].max()*h; r=.52*h; s=bg.convert('RGB').transform((S,S),Image.AFFINE,(2*r/S,0,cx-r,0,2*r/S,cy-r),Image.BICUBIC); print('map',h,cx,cy)
W=Image.new('RGB',(2*S,S)); W.paste(s,(0,0)); W.paste(Image.fromarray(U),(S,0)); d=ImageDraw.Draw(W)
for i in range(2):
    for j in range(0,S,50): c=(255,255,0) if j%100==0 else (90,90,0); d.line([(i*S+j,0),(i*S+j,S)],c); d.line([(i*S,j),(i*S+S,j)],c); j%100==0 and (d.text((i*S+j+2,2),str(j),(255,255,255)),d.text((i*S+2,j+2),str(j),(255,255,255)))
W.crop((0,250,2000,950)).save('/tmp/hd1.jpg',quality=92)
