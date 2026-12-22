# 레인저: 몸(전사 뼈대로 옮김) → g_rng.wasm, 동작 → g_wsl.wasm.  인자: body clip
import sys,asyncio,json,base64,os,math,numpy as np,cv2
from playwright.async_api import async_playwright
sys.path.insert(0,'/home/claude/deploy3'); from bundle import write_bin,bin_to_wasm,read_wasm
O='/home/claude/gear3d/out/'; do=sys.argv[1:] or ['body','clip']
def save(n,it,man): it['man']=json.dumps(man).encode(); write_bin(O+'t.bin',it); bin_to_wasm(O+'t.bin',O+f'g_{n}.wasm'); os.remove(O+'t.bin'); print(n,os.path.getsize(O+f'g_{n}.wasm')//1024,'K',man.get('n',''),flush=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
        async def page(): g=await b.new_page(); g.on('pageerror',lambda e:print('E',str(e)[:300])); await g.goto('http://127.0.0.1:8931/r3d/gear.html?s=64'); await g.wait_for_function('window.EXP===2&&!!window.expArc&&!!window.poseRng&&!!window.snap'); return g
        if 'body' in do:
            g=await page(); await g.evaluate("init('/gear3d/cls/ranger0.glb')"); await g.evaluate("frame()"); cu=json.loads(await g.evaluate("curlHands({r:.0135,k0:.46,pre:1,tx:.25,g:.92})")); await g.evaluate("window.SFL="+os.environ.get("SFL",'["Prune"]')+";splitHead(['Head','bone_5'].filter(n=>B[n]),.6)")
            j=json.loads(await g.evaluate("A=>expArc("+os.environ.get('NT','12000')+",A)",json.load(open(O+'bind_war.json')))); it={q:base64.b64decode(j[q]) for q in ('pos','nor','uv','idx','J','W')}; it['webp']=base64.b64decode(j['tex'].split(',')[1]); save('rng',it,{'n':j['n'],'q':j['q'],'ranges':j['ranges'],'zn':1,'grip':{'R':cu['R'],'L':cu['L']}}); print(j['ranges']); await g.close()
        if 'clip' in do:
            grip=json.loads(read_wasm(O+'g_rng.wasm')['man'])['grip']; gr,gl=json.dumps(grip['R']),json.dumps(grip['L']); g=await page(); await g.evaluate("init('/gear3d/cls/sword1b.glb')"); await g.evaluate("frame()"); await g.evaluate("window.SFL=[\"Permissive\",\"Prune\"];splitHead(['Head','bone_5'].filter(n=>B[n]),.6)")
            await g.evaluate("mkIdle(); window.IDR=[]; window.IDK=Object.fromEntries(Object.keys(B).map(k=>[k,1])); ['Shoulder','Elbow','Wrist','Collar'].forEach(k=>{IDK['L_'+k]=.7;IDK['R_'+k]=.7}); IDK.Head=.75; ['Hip','Knee','Ankle','Foot'].forEach(k=>{IDK['L_'+k]=1;IDK['R_'+k]=1}); legRest(); B.Head.scale.setScalar(.82)")
            I=json.loads(await g.evaluate("JSON.stringify(Object.fromEntries(Object.entries(RNP).map(([k,v])=>[k,{n:v.n,gs:v.gs?Array.from({length:v.n},(_,i)=>+kcur(v.gs,i*v.N*(v.ext||1)/v.n,1).toFixed(3)):0,u:v.N?+(v.n/(v.N*(v.ext||1))).toFixed(5):0}])))")); I={'walk':{'n':16},'run':{'n':16},'runb':{'n':16},**I}; it={}; C={}
            for nm,x in I.items():
                n=x['n']; call=f"gaitRng('{nm}',k/16,{gr},{gl})" if nm in ('walk','run','runb') else f"poseRng('{nm}',k,{gr},{gl})"
                R=json.loads(await g.evaluate(f"(()=>{{ const o={{skin:[],Head:[],R_Wrist:[],L_Wrist:[],e:[0,0]}}; window.__px=null; for(let k=0;k<{n};k++){{ const r={call}; o.e[0]=Math.max(o.e[0],r.miss); o.e[1]=Math.max(o.e[1],r.left); const f=JSON.parse(expFrame()); o.skin.push(...f.s); for(const q of ['Head','R_Wrist','L_Wrist']) o[q].push(...f[q]); }} return JSON.stringify(o); }})()"))
                e=R.pop('e'); q=max(abs(np.array(v)).max() for v in R.values())/32767
                for k,v in R.items(): it[f'{nm}.{k}']=np.round(np.array(v)/q).astype('<i2').tobytes()
                C[nm]={'n':n,'bones':len(R['skin'])//(12*n),'s':float(q),**{k:x[k] for k in ('gs','u') if x.get(k)}}; print(nm,n,'못 미친 거리',e)
            save('wsg',it,{'clip':C}); await g.close()
        await b.close()
asyncio.run(main())
