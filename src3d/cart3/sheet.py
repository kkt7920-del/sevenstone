import asyncio,json,ren
from PIL import Image
ren.PX=110
o=asyncio.run(ren.main('all')); M={}; tot=0
import os
os.makedirs('/home/claude/gun/game/srv/a8',exist_ok=True); os.makedirs('/home/claude/deploy3/a8',exist_ok=True)
for d,ims in o.items():
    bb=None
    for im in ims:
        b=im.getbbox(); bb=b if bb is None else (min(bb[0],b[0]),min(bb[1],b[1]),max(bb[2],b[2]),max(bb[3],b[3]))
    x0,y0,x1,y1=bb[0]-2,bb[1]-2,bb[2]+2,bb[3]+2; w,h=x1-x0,y1-y0; S=Image.new('RGBA',(w*3,h*2))
    for i,im in enumerate(ims): S.paste(im.crop((x0,y0,x1,y1)),(i%3*w,i//3*h))
    k=f'cartw_move_{d}'; f=f'/home/claude/gun/game/srv/a8/{k}.webp'; S.save(f,quality=88,method=6,alpha_quality=92); tot+=os.path.getsize(f); M[k]=dict(ax=350-x0,ay=340-y0,fw=w,fh=h,ms=90,n=6,cols=3,ds=.6667)
json.dump(M,open('man.json','w'),separators=(',',':')); print(tot,M)
W=Image.new('RGBA',(1500,560),(120,104,84,255))
for i,d in enumerate(o): W.paste(o[d][0],(i%3*480-60,i//3*270-40),o[d][0])
W.convert('RGB').save('/tmp/cartpv.jpg',quality=88)
