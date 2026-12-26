import asyncio, json, base64, sys
from playwright.async_api import async_playwright
async def main(js,out):
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']); pg=await b.new_page(); pg.on('pageerror',lambda e:print('E',str(e)[:300]))
    await pg.route('**/__jw_J.wasm',lambda r:r.fulfill(path='/home/claude/gear3d/out/g_jw_J.wasm',content_type='application/wasm')); await pg.goto('http://127.0.0.1:8795/index.html',wait_until='domcontentloaded'); await pg.wait_for_selector('[data-pick]',state='attached'); await pg.evaluate("()=>document.querySelector('[data-pick=sword]').click()"); await pg.wait_for_timeout(1500)
    await pg.add_script_tag(content=open('/tmp/atl.js').read()); await pg.add_script_tag(content="window.gkBaseP=window.gkBaseP") ; d=await pg.evaluate(open(js).read()); print(await pg.evaluate("CNT")); open(out,'wb').write(base64.b64decode(d.split(',')[1])); q=await pg.evaluate("A2"); open("/tmp/gv.png","wb").write(base64.b64decode(q.split(",")[1])); q=await pg.evaluate("A3"); open("/tmp/gz.png","wb").write(base64.b64decode(q.split(",")[1])); await b.close()
asyncio.run(main(sys.argv[1],sys.argv[2]))
