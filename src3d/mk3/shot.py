import asyncio,sys,base64
from playwright.async_api import async_playwright
async def main(js,out):
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']); g=await b.new_page(); g.on('pageerror',lambda e:print('E',str(e)[:300])); g.on('console',lambda m:print('C',m.text[:300]) if m.type=='error' else None)
        await g.goto('http://127.0.0.1:8931/mk3/t.html')
        try: await g.wait_for_function('window.ok&&ok()',timeout=20000)
        except Exception as e: print(await g.evaluate('MK3.err'))
        d=await g.evaluate(js); open(out,'wb').write(base64.b64decode(d.split(',')[1])); await b.close()
asyncio.run(main(open(sys.argv[1]).read() if sys.argv[1].endswith('.js') else sys.argv[1],sys.argv[2]))
