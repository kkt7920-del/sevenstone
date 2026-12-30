import asyncio,base64,io,json,math
from PIL import Image
from playwright.async_api import async_playwright
Y={'E':0,'SE':-math.pi/4,'S':-math.pi/2,'NE':math.pi/4,'N':math.pi/2}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--no-proxy-server','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':900,'height':700}); pg.on('pageerror',lambda e:print(e))
    await pg.goto('http://127.0.0.1:8931/cart3/cartf.html'); await pg.wait_for_function('window.READY===1',timeout=60000); M={}
    for d in Y:
      await pg.evaluate("m=>layer(m)",'both' if d in 'SN' else 'near'); u=await pg.evaluate(f"shot({Y[d]},0,110,700,520,350,340)"); im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA')
      x0,y0,x1,y1=im.getbbox(); x0-=2;y0-=2;x1+=2;y1+=2; c=im.crop((x0,y0,x1,y1)); f=io.BytesIO(); c.save(f,'WEBP',quality=88,method=6); M[d]=[350-x0,340-y0,c.width,c.height,'data:image/webp;base64,'+base64.b64encode(f.getvalue()).decode()]; print(d,c.size,len(f.getvalue()))
    json.dump(M,open('/home/claude/cart3/cartf.json','w'),separators=(',',':')); await b.close()
asyncio.run(main())
