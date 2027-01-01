# 같은 순간을 예전 방식과 새 방식으로 각각 그려 견준다: python3 cmpo.py mage0,sword0
import sys,io,re
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops,ImageStat,ImageFilter
L=open('index_prelag.html',encoding='utf8').read().split('\n')
def grab(head,n=1):
    for i,l in enumerate(L):
        if l.startswith(head):
            j=i+1
            if n==1: return l
            while L[j-1]!='}' : j+=1
            return '\n'.join(L[i:j])
    raise Exception(head)
def fn(head,multi=0): return re.sub(r'^function \w+','function',grab(head,2 if multi else 1))
O={'rgPuffDraw':fn('function rgPuffDraw('),'spsDraw':fn('function spsDraw(',1),'rGlow':fn('function rGlow('),'drawRSmoke':fn('function drawRSmoke(',1),'opSoft':None,'ell':fn('function ell('),'mgBolt':fn('function mgBolt(',1),'mgCrystal':fn('function mgCrystal(',1),'mgShard':fn('function mgShard(',1)}
i=next(k for k,l in enumerate(L) if l.startswith('function opSoft(')); O['opSoft']=re.sub(r'^function \w+','function','\n'.join(L[i:i+2]))
i=next(k for k,l in enumerate(L) if l.startswith('function opFloat(')); j=i
while 'c.globalAlpha = a0; }' not in L[j]: j+=1
O['opFloat']=re.sub(r'^function \w+','function','\n'.join(L[i:j+1]))
gl=next(l for l in L if l.startswith('  glow(c, x, y, r, rgb, a)')); i=next(k for k,l in enumerate(L) if l.startswith('  petals(c, r, n'))
pg='{'+gl.strip()+'}'; pp='{'+'\n'.join(L[i:i+2]).strip()+'}'; lt='{'+next(l for l in L if l.startswith('  letter(c, x, y, ch')).strip()+'}'
JS="()=>{const o={"+','.join(f"{k}:({v})" for k,v in O.items())+f"}},a=({pg}),b=({pp}),f=({lt});o.rgGlow=function(c,x,y,r,rgb,a){{if(a<=.015)return;if(r*DPR*ZOOM<1.2)return;c.globalAlpha=a;c.drawImage(fxGlow(rgb),x-r,y-r,r*2,r*2)}};"+"window.__sw=()=>{let t;"+''.join(f"t={k};{k}=o.{k};o.{k}=t;" for k in list(O)+['rgGlow'])+"t=PR.glow;PR.glow=a.glow;a.glow=t;t=PR.petals;PR.petals=b.petals;b.petals=t;t=FA.letter;FA.letter=f.letter;f.letter=t}}"
with sync_playwright() as p:
    for CK in sys.argv[1].split(','):
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server']); c=b.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,device_scale_factor=2); g=c.new_page(); g.add_init_script('{const R=Math.random;window.__s=0;Math.random=()=>{if(!window.__s)return R();window.__s=(window.__s*16807)%2147483647;return window.__s/2147483647}}'); g.on('pageerror',lambda e:print('E',str(e)[:200])); g.on('console',lambda m:print('C',m.text[:200]) if m.type in('error','warning') and 'GL' not in m.text and 'Failed to load' not in m.text and 'AudioContext' not in m.text else None)
        g.goto('http://127.0.0.1:8813/',wait_until='domcontentloaded'); g.wait_for_timeout(2500); g.evaluate("([c,f])=>{startGame(c);P.form=f;P.lvl=60;recalc&&recalc();const S=curForm().s;for(let i=0;i<S.length;i++)P.skills[f+':'+i]=Math.max(10,P.skills[f+':'+i]||0);P.invulT=1e9}",[CK[:-1],int(CK[-1])])
        for _ in range(400):
            if g.evaluate("!LD.up&&!!LD.rel"): break
            g.wait_for_timeout(200)
        g.evaluate("()=>{travel('c1farm')}"); g.wait_for_timeout(6000); g.evaluate(JS); I=g.evaluate('curForm().s.map((s,i)=>s&&!s.passive&&!s.tog&&s.fn?i:-1).filter(i=>i>=0)')
        g.evaluate("""(I)=>{let q=0;window.__iv=setInterval(()=>{const i=I[q++%I.length];P.skillCd[i]=0;P.hp=P.maxhp;P.mp=P.maxmp=1e6;let n=0;for(const m of monsters){m.hp=m.maxhp=1e9;if(n++<6&&dxy(m.x,m.y,P.x,P.y)>5){m.x=P.x+Math.cos(n)*2.5;m.y=P.y+Math.sin(n)*2.5}}P.dash=P.leap=null;useSkill(i,true)},260)}""",I); g.wait_for_timeout(4000)
        res=[]
        for n in range(len(I)):
            g.wait_for_timeout(330)
            u=g.evaluate("""()=>{const pn=performance.now.bind(performance),t=pn(),F=()=>{const s=[camX,camY];__s=777;performance.now=()=>t;render();delete performance.now;__s=0;camX=s[0];camY=s[1];return cv.toDataURL('image/png')};for(const p of parts)p.life=p.life;const k=SKFX.map(e=>e.lt);const A=F();SKFX.forEach((e,i)=>{e.lt=e.t});const A2=F();__sw();const B=F();__sw();return [A2,B,LOG()];function LOG(){return [parts.length,FBS.n,FBS.pg.length,FBS.m.size,FBN.n,FBT.n,FBI.n,FBP.n]}}""")
            import base64
            a,z=[Image.open(io.BytesIO(base64.b64decode(q.split(',')[1]))).convert('RGB') for q in u[:2]]; d=ImageChops.difference(a,z).convert('L').filter(ImageFilter.BoxBlur(3)); res.append((d.getextrema()[1],round(ImageStat.Stat(d).mean[0],3),a,z,u[2]))
        res.sort(key=lambda r:-r[0]); print(CK,[(r[0],r[1]) for r in res[:6]],'판 상태',res[0][4],flush=True)
        W,H=res[0][2].size; im=Image.new('RGB',(W,H//2*3))
        for k,r in enumerate(res[:3]): im.paste(r[3].resize((W//2,H//2)),(0,k*H//2)); im.paste(r[2].resize((W//2,H//2)),(W//2,k*H//2))
        im.save(f'/tmp/cmpo_{CK}.png'); b.close()
