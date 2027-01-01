from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server']); E=[]; G={}
    for nm,cls,vp,mob in (('가람','sword',(1280,720),0),('나래','mage',(390,780),1)):
        c=b.new_context(viewport={'width':vp[0],'height':vp[1]},is_mobile=bool(mob),has_touch=bool(mob)); g=c.new_page(); g.add_init_script("window.__AHC={url:'http://127.0.0.1:8820',key:'t'}"); g.on('pageerror',lambda e,n=nm:E.append(n+str(e)[:200])); g.on('console',lambda m,n=nm:E.append(n+m.text[:200]) if m.text.startswith('mk') else None); g.goto('http://127.0.0.1:8813/',wait_until='domcontentloaded'); g.wait_for_timeout(2500)
        g.evaluate("([c,n])=>{startGame(c);Q.pname=n;P.gold=5000;P.lvl=12;recalc();P.bag.push(makeItem('head',10,3,c),makeItem('ring',10,2,c),makeItem('armor',10,1,c));persist()}",[cls,nm])
        for _ in range(300):
            if g.evaluate("!LD.up&&!!LD.rel"): break
            g.wait_for_timeout(200)
        G[nm]=g
    A,B=G['가람'],G['나래']; A.wait_for_timeout(13500)
    S=lambda g:g.evaluate("[P.gold,P.bag.map(i=>i.name+(i.n?'x'+i.n:'')).join('|'),AH.mail,AH.pend.length,AH.err]")
    print('처음',S(A),S(B)); A.click('#btnMk'); A.wait_for_timeout(800); A.screenshot(path='mk1.png')
    A.click('[data-tab=sell]'); A.wait_for_timeout(200); i=A.evaluate("P.bag.findIndex(i=>i.slot==='head')"); A.click(f'[data-sell="{i}"]'); A.fill('#ahS','100'); A.fill('#ahB','900'); A.screenshot(path='mk2.png'); A.click('[data-a=sell]'); A.wait_for_timeout(700); print('올림',S(A))
    B.evaluate("ahShow('buy')"); B.wait_for_timeout(900); B.screenshot(path='mk3.png'); B.click('[data-row]'); B.wait_for_timeout(200); B.fill('#ahBid','150'); B.screenshot(path='mk4.png'); B.click('[data-a=bid]'); B.wait_for_timeout(900); print('입찰',S(B)); B.click('[data-a=buy]'); B.wait_for_timeout(200); B.click('[data-a=buy]'); B.wait_for_timeout(1500); print('즉시 구매',S(B))
    A.click('[data-tab=mail]'); A.wait_for_timeout(700); A.screenshot(path='mk5.png'); A.click('[data-a=collect]'); A.wait_for_timeout(1000); print('대금 받음',S(A))
    B.evaluate('ahHide()'); A.click('[data-tab=trade]'); A.wait_for_timeout(900); A.click('[data-ask]'); A.wait_for_timeout(600); B.wait_for_timeout(12500); B.screenshot(path='mk6.png'); B.click('#ahAsk .gold'); B.wait_for_timeout(1000); A.wait_for_timeout(1800)
    i=A.evaluate("P.bag.findIndex(i=>i.slot==='ring')"); A.click(f'[data-put="{i}"]'); A.wait_for_timeout(700); B.fill('#ahG','333'); B.wait_for_timeout(1500); A.wait_for_timeout(3000); A.screenshot(path='mk7.png'); B.screenshot(path='mk8.png')
    A.click('[data-a=ok]'); A.wait_for_timeout(900); print('한쪽 확정',S(A)); i=B.evaluate("P.bag.findIndex(i=>i.slot==='armor')"); B.wait_for_timeout(1700); B.click(f'[data-put="{i}"]'); B.wait_for_timeout(1000); A.wait_for_timeout(2500); print('상대가 바꿈 → 돌려받음',S(A))
    A.wait_for_timeout(2500); A.click('[data-a=ok]'); A.wait_for_timeout(800); B.wait_for_timeout(1600); B.click('[data-a=ok]'); B.wait_for_timeout(1500); A.wait_for_timeout(2500); print('성사',S(A),S(B)); 
    B.screenshot(path='mk9.png'); A.evaluate('ahHide()'); print('오류',E); b.close()
