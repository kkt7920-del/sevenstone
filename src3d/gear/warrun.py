# 전사 달리기만 다시 뽑아 g_wsw 에 넣는다 (run · runH)
import sys,asyncio,json,numpy as np
from playwright.async_api import async_playwright
import os; sys.path.insert(0,'/home/claude/deploy3'); from bundle import write_bin,bin_to_wasm,read_wasm
O='/home/claude/gear3d/out/'; D='/home/claude/deploy2/anim/gear/'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server'])
        g=await b.new_page(); g.on('pageerror',lambda e:print('E',str(e)[:200])); await g.goto('http://127.0.0.1:8931/r3d/gear.html?s=64'); await g.wait_for_function('window.EXP===2&&!!window.WK&&!!window.snap')
        await g.evaluate("init('/gear3d/cls/sword1b.glb')"); await g.evaluate("frame()"); await g.evaluate("window.SFL=[\"Permissive\",\"Prune\"];splitHead(['Head','bone_5'].filter(n=>B[n]),.6)")
        gr=json.dumps(json.loads(read_wasm(D+'g_war.wasm')['man'])['grip']['R'])
        await g.evaluate("mkIdle(); window.IDR=[]; window.IDK=Object.fromEntries(Object.keys(B).map(k=>[k,1])); ['Shoulder','Elbow','Wrist','Collar'].forEach(k=>{IDK['L_'+k]=.7;IDK['R_'+k]=.7}); IDK.Head=.75; ['Hip','Knee','Ankle','Foot'].forEach(k=>{IDK['L_'+k]=1;IDK['R_'+k]=1}); legRest(); B.Head.scale.setScalar(.82)")
        if len(sys.argv)>1: await g.evaluate("window.WR="+sys.argv[1])
        it=read_wasm(D+'g_wsw.wasm'); m=json.loads(it.pop('man'))
        for nm in ('run','runH'):
            if nm=='runH': await g.evaluate('haftOn(true)')
            R=json.loads(await g.evaluate(f"(()=>{{ const o={{skin:[],Head:[],R_Wrist:[],L_Wrist:[]}}; for(let k=0;k<16;k++){{ runWar(k/16,{gr}); const f=JSON.parse(expFrame()); o.skin.push(...f.s); for(const q of ['Head','R_Wrist','L_Wrist']) o[q].push(...f[q]); }} return JSON.stringify(o); }})()"))
            q=max(abs(np.array(v)).max() for v in R.values())/32767; s0=m['clip'][nm]['s']
            for k,v in R.items(): old=np.frombuffer(it[f'{nm}.{k}'],'<i2')*s0; print(nm,k,'차이',np.abs(old-np.array(v)).max().round(4)); it[f'{nm}.{k}']=np.round(np.array(v)/q).astype('<i2').tobytes()
            m['clip'][nm]['s']=float(q)
        it['man']=json.dumps(m).encode(); write_bin('/tmp/t.bin',it); bin_to_wasm('/tmp/t.bin',O+'g_wsw_t.wasm'); os.remove('/tmp/t.bin'); await b.close()
asyncio.run(main())
