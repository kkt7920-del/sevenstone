import json,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server','--mute-audio','--disable-blink-features=AutomationControlled'])
    x=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=2); g=x.new_page(); err=[]
    g.on('pageerror',lambda e:err.append('E '+str(e)[:220])); g.on('console',lambda m:err.append('W '+m.text[:220]) if m.type in('error','warning') and 'GL' not in m.text and 'AudioContext' not in m.text else None)
    sv=json.load(open('sv.json')); g.add_init_script("if(!localStorage.getItem('lg-ch-v')){localStorage.setItem('mistbell-saves-v2',%s)}"%json.dumps(json.dumps({'tamer':sv.get('tamer',sv)})))
    g.goto('http://127.0.0.1:8813/'); g.wait_for_function("typeof cvShow==='function'&&typeof FL!=='undefined'",timeout=120000); g.wait_for_timeout(9000)
    g.evaluate("cvShow()"); g.wait_for_timeout(600); print('단추',g.evaluate("!document.querySelector('[data-v=tst]').hidden")); g.tap('[data-v=tst]'); g.wait_for_timeout(300); g.screenshot(path='/tmp/t1.png')
    g.tap('[data-v=tadd]'); g.wait_for_timeout(2500); g.screenshot(path='/tmp/t2.png'); print(g.evaluate("Object.keys(SAVES).map(k=>k+':'+cvName(SAVES[k])+SAVES[k].lvl).join(' ')"))
    print('용량',g.evaluate("Object.keys(localStorage).reduce((a,k)=>a+localStorage[k].length,0)"))
    L=[int(a) for a in sys.argv[1:]] or range(16)
    for n in L:
        i=g.evaluate("n=>{const L=[];for(let i=0;i<36;i++)if(SAVES[i]&&SAVES[i].q&&SAVES[i].q.tst)L.push(i);return L[n]}",n); e0=len(err)
        g.evaluate("i=>{CV.sel=i;cvPlay(i)}",i); g.wait_for_function("P&&started",timeout=60000); g.wait_for_timeout(6000)
        r=g.evaluate("""()=>({n:Q.pname,z:zoneId,st:Q.stage,lv:P.lvl,f:P.form,set:JSON.stringify(setCounts()),stones:Q.stones.length+'/'+Q.sock.length,quest:(storyCur()||{}).title||null,sp:P.spts,pt:P.points,speed:+P.speed.toFixed(2),pow:P.power|0,hp:P.maxhp,bag:P.bag.length,psx:psxActive().map(q=>q.S.n+q.n),sv:Object.keys(SV_ON),sfv:[P.gear.weapon,P.gear.offhand].map(it=>!!SFV_T[it.sv.id]),dlg:!!document.querySelector('#dialog:not([hidden])'),bad:[...Object.entries(P.skills)].filter(([k,v])=>{const[f,i]=k.split(':');const F=CLASSES[P.cls].forms[+f];return i[0]=='p'?!F.p[+i.slice(1)]:!F.s[+i]}).length})""")
        print(r)
        g.screenshot(path=f'/tmp/tc{n}.png')
        for q in err[e0:][:4]: print('   !',q)
        g.evaluate("backToSelect()"); g.wait_for_timeout(500)
    b.close()
