# 이단심판관 몸·투구·무기를 게임용 한 묶음(gear_inq.wasm)으로 내보낸다
import sys; exec(open('/tmp/g1.py').read().split('async def main')[0])
import json,numpy as np
sys.path.insert(0,'/home/claude/deploy3'); from bundle import write_bin,bin_to_wasm
N="['Head','bone_5']"; O='/home/claude/gear3d/out/'
def put(items,k,j):
    h={'n':j['n'],'ranges':j['ranges']}
    for q in ('pos','nor','uv','idx','J','W'):
        if q in j: items[f'{k}.{q}']=base64.b64decode(j[q])
    items[f'{k}.webp']=base64.b64decode(j['tex'].split(',')[1]); return h
async def main():
    items={}; man={'item':{},'clip':{}}
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']); g=await b.new_page(); g.on('pageerror',lambda e:print('E',e))
        await g.goto('http://127.0.0.1:8931/r3d/gear.html?s=64'); await g.wait_for_function('!!window.EXP&&!!window.WK')
        await g.evaluate("init('/inq/rebuild/inq_body2.glb')"); print('h',await g.evaluate("frame()")); print(await g.evaluate(f"splitHead({N},.6)"))
        man['body']=put(items,'body',json.loads(await g.evaluate("expBody(13000)")))
        for u,n,s,y in (('r3d/c3_gladC','steel',1.42,0),('r3d/c3b_dagan','plume',1.5,0),('r3d/c3_gladA','glad',1.5,-.035)):
            await g.evaluate(f"takeHead('/{u}.glb','{n}',{N},.6,{{}})"); man['item'][n]=put(items,n,json.loads(await g.evaluate(f"expRigid(window['{n}'],2600,512,new THREE.Matrix4().makeScale({s},{s},{s}).setPosition(0,{y},0))"))); man['item'][n]['bone']='Head'
        for f,n,v,s,t in (('w_mace2','mace','MACE',1,3000),('w_sword','sword','SWORD',1.12,1600)):
            await g.evaluate(f"addItem('/r3d/{f}.glb','R_Wrist','{v}')"); pl=json.load(open(f'/home/claude/evenstone/src3d/gear/v_{v}.json'))[0]
            man['item'][n]=put(items,n,json.loads(await g.evaluate(f"(()=>{{let M=null;{v}.traverse(o=>{{if(o.isMesh)M=o}}); {v}.position.set(0,0,0);{v}.updateMatrix(); const A=new THREE.Matrix4().compose(new THREE.Vector3().fromArray({pl['position']}),new THREE.Quaternion().fromArray({pl['quaternion']}),new THREE.Vector3().fromArray({pl['scale']}).multiplyScalar({s})); let L=M.matrix.clone(),q=M.parent; while(q&&q!=={v}){{L.premultiply(q.matrix);q=q.parent;}} return expRigid({v},{t},512,A.multiply(L)); }})()"))); man['item'][n]['bone']='R_Wrist'
        await g.evaluate("mkIdle(); window.IDR=[]; window.IDK=Object.fromEntries(Object.keys(B).map(k=>[k,1])); ['Shoulder','Elbow','Wrist','Collar'].forEach(k=>{IDK['L_'+k]=.7;IDK['R_'+k]=.7}); IDK.Head=.75; mix.stopAllAction(); poseIdle(0); window.FL=lowY();")
        for c,nf in (('walk',16),('idle',16)):
            S=[];H=[];R=[]
            for f in range(nf):
                await g.evaluate(f"poseWalk({f/nf},FL)" if c=='walk' else f"mix.stopAllAction();poseIdle({f/nf})"); await g.evaluate("abd(-.18);twist(1.1,.85)" if c=="walk" else "abd(-.08);twist(1.1,.85)"); j=json.loads(await g.evaluate("expFrame()")); S+=j['s'];H+=j['Head'];R+=j['R_Wrist']
            items[f'{c}.skin']=np.array(S,'<f4').tobytes(); items[f'{c}.Head']=np.array(H,'<f4').tobytes(); items[f'{c}.R_Wrist']=np.array(R,'<f4').tobytes(); man['clip'][c]={'n':nf,'bones':len(S)//12//nf}
        print(await g.evaluate("JSON.stringify(LOG)")); await b.close()
    items['man.json']=json.dumps(man).encode()
    write_bin(O+'gear_inq.bin',items); bin_to_wasm(O+'gear_inq.bin',O+'gear_inq.wasm')
    print({k:len(v) for k,v in items.items()}, os.path.getsize(O+'gear_inq.wasm')); print(json.dumps(man))
import os
asyncio.run(main())
