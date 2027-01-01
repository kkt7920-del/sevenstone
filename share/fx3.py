# 그래픽 칩에 보내는 명령 묶음 수(끊김 수) 재기: python3 fx3.py "mage0,sword0" 초 [자세히]
import sys,json,collections
from playwright.sync_api import sync_playwright
LST=sys.argv[1].split(','); SEC=float(sys.argv[2]); DET=len(sys.argv)>3; PT=sys.argv[4] if len(sys.argv)>4 else '8813'
INS='''()=>{const P2=CanvasRenderingContext2D.prototype,main=cv;window.__s={ops:0,br:0,area:0,grad:0,path:0,txt:0,big:0,off:0};window.__w={};let lk='',sn=0,ids=new WeakMap(),nid=1;const id=i=>{let k=ids.get(i);if(!k){k=nid++;ids.set(i,k)}return k};
const who=()=>{const L=new Error().stack.split('\\n'),r=[];for(let i=4;i<L.length&&r.length<2;i++){const m=/at (?:Object\\.|Array\\.)?([\\w$.<>]+) /.exec(L[i]),ln=/:(\\d+):\\d+\\)?$/.exec(L[i]);r.push((m?m[1]:'?')+':'+(ln?ln[1]:''))}return r.join('<')};
const rec=(c,key,x,y,w,h)=>{const S=__s;if(c.canvas!==main){S.off++;return}S.ops++;const t=c.getTransform(),xs=[x,x+w],ys=[y,y+h];let a=1e9,b=1e9,A=-1e9,B=-1e9;for(const X of xs)for(const Y of ys){const u=t.a*X+t.c*Y+t.e,v=t.b*X+t.d*Y+t.f;a=Math.min(a,u);A=Math.max(A,u);b=Math.min(b,v);B=Math.max(B,v)}const W=main.width,H=main.height,ar=Math.max(0,Math.min(A,W)-Math.max(a,0))*Math.max(0,Math.min(B,H)-Math.max(b,0))/(W*H);S.area+=ar;if(ar===0)S.cull=(S.cull||0)+1;const k=c.globalCompositeOperation+key;const br=k!==lk;if(br){S.br++;lk=k}if(sn++%5===0){const s=who(),o=__w[s]||(__w[s]=[0,0,0,0]);o[0]+=5;if(br)o[1]+=5;o[2]+=ar*5;if(ar===0)o[3]+=5}};
const D=P2.drawImage;P2.drawImage=function(i){const a=arguments;const q=a.length>=9?[a[5],a[6],a[7],a[8]]:a.length>=5?[a[1],a[2],a[3],a[4]]:[a[1],a[2],i.naturalWidth||i.width,i.naturalHeight||i.height];rec(this,'i'+id(i),...q);return D.apply(this,a)};
const gk=c=>typeof c==='string'?'':'g';const FR=P2.fillRect;P2.fillRect=function(x,y,w,h){const k=gk(this.fillStyle);if(k)__s.grad++;rec(this,'r'+(k?'g'+sn:''),x,y,w,h);return FR.apply(this,arguments)};
const BP=P2.beginPath;P2.beginPath=function(){this.__b=[1e9,1e9,-1e9,-1e9];this.__c=0;return BP.apply(this,arguments)};for(const n of ['moveTo','lineTo','arc','ellipse','quadraticCurveTo','bezierCurveTo']){const F=P2[n];P2[n]=function(x,y,r,r2){const b=this.__b;if(b){this.__c++;let R=n==='arc'?r:n==='ellipse'?Math.max(r,r2):0;if(n==='quadraticCurveTo'){x=arguments[2];y=arguments[3]}if(n==='bezierCurveTo'){x=arguments[4];y=arguments[5]}b[0]=Math.min(b[0],x-R);b[1]=Math.min(b[1],y-R);b[2]=Math.max(b[2],x+R);b[3]=Math.max(b[3],y+R)}return F.apply(this,arguments)}}
for(const n of ['fill','stroke']){const F=P2[n];P2[n]=function(){const b=this.__b||[0,0,0,0];__s.path++;if(gk(n==='fill'?this.fillStyle:this.strokeStyle))__s.grad++;rec(this,'p'+sn,b[0],b[1],Math.max(0,b[2]-b[0]),Math.max(0,b[3]-b[1]));return F.apply(this,arguments)}}
const FT=P2.fillText;P2.fillText=function(){__s.txt++;return FT.apply(this,arguments)};const F=frameStep;window.__fn=0;frameStep=function(){__fn++;return F.apply(this,arguments)}}'''
with sync_playwright() as p:
    for ck in LST:
        CLS,FORM=ck[:-1],int(ck[-1]); b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server']); c=b.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True); g=c.new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e)[:200]))
        g.goto(f'http://127.0.0.1:{PT}/',wait_until='domcontentloaded'); g.wait_for_timeout(2500); g.evaluate("([c,f])=>{startGame(c);P.form=f;P.lvl=60;recalc&&recalc();const S=curForm().s;for(let i=0;i<S.length;i++)P.skills[f+':'+i]=Math.max(10,P.skills[f+':'+i]||0);P.invulT=1e9}",[CLS,FORM])
        for _ in range(400):
            if g.evaluate("!LD.up&&!!LD.rel"): break
            g.wait_for_timeout(200)
        g.evaluate("()=>{travel('c1farm')}"); g.wait_for_timeout(7000); g.evaluate(INS); o=[]
        for cast in (0,1):
            g.evaluate("""(cast)=>{clearInterval(window.__iv);let q=0;window.__cs=[];window.__iv=setInterval(()=>{try{P.hp=P.maxhp=1e9;P.mp=P.maxmp=1e6;let n=0;for(const m of monsters){if(!m.alive)continue;m.hp=m.maxhp=1e9;m.sleep=false;if(n<14){const a=n*2.4,r=2+n%4*.9;if(Math.hypot(m.x-P.x,m.y-P.y)>6){m.x=P.x+Math.cos(a)*r;m.y=P.y+Math.sin(a)*r}m.dmg=0;n++}}if(!cast)return;const S=curForm().s;for(let t=0;t<12;t++){const i=q++%S.length,s=S[i];if(!s||s.passive||s.tog)continue;P.skillCd[i]=0;P.dash=null;P.leap=null;P.charge=0;const m0=P.mp;useSkill(i,true);if(P.mp!==m0){__cs.push(s.name);break}}}catch(e){window.__e=''+e}},160)}""",cast); g.wait_for_timeout(2500 if cast else 500)
            g.evaluate("()=>{__fn=0;for(const k in __s)__s[k]=0;__w={}}"); g.wait_for_timeout(int(SEC*1000 if cast else 3000)); r=g.evaluate("()=>({s:__s,w:__w,n:__fn})"); n=max(1,r['n']); o.append({k:round(v/n,1) for k,v in r['s'].items()})
        print(ck,'가만히',{k:o[0].get(k) for k in('ops','br','area','cull')},'→ 스킬',o[1],E[:1],g.evaluate('window.__e||""'),flush=True)
        if DET:
            W=r['w']; 
            for t,i in(('끊김',1),('넓이',2),('화면 밖',3)): print('  ',t,[(k,round(v[i]/n,1)) for k,v in sorted(W.items(),key=lambda q:-q[1][i])[:16]])
        b.close()
