from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server'])
    for nm,vp,mob in(('p',{'width':390,'height':844},1),('l',{'width':844,'height':390},1),('d',{'width':1280,'height':720},0)):
        c=b.new_context(viewport=vp,is_mobile=bool(mob),has_touch=bool(mob)); g=c.new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e)[:150])); g.add_init_script("Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false})")
        g.goto('http://127.0.0.1:8813/',wait_until='domcontentloaded'); g.wait_for_timeout(3500)
        st="()=>[!!document.getElementById('flName'),!!document.getElementById('flMain')&&!document.getElementById('flMain').hidden,document.getElementById('intro').hidden,document.querySelector('#intro .intro').className,started,Object.keys(SAVES).length]"
        g.evaluate("()=>{flPlay();const k=document.getElementById('ivSkip');k&&k.click()}"); g.wait_for_timeout(700); print(nm,'고르는 화면',g.evaluate(st)); g.screenshot(path=f'n_{nm}0.png')
        pick=lambda k:(g.locator(f'#cards [data-pick="{k}"]').scroll_into_view_if_needed(),g.locator(f'#cards [data-pick="{k}"]').click())
        pick('sword'); g.wait_for_timeout(500); print('이름 창',g.evaluate(st)); g.screenshot(path=f'n_{nm}1.png')
        g.click('#flNmBack'); g.wait_for_timeout(500); print('단추로 뒤로',g.evaluate(st)); g.screenshot(path=f'n_{nm}2.png')
        pick('mage'); g.wait_for_timeout(400); print('다른 직업',g.inner_text('#flName p')); g.go_back() if nm=='p' else g.keyboard.press('Escape'); g.wait_for_timeout(500); print('기기 뒤로/Esc',g.evaluate(st),g.url)
        pick('mage'); g.wait_for_timeout(400); g.fill('#flNm','규디'); g.click('#flGo'); g.wait_for_timeout(2500); g.screenshot(path=f'n_{nm}3.png'); w=g.query_selector('#ivSkip'); w and w.click(); g.wait_for_timeout(2500); print('시작',g.evaluate("()=>[started,P&&P.cls,Q.pname,!!document.getElementById('flName')]"),g.url,'오류',E[:3]); c.close()
    b.close()
