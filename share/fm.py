import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server'])
    for nm,vp,mob in(('p',{'width':390,'height':844},1),('l',{'width':844,'height':390},1),('d',{'width':1280,'height':720},0)):
        c=b.new_context(viewport=vp,is_mobile=bool(mob),has_touch=bool(mob)); g=c.new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e)[:150])); g.add_init_script("Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false})")
        g.goto('http://127.0.0.1:8813/',wait_until='domcontentloaded'); g.wait_for_timeout(5500); g.screenshot(path=f'f_{nm}0.png')
        if nm=='d': print(g.evaluate("JSON.stringify(Object.entries(CLASSES).map(([k,c])=>[k,c.name,c.forms.map(f=>f.name+':'+(f.desc||'')),c.desc]))")[:3000])
        if g.query_selector('#flAbout'):
            g.click('#flAbout'); g.wait_for_timeout(500); g.screenshot(path=f'f_{nm}1.png'); print(nm,g.evaluate("()=>{const b=document.querySelector('#flInfo .bd');return [b.scrollHeight,b.clientHeight,b.scrollWidth,b.clientWidth]}")); g.evaluate("document.querySelector('#flInfo .bd').scrollTop=99999"); g.wait_for_timeout(200); g.screenshot(path=f'f_{nm}2.png'); g.go_back() if nm=='p' else g.keyboard.press('Escape') if nm=='d' else g.click('#flInfoX'); g.wait_for_timeout(300); print('닫힘',g.evaluate("[!document.getElementById('flInfo'),!document.getElementById('flMain').hidden]"),g.url)
            g.click('#flAbout'); g.wait_for_timeout(300); g.click('#flInfoGo'); g.wait_for_timeout(1500); print('플레이',g.evaluate("[!document.getElementById('flInfo'),!!document.getElementById('ivWrap'),document.getElementById('flMain').hidden]"),E[:3])
        c.close()
    b.close()
