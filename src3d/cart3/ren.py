import asyncio,base64,sys,io,json
from PIL import Image
from playwright.async_api import async_playwright
import math
# 앞=+x. 화면 방향: E=오른쪽, S=화면 아래(보는 쪽)
Y={'E':0,'SE':-math.pi/4,'S':-math.pi/2,'NE':math.pi/4,'N':math.pi/2}
async def main(mode):
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--no-proxy-server','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':900,'height':700}); pg.on('pageerror',lambda e:print(e)); pg.on('console',lambda m:print(m.text) if m.type=='error' else None)
    await pg.goto('http://127.0.0.1:8931/cart3/cart.html'); await pg.wait_for_function('window.READY===1',timeout=60000)
    out={}
    for d in Y:
      ims=[]
      for k in range(1 if mode=="pv" else 6):
        u=await pg.evaluate(f"shot({Y[d]},{k/6},{PX},700,520,350,340)"); ims.append(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA'))
      out[d]=ims
    await b.close(); return out
PX=110
if __name__=='__main__':
  o=asyncio.run(main('pv')); W=Image.new('RGBA',(2100,1040),(120,104,84,255))
  for i,d in enumerate(o): im=o[d][0]; W.paste(im,(i%3*700,i//3*520),im)
  W.convert('RGB').save('/tmp/cartpv.jpg',quality=88)
