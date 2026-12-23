# 스피릿: 여러 방향·동작·베레모를 게임 안에서 그대로 그려 본다
import json, asyncio, io, sys
from playwright.async_api import async_playwright
from PIL import Image
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']); pg=await b.new_page(viewport={'width':600,'height':600}); E=pg.evaluate; er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:160])); await pg.goto('http://127.0.0.1:8795/index.html',wait_until='domcontentloaded'); await pg.wait_for_selector('[data-pick]',state='attached')
    r=await E("""async(ROWS)=>{ const S=300, rows=ROWS; const cv=document.createElement('canvas'); cv.width=S*12; cv.height=S*5; const c=cv.getContext('2d'); c.fillStyle='#8a7a66'; c.fillRect(0,0,cv.width,cv.height); const out=[];
      for(const [j,[cl,h,w,L,wp,of]] of rows.entries()){ if(rows[j][6]){ GR_SL[cl]=rows[j][6]; for(const k of Object.keys(GRX.d)) if(/^s[lo]_/.test(k)) delete GRX.d[k]; } const p=await grParts(cl,h,wp,of||'',w), G=grGL(); G.cv.width=G.cv.height=S; const d=grRig(G,G.up,p); for(const [i,[a,f,y]] of L.entries()){ const k=p.D.clip[a]?a:'idle'; if(k!==a) out.push(a); G.g.clear(G.g.COLOR_BUFFER_BIT|G.g.DEPTH_BUFFER_BIT); window.__G=G; d(k,[{f,yaw:y,x:0,y:0,w:S,h:S,px:PX,ax:S/2,ay:S*AY}]); { const lx=G.g.getExtension('WEBGL_lose_context'); } c.drawImage(G.cv,((j%6)*2+i)*S,Math.floor(j/6)*S);} } return [cv.toDataURL('image/jpeg',.93),out,0]; }""".replace("PX",sys.argv[2]).replace("AY",sys.argv[3]),json.loads(open(sys.argv[1]).read()))
    import base64; Image.open(io.BytesIO(base64.b64decode(r[0].split(',')[1]))).save('/tmp/tiers.jpg',quality=93); print(r[1],r[2],er); await b.close()
asyncio.run(main())
