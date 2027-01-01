from playwright.sync_api import sync_playwright
CSS="""@media (min-height:521px){body.hud1:not(.mob) #dock.dwide .core{position:relative;gap:0!important;justify-content:flex-start!important;align-self:center}
body.hud1:not(.mob) #dock.dwide .core .modes{position:absolute;left:0;right:0;bottom:calc(100% + 2px);margin:0!important}
body.hud1:not(.mob) #dock.dwide .core .cmdbar{margin-top:0!important;margin-bottom:-1px!important}body.hud1:not(.mob) #dock.dwide .core .gem{margin-bottom:-4px}}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server']); g=b.new_page(viewport={'width':1280,'height':720},device_scale_factor=2); g.goto('http://127.0.0.1:8813/',wait_until='domcontentloaded'); g.wait_for_timeout(2500); g.evaluate("()=>{startGame('sword');P.xp=700}")
    for _ in range(200):
        if g.evaluate("!LD.up&&!!LD.rel"): break
        g.wait_for_timeout(200)
    g.wait_for_timeout(1500); cl={'x':240,'y':560,'width':800,'height':160}; g.screenshot(path='core0.png',clip=cl); g.add_style_tag(content=CSS); g.wait_for_timeout(500); g.screenshot(path='core1.png',clip=cl)
    print(g.evaluate("[getComputedStyle(document.querySelector('#dock .core')).display,...['.modes','.cmdbar','.gem','.bar.mp','.xprow'].map(q=>{const r=document.querySelector('#dock .core '+q).getBoundingClientRect();return q+Math.round(r.y)+'-'+Math.round(r.bottom)})]")); b.close()
from PIL import Image
a=Image.open('core0.png');c=Image.open('core1.png'); W=Image.new('RGB',(a.width,a.height*2+10)); W.paste(a,(0,0)); W.paste(c,(0,a.height+10)); W.save('core.png')
