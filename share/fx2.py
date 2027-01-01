# 실제 기기처럼 그래픽 쪽과 계산 쪽을 나눠 재기: python3 fx2.py "mage0,sword0" 초 포트
import sys,json,collections,subprocess,os,time
from playwright.sync_api import sync_playwright
LST=sys.argv[1].split(','); SEC=float(sys.argv[2]); PT=sys.argv[3] if len(sys.argv)>3 else '8813'; DET=len(sys.argv)>4
def gpu(pid0):
    out=subprocess.run(['ps','-eo','pid,args'],capture_output=True,text=True).stdout; r=0
    for l in out.split('\n'):
        if '--type=gpu-process' in l:
            pid=l.split()[0]
            try: s=open(f'/proc/{pid}/stat').read().rsplit(')',1)[1].split(); r+=int(s[11])+int(s[12])
            except Exception: pass
    return r*10
with sync_playwright() as p:
    for ck in LST:
        CLS,FORM=ck[:-1],int(ck[-1])
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=vulkan','--use-gl=angle','--enable-features=Vulkan','--ignore-gpu-blocklist','--enable-gpu-rasterization','--no-proxy-server']); c=b.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,device_scale_factor=1.5); g=c.new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e)[:200])); d=c.new_cdp_session(g)
        g.goto(f'http://127.0.0.1:{PT}/',wait_until='domcontentloaded'); g.wait_for_timeout(2500); g.evaluate("([c,f])=>{startGame(c);P.form=f;P.lvl=60;recalc&&recalc();const S=curForm().s;for(let i=0;i<S.length;i++)P.skills[f+':'+i]=Math.max(10,P.skills[f+':'+i]||0);P.invulT=1e9}",[CLS,FORM])
        for _ in range(400):
            if g.evaluate("!LD.up&&!!LD.rel"): break
            g.wait_for_timeout(200)
        g.evaluate("()=>{travel('c1farm')}"); g.wait_for_timeout(8000)
        g.evaluate("()=>{const F=frameStep;window.__f=[];frameStep=function(){const a=performance.now();const r=F.apply(this,arguments);__f.push(performance.now()-a);return r}}"); d.send('Profiler.enable'); d.send('Profiler.setSamplingInterval',{'interval':500}); res=[]
        for cast in (0,1):
            g.evaluate("""(cast)=>{clearInterval(window.__iv);let q=0;window.__cs=[];window.__iv=setInterval(()=>{try{P.hp=P.maxhp=1e9;P.mp=P.maxmp=1e6;let n=0;for(const m of monsters){if(!m.alive)continue;m.hp=m.maxhp=1e9;m.sleep=false;if(n<14){const a=n*2.4,r=2+n%4*.9;if(Math.hypot(m.x-P.x,m.y-P.y)>6){m.x=P.x+Math.cos(a)*r;m.y=P.y+Math.sin(a)*r}m.dmg=0;n++}}if(!cast)return;const S=curForm().s;for(let t=0;t<12;t++){const i=q++%S.length,s=S[i];if(!s||s.passive||s.tog)continue;P.skillCd[i]=0;P.dash=null;P.leap=null;P.charge=0;const m0=P.mp;useSkill(i,true);if(P.mp!==m0){__cs.push(s.name);break}}}catch(e){window.__e=''+e}},160)}""",cast); g.wait_for_timeout(2500)
            g0=gpu(0); g.evaluate("__f.length=0"); d.send('Profiler.start'); t0=time.time(); g.wait_for_timeout(int(SEC*1000)); pr=d.send('Profiler.stop')['profile']; f=g.evaluate("__f.slice()"); dt=time.time()-t0; g1=gpu(0); n=max(1,len(f)); fs=sorted(f)
            N={x['id']:x for x in pr['nodes']}; PA={}; 
            for x in pr['nodes']:
                for k in x.get('children',[]): PA[k]=x['id']
            T=collections.Counter(); NT=collections.Counter(); tot=0
            for i,dd in zip(pr['samples'],pr['timeDeltas']):
                x=N[i]['callFrame']; nm=x['functionName']
                if nm in('(idle)','(root)'): continue
                tot+=dd/1000
                if nm=='(program)': T['(program)']+=dd/1000; continue
                if not x['url']:
                    NT[nm]+=dd/1000; j=i
                    while j in PA and not N[j]['callFrame']['url']: j=PA[j]
                    x=N[j]['callFrame']
                T[(x['functionName'] or '익명')+':'+str(x['lineNumber']+1)]+=dd/1000
            res.append((dt*1000/n,tot/n,(g1-g0)/n,fs[int(n*.95)])); 
            if DET and cast: print('   함수',[(k,round(v/n,2)) for k,v in T.most_common(34)]); print('   기본',[(k,round(v/n,2)) for k,v in NT.most_common(12)])
        a,z=res; print(f"{ck}: 가만히 장면 {a[0]:.0f}ms(계산 {a[1]:.1f} 그래픽 {a[2]:.0f}) → 스킬 {z[0]:.0f}ms(계산 {z[1]:.1f} 그래픽 {z[2]:.0f}) 95% 계산 {z[3]:.0f} · {len(set(g.evaluate('__cs')))}종 알갱이 {g.evaluate('parts.length')} {g.evaluate('window.__e||0') or ''} {E[:1]}",flush=True); b.close()
