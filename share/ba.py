from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server'])
    for nm,vp,mob in (('l',(844,390),1),('p',(390,844),1),('d',(1280,720),0)):
        c=b.new_context(viewport={'width':vp[0],'height':vp[1]},is_mobile=bool(mob),has_touch=bool(mob)); g=c.new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e)[:200])); g.goto('http://127.0.0.1:8813/',wait_until='domcontentloaded'); g.wait_for_timeout(2500)
        g.evaluate("()=>{startGame('mage');P.lvl=30;recalc();for(const i of[0,5,7,2])P.skills['0:'+i]=3;P.bars[0]=[0,5,7,2,null,null,null,null,null,null];buildBar()}")
        for _ in range(300):
            if g.evaluate("!LD.up&&!!LD.rel"): break
            g.wait_for_timeout(200)
        g.wait_for_timeout(1500); cd=c.new_cdp_session(g)
        C=lambda q:g.evaluate("q=>{const r=document.querySelector(q).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}",q)
        def T(t,x=0,y=0):
            if mob: cd.send('Input.dispatchTouchEvent',{'type':{'d':'touchStart','m':'touchMove','u':'touchEnd'}[t],'touchPoints':[] if t=='u' else [{'x':x,'y':y}]})
            elif t=='d': g.mouse.move(x,y); g.mouse.down()
            elif t=='m': g.mouse.move(x,y)
            else: g.mouse.up()
        def drag(a,z,pre,post,shot=None):
            A,Z=C(a),C(z); T('d',*A); g.wait_for_timeout(pre)
            for k in range(1,9): T('m',A[0]+(Z[0]-A[0])*k/8,A[1]+(Z[1]-A[1])*k/8); g.wait_for_timeout(16)
            g.wait_for_timeout(post); 
            if shot: g.screenshot(path=shot)
            T('u'); g.wait_for_timeout(250)
        S=lambda:g.evaluate("[JSON.stringify(atkSlots()),JSON.stringify(curBar().slice(0,6)),Math.round(P.mp),!!SKD,AIM.pid]")
        print(nm,'처음',S()); drag('#b1','#slotA',700,60,f'ba_{nm}.png'); print(' 길게→기본',S()); drag('#b2','#slotB',30,350); print(' 머물기→특수',S()); drag('#b3','#slotA',30,0); print(' 빨리 지나침(조준)',S()); drag('#slotB','#slotA2',30,0); print(' 특수→부 기본',S()); drag('#b3','canvas',700,60); print(' 길게→빈 곳',S()); drag('#b4','#slotA2',700,60); print(' 넷째 칸→부 기본(바꿔치기)',S()); drag('#slotA','#b5',60,30); print(' 기본→다섯째 칸(되돌리기)',S())
        g.evaluate("openSkills()"); g.wait_for_timeout(500); drag('#b4','#slotB2',30,30); print(' 스킬 창 열고→부 특수',S(),E); c.close()
    b.close()
