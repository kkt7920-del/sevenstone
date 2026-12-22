import asyncio,base64,io
from playwright.async_api import async_playwright
from PIL import Image
V=['','osteel','osteel~dk','osteel~bl','osteel~am','osteel~gd','osteel~rd','osteel~gr']
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']); pg=await b.new_page(); await pg.goto('http://127.0.0.1:8795/index.html',wait_until='domcontentloaded'); await pg.wait_for_selector('[data-pick]',state='attached'); await pg.wait_for_timeout(1000); T={}
    for z in range(3):
      for i,v in enumerate(V):
        u=await pg.evaluate("""async ([z,v])=>{ if(!window.__G){ window.__G=grGL(document.createElement('canvas')); __G.cv.width=__G.cv.height=700; window.__m=new Map(); } const G=__G,up=m=>{ const k=m.k; return __m.get(k)||(__m.set(k,G.up(m)),__m.get(k)); }; const w=['','','']; w[z]=v; const q=await grParts('war','','','',w.join(',')); const D=Object.assign({},q.D,{ranges:q.D.ranges.map((r,i)=>i===z?r:[0,0])}); if(!v) ; const P=Object.assign({},q,{D}); G.g.clear(16640); grRig(G,up,P)('idle',[{f:0,yaw:.45,x:0,y:0,w:700,h:700,px:640,ax:350,ay:660}]); return G.cv.toDataURL(); }""",[z,v])
        im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA'); bb=im.getbbox(); im=im.crop(bb); s=max(im.size)+16; o=Image.new('RGBA',(s,s)); o.alpha_composite(im,((s-im.width)//2,(s-im.height)//2)); o.resize((96,96),Image.LANCZOS).save(f'/home/claude/gear3d/out/th/z{z}_{i}.png')
    for L,d in zip('LMS',('gd','rd','gr')):
        u=await pg.evaluate("""async v=>{ const G=__G,up=m=>{ const k=m.k; return __m.get(k)||(__m.set(k,G.up(m)),__m.get(k)); }; const q=await grParts('war',v,'','',''); const P=Object.assign({},q,{D:Object.assign({},q.D,{ranges:q.D.ranges.map(()=>[0,0])})}); G.g.clear(16640); grRig(G,up,P)('idle',[{f:0,yaw:.45,x:0,y:0,w:700,h:700,px:900,ax:350,ay:900}]); return G.cv.toDataURL(); }""",'steel~'+d)
        im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA'); im=im.crop(im.getbbox()); s=max(im.size)+16; o=Image.new('RGBA',(s,s)); o.alpha_composite(im,((s-im.width)//2,(s-im.height)//2)); o.resize((96,96),Image.LANCZOS).save(f'/home/claude/gear3d/out/th/helm{L}.png')
    await b.close()
asyncio.run(main())
