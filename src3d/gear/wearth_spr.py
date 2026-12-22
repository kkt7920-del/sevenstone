import asyncio,base64,io
from playwright.async_api import async_playwright
from PIL import Image
V=['','tnN','tnR','tnE','tnL','tnM','tnS']
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']); pg=await b.new_page(); await pg.goto('http://127.0.0.1:8795/index.html',wait_until='domcontentloaded'); await pg.wait_for_selector('[data-pick]',state='attached'); await pg.wait_for_timeout(1000); T={}
    for z in range(3):
      for i,v in enumerate(V):
        u=await pg.evaluate("""async ([z,v])=>{ if(!window.__G){ window.__G=grGL(document.createElement('canvas')); __G.cv.width=__G.cv.height=700; window.__m=new Map(); } const G=__G,up=m=>{ const k=m.k; return __m.get(k)||(__m.set(k,G.up(m)),__m.get(k)); }; const w=['','','']; w[z]=v; const q=await grParts('spr','','','',w.join(',')); const D=Object.assign({},q.D,{ranges:q.D.ranges.map((r,i)=>i===z?r:[0,0]),quiv:null}); if(!v) ; const P=Object.assign({},q,{D,O:null}); G.g.clear(16640); grRig(G,up,P)('idle',[{f:0,yaw:.45,x:0,y:0,w:700,h:700,px:640,ax:350,ay:660}]); return G.cv.toDataURL(); }""",[z,v])
        im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA'); bb=im.getbbox(); im=im.crop(bb); s=max(im.size)+16; o=Image.new('RGBA',(s,s)); o.alpha_composite(im,((s-im.width)//2,(s-im.height)//2)); o.resize((96,96),Image.LANCZOS).save(f'/home/claude/gear3d/out/th/tn{z}_{i}.png')
    for L in 'NRELMSB':
        u=await pg.evaluate("""async v=>{ const G=__G,up=m=>{ const k=m.k; return __m.get(k)||(__m.set(k,G.up(m)),__m.get(k)); }; const q=await grParts('spr',v,'','',''); const P=Object.assign({},q,{D:Object.assign({},q.D,{ranges:q.D.ranges.map((r,i)=>i===3?r:[0,0]),quiv:null}),O:null}); G.g.clear(16640); grRig(G,up,P)('idle',[{f:0,yaw:.45,x:0,y:0,w:700,h:700,px:900,ax:350,ay:900}]); return G.cv.toDataURL(); }""",'ct'+L)
        im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA'); im=im.crop(im.getbbox()); import numpy as np, cv2; q=np.array(im); h=q.shape[0]; f=q[...,:3].astype(int); bad=((f[...,2]>f[...,0]+4)|((f[...,0]>70)&(f[...,0]>f[...,1]*2.1))); bad[:int(h*.67)]=False; q[...,3][cv2.dilate(bad.astype(np.uint8),np.ones((5,5),np.uint8))>0]=0; n_,lb,st,_=cv2.connectedComponentsWithStats((q[...,3]>40).astype(np.uint8)); q[...,3][lb!=1+st[1:,4].argmax()]=0; im=Image.fromarray(q); im=im.crop(im.getbbox()); s=max(im.size)+16; o=Image.new('RGBA',(s,s)); o.alpha_composite(im,((s-im.width)//2,(s-im.height)//2)); o.resize((96,96),Image.LANCZOS).save(f'/home/claude/gear3d/out/th/ct{L}.png')
    await b.close()
asyncio.run(main())
