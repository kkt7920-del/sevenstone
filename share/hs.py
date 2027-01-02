# 하울에서 정령사 토글·스킬을 하나씩 켜 프레임 시간/그래픽 시간 재기: python3 hs.py 직업 지역 [포트]
import sys,subprocess
from playwright.sync_api import sync_playwright
def gpu():
    r=0
    for l in subprocess.run(['ps','-eo','pid,args'],capture_output=True,text=True).stdout.split('\n'):
        if '--type=gpu-process' in l:
            try: s=open(f'/proc/{l.split()[0]}/stat').read().rsplit(')',1)[1].split(); r+=(int(s[11])+int(s[12]))*10
            except Exception: pass
    return r
CK,Z=sys.argv[1],sys.argv[2]; PORT=sys.argv[3] if len(sys.argv)>3 else '8813'
M="(n)=>new Promise(z=>{let k=0,t=performance.now();const f=()=>{if(++k>n)z(Math.round((performance.now()-t)/n));else requestAnimationFrame(f)};f()})"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=gl-egl','--use-gl=angle','--ignore-gpu-blocklist','--enable-gpu-rasterization','--no-proxy-server']); c=b.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,device_scale_factor=1); g=c.new_page(); g.on('pageerror',lambda e:print('E',str(e)[:200])); g.set_default_timeout(0)
    g.goto(f'http://127.0.0.1:{PORT}/',wait_until='domcontentloaded'); g.wait_for_timeout(2500)
    g.evaluate("([c,f])=>{startGame(c);P.form=f;P.lvl=60;recalc&&recalc();const S=curForm().s;for(let i=0;i<S.length;i++)P.skills[f+':'+i]=Math.max(10,P.skills[f+':'+i]||0);P.invulT=1e9;window.perfTick=()=>{};DPR=.5;cv.width=Math.round(cv.width*.5);cv.height=Math.round(cv.height*.5);window.resize=()=>{}}",[CK[:-1],int(CK[-1])])
    for _ in range(300):
        if g.evaluate("!LD.up&&!!LD.rel"): break
        g.wait_for_timeout(300)
    if Z!='c1town': g.evaluate("z=>travel(z)",Z)
    g.wait_for_timeout(5000)
    def m(n=24): a=gpu(); t=g.evaluate(M,n); return t,round((gpu()-a)/n)
    st="[SPS.list.length,SPX.list.length,SKFX.length,parts.length,effects.length,projs.length,allies.length]"
    use="i=>{P.hp=P.maxhp;P.mp=P.maxmp=1e6;P.skillCd[i]=0;P.dash=P.leap=null;useSkill(i,true)}"
    print(CK,g.evaluate("[zoneId,ZONE.name,DPR,cv.width,cv.height,monsters.length]"),'빈손',m(),flush=True)
    I=g.evaluate("curForm().s.map((s,i)=>s?[i,s.name,!!s.spSum,!!s.tog,!!s.passive]:0).filter(Boolean)")
    for s in I:
        if s[2]: g.evaluate(use,s[0]); g.wait_for_timeout(1200)
    g.wait_for_timeout(5000); print('정령 넷',m(),flush=True)
    for s in I:
        if s[3]:
            g.evaluate(use,s[0]); g.wait_for_timeout(1500); print('  토글 켬',s[1],m(),g.evaluate(st),flush=True)
    for s in I:
        if not s[2] and not s[3] and not s[4]:
            g.evaluate(use,s[0]); g.wait_for_timeout(250); r=m(14); print('  스킬',s[1],r,g.evaluate(st),flush=True); g.wait_for_timeout(2500)
    g.screenshot(path=f'/tmp/hs_{CK}_{Z}.png'); b.close()
