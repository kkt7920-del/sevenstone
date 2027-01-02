# 숲 그리기: 보이는 네모의 비율 · 같은 순간 그림 비교 · 시간
import sys,base64,io,json
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops,ImageStat
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server']); c=b.new_context(viewport={'width':1024,'height':768}); g=c.new_page(); g.on('pageerror',lambda e:print('E',str(e)[:300])); g.on('console',lambda m:print('C',m.text[:200]) if m.type in('error','warning') and ('of' in m.text[:4]) else None); g.set_default_timeout(0)
    g.goto('http://127.0.0.1:8813/',wait_until='domcontentloaded'); g.wait_for_timeout(2500)
    g.evaluate("s=>{startGame('tamer',s);window.perfTick=()=>{};P.invulT=1e9}",json.load(open('sv.json')))
    for _ in range(300):
        if g.evaluate("!LD.up&&!!LD.rel"): break
        g.wait_for_timeout(300)
    for Z in sys.argv[1].split(','):
        g.evaluate("z=>travel(z)",Z)
        g.wait_for_timeout(6000)
        for k in range(60):
            if g.evaluate("!LD.up&&!OF.miss"): break
            g.wait_for_timeout(300)
        print('==',Z,g.evaluate("[OF.ok,'묶음에 든 나무',(OF.mem||[]).length,'전체',statics.filter(ofEl).length,'장수',OF.runs.length,'한 장에 평균',Math.round(OF.runs.reduce((a,r)=>a+r.m.length,0)/Math.max(1,OF.runs.length)*10)/10,'보이는 장',OF.vis.length,'화소(백만)',Math.round(OF.px/1e5)/10]"),flush=True)
        for spot in range(int(sys.argv[2]) if len(sys.argv)>2 else 3):
            g.evaluate("(q)=>{for(let k=0;k<400;k++){const x=10+Math.random()*(N-20),y=10+Math.random()*(N-20);if(canStand(x,y)){P.x=x;P.y=y;break}}P.path=P.moveTo=null}",spot); g.wait_for_timeout(3500)
            u=g.evaluate("""()=>{const pn=performance.now.bind(performance),t=pn();performance.now=()=>t;window.__swayT=5;const R=Math.random;Math.random=()=>.5;const TP=CanvasRenderingContext2D.prototype,tf=TP.transform;TP.transform=()=>{};const F=()=>{const s=[camX,camY];render();camX=s[0];camY=s[1];return cv.toDataURL()},T=()=>{const q=[];for(let i=0;i<7;i++){const a=pn();render();cv.getContext('2d').getImageData(0,0,1,1);q.push(pn()-a)}return q.sort((a,b)=>a-b)[3]};for(let i=0;i<12;i++)render();const s=[camX,camY];const A=F();OF.on=0;const mem=OF.mem;for(const o of mem)o.ofb=0;const B=F(),tb=T();OF.on=1;for(const o of mem)o.ofb=1;camX=s[0];camY=s[1];const A2=F(),ta=T();delete performance.now;delete window.__swayT;TP.transform=tf;Math.random=R;return [A,B,A2,ta,tb,OF.vis.length,OF.vis.filter(r=>r.ac.length).length,OF.px/1e6]}""")
            a,z,a2=[Image.open(io.BytesIO(base64.b64decode(q.split(',')[1]))).convert('RGB') for q in u[:3]]
            d=ImageChops.difference(a,z).convert('L'); d0=ImageChops.difference(a,a2).convert('L'); h=d.histogram()
            print('  자리',spot,'새',round(u[3],1),'옛',round(u[4],1),'ms | 다른 점(>40)',sum(h[41:]),'최대',d.getextrema()[1],'평균',round(ImageStat.Stat(d).mean[0],3),'/ 같은 방식끼리',d0.getextrema()[1],'보이는 장',u[5],'비침',u[6],'화소',round(u[7],1),flush=True)
            a.save(f'/tmp/of_{Z}_{spot}_new.png'); z.save(f'/tmp/of_{Z}_{spot}_old.png'); d.point(lambda v:min(255,v*3)).save(f'/tmp/of_{Z}_{spot}_d.png')
    b.close()
