from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server']); c=b.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True); g=c.new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e)[:300]))
    g.add_init_script("Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false})")
    def up():
        g.goto('http://127.0.0.1:8813/',wait_until='domcontentloaded'); g.wait_for_timeout(2500)
    def ready():
        for _ in range(300):
            if g.evaluate("started&&!LD.up&&!!LD.rel"): break
            g.wait_for_timeout(200)
        g.wait_for_timeout(2000)
    S="()=>[TU.on,TU.mini,TU.s&&(TU.s.id||TU.s.t),TU.el&&TU.el.innerText.replace(/\\n+/g,' | ').slice(0,120),Q.tut]"
    up(); g.evaluate("()=>{FL.seen=true;FL.askedNick=true;startGame('lance');Q.pname='규';flMainShow(false)}"); ready(); print('새 캐릭터',g.evaluate(S)); g.evaluate("()=>{TU.i=6;tuEnter();persist()}"); print(g.evaluate(S))
    up(); g.evaluate("()=>{FL.askedNick=true;flMainShow(false);startGame(null,SAVES.lance)}"); ready(); print('껐다 켬',g.evaluate(S)); g.evaluate("tuStop(1);Q.tutR=1;persist()"); g.wait_for_timeout(1500); print('그만둔 뒤',g.evaluate(S))
    g.evaluate("P.points=3"); g.wait_for_timeout(1500); print('레벨업',g.evaluate(S)); g.screenshot(path='t4a.png'); g.evaluate("$('btnStats').click()"); g.wait_for_timeout(700); g.screenshot(path='t4b.png'); r=g.evaluate("TU.ra"); g.touchscreen.tap(r['x']+r['w']/2,r['y']+r['h']/2); g.wait_for_timeout(2200); print('올림',g.evaluate(S),g.evaluate("[P.points,Q.tutM]")); g.evaluate("rsxClose()")
    g.evaluate("()=>{const i=makeItem('head',1,1,P.cls);i.req=1;P.bag.push(i)}"); g.wait_for_timeout(1600); print('장비',g.evaluate(S)); g.evaluate("$('btnBag').click()"); g.wait_for_timeout(900); r=g.evaluate("TU.ra"); g.touchscreen.tap(r['x']+r['w']/2,r['y']+r['h']/2); g.wait_for_timeout(150); g.touchscreen.tap(r['x']+r['w']/2,r['y']+r['h']/2); g.wait_for_timeout(500); print('입음',g.evaluate("P.gear.head&&P.gear.head.name")); g.wait_for_timeout(2000); g.evaluate("rsxClose()")
    g.evaluate("delete Q.tut;delete Q.tutR;persist()"); up(); g.evaluate("()=>{FL.askedNick=true;flMainShow(false);startGame(null,SAVES.lance)}"); ready(); print('예전 캐릭터',g.evaluate(S)); g.evaluate("openSettings()"); g.wait_for_timeout(300); g.evaluate("$('stTut').click()"); g.wait_for_timeout(700); print('다시 하기',g.evaluate(S)); print('오류',E); b.close()
