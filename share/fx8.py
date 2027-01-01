# 똑같은 장면(같은 난수·같은 시간·프레임마다 정해진 시전)을 그래픽 가속 길로 재기: python3 fx8.py priest0 포트 프레임 [되돌릴 것들]
import sys,subprocess,re
from playwright.sync_api import sync_playwright
src=open('cmpo.py',encoding='utf8').read().split('with sync_playwright')[0].replace('import sys,io,re','import sys,io,re'); exec(src)
def gpu():
    r=0
    for l in subprocess.run(['ps','-eo','pid,args'],capture_output=True,text=True).stdout.split('\n'):
        if '--type=gpu-process' in l:
            try: s=open(f'/proc/{l.split()[0]}/stat').read().rsplit(')',1)[1].split(); r+=(int(s[11])+int(s[12]))*10
            except Exception: pass
    return r
NF=int(sys.argv[3]); OFF=sys.argv[4].split(',') if len(sys.argv)>4 else []
with sync_playwright() as p:
    for CK in sys.argv[1].split(','):
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=gl-egl','--use-gl=angle','--ignore-gpu-blocklist','--enable-gpu-rasterization','--no-proxy-server']); c=b.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True); g=c.new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e)[:150])); g.add_init_script('{const R=Math.random;window.__s=0;Math.random=()=>{if(!window.__s)return R();window.__s=(window.__s*16807)%2147483647;return window.__s/2147483647}}')
        g.goto(f'http://127.0.0.1:{sys.argv[2]}/',wait_until='domcontentloaded'); g.wait_for_timeout(2500); g.evaluate("([c,f])=>{startGame(c);P.form=f;P.lvl=60;recalc&&recalc();const S=curForm().s;for(let i=0;i<S.length;i++)P.skills[f+':'+i]=Math.max(10,P.skills[f+':'+i]||0);P.invulT=1e9;window.perfTick=()=>{};DPR=.25;cv.width=Math.round(cv.width*.17);cv.height=Math.round(cv.height*.17);window.resize=()=>{}}",[CK[:-1],int(CK[-1])])
        for _ in range(400):
            if g.evaluate("!LD.up&&!!LD.rel"): break
            g.wait_for_timeout(200)
        g.evaluate("()=>{travel('c1farm')}"); g.wait_for_timeout(9000)
        if OFF: g.evaluate(JS.replace('window.__sw=()=>{let t;','window.__one=k=>{if(k==="PR.glow")PR.glow=a.glow;else if(k==="PR.petals")PR.petals=b.petals;else if(k==="FA.letter")FA.letter=f.letter;else eval(k+"=o."+k)};window.__sw=()=>{let t;')); g.evaluate('''L=>L.forEach(k=>{if(k[0]!=='!')return __one(k);const P2=CanvasRenderingContext2D.prototype;k=k.slice(1);if(k==='grad'){const F=P2.fill;P2.fill=function(){if(typeof this.fillStyle==='string')return F.apply(this,arguments)}}else if(k==='blur'){const F=P2.drawImage;P2.drawImage=function(){if(this.shadowBlur||this.filter!=='none')return;return F.apply(this,arguments)}}else if(k==='lighter'){const F=P2.drawImage;P2.drawImage=function(){if(this.globalCompositeOperation==='lighter'&&this.canvas===cv)return;return F.apply(this,arguments)}}else if(k==='parts')fbParts=()=>{};else if(k==='float')opFloat=()=>{};else P2[k]=function(){}})''',OFF)
        g.evaluate("""()=>{window.__F=frameStep;frameStep=()=>{};window.__n=0;window.__q=0;window.__now=performance.now()+1e5;window.__I=curForm().s.map((s,i)=>s&&!s.passive&&!s.tog&&s.fn?i:-1).filter(i=>i>=0);__s=4242;
          window.__run=(N)=>new Promise(z=>{let k=0,t=performance.now();const f=()=>{__now+=33.33;P.hp=P.maxhp=1e9;P.mp=P.maxmp=1e6;if(__n++%5===0){let n=0;for(const m of monsters){if(!m.alive)continue;m.hp=m.maxhp=1e9;if(n<12){const a=n*2.4,r=2+n%4*.9;if(Math.hypot(m.x-P.x,m.y-P.y)>6){m.x=P.x+Math.cos(a)*r;m.y=P.y+Math.sin(a)*r}m.dmg=0;n++}}const i=__I[__q++%__I.length];P.skillCd[i]=0;P.dash=null;P.leap=null;P.charge=0;useSkill(i,true)}const T=performance.now.bind(performance);performance.now=()=>__now;try{__F(__now)}finally{delete performance.now}if(++k<N)requestAnimationFrame(f);else requestAnimationFrame(()=>z(performance.now()-t))};f()})}""")
        g.set_default_timeout(0); g.evaluate("__run(60)"); R=[]
        for _ in range(3): a=gpu(); t=g.evaluate("n=>__run(n)",NF//3); R.append((round(t/(NF//3)),round((gpu()-a)/(NF//3))))
        print(CK,sys.argv[2],OFF,'프레임ms/그래픽ms',R,'효과',g.evaluate("[SKFX.length,parts.length,floaters.length]"),E[:1],flush=True); b.close()
