import json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server']); c=b.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,device_scale_factor=2); g=c.new_page(); g.set_default_timeout(0); g.on('pageerror',lambda e:print('E',str(e)[:300])); g.on('response',lambda r:print(r.status,r.url[-60:]) if 'wind1' in r.url or 'thunder1' in r.url else None)
    g.goto('http://127.0.0.1:8813/',wait_until='domcontentloaded'); g.wait_for_timeout(2500); g.evaluate("s=>{startGame('tamer',s);P.invulT=1e9}",json.load(open('sv.json')))
    for _ in range(300):
        if g.evaluate("!LD.up&&!!LD.rel"): break
        g.wait_for_timeout(300)
    g.wait_for_timeout(5000); g.evaluate("()=>{const u=update;update=function(){const r=u.apply(this,arguments);const A=allies.filter(a=>a.perm);A.forEach((a,i)=>{a.x=P.x-1.9+i*1.25+.4;a.y=P.y+1.9-i*1.25+.4});return r}}"); g.wait_for_timeout(700); g.screenshot(path='/tmp/spt1.png',clip={'x':222,'y':60,'width':400,'height':250})
    g.evaluate("()=>{const u=update;update=function(){const r=u.apply(this,arguments);allies.forEach((a,i)=>{a.sdx=-1;a.sdy=.5;a.actT=.17});return r}}"); g.wait_for_timeout(500); g.screenshot(path='/tmp/spt2.png',clip={'x':222,'y':60,'width':400,'height':250}); b.close()
