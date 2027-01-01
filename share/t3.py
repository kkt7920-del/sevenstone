from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server'])
    for nm,vp,mob in(('l',{'width':844,'height':390},1),('d',{'width':1280,'height':720},0)):
        c=b.new_context(viewport=vp,is_mobile=bool(mob),has_touch=bool(mob)); g=c.new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e)[:200]))
        g.goto('http://127.0.0.1:8813/',wait_until='domcontentloaded'); g.wait_for_timeout(2500); g.evaluate("()=>{startGame('sword');P.invulT=1e9}")
        for _ in range(250):
            if g.evaluate("!LD.up&&!!LD.rel"): break
            g.wait_for_timeout(200)
        g.wait_for_timeout(1200); g.evaluate("()=>{if(!$('dialog').hidden)dlgX()}")
        st=lambda: g.evaluate("[$('dialog').hidden,$('dlgTitle').textContent,DLG_CUR,$('dlgX').hidden,[...$('dlgActions').children].map(b=>b.textContent).join('/'),Q.stage,Q.sq&&Q.sq.i]")
        def show(tag,js,click=True):
            g.evaluate(js); g.wait_for_timeout(450); a=st(); r=g.evaluate("()=>{const r=$('dlgX').getBoundingClientRect(),s=document.querySelector('#dialog .sheet').getBoundingClientRect();return [r.x,r.y,r.width,r.height,s.x,s.y,s.right,s.bottom].map(Math.round)}"); g.screenshot(path=f'x_{nm}_{tag}.png'); 
            if a[0]: print(nm,tag,'다른 창',g.evaluate("[...document.querySelectorAll('#rsx button')].filter(b=>/✕|×|✖/.test(b.textContent)||/닫기/.test(b.title+b.getAttribute('aria-label'))).map(b=>b.id+b.className)")); g.evaluate('rsxClose()')
            elif click and not a[3]: g.click('#dlgX'); g.wait_for_timeout(350); print(nm,tag,a,r,'→',st()[0:2],st()[5:])
            else: print(nm,tag,a,'X 숨김' if a[3] else '')
            g.evaluate("closeDialog()")
        show('orna',"ornaTalk()"); show('orna2',"ornaTalk()")
        show('set',"openSettings()"); show('menu',"openSysMenu()"); show('skill',"openSkills()"); show('guide',"openGuide()"); show('bag',"$('btnBag').click()"); show('smith',"()=>{const k=Object.keys(TW.svc).find(k=>TW.svc[k].svc==='smith');twTalk({id:k})}"); show('travel',"openTravel()")
        show('choice',"()=>{DLG_MODE='npc';DLG_AUTO=2;showDialog('초록 보석','시험','<p>고르기</p>',[{label:'보석을 정화한다',fn:closeDialog},{label:'정화하지 않는다',fn:closeDialog}])}"); print('Esc',(g.evaluate("showDialog.name"),0)[1])
        g.evaluate("()=>{window.__n=0;c6Scene('메샤르','<p>1</p>',()=>{__n++;c6Scene('메샤르','<p>2</p>',()=>{__n++;c6Scene('메샤르','<p>3</p>',()=>{__n+=10})})})}"); g.click('#dlgX'); print('이어지는 이야기',g.evaluate("[__n,$('dialog').hidden]"))
        g.evaluate("()=>{DLG_MODE='npc';DLG_AUTO=2;showDialog('a','b','c',[{label:'가'},{label:'나'}])}"); g.keyboard.press('Escape'); print('고르기 창 Esc 뒤 닫힘?',g.evaluate("$('dialog').hidden")); print('오류',E[:4]); c.close()
    b.close()
