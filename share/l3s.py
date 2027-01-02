# 규디 님 저장과 같은 상태(3레벨 정령사)로 하울 마을·숲길에서 계산 시간 보기
import sys
from playwright.sync_api import sync_playwright
Z=sys.argv[1]; SAW=sys.argv[2] if len(sys.argv)>2 else ''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server']); c=b.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,device_scale_factor=1); g=c.new_page(); g.on('pageerror',lambda e:print('E',str(e)[:200])); g.set_default_timeout(0)
    g.goto('http://127.0.0.1:8813/',wait_until='domcontentloaded'); g.wait_for_timeout(2500)
    g.evaluate("s=>{startGame('tamer',s);window.perfTick=()=>{}}",__import__('json').load(open('sv.json')))
    for _ in range(300):
        if g.evaluate("!LD.up&&!!LD.rel"): break
        g.wait_for_timeout(300)
    if Z!='c1town': g.evaluate("z=>travel(z)",Z)
    g.wait_for_timeout(6000)
    g.evaluate("""()=>{window.__L=[];const F=frameStep;frameStep=function(){const a=performance.now();const r=F.apply(this,arguments);__L.push(performance.now()-a);return r};
     const near=()=>{let b=null,d=1e9;for(const m of monsters)if(m.alive){const q=Math.hypot(m.x-P.x,m.y-P.y);if(q<d){d=q;b=m}}return b};setInterval(()=>{P.hp=P.maxhp;P.mp=P.maxmp;const m=near();if(!m)return;P.target=m;for(const i of [1])useSkill(i)},250)}""")
    s=c.new_cdp_session(g); s.send('Profiler.enable'); s.send('Profiler.setSamplingInterval',{'interval':500})
    for k in range(6):
        g.evaluate("__L=[]"); s.send('Profiler.start'); g.wait_for_timeout(8000); r=s.send('Profiler.stop')['profile']; v=sorted(g.evaluate("__L")); n=len(v)
        print(k,'프레임',n,'중간',round(v[n//2],1),'95%',round(v[int(n*.95)],1),'최대',round(v[-1],1),g.evaluate("[allies.length,monsters.filter(m=>m.alive).length,drops.length,SPS.list.length,SPX.list.length,SKFX.length,parts.length,floaters.length,P.x|0,P.y|0]"),flush=True)
        N={q['id']:q for q in r['nodes']}; S={}
        for i,d in zip(r['samples'],r['timeDeltas']): f=N[i]['callFrame']; q=(f['functionName'] or '?')+':'+str(f['lineNumber']+1); S[q]=S.get(q,0)+d
        print('    ',[(q,round(d/1000)) for q,d in sorted(S.items(),key=lambda x:-x[1])[:9]],flush=True)
    g.screenshot(path='/tmp/l3.png'); b.close()
