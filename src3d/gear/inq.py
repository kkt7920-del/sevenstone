# 이단심판관: 몸(전사 뼈대로 옮김) → g_iqb.wasm, 동작 → g_wsl.wasm.  인자: body clip
import sys,asyncio,json,base64,os,math,numpy as np,cv2
from playwright.async_api import async_playwright
sys.path.insert(0,'/home/claude/deploy3'); from bundle import write_bin,bin_to_wasm,read_wasm
O='/home/claude/gear3d/out/'; do=sys.argv[1:] or ['body','clip']
# 손목 앞뒤 무게를 팔뚝 방향 자리만으로 매끄럽게: 장갑 끝과 팔뚝 살이 똑같이 휘어 찢기지 않는다
WRS='''(()=>{ const T=THREE,g=MESH.geometry,P=g.attributes.position,I=g.attributes.skinIndex,W=g.attributes.skinWeight,bs=MESH.skeleton.bones; mix.stopAllAction(); MESH.skeleton.pose(); root.rotation.y=0; root.updateMatrixWorld(true); const M=MESH.matrixWorld,v=new T.Vector3(); let c0=0;
 for(const s of ['L','R']){ const w=B[s+'_Wrist'].getWorldPosition(new T.Vector3()),e=B[s+'_Elbow'].getWorldPosition(new T.Vector3()),f=w.clone().sub(e).normalize(),wi=bs.findIndex(b=>b.name===s+'_Wrist'),ei=bs.findIndex(b=>b.name===s+'_Elbow');
  for(let i=0;i<P.count;i++){ let t=0,o=[]; for(let c=0;c<4;c++){ const j=I.getComponent(i,c),x=W.getComponent(i,c); if(j===wi||j===ei) t+=x; else if(x>0) o.push([j,x]); } if(t<.5) continue; const d=v.fromBufferAttribute(P,i).applyMatrix4(M).sub(w).dot(f); if(d<-.075) continue; let u=Math.min(1,Math.max(0,(d+.046)/.074)); u=u*u*(3-2*u); if(d>-.05) o=[]; o=o.sort((a,b)=>b[1]-a[1]).slice(0,2); const r=1-o.reduce((a,b)=>a+b[1],0),q=[[wi,r*u],[ei,r*(1-u)],...o]; for(let c=0;c<4;c++){ const z=q[c]||[0,0]; I.setComponent(i,c,z[0]); W.setComponent(i,c,z[1]); } c0++; } }
 I.needsUpdate=W.needsUpdate=true; return c0; })()'''
REF='''(()=>{ const g=MESH.geometry,b=a=>{ const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength); let s=''; for(let i=0;i<u.length;i+=32768) s+=String.fromCharCode.apply(null,u.subarray(i,i+32768)); return btoa(s); },f=(a,c)=>{ const o=new Float32Array(a.count*c); for(let i=0;i<a.count;i++) for(let k=0;k<c;k++) o[i*c+k]=a.getComponent(i,k); return b(o); }; return JSON.stringify({p:f(g.attributes.position,3),n:f(g.attributes.normal,3),u:f(g.attributes.uv,2),i:b(new Uint32Array(IX0)),log:LOG}); })()'''
def save(n,it,man): it['man']=json.dumps(man).encode(); write_bin(O+'t.bin',it); bin_to_wasm(O+'t.bin',O+f'g_{n}.wasm'); os.remove(O+'t.bin'); print(n,os.path.getsize(O+f'g_{n}.wasm')//1024,'K',man.get('n',''),flush=True)
REN='''(()=>{ const to={bone_5:'Head',bone_15:'Pelvis',bone_16:'Pelvis',bone_20:'L_Foot',bone_21:'L_Ankle',bone_25:'R_Foot',bone_26:'R_Ankle'},bs=MESH.skeleton.bones,I=MESH.geometry.attributes.skinIndex; for(const [a,n] of [['bone_20','L_Foot'],['bone_25','R_Foot']]){ const b=bs.find(q=>q.name===a); b.name=n; B[n]=b; delete to[a]; } const mp=bs.map((b,i)=>to[b.name]?bs.findIndex(q=>q.name===to[b.name]):i); for(let i=0;i<I.count;i++) for(let c=0;c<4;c++) I.setComponent(i,c,mp[I.getComponent(i,c)]); I.needsUpdate=true; bs.forEach(b=>{ if(to[b.name]) b.name='Spine1'; }); })()'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
        async def page(): g=await b.new_page(); g.on('pageerror',lambda e:print('E',str(e)[:300])); await g.goto('http://127.0.0.1:8931/r3d/gear.html?s=64'); await g.wait_for_function('window.EXP===2&&!!window.expArc&&!!window.poseInq&&!!window.snap'); return g
        if 'body' in do:
            g=await page(); await g.evaluate("init('/r3d/b_inq.glb')"); await g.evaluate("frame()"); cu={k:json.loads(await g.evaluate(f"gripFrame('{k}')"))['m'] for k in 'RL'}; await g.evaluate(REN); await g.evaluate(WRS); await g.evaluate("window.HDF="+os.environ.get("HDF",".9")); await g.evaluate('window.SFL=["Prune"];splitHead(["Head"],.6)')
            j=json.loads(await g.evaluate("A=>expArc("+os.environ.get('NT','17000')+",A)",json.load(open(O+'bind_war.json')))); it={q:base64.b64decode(j[q]) for q in ('pos','nor','uv','idx','J','W')}; it['webp']=base64.b64decode(j['tex'].split(',')[1]); save('iqb',it,{'n':j['n'],'q':j['q'],'ranges':j['ranges'],'zn':1,'grip':{'R':cu['R'],'L':cu['L']}}); print(j['ranges']); r=json.loads(await g.evaluate(REF)); D=lambda k,t,c:np.frombuffer(base64.b64decode(r[k]),t).reshape(-1,c); np.savez('/tmp/iqx/ref.npz',p=D('p','<f4',3),n=D('n','<f4',3),u=D('u','<f4',2),i=D('i','<u4',3)); print('원본',len(D('i','<u4',3)),r['log']); await g.close()
        if 'clip' in do:
            grip=json.loads(read_wasm(O+'g_iqb.wasm')['man'])['grip']; gr,gl=json.dumps(grip['R']),json.dumps(grip['L']); g=await page(); await g.evaluate("init('/gear3d/cls/sword1b.glb')"); await g.evaluate("frame()"); await g.evaluate("window.SFL=[\"Permissive\",\"Prune\"];splitHead(['Head','bone_5'].filter(n=>B[n]),.6)")
            await g.evaluate("mkIdle(); window.IDR=[]; window.IDK=Object.fromEntries(Object.keys(B).map(k=>[k,1])); ['Shoulder','Elbow','Wrist','Collar'].forEach(k=>{IDK['L_'+k]=.7;IDK['R_'+k]=.7}); IDK.Head=.75; ['Hip','Knee','Ankle','Foot'].forEach(k=>{IDK['L_'+k]=1;IDK['R_'+k]=1}); legRest(); B.Head.scale.setScalar(.82); ['L','R'].forEach(s=>{ B[s+'_Shoulder'].scale.setScalar("+os.environ.get('ARM','.93')+"); B[s+'_Wrist'].scale.setScalar(1/"+os.environ.get('ARM','.93')+"); })")
            I=json.loads(await g.evaluate("JSON.stringify(Object.fromEntries(Object.entries(IQP).map(([k,v])=>[k,{n:v.n,gs:v.gs?Array.from({length:v.n},(_,i)=>+kcur(v.gs,i*v.N*(v.ext||1)/v.n,1).toFixed(3)):0,u:v.N?+(v.n/(v.N*(v.ext||1))).toFixed(5):0}])))")); I={'walk':{'n':16},'run':{'n':16},**I}; it={}; C={}
            for nm,x in I.items():
                n=x['n']; call=f"gaitInq('{nm}',k/16,{gr},{gl})" if nm in ('walk','run','runb') else f"poseInq('{nm}',k,{gr},{gl})"
                R=json.loads(await g.evaluate(f"(()=>{{ const o={{skin:[],Head:[],R_Wrist:[],L_Wrist:[],e:[0,0]}}; window.__px=null; for(let k=0;k<{n};k++){{ const r={call}; o.e[0]=Math.max(o.e[0],r.miss); o.e[1]=Math.max(o.e[1],r.left); const f=JSON.parse(expFrame()); o.skin.push(...f.s); for(const q of ['Head','R_Wrist','L_Wrist']) o[q].push(...f[q]); }} return JSON.stringify(o); }})()"))
                e=R.pop('e'); q=max(abs(np.array(v)).max() for v in R.values())/32767
                for k,v in R.items(): it[f'{nm}.{k}']=np.round(np.array(v)/q).astype('<i2').tobytes()
                C[nm]={'n':n,'bones':len(R['skin'])//(12*n),'s':float(q),**{k:x[k] for k in ('gs','u') if x.get(k)}}; print(nm,n,'못 미친 거리',e)
            print('팔', await g.evaluate("(()=>{const V=()=>new THREE.Vector3(),q=n=>B[n].getWorldPosition(V());return [q('L_Shoulder').distanceTo(q('L_Elbow')),q('L_Elbow').distanceTo(q('L_Wrist')),B.L_Wrist.getWorldScale(V()).x]})()"))
            save('wsi',it,{'clip':C}); await g.close()
        await b.close()
asyncio.run(main())
