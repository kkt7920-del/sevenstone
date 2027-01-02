import json
from playwright.sync_api import sync_playwright
sv=json.load(open('sv.json')); mk=lambda c,l,n,f=0:{**{k:v for k,v in sv.items()},'cls':c,'lvl':l,'form':f,'gold':l*137,'q':{**sv['q'],'pname':n},'skills':{'0:0':1,'1:0':1},'bars':None,'atk':None,'tog':None,'pets':[]}
old={'tamer':sv,'sword':mk('sword',12,'에단',1),'mage':mk('mage',7,'세라')}
def go(b,name,vp,**k):
    c=b.new_context(viewport=vp,**k); g=c.new_page(); g.set_default_timeout(60000); g.on('pageerror',lambda e:print('E',name,str(e)[:300])); 
    g.add_init_script("if(!localStorage.getItem('t0')){localStorage.setItem('t0','1');localStorage.setItem('mistbell-saves-v2',%s)}"%json.dumps(json.dumps(old,ensure_ascii=False)))
    g.goto('http://127.0.0.1:8813/',wait_until='domcontentloaded'); g.wait_for_timeout(3500); return c,g
S="()=>Object.fromEntries(Object.entries(SAVES).map(([i,s])=>[i,(s.q&&s.q.pname||'-')+'/'+s.cls+'/'+s.lvl]))"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server','--disable-blink-features=AutomationControlled'])
    c,g=go(b,'phone',{'width':844,'height':390},is_mobile=True,has_touch=True,device_scale_factor=2)
    print('webdriver',g.evaluate('navigator.webdriver'),'옮겨 담기',g.evaluate(S)); g.tap('#flmNew'); g.wait_for_timeout(600); g.screenshot(path='/tmp/cv1.png')
    g.tap('[data-c="8"]'); g.wait_for_timeout(200); g.screenshot(path='/tmp/cv2.png'); g.tap('[data-v="new"]'); g.wait_for_timeout(800); g.screenshot(path='/tmp/cv3.png')
    g.tap('.flBack'); g.wait_for_timeout(300); print('뒤로→보관실',g.evaluate("!$('cvBox').hidden")); g.tap('[data-v="new"]'); g.wait_for_timeout(500)
    g.evaluate("document.querySelector('[data-pick=sword]').scrollIntoView()"); g.tap('[data-pick="sword"]'); g.wait_for_timeout(400); g.fill('#flNm','둘째전사'); g.tap('#flGo'); g.wait_for_timeout(1500); g.screenshot(path='/tmp/cvx.png'); print('상태',g.evaluate("[started,!!P,CV.cur,CV.want,!!$('flName'),$('intro').hidden,$('cvBox').hidden]"))
    for _ in range(6):
        q=g.evaluate("()=>{const r=[];document.querySelectorAll('*').forEach(e=>{if(!e.children.length||e.tagName=='BUTTON'){if(/건너뛰기/.test(e.textContent)&&e.getBoundingClientRect().width>20)r.push([e.tagName,e.id,e.className+'',Object.values(e.getBoundingClientRect().toJSON()).slice(0,4)])}});return r}")
        print(q)
        if q: x=q[-1][3]; g.touchscreen.tap(x[0]+x[2]/2,x[1]+x[3]/2)
        g.wait_for_timeout(1500)
        if g.evaluate('!!(P&&started)'): break
    for _ in range(40):
        if g.evaluate('!!(P&&started)'): break
        g.wait_for_timeout(500)
    g.wait_for_timeout(2500)
    print('시작',g.evaluate("[started,P.cls,Q.pname,CV.cur,P.lvl]"),g.evaluate(S)); g.evaluate("()=>{P.gold=777;persist();openCharMenu()}"); g.wait_for_timeout(300); g.screenshot(path='/tmp/cv4.png'); g.evaluate("[...document.querySelectorAll('#dialog button')].find(b=>b.textContent=='보관실로').click()"); g.wait_for_timeout(700); g.screenshot(path='/tmp/cv5.png')
    print('보관실',g.evaluate("[!$('cvBox').hidden,CV.sel,started]"))
    g.tap('[data-v="move"]'); g.tap('[data-c="0"]'); g.wait_for_timeout(200); print('자리 바꿈',g.evaluate(S))
    g.tap('[data-v="del"]'); g.wait_for_timeout(100); g.tap('[data-v="del"]'); g.wait_for_timeout(200); print('삭제',g.evaluate(S)); g.screenshot(path='/tmp/cv6.png'); g.tap('[data-v="undo"]'); g.wait_for_timeout(200); print('되살리기',g.evaluate(S))
    g.reload(wait_until='domcontentloaded'); g.wait_for_timeout(3500); print('다시 열기',g.evaluate(S),'예전 저장 그대로',g.evaluate("Object.keys(JSON.parse(localStorage.getItem('mistbell-saves-v2')))+''"))
    i=g.evaluate("+Object.keys(SAVES).find(k=>SAVES[k].q.pname==='에단')"); g.tap('#flmNew'); g.wait_for_timeout(400); g.tap(f'[data-c="{i}"]'); g.tap('[data-v="play"]'); g.wait_for_timeout(5000); print('이어하기',g.evaluate("[P.cls,P.lvl,Q.pname,CV.cur]")); g.evaluate("persist()"); print(g.evaluate(S)); c.close()
    # 가득 찬 보관실
    N=['아론','에녹','세라','노아','레아','하엘','이든','루엘','에단','미카','사라','요엘']; C=['sword','lance','rogue','priest','mage','mech','gun','tamer']
    full={f'lg-ch-{i}':json.dumps(mk(C[(i*5+i//8)%8],1+(i*7)%40,N[i%12]+('' if i<12 else str(i)),i//3%2),ensure_ascii=False) for i in range(36) if i not in(20,33,34)}
    for nm,vp,k in(('pc',{'width':1280,'height':720},{}),('port',{'width':390,'height':844},dict(is_mobile=True,has_touch=True,device_scale_factor=2)),('land',{'width':740,'height':340},dict(is_mobile=True,has_touch=True,device_scale_factor=2))):
        c,g=go(b,nm,vp,**k); g.evaluate("o=>{for(const k in o)localStorage.setItem(k,o[k])}",full); g.reload(wait_until='domcontentloaded'); g.wait_for_timeout(3500); g.evaluate("cvShow()"); g.wait_for_timeout(700); g.screenshot(path=f'/tmp/cvf_{nm}.png'); print(nm,g.evaluate("()=>{const r=[...document.querySelectorAll('.cvc')].map(x=>x.getBoundingClientRect());const B=$('cvBox');return [Math.round(r[0].width)+'x'+Math.round(r[0].height),'넘침',$('cvGrid').scrollHeight>$('cvGrid').clientHeight+1,$('cvSide').scrollHeight>$('cvSide').clientHeight+1,Math.max(...r.map(q=>q.bottom))<=innerHeight]}")); c.close()
    b.close()
