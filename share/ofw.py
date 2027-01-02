# 숲 사이를 걸으며 프레임 시간(중간·95%·최대), 나무 뒤에 섰을 때 비침 그림
import json,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    for OFF in (0,1):
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server']); c=b.new_context(viewport={'width':1024,'height':768}); g=c.new_page(); g.on('pageerror',lambda e:print('E',str(e)[:300])); g.on('console',lambda m:print('C',m.text[:200]) if m.text.startswith('of') else None); g.set_default_timeout(0)
        g.goto('http://127.0.0.1:8813/',wait_until='domcontentloaded'); g.wait_for_timeout(2500)
        g.evaluate("s=>{startGame('tamer',s);window.perfTick=()=>{};P.invulT=1e9}",json.load(open('sv.json')))
        for _ in range(300):
            if g.evaluate("!LD.up&&!!LD.rel"): break
            g.wait_for_timeout(300)
        if OFF: g.evaluate("OF.on=0;0")
        g.evaluate("z=>travel(z)",'c1saw'); g.wait_for_timeout(9000)
        r=g.evaluate("""()=>new Promise(z=>{const F=frameStep,a=[];for(const m of monsters)m.alive=false;monsters.length=0;let t0=performance.now(),l=t0;const gc=cv.getContext('2d');const X=P.x,Y=P.y;let k=0;frameStep=function(){const s=performance.now();P.x=Math.max(20,X-(s-t0)/1000*5);P.y=Y;const r=F.apply(this,arguments);gc.getImageData(0,0,1,1);a.push(performance.now()-s);if(s-t0>15000){frameStep=F;a.sort((x,y)=>x-y);const q=p=>Math.round(a[Math.min(a.length-1,Math.floor(a.length*p))]*10)/10;z([a.length,q(.5),q(.95),q(.99),q(1)])}return r}})""")
        print('끔' if OFF else '켬','걷기 프레임 수/중간/95/99/최대',r,flush=True)
        if not OFF:
            print(g.evaluate("""()=>{let n=0;for(const r of OF.runs)for(const e of r.m){if(!e.hw)continue;const o=e.o;for(const[q,w]of[[1,1],[2,1],[1,2],[2,2],[3,2]])if(canStand(o.x-q+.5,o.y-w+.5)){P.x=o.x-q+.5;P.y=o.y-w+.5;P.path=P.moveTo=null;return [P.x,P.y]}}}""")); g.wait_for_timeout(4000); print('비침',g.evaluate("OF.vis.filter(r=>r.ac.length).length")); g.screenshot(path='/tmp/of_fade.png')
        b.close()
