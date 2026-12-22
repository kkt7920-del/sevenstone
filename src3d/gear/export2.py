# 직업별 몸·투구·무기를 하나씩 작은 묶음으로 내보낸다 → out/g_<이름>.wasm, out/man2.json, out/thumb.webp
import sys,os; exec(open('/tmp/g1.py').read().split('async def main')[0])
import json,numpy as np
sys.path.insert(0,'/home/claude/deploy3'); from bundle import write_bin,bin_to_wasm
O='/home/claude/gear3d/out/'; only=sys.argv[1:]
CLS={'inq':'inq/rebuild/inq_body2','mage':'mage2/model','tamer':'tamer/m_BASE','elem':'tamer/t1s','war':'gear3d/cls/sword1b'}
CARRY={'war'}
G4='c4mon/glb/'
HEL={'steel':('r3d/c3_gladC',1.42,0),'plume':('r3d/c3b_dagan',1.5,0),'glad':('r3d/c3_gladA',1.5,-.035),'horn':('r3d/d2_guard',1.22,-.01),'kettle':('r3d/c3b_or',1.3,0),'hood':(G4+'176dae3e9edb67e635e77b983ed266af',1.25,0),'exec':(G4+'adb2a9e36982cbaa132b57dcb616fe37',1.25,0)}
# 파일, 쥐는 높이, 길이, 뒤집기, 돌리기
W={k:(f'gear3d/w/{k}',.27,.56,0,0) for k in ['t1','t2','t3','t4']+[f'L{i}' for i in range(1,9)]+[f'M{i}' for i in range(1,6)]+[f'S{i}' for i in range(1,9)]}
W.update({'sword':('r3d/w_sword',.14,.68,0,0),'khopesh':('r3d/w_khopesh',.16,.6,0,0),'axe':('r3d/w_axe',.35,.62,0,0),'spear':('r3d/w_spear',.45,1.15,0,0),'club':('r3d/w_club',.24,.55,1,0),'sickle':('r3d/w_sickle',.2,.42,0,0),
 'frost':('mage2/staff',.5,1.0,0,0),'staff':('r3d/w_staff',.5,1.0,0,0),'scepter':('r3d/w_scepter',.42,.8,0,0),'bscep':('r3d/w_bscep',.42,.9,1,0),'whip':('r3d/w_whip',.16,.46,1,0),'flute':('tamer/m_flute_item',.4,.34,0,0),'shield':('r3d/w_buckler',.5,.42,0,0)})
def put(items,j):
    for q in ('pos','nor','uv','idx','J','W'):
        if q in j: items[q]=base64.b64decode(j[q])
    items['webp']=base64.b64decode(j['tex'].split(',')[1]); return {'n':j['n'],'q':j['q'],'ranges':j['ranges']}
def save(n,items,man): items['man']=json.dumps(man).encode(); write_bin(O+'t.bin',items); bin_to_wasm(O+'t.bin',O+f'g_{n}.wasm'); os.remove(O+'t.bin'); print(n,os.path.getsize(O+f'g_{n}.wasm')//1024,'K',man.get('n',''),flush=True)
TH='''(M)=>{ const T=THREE,s=new T.Scene(); s.add(new T.HemisphereLight(0xfff6e8,0x6a5c50,2.6)); const d=new T.DirectionalLight(0xfff0d8,2.8); d.position.set(-2,4,3); s.add(d); const o=M.o, k=new T.Mesh(o.geometry,o.material); k.matrixAutoUpdate=false; k.matrix.copy(M.m); s.add(k); if(M.r) { const g=new T.Group(); s.add(g); g.add(k); g.rotation.set(...M.r); } s.updateMatrixWorld(true); const b=new T.Box3(),v=new T.Vector3(),P=o.geometry.attributes.position,I=o.geometry.index.array; for(let i=0;i<I.length;i+=7) b.expandByPoint(v.fromBufferAttribute(P,I[i]).applyMatrix4(k.matrixWorld)); const c=b.getCenter(new T.Vector3()),z=b.getSize(new T.Vector3()),h=Math.max(z.x,z.y)*.55; const cam=new T.OrthographicCamera(-h,h,h,-h,.01,50); cam.position.set(c.x,c.y,c.z+10); cam.lookAt(c); return snap(s,cam); }'''
async def main():
    man={'cls':{},'hel':{},'wp':{}}
    if os.path.exists(O+'man2.json'): man=json.load(open(O+'man2.json'))
    os.makedirs(O+'th',exist_ok=True)
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
        async def page():
            g=await b.new_page(); g.on('pageerror',lambda e:print('E',str(e)[:200])); await g.goto('http://127.0.0.1:8931/r3d/gear.html?s=128'); await g.wait_for_function('window.EXP===2&&!!window.WK&&!!window.snap'); return g
        for c,f in CLS.items():
            if only and c not in only and 'BODY' not in only: continue
            g=await page(); await g.evaluate(f"init('/{f}.glb')"); await g.evaluate("frame()"); await g.evaluate('fixCoat(1,.45)') if c=='mage' else 0; await g.evaluate("window.SFL=[\"Permissive\",\"Prune\"];splitHead(['Head','bone_5'].filter(n=>B[n]),.6)")
            it={}; bind=json.loads(await g.evaluate('bindOf()')) if c=='war' else None
            if bind: json.dump(bind,open(O+'bind_war.json','w'))
            m=put(it,json.loads(await g.evaluate("expWear(11000)" if c=='war' else "expBody(11000)"))); m['zn']=1 if c=='war' else 0; m['grip']={s:[round(x,5) for x in json.loads(await g.evaluate(f"gripFrame('{s}')"))['m']] for s in 'RL'}
            await g.evaluate("mkIdle(); window.IDR=[]; window.IDK=Object.fromEntries(Object.keys(B).map(k=>[k,1])); ['Shoulder','Elbow','Wrist','Collar'].forEach(k=>{IDK['L_'+k]=.7;IDK['R_'+k]=.7}); IDK.Head=.75; ['Hip','Knee','Ankle','Foot'].forEach(k=>{IDK['L_'+k]=1;IDK['R_'+k]=1}); legRest();"); await g.evaluate('B.Head.scale.setScalar(.82)') if c=='war' else 0   # 전사는 머리를 조금 작게 (투구도 함께 맞춰진다)
            # 무기 방향이 (바깥 .5, 위 .7, 앞 .4)에 가장 가깝도록 손목 돌림을 찾는다
            best=[1,0] if c in CARRY else await g.evaluate("""(gm)=>{ const Y=new THREE.Vector3(gm[1],gm[5],gm[9]), want=new THREE.Vector3(-.52,.72,.42).normalize(), out=[]; for(let a=-1;a<=2.6;a+=.05){ let s=0; for(const t of [0,.25,.5,.75]){ poseGait('walk',t); abd(-.18); twist(a*.56,a*.44); root.updateMatrixWorld(true); s+=Y.clone().transformDirection(B.R_Wrist.matrixWorld).dot(want); } out.push([s/4,a]); } out.sort((x,y)=>y[0]-x[0]); return out[0]; }""",m['grip']['R']); print(c,'twist',best)
            a=best[1]; m['clip']={}
            for cl in ('walk','run','idle'):
                S=[];H=[];R=[];L=[]
                for k in range(16):
                    if c=='war' and cl=='run': await g.evaluate(f"runWar({k/16},{json.dumps(m['grip']['R'])})"); j=json.loads(await g.evaluate('expFrame()')); S+=j['s'];H+=j['Head'];R+=j['R_Wrist'];L+=j['L_Wrist']; continue
                    if c not in CARRY and cl=='run': await g.evaluate(f"runCls('{c}',{k/16},{json.dumps(m['grip']['R'])})"); j=json.loads(await g.evaluate('expFrame()')); S+=j['s'];H+=j['Head'];R+=j['R_Wrist'];L+=j['L_Wrist']; continue
                    await g.evaluate(f"poseGait('{cl}',{k/16});freeArm('{cl}',{k/16});{'' if c in CARRY else 'abd(-.18)'}" if cl!='idle' else f"poseStand({k/16});{'' if c in CARRY else 'abd(-.08)'}"); await g.evaluate(f"shoulderCarry({json.dumps(m['grip']['R'])},{k/16},{1 if cl!='idle' else 0})" if c in CARRY else f"twist({a*.56},{a*.44})"); j=json.loads(await g.evaluate("expFrame()")); S+=j['s'];H+=j['Head'];R+=j['R_Wrist'];L+=j['L_Wrist']
                it[cl+'.skin']=np.array(S,'<f4').tobytes()
                for n,x in (('Head',H),('R_Wrist',R),('L_Wrist',L)): it[f'{cl}.{n}']=np.array(x,'<f4').tobytes()
                m['clip'][cl]={'n':16,'bones':len(S)//192}
            if c=='war':   # 기본 공격: 44장, 한 장 0.02초 (게임은 빠른 부분만 촘촘히 골라 쓴다)
                S=[];H=[];R=[];L=[]
                for k in range(44): await g.evaluate(f"atkAt({k/44},{json.dumps(m['grip']['R'])},{json.dumps(m['grip']['L'])})"); j=json.loads(await g.evaluate('expFrame()')); S+=j['s'];H+=j['Head'];R+=j['R_Wrist'];L+=j['L_Wrist']
                it['atk.skin']=np.array(S,'<f4').tobytes()
                for n,x in (('Head',H),('R_Wrist',R),('L_Wrist',L)): it[f'atk.{n}']=np.array(x,'<f4').tobytes()
                m['clip']['atk']={'n':44,'bones':len(S)//528}
            if c=='war':   # 도끼·둔기는 메는 방향이 달라 동작을 한 벌 더 둔다 (이름 뒤에 H)
                gr=json.dumps(m['grip']['R']); gl=json.dumps(m['grip']['L']); await g.evaluate('haftOn(true)')
                for cl,n in (('idle',16),('walk',16),('run',16),('atk',44)):
                    S=[];H=[];R=[];L=[]
                    for k in range(n):
                        t=k/n; await g.evaluate({'idle':f'poseStand({t});shoulderCarry({gr},{t},0)','walk':f"poseGait('walk',{t});freeArm('walk',{t});shoulderCarry({gr},{t},1)",'run':f'runWar({t},{gr})','atk':f'atkAt({t},{gr},{gl})'}[cl]); j=json.loads(await g.evaluate('expFrame()')); S+=j['s'];H+=j['Head'];R+=j['R_Wrist'];L+=j['L_Wrist']
                    it[cl+'H.skin']=np.array(S,'<f4').tobytes()
                    for q,x in (('Head',H),('R_Wrist',R),('L_Wrist',L)): it[f'{cl}H.{q}']=np.array(x,'<f4').tobytes()
                    m['clip'][cl+'H']={'n':n,'bones':len(S)//(12*n)}
            save(c,it,m); man['cls'][c]=1; await g.close()
        for n,f in {'osteel':'gear3d/cls/steel0'}.items():   # 전사 옷 한 벌 (갑옷·장갑·신발)
            if only and n not in only: continue
            g=await page(); await g.evaluate(f"init('/{f}.glb')"); await g.evaluate("frame()"); await g.evaluate("window.SFL=[\"Permissive\",\"Prune\"];splitHead(['Head','bone_5'].filter(n=>B[n]),.6)"); it={}; save(n,it,put(it,json.loads(await g.evaluate("A=>expWear(12000,A)",json.load(open(O+'bind_war.json')))))); await g.close()
        g=await page(); await g.evaluate("init('/inq/rebuild/inq_body2.glb')")
        for n,(f,s,y) in HEL.items():
            if only and n not in only: continue
            print(n,await g.evaluate(f"takeHead('/{f}.glb','{n}',['Head','bone_5','Neck'].slice(0,2),.6,{{}})")); x=f"new THREE.Matrix4().makeScale({s},{s},{s}).setPosition(0,{y},0)"
            open(O+f'th/{n}.png','wb').write(base64.b64decode((await g.evaluate(f"({TH})({{o:window['{n}'],m:{x},r:[.25,-.6,0]}})")).split(',')[1])); it={}; save(n,it,put(it,json.loads(await g.evaluate(f"expGeo(window['{n}'],2600,1024,{x})")))); man['hel'][n]=1
        for n,(f,gt,ln,fl,tn) in W.items():
            if only and n not in only: continue
            await g.evaluate(f"itemGrip('/{f}.glb',{gt},{ln},{'true' if fl else 'false'},{tn})"); open(O+f'th/{n}.png','wb').write(base64.b64decode((await g.evaluate(f"({TH})({{o:IT.M,m:IT.m,r:[0,0,-.5]}})")).split(',')[1])); it={}; save(n,it,put(it,json.loads(await g.evaluate("expItem(3000,1024)")))); man['wp'][n]=1
        for n in ['great','gs2','gs3','gs4','ax1','ax2','ax3','ax4','mc1','mc2','mc3','mc4']+[a+x for x in 'RELMS' for a in ('gs','ax','mc')]:   # 직접 만든 양손 무기
            if only and n not in only and not ('2H' in only and n[-1] not in 'RELMS') and not ('RAR' in only and n[-1] in 'RELMS'): continue
            await g.evaluate(f"(()=>{{ const M=make2H('{n}'); window.IT={{M,m:new THREE.Matrix4().makeScale(.84,.84,.84)}}; }})()"); open(O+f'th/{n}.png','wb').write(base64.b64decode((await g.evaluate(f"({TH})({{o:IT.M,m:IT.m,r:[0,0,-.72]}})")).split(',')[1])); it={}; save(n,it,put(it,json.loads(await g.evaluate(f"expItem({6500 if n in ('gsM','gsS') else 9000},1024)")))); man['wp'][n]=1
        json.dump(man,open(O+'man2.json','w')); print(await g.evaluate("JSON.stringify(LOG.slice(-3))")); await b.close()
asyncio.run(main())
