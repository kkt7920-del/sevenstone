from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server'])
    for nm,vp,mob in(('m',{'width':844,'height':390},1),('d',{'width':1600,'height':900},0)):
        c=b.new_context(viewport=vp,device_scale_factor=3 if mob else 1.2,is_mobile=bool(mob),has_touch=bool(mob),user_agent='Mozilla/5.0 (Linux; Android 14; SM-S921N) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36' if mob else None); g=c.new_page()
        g.goto('http://127.0.0.1:8813/',wait_until='domcontentloaded'); g.wait_for_timeout(3000)
        g.evaluate("()=>{startGame('sword');Q.pname='규디';for(let i=0;i<8;i++)P.skills['0:'+i]=1;P.lvl=12;P.bars=P.bars||[[],[]];P.bars[0]=[0,1,2,3,4,5,6,7,8,9];P.atk[0]=[0,1,null,null];try{buildBar()}catch(e){}}"); 
        for _ in range(300):
            if g.evaluate("!LD.up&&!!LD.rel"): break
            g.wait_for_timeout(200)
        g.wait_for_timeout(1500)
        g.evaluate("()=>{travel('c1farm')}"); g.wait_for_timeout(9000)
        g.evaluate("()=>{P.invulT=0;P.sk_=0;window.__h=setInterval(()=>{P.hp=P.maxhp;P.mp=P.maxmp;P.target=null;for(const m of monsters)m.dmg=0},60);P.mp=P.maxmp;let b=null,d=1e9;for(const m of monsters){const q=Math.hypot(m.x-P.x,m.y-P.y);if(m.alive&&q<d&&q>1){d=q;b=m}}if(b){P.x=b.x+2.2;P.y=b.y+1.2;P.target=null}}"); g.wait_for_timeout(5500)
        g.evaluate("()=>{document.querySelectorAll('#toast,#chatTick').forEach(e=>e.style.visibility='hidden')}"); g.wait_for_timeout(300); g.evaluate("()=>{try{floaters.length=0}catch(e){}}"); g.screenshot(path=f'u_{nm}.png')
        if mob: g.click('#menuTog'); g.wait_for_timeout(600); g.screenshot(path='u_m2.png'); print(g.evaluate("[...document.querySelectorAll('#dock .menu button')].filter(e=>e.getBoundingClientRect().width>10).map(e=>e.innerText+JSON.stringify(e.getBoundingClientRect().toJSON(),['x','y','width','height'])).join(' ')"))
        print(nm,g.evaluate("""()=>{const o=[document.body.className];for(const e of document.querySelectorAll('#hud *, #hud')){const r=e.getBoundingClientRect();if(r.width<14||r.height<10||getComputedStyle(e).visibility==='hidden')continue;if(!(e.id||e.title||e.tagName==='BUTTON'))continue;o.push([e.tagName,e.id,e.className&&e.className.slice?e.className.slice(0,24):'',(e.title||e.getAttribute('aria-label')||'').slice(0,40),(e.innerText||'').replace(/\\n/g,' ').slice(0,26),[r.x,r.y,r.width,r.height].map(Math.round).join(',')].join('|'))}return o.join('\\n')}"""))
        c.close()
    b.close()
