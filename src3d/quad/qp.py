import asyncio,sys,base64,io
from playwright.async_api import async_playwright
from PIL import Image
K=sys.argv[1].split(','); AC=sys.argv[2].split(','); DR=[int(x) for x in sys.argv[3].split(',')]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']); g=await b.new_page(); g.on('pageerror',lambda e:print('E',str(e)[:500]))
    await g.goto('http://127.0.0.1:8931/c7s3/m.html'); await g.wait_for_function('!!(window.READY&&window.beast)'); W,H=230,190; R=[]
    for k in K:
      await g.evaluate("()=>{window.POSE=null}"); await g.evaluate("k=>init('glb/'+k+'.glb',{})",k); await g.evaluate("k=>beast(k)",k)
      for a in AC:
        for d in DR:
          r=Image.new('RGB',(W*8,H),(104,108,102))
          for f in range(8):
            u=await g.evaluate("a=>shot(...a)",[a,f/8,d*3.14159265/180,150,W,H,150,{}]); im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA'); r.paste(im,(f*W,0),im)
          R.append(r)
    o=Image.new('RGB',(W*8,H*len(R))); [o.paste(r,(0,i*H)) for i,r in enumerate(R)]; o.save('/dev/shm/w3/qp.jpg',quality=88); await b.close()
asyncio.run(main())
