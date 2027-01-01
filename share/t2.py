from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server'])
    for nm,vp,mob in(('p',{'width':390,'height':844},1),('l',{'width':844,'height':390},1),('d',{'width':1280,'height':720},0)):
        c=b.new_context(viewport=vp,is_mobile=bool(mob),has_touch=bool(mob)); g=c.new_page(); g.add_init_script("Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false})")
        g.goto('http://127.0.0.1:8813/',wait_until='domcontentloaded'); g.wait_for_timeout(2500); g.evaluate("abOpen(1)"); g.wait_for_timeout(900)
        h=g.evaluate("document.querySelector('#flInfo .bd').scrollHeight")
        g.add_style_tag(content='#flInfo{position:absolute!important;height:auto!important;inset:0 0 auto 0!important}#flInfo .bx{height:auto!important}body,html{height:auto!important;overflow:visible!important}')
        for t in (1,2,3):
            g.click(f'#flInfo [data-t="{t}"]'); g.wait_for_timeout(700); g.evaluate("document.querySelectorAll('#flInfo img').forEach(i=>i.loading='eager')"); g.wait_for_timeout(500); g.locator('#flInfo .bx').screenshot(path=f't_{nm}{t}.png')
        c.close()
    b.close()
