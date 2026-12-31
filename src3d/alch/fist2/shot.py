import asyncio,sys,http.server,threading,functools
from playwright.async_api import async_playwright
H=functools.partial(http.server.SimpleHTTPRequestHandler,directory='/dev/shm/hand'); H.log_message=lambda *a:None
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),H); threading.Thread(target=S.serve_forever,daemon=True).start()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']); g=await b.new_page(viewport={'width':1920,'height':1600} if 'n=' in sys.argv[1] else {'width':1500,'height':520}); g.on('pageerror',lambda e:print(e)); await g.goto(f'http://127.0.0.1:{S.server_port}/{sys.argv[1]}'); await g.wait_for_function("document.title==='ok'",timeout=80000); await g.screenshot(path='/dev/shm/hand/raw.png',omit_background=True); await b.close()
asyncio.run(main())
