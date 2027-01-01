from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server']); c=b.new_context(viewport={'width':412,'height':740},is_mobile=True,has_touch=True,device_scale_factor=2.6); g=c.new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e)[:200])); g.goto('http://127.0.0.1:8813/',wait_until='domcontentloaded'); g.wait_for_timeout(2500)
    g.evaluate("()=>{LD_OWN.tamer=null;ldPump=()=>{};startGame('tamer');P.lvl=5;P.skills['0:0']=3}")   # 뒤에서 받는 일이 아예 멈춘 최악의 경우
    for _ in range(300):
        if g.evaluate("!LD.up&&!!LD.rel"): break
        g.wait_for_timeout(200)
    g.evaluate("()=>{travel('c1farm')}"); g.wait_for_timeout(8000); q="()=>[AL_IM.steel.naturalWidth,AL_IM.ball.naturalWidth]"; g.evaluate("()=>{P.y-=7;P.x-=1;P.fdx=.8;P.fdy=-.6;P.invulT=1e9}"); g.wait_for_timeout(300); print('쓰기 전',g.evaluate(q)); g.evaluate("useSkill(0,true,{x:P.x+3,y:P.y-2})"); g.wait_for_timeout(500); print('0.5초 뒤',g.evaluate(q),E); g.screenshot(path='/tmp/st1.png')
    print('화질',g.evaluate("()=>{const r=[DPR];LD.wait.clear();A8_RUN=0;const o=P;for(let i=0;i<400;i++)perfTick(45);r.push(DPR);for(let i=0;i<400;i++)perfTick(45);r.push(DPR);for(let i=0;i<1500;i++)perfTick(16);r.push(DPR);return r}")); b.close()
