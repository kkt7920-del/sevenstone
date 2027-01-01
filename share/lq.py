import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server'])
    for CLS in sys.argv[1].split(','):
        c=b.new_context(viewport={'width':412,'height':740},is_mobile=True,has_touch=True); g=c.new_page(); cd=c.new_cdp_session(g); cd.send('Network.enable'); cd.send('Network.emulateNetworkConditions',{'offline':False,'latency':60,'downloadThroughput':20e6/8,'uploadThroughput':5e6/8}); g.goto('http://127.0.0.1:8813/',wait_until='domcontentloaded'); g.wait_for_timeout(4000)
        g.evaluate("(k)=>{window.__Q=[];const P0=LD.q.push;startGame(k);window.__all=[...LD.q]}",CLS); R=[]
        st="()=>{const A=__all.filter(e=>!e.spr&&!/^art\\/(tex|prop|wm|npc|main|bld|ui)/.test(e.p));return [(!LD.up&&!!LD.rel),A.length,A.filter(e=>e.st!==2).map(e=>e.p.replace(/^(art|anim|a8)\\//,'').replace(/\\.webp.*/,'')).join(' ').slice(0,700)]}"
        for k in range(300):
            if g.evaluate("!LD.up&&!!LD.rel"): break
            g.wait_for_timeout(200)
        for w in (0,5000,15000): g.wait_for_timeout(w); print(CLS,w,g.evaluate(st),flush=True)
        c.close()
