# 전사 스킬 동작 묶음 → out/g_wsk.wasm (뼈 행렬만, 16비트 정수로 줄여 담는다). 이름 뒤 H = 도끼·둔기용
import sys,asyncio,json,base64,os,numpy as np
from playwright.async_api import async_playwright
sys.path.insert(0,'/home/claude/deploy3'); from bundle import write_bin,bin_to_wasm,read_wasm
O='/home/claude/gear3d/out/'; AP='ap' in sys.argv[1:]   # ap = 견습기사(한손검+방패) → g_wsa.wasm
async def main():
    man=json.loads(read_wasm(O+'g_war.wasm')['man']); gr,gl=json.dumps(man['grip']['R']),json.dumps(man['grip']['L'])
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']); g=await b.new_page(); g.on('pageerror',lambda e:print('E',str(e)[:300])); await g.goto('http://127.0.0.1:8931/r3d/gear.html?s=64'); await g.wait_for_function('window.EXP===2&&!!window.WK&&!!window.snap&&!!window.poseSk&&!!window.poseOne')
        await g.evaluate("init('/gear3d/cls/sword1b.glb')"); await g.evaluate("frame()"); await g.evaluate("window.SFL=[\"Permissive\",\"Prune\"];splitHead(['Head','bone_5'].filter(n=>B[n]),.6)")
        await g.evaluate("mkIdle(); window.IDR=[]; window.IDK=Object.fromEntries(Object.keys(B).map(k=>[k,1])); ['Shoulder','Elbow','Wrist','Collar'].forEach(k=>{IDK['L_'+k]=.7;IDK['R_'+k]=.7}); IDK.Head=.75; ['Hip','Knee','Ankle','Foot'].forEach(k=>{IDK['L_'+k]=1;IDK['R_'+k]=1}); legRest(); B.Head.scale.setScalar(.82)")
        if os.environ.get('OHJ'): await g.evaluate(open(os.environ['OHJ']).read())   # 자세 비교용
        N=await g.evaluate("Object.fromEntries(Object.entries("+("OHP" if AP else "SKP")+").map(([k,v])=>[k,v.n]))"); it={}; C={}; call=lambda nm,n,h:(f"gaitOne('{nm}',k/16,{gr},{gl})" if nm[:4] in('walk','run','run2','run3') else f"poseOne('{nm}',k,{gr},{gl})") if AP else f"poseSk('{nm}',k,{gr},{gl},{h})"; F='g_wsa.wasm' if AP else 'g_wsk.wasm'
        if AP: N={'walk':16,'run':16,**({k:16 for k in('walk2','walk3','run2','run3')} if os.environ.get('OHJ') else {}),**N}
        for h in ((0,) if AP else (0,1)):
            if h: await g.evaluate('haftOn(true)')
            for nm,n in N.items():
                R=json.loads(await g.evaluate(f"(()=>{{ const o={{skin:[],Head:[],R_Wrist:[],L_Wrist:[],e:[0,0]}}; window.__px=null; for(let k=0;k<{n};k++){{ const r={call(nm,n,h)}; o.e[0]=Math.max(o.e[0],r.miss); o.e[1]=Math.max(o.e[1],r.left); const f=JSON.parse(expFrame()); o.skin.push(...f.s); for(const q of ['Head','R_Wrist','L_Wrist']) o[q].push(...f[q]); }} return JSON.stringify(o); }})()"))
                e=R.pop('e'); q=max(abs(np.array(v)).max() for v in R.values())/32767; key=nm+('H' if h else '')
                for k,v in R.items(): it[f'{key}.{k}']=np.round(np.array(v)/q).astype('<i2').tobytes()
                C[key]={'n':n,'bones':len(R['skin'])//(12*n),'s':float(q)}
                if not h: print(nm,n,'못 미친 거리 오른손/왼손',e)
        it['man']=json.dumps({'clip':C}).encode(); write_bin(O+'t.bin',it); F=os.environ.get('OHO',F); bin_to_wasm(O+'t.bin',O+F); os.remove(O+'t.bin'); print(F,os.path.getsize(O+F)//1024,'K'); await b.close()
asyncio.run(main())
