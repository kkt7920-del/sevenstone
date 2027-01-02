from playwright.sync_api import sync_playwright
from PIL import Image
import io,json
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server','--mute-audio','--disable-blink-features=AutomationControlled'])
    g=b.new_page(viewport={'width':844,'height':390},device_scale_factor=2); err=[]
    g.on('pageerror',lambda e:err.append('E '+str(e)[:220])); g.on('console',lambda m:err.append('W '+m.text[:200]) if m.type in('error','warning') and 'GL' not in m.text and 'AudioContext' not in m.text and 'no room' not in m.text else None)
    g.goto('http://127.0.0.1:8813/#test'); g.wait_for_function("typeof cvShow==='function'&&typeof FL!=='undefined'",timeout=120000); g.wait_for_timeout(8000)
    ks=g.evaluate("(async()=>{cvShow();await cvTstAdd();return CV_TST.map(o=>o.q.tst)})()"); O=Image.new('RGB',(4*420,4*420))
    for n,k in enumerate(ks):
        g.evaluate("k=>cvPlay(cvTstAt(k))",k); g.wait_for_function("P&&started",timeout=60000)
        try: g.wait_for_function("document.getElementById('ldov').hidden",timeout=45000)
        except Exception: print(k,'로딩 오래')
        g.evaluate("()=>{P.fdx=.7;P.fdy=.7}"); g.wait_for_timeout(500);
        try: g.wait_for_function("document.getElementById('ldov').hidden",timeout=45000)
        except Exception: pass
        g.wait_for_timeout(2000)
        im=Image.open(io.BytesIO(g.screenshot())).convert('RGB'); cx,cy=844,330; O.paste(im.crop((cx-210,cy-210,cx+210,cy+210)),((n%4)*420,(n//4)*420))
        if n==0: im.save('/tmp/f0.png')
        g.evaluate("closeDialog();backToSelect()"); g.wait_for_timeout(300); continue
        g.evaluate("travel('c1seed')"); g.wait_for_timeout(3500)
        r=g.evaluate("""async()=>{const K=Q.kills;const used=[];for(const i of curBar()){if(i==null)continue;let m=null,bd=1e9;for(const q of monsters)if(q.alive&&!q.tamed&&!q.ally){const d=dxy(P.x,P.y,q.x,q.y);if(d<bd){bd=d;m=q}}if(m&&bd>3){P.x=m.x-1.6;P.y=m.y;P.path=null}const a=P.skillCd[i];if(m){P.fdx=1;P.fdy=0}useSkill(i,false,m?{x:m.x,y:m.y}:undefined);if(P.skillCd[i]>a||curForm().s[i].tog)used.push(curForm().s[i].name);await new Promise(z=>setTimeout(z,700))}return [used.length+'/'+curBar().filter(x=>x!=null).length,'처치 '+(Q.kills-K),P.hp/P.maxhp]}""")
        print(k,r,len(err)); g.evaluate("closeDialog();backToSelect()"); g.wait_for_timeout(400)
    O.save('/tmp/tg.png'); print(sorted(set(err))[:12]); b.close()
