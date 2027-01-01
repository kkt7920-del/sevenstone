import io,sys
from playwright.sync_api import sync_playwright
from PIL import Image
SK=int(sys.argv[1]); OUT=sys.argv[2]; TS=[.3,.5,.9,1.2,1.35,1.5,1.65,1.8]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server']); c=b.new_context(viewport={'width':412,'height':740},is_mobile=True,has_touch=True,device_scale_factor=2.6); g=c.new_page(); g.on('pageerror',lambda e:print('E',str(e)[:200])); g.goto('http://127.0.0.1:8813/',wait_until='domcontentloaded'); g.wait_for_timeout(2500)
    g.evaluate("(i)=>{startGame('tamer');P.form=0;P.lvl=5;recalc();P.skills['0:'+i]=3;window.perfTick=()=>{};P.invulT=1e9}",SK); print(g.evaluate("curForm().s.map((s,i)=>i+s.name).join(' ')"),g.evaluate("i=>curForm().s[i].desc",SK))
    for _ in range(400):
        if g.evaluate("!LD.up&&!!LD.rel"): break
        g.wait_for_timeout(200)
    g.evaluate("()=>{travel('c1farm')}"); g.wait_for_timeout(8000)
    g.evaluate("i=>{P.mp=P.maxmp;useSkill(i,true)}",SK); g.wait_for_timeout(4000)
    g.evaluate("()=>{window.alRoom0=()=>{let b=null;for(let r=3;r<40;r++)for(let a=0;a<24;a++){const x=P.x+Math.cos(a*.262)*r,y=P.y+Math.sin(a*.262)*r;let ok=1;for(let i=-5;i<=3&&ok;i++)for(let j=-3;j<=6;j++)if(!canStand(x+i,y+j,true)){ok=0;break}if(ok)return[x,y]}return[P.x,P.y]};for(let i=statics.length;i--;)if(statics[i].k==='tree'||(statics[i].spr||'').includes('tree'))statics.splice(i,1);window.__F=frameStep;frameStep=()=>{};window.__now=performance.now()+1e5;P.y-=7;P.x-=1;let n=0;for(const m of monsters){m.hp=m.maxhp=1e6;if(n<5){m.x=P.x+1.8+n*.6;m.y=P.y-1.4-n*.35;m.alive=true;n++}}P.skillCd={};P.skillCd[0]=0;P.fdx=-.7;P.fdy=.7;P.mp=P.maxmp;window.__st=(k)=>{for(;k>0;k--){__now+=33.33;__F(__now)}}}"); g.evaluate("i=>{__st(1);P.skillCd[i]=0;useSkill(i,true,{x:P.x+3,y:P.y-2});}",SK)
    R=[];t0=0
    for t in TS: g.evaluate("k=>__st(k)",round((t-t0)*30)); t0=t; R.append(Image.open(io.BytesIO(g.screenshot(clip={'x':170,'y':170,'width':242,'height':235}))).convert('RGB').resize((500,485)))
    im=Image.new('RGB',(2000,970)); [im.paste(r,(i%4*500,i//4*485)) for i,r in enumerate(R)]; im.save(OUT); b.close()
