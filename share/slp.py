# 정령 새 움직임 켬/끔 프레임 시간 비교
import json
from playwright.sync_api import sync_playwright
M="(n)=>new Promise(z=>{let k=0,t=performance.now();const f=()=>{if(++k>n)z(+((performance.now()-t)/n).toFixed(1));else requestAnimationFrame(f)};f()})"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server','--disable-frame-rate-limit','--disable-gpu-vsync']); c=b.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,device_scale_factor=2); g=c.new_page(); g.set_default_timeout(0); g.on('pageerror',lambda e:print('E',str(e)[:300]))
    g.goto('http://127.0.0.1:8813/',wait_until='domcontentloaded'); g.wait_for_timeout(2500); g.evaluate("s=>{startGame('tamer',s);P.invulT=1e9;window.perfTick=()=>{};spiritStage=()=>4;SPI_MAX=4}",json.load(open('sv.json')))
    for _ in range(300):
        if g.evaluate("!LD.up&&!!LD.rel"): break
        g.wait_for_timeout(300)
    g.evaluate("()=>{for(const a of allies)a8Want('ally_'+a.kind+'4_')}"); g.wait_for_timeout(9000); r={0:[],1:[]}
    for i in range(10):
        o=(i+1)%2; g.evaluate("o=>{SLV.on=o}",o); g.wait_for_timeout(300); r[o].append(g.evaluate(M,80))
    print('끔',sorted(r[0]),'켬',sorted(r[1])); print(g.evaluate("()=>{let s=0;const f=slMove;const t=performance.now();for(let i=0;i<4000;i++)for(const a of allies)if(slOk(a))slMove(a,.0001);return (performance.now()-t)/4000}"),'ms/프레임 움직임 계산')
    b.close()
