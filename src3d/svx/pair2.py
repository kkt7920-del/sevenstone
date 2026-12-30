import asyncio,os,json
from playwright.async_api import async_playwright
s0=open('/tmp/sfv.py').read(); INIT=s0.split('INIT="""')[1].split('"""')[0]; src=open('/tmp/mt.py').read(); SET=src.split('await pg.evaluate("""()=>{ try{closeDialog()}')[1].split('""")')[0]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
    for c in os.environ['C'].split(','):
      pg=await b.new_page(viewport={'width':700,'height':500}); await pg.add_init_script(INIT); E=[]; pg.on('pageerror',lambda e:E.append(str(e)[:200])); pg.on('console',lambda m:E.append(m.text[:200]) if m.type in('error','warning') and 'ERR_' not in m.text and 'Failed' not in m.text and 'GL' not in m.text else None)
      await pg.goto('http://127.0.0.1:8795/index.html',wait_until='domcontentloaded'); await pg.wait_for_selector('[data-pick]',state='attached',timeout=60000); await pg.evaluate("(c)=>{document.querySelector('[data-pick='+c+']').click()}",c); await pg.wait_for_timeout(3000)
      await pg.evaluate("()=>{try{closeDialog()}catch(_){}; document.querySelectorAll('#prologue').forEach(e=>e.hidden=true); Q.stage=4; travel('c1saw')}")
      for _ in range(60):
        await pg.wait_for_timeout(1000)
        if await pg.evaluate("()=>time>2.5"): break
      await pg.evaluate("()=>{ try{closeDialog()}"+SET); await pg.evaluate("()=>{ window.__ts=performance.now()+20; window.__manual=true; render=()=>{}; updHud=()=>{}; toast=()=>{}; }")
      for f in (0,1):
        r=await pg.evaluate("""(F)=>{ window.__S=null; P.lvl=60; if(P.form!==F) try{switchForm(F)}catch(_){P.form=F} for(let i=0;i<40;i++) P.skills[F+':'+i]=20; const cf=P.cls+':'+F, S=curForm().s, ok=S.map((s,i)=>i).filter(mgxSkOk), out={cf,n:ok.length,bad:[],r:{}}; const M=['same','chain','load'], SUB={same:['big','dup'],chain:['fast','end'],load:['spread','boom']}; let e=0; const wr=console.warn; console.warn=function(){ e++; out.bad.push([].join.call(arguments,' ').slice(0,120)); };
          P.gear.head=makeItem('head',40,5,P.cls,F); P.gear.hands=makeItem('hands',40,5,P.cls,F); P.gear.head.set=P.gear.head.set||'ash'; P.gear.hands.set='ash'; P.gear.head.set='mist'; recalc();
          const D={}; let miss=[]; for(let k=0;k<ok.length*3;k++){ const a=ok[k%ok.length], b=ok[(k*5+3+(k/ok.length|0))%ok.length]; if(a===b) continue; const m=M[(k+(k/ok.length|0))%3]; monsters.length=0; timers.length=0; SKFX.length=0; projs.length=0; hazards.length=0; effects.length=0; P.x=P0.x; P.y=P0.y; P.dash=P.leap=P.moveTo=P.charge=null; P.spin=0; P.hp=P.maxhp=1e7; P.mp=P.maxmp=1e5; P.alive=true; P.skT=99; const Q2=[]; for(let i=0;i<6;i++){ const q=spawnMonster('c5mason',P.x+1.2+(i%3)*.7,P.y-.8+(i/3|0)*.9,40); q.maxhp=q.hp=1e9; q.dmg=0; q.def=Object.assign({},q.def,{spd:.001,cd:99}); Q2.push(q); } P.target=Q2[0]; P.fdx=1; P.fdy=0;
            P.gear.head.mg=cf+':'+a; P.gear.hands.mg=cf+':'+b; const RR=['r1','r2','r3','r4','r5','r6','r7','r8','r9'],KK=[['k_blade','blade'],['k_ward','ward'],['k_rush','rush']]; P.mgm=P.mgm||{}; P.mgm[cf]=9999; P.mgwT=0; P.mgs[cf+'|'+a+'|'+b]=['i_'+m,m,'c_'+SUB[m][k%2],SUB[m][k%2],...RR,...RR,...RR,...RR,...KK[k%3],...KK[(k+1)%3]]; mgxRe(); P.skillCd=P.skillCd.map(()=>0); let nb=0; const f0=S[b].fn; S[b].fn=function(){ nb++; return f0.apply(this,arguments); }; try{ useSkill(a,true,{x:Q2[0].x,y:Q2[0].y}); for(let t=0;t<90;t++) __step(33); }catch(x){ out.bad.push(S[a].name+'+'+S[b].name+' '+m+' '+String(x).slice(0,140)); } S[b].fn=f0; if(!nb) miss.push(S[a].name+'+'+S[b].name+' '+m); if(!isFinite(P.x)||!isFinite(P.hp)) out.bad.push('NaN '+S[a].name); const dm=Q2.reduce((s,q)=>s+(1e9-q.hp),0)/P.power; (D[m]=D[m]||[]).push(Math.round(dm)); }
          console.warn=wr; for(const m in D){ const L=D[m].sort((x,y)=>x-y); out.r[m]=[L[0],L[L.length>>1],L[L.length-1]]; } out.miss=miss.slice(0,12); out.nm=miss.length; out.bad=[...new Set(out.bad)].slice(0,6); return out; }""",f); print(json.dumps(r,ensure_ascii=False),E[:4],flush=True); E.clear()
      await pg.close()
    await b.close()
asyncio.run(main())
