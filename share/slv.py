# 정령 움직임을 일정한 시간 간격으로 한 장씩 찍어 영상으로: python3 slv.py 이름 단계(1~4) 초 [쉬기|걷기|싸움|섞기] [지역]
import json,sys,os,shutil,subprocess
from playwright.sync_api import sync_playwright
NAME,ST,SEC,MODE=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]),sys.argv[4]; Z=sys.argv[5] if len(sys.argv)>5 else ''; FPS=25
D='/tmp/slv_'+NAME; shutil.rmtree(D,ignore_errors=True); os.makedirs(D)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server']); c=b.new_context(viewport={'width':760,'height':430},device_scale_factor=1.5); g=c.new_page(); g.set_default_timeout(0); g.on('pageerror',lambda e:print('E',str(e)[:400])); ER=[]; g.on('console',lambda m:(ER.append(1),len(ER)<3 and print('C',m.text[:300])) if m.type=='error' and 'load' not in m.text else None)
    g.add_init_script("(()=>{const R=requestAnimationFrame.bind(window);let q=[];window.__step=0;window.requestAnimationFrame=f=>{if(!window.__step)return R(f);q.push(f);return q.length};window.__go=()=>{const a=q;q=[];window.__T+=1000/25;for(const f of a)f(window.__T)};window.__hold=()=>{window.__T=performance.now();window.__step=1}})()")
    g.goto('http://127.0.0.1:8813/',wait_until='domcontentloaded'); g.wait_for_timeout(2500); g.evaluate("s=>{startGame('tamer',s);P.invulT=1e9;window.perfTick=()=>{}}",json.load(open('sv.json')))
    for _ in range(300):
        if g.evaluate("!LD.up&&!!LD.rel"): break
        g.wait_for_timeout(300)
    if Z: g.evaluate("z=>travel(z)",Z); g.wait_for_timeout(5000)
    if ST>1: g.evaluate("n=>{spiritStage=()=>n;SPI_MAX=4}",ST); g.evaluate("n=>{P.lvl=60;recalc&&recalc();for(const a of allies)if(a.perm&&a.st){a.st=n;a8Want('ally_'+a.kind+n+'_')}}",ST)
    g.wait_for_timeout(4000); g.evaluate("()=>{for(const a of allies)if(a.perm)a8Want('ally_'+a.kind+a.st+'_')}"); g.wait_for_timeout(2500)
    print(g.evaluate("[zoneId,allies.map(a=>[a.kind,a.st,a.perm,!!a.sv,a.sv&&a.sv.act]),Object.keys(A8).filter(k=>/ally_(fire|wind)/.test(k)).length]"))
    if MODE=='쉬기': g.evaluate("()=>{document.querySelectorAll('body *').forEach(e=>{})}")
    if Z=='': g.evaluate("()=>{P.x+=3.5;P.y+=3.5}")
    g.evaluate("()=>{window.__ox=-1.5;window.__oy=-3}")
    if MODE=='싸움': print('적',g.evaluate("()=>{let b=null,bd=1e9;for(const m of monsters)if(m.alive&&!m.boss){const n=monsters.filter(q=>q.alive&&dxy(q.x,q.y,m.x,m.y)<5).length,d=-n;if(d<bd){bd=d;b=m}}P.x=b.x+(window.__ox||3.2);P.y=b.y+(window.__oy||1);if(blockedAt&&0);for(const m of monsters)if(dxy(m.x,m.y,P.x,P.y)<7){m.maxhp*=6;m.hp=m.maxhp}return [b.kind||b.type,-bd]}".replace('if(blockedAt&&0);','')))
    g.evaluate("__hold()"); g.wait_for_timeout(200); n=int(SEC*FPS); w=760*1.5; log=[]
    for i in range(n):
        t=i/FPS
        if MODE in('걷기','섞기') and i%10==0:
            K=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp']; on=MODE=='걷기' or t<4.5
            for q in K: g.keyboard.up(q)
            if on:
                k=int(t/1.3)%4; g.keyboard.down(K[k])
                if int(t/.65)%2: g.keyboard.down(K[(k+1)%4])
        if ST>1 and i%10==0: g.evaluate("n=>{for(const a of allies)if(a.perm&&a.st)a.st=n}",ST)
        g.evaluate("__go()"); g.screenshot(path=f'{D}/{i:04d}.jpg',type='jpeg',quality=92,clip={'x':170,'y':55,'width':420,'height':300})
        if i%25==24: log.append(g.evaluate("JSON.stringify([+(SLV.war||0),SLV.foe&&SLV.foe.kind,+(time-SLV.cb).toFixed(2),SLV.ft,monsters.filter(m=>m.alive&&dxy(m.x,m.y,P.x,P.y)<4).length])+' '+allies.filter(a=>a.sv).map(a=>a.kind[0]+':'+a.sv.m+'/'+a.sv.act+(SLV.pair&&(SLV.pair.a===a||SLV.pair.b===a)?'*'+SLV.pair.k:'')+(a.actT<.35?'!':'')).join(' ')"))
    for i,l in enumerate(log): print(i+1,l)
    b.close()
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate',str(FPS),'-i',D+'/%04d.jpg','-c:v','libx264','-crf','17','-pix_fmt','yuv420p',f'/tmp/{NAME}.mp4'])
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'/tmp/{NAME}.mp4','-vf','fps=2.5,scale=420:-1,tile=5x5','-frames:v','1',f'/tmp/{NAME}.png'])
