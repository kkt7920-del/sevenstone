import sys,time
from playwright.sync_api import sync_playwright
nm=sys.argv[1]; CLS=sys.argv[2] if len(sys.argv)>2 else 'sword'
vp,mob={'l':({'width':844,'height':390},1),'d':({'width':1280,'height':720},0),'p':({'width':390,'height':844},1)}[nm]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server']); c=b.new_context(viewport=vp,is_mobile=bool(mob),has_touch=bool(mob)); g=c.new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e)[:300])); g.on('console',lambda m:E.append(m.text[:200]) if m.type in('error','warning') and 'Failed to load' not in m.text and 'GL' not in m.text and 'AudioContext' not in m.text else None)
    g.add_init_script("Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false})"); g.goto('http://127.0.0.1:8813/',wait_until='domcontentloaded'); g.wait_for_timeout(2500)
    g.evaluate(f"()=>{{FL.seen=true;FL.naming=true;FL.askedNick=true;startGame('{CLS}');Q.pname='규디';flMainShow(false)}}")
    T0=time.time(); last=None; n=0; stuck=0; shot={}
    st="()=>({on:TU.on,id:TU.s&&(TU.s.id||TU.s.t),done:!!TU.done,a:TU.ra,b:TU.rb,hide:!TU.el||TU.el.hidden,card:TU.el&&(r=>[r.x,r.y,r.width,r.height].map(Math.round))(TU.el.getBoundingClientRect()),txt:TU.el&&TU.el.innerText.replace(/\\n+/g,' | ').slice(0,170)})"
    while time.time()-T0<230:
        s=g.evaluate(st)
        if s['hide'] or not s['on']:
            if last=='end': break
            g.wait_for_timeout(300); continue
        if s['id']!=last:
            last=s['id']; stuck=0; g.wait_for_timeout(500); g.screenshot(path=f'tu_{nm}_{n:02d}_{last}.png'); n+=1; s=g.evaluate(st); print(round(time.time()-T0),last,s['card'],s['txt'])
        if s['done'] or s['id']!=last: g.wait_for_timeout(150); continue
        stuck+=1
        if stuck>(45 if last in('quest','talk') else 14): print('막힘',last,s, g.evaluate("[$('dialog').hidden,$('rsx').hidden,P.x,P.y,QAUTO.on,$('dlgTitle').textContent]")); g.screenshot(path=f'tu_{nm}_stuck.png'); break
        if last in('hi','end','aslS'): g.click('#tuCard .go'); g.wait_for_timeout(300); continue
        if last=='run':
            if mob: g.mouse.move(vp['width']*.5,vp['height']*.35); g.mouse.down(); [ (g.mouse.move(vp['width']*(.4+.02*i),vp['height']*.62),g.wait_for_timeout(200)) for i in range(9)]; g.mouse.up()
            else: g.keyboard.down('KeyS'); g.wait_for_timeout(1300); g.keyboard.up('KeyS'); g.keyboard.down('KeyA'); g.wait_for_timeout(700); g.keyboard.up('KeyA')
            continue
        a=s['a']
        if not a: g.wait_for_timeout(700); continue
        x,y=a['x']+a['w']/2,a['y']+a['h']/2
        if last in('skput','aslA','aslB') and s['b']:
            q=s['b']; g.mouse.move(x,y); g.mouse.down(); g.mouse.move((x+q['x'])/2,(y+q['y'])/2); g.mouse.move(q['x']+q['w']/2,q['y']+q['h']/2); g.wait_for_timeout(80); g.screenshot(path=f'tu_{nm}_drag.png'); g.mouse.up()
        elif last=='aim': g.mouse.move(x,y); g.mouse.down(); g.mouse.move(x+20,y-50); g.mouse.move(x+30,y-90); g.wait_for_timeout(120); g.mouse.up()
        elif last=='roll' and a.get('world'): g.mouse.click(x,y); g.wait_for_timeout(90); g.mouse.click(x,y)
        elif last=='bag' and g.evaluate("!$('rsx').hidden"): (g.touchscreen.tap(x,y),g.wait_for_timeout(160),g.touchscreen.tap(x,y)) if mob else g.mouse.dblclick(x,y)
        else: g.mouse.click(x,y)
        g.wait_for_timeout(600)
    print('끝',g.evaluate("[TU.on,Q.tut,Q.tutR,P.gold,P.gear.belt&&P.gear.belt.name,P.pots.hp,Q.sq,monsters.filter(m=>m.tut).length,curBar()]")); print('오류',E[:6]); b.close()
