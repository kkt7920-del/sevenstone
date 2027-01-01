# 한 장면 안에서 무엇이 그리는 시간을 먹는지 하나씩 재기: python3 fx4.py tamer1 포트
import sys
from playwright.sync_api import sync_playwright
CK=sys.argv[1]; PT=sys.argv[2] if len(sys.argv)>2 else '8813'
CAST=open('fx3.py',encoding='utf8').read().split('g.evaluate("""(cast)')[1].split('""",cast)')[0]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server']); c=b.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,device_scale_factor=1.5); g=c.new_page(); g.on('pageerror',lambda e:print('E',str(e)[:200]))
    g.goto(f'http://127.0.0.1:{PT}/',wait_until='domcontentloaded'); g.wait_for_timeout(2500); g.evaluate("([c,f])=>{startGame(c);P.form=f;P.lvl=60;recalc&&recalc();const S=curForm().s;for(let i=0;i<S.length;i++)P.skills[f+':'+i]=Math.max(10,P.skills[f+':'+i]||0);P.invulT=1e9}",[CK[:-1],int(CK[-1])])
    for _ in range(400):
        if g.evaluate("!LD.up&&!!LD.rel"): break
        g.wait_for_timeout(200)
    g.evaluate("()=>{travel('c1farm')}"); g.wait_for_timeout(7000); g.evaluate('(cast)'+CAST,1); g.wait_for_timeout(7000)
    r=g.evaluate('''async()=>{const P2=CanvasRenderingContext2D.prototype,W={},ori={};let on=0,tot=0;const GI=P2.getImageData;const fl=()=>GI.call(ctx,0,0,1,1);
const who=()=>{const L=new Error().stack.split('\\n'),r=[];for(let i=3;i<L.length&&r.length<2;i++){const m=/at (?:Object\\.|Array\\.)?([\\w$.<>]+) /.exec(L[i]),ln=/:(\\d+):\\d+\\)?$/.exec(L[i]);r.push((m?m[1]:'?')+':'+(ln?ln[1]:''))}return r.join('<')};
for(const n of ['drawImage','fill','stroke','fillRect','fillText','restore']){const F=ori[n]=P2[n];P2[n]=function(){if(!on||this.canvas!==cv)return F.apply(this,arguments);const t=performance.now();const r=F.apply(this,arguments);fl();const d=performance.now()-t;tot+=d;const a=arguments,k=n+(n==='drawImage'&&this.filter!=='none'?'(필터)':'')+(this.shadowBlur?'(번짐)':'')+' '+who();const o=W[k]||(W[k]=[0,0,'']);o[0]+=d;o[1]++;if(n==='drawImage')o[2]=(a[0].naturalWidth||a[0].width)+'x'+(a[0].naturalHeight||a[0].height);return r}}
const R=frameStep;let fr=0;await new Promise(z=>{frameStep=function(){if(fr>=4){on=0;z();return R.apply(this,arguments)}on=1;fl();const r=R.apply(this,arguments);on=0;fr++;return r}});for(const n in ori)P2[n]=ori[n];return [tot/4,Object.entries(W).sort((a,b)=>b[1][0]-a[1][0]).slice(0,26).map(([k,v])=>k+' '+(v[0]/4).toFixed(1)+'ms ×'+(v[1]/4).toFixed(0)+' '+v[2])]}''')
    print(CK,'합',round(r[0])); print('\n'.join(r[1])); b.close()
