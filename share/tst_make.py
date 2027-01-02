# 시험용 만렙 캐릭터 16명 만들기: 게임을 실제로 켜서 게임의 장비·저장 함수로 만든다 → tstch.json
import json,sys
from playwright.sync_api import sync_playwright
JS=r"""([cls,f])=>{
  P=null; startGame(cls,null); started=true; const C=CLASSES[cls], F=C.forms[f]; P.form=f; P.lvl=500; P.xp=0;
  // 능력치: 주 능력치·부 능력치·체력에 나누어 모두 씀
  const n=3*499, main=F.main, sub=F.sub; P.stats={...C.stats}; const put=(k,v)=>P.stats[k]=(P.stats[k]||0)+v; const ord=[main,sub,'str','int','vit'].filter((k,i,A)=>k!=='agi'&&k!=='luk'&&k!=='vit'&&A.indexOf(k)===i), A1=ord[0], A2=ord[1]; const a=Math.round(n*.5), b=Math.round(n*.2); put(A1,a); put(A2,b); put('vit',n-a-b); P.points=0;
  // 스킬: 두 직업 모두 끝까지
  P.skills={}; for(const g of [0,1]){ C.forms[g].s.forEach((s,i)=>{ if(s&&s.name&&!skHidden(cls,g,i)&&!(cls==='tamer'&&g===0&&typeof AL_U!=='undefined'&&AL_U.includes(i))) P.skills[g+':'+i]=skMaxOf(g,i); }); (C.forms[g].p||[]).forEach((s,i)=>{P.skills[g+':p'+i]=skMaxOf(g,'p'+i)}); } P.spts=0;
  const fin=(it,kind)=>{ it.enh=10; it.sock=3; const G=sockGroup(it)==='weapon'?[0,0,3]:sockGroup(it)==='jewel'?[1,3,3]:[2,4,4]; it.gems=G.map(t=>[t,4]); rebuildItem(it); return it; };
  const W={powerP:4,skillP:3,hpP:1.5,critD:1,cdr:2,[A1+'P']:3,[A2+'P']:1.2,vitP:1,haste:.5,armorP:.4,mpP:.4}, val=it=>{ let v=0; for(const k in it.st) v+=(W[k]||0)*it.st[k]; if(it.st.agi||it.st.agiP) v-=50; return v; };
  const best=(fn,ok,N)=>{ let B=null,bv=-1e9,c=0; for(let t=0;t<900&&c<N;t++){ const it=fn(); if(ok&&!ok(it)) continue; c++; const v=val(it); if(v>bv){ bv=v; B=it; } } return B; };
  const mk=(slot,rar,g,ok)=>best(()=>makeItem(slot,500,rar,cls,g),ok,40);
  const sk=(g,nm)=>C.forms[g].s.findIndex(s=>s&&s.name===nm), PS=(g,w)=>PSX_SETS[cls+':'+g+':'+w];
  // 한 벌로 보이게 직업마다 갑옷 계열을 하나로: K 기사 · B 야수 · D 용린 · R 비전 · M 성전 · W 천익 (직업마다 나오는 계열이 정해져 있어, 원하는 차례대로 있는 것을 고른다)
  const WANT={'sword:0':'KM','sword:1':'DB','lance:0':'KM','lance:1':'BR','rogue:0':'DBR','rogue:1':'BK','priest:0':'WMR','priest:1':'MK','mage:0':'RKM','mage:1':'BM','mech:0':'KW','mech:1':'WK','gun:0':'KB','gun:1':'MK','tamer:0':'RM','tamer:1':'RM'}, FAM={};
  for(const g of [0,1]){ const q=new Set(); for(const s of ['head','armor','hands','feet']){ const z=new Set(); IT_BUSY=1; try{ for(let i=0;i<60;i++) z.add(makeItem(s,500,5,cls,g).gk); }finally{IT_BUSY=0;} q.size||s!=='head'?[...q].forEach(k=>z.has(k)||q.delete(k)):z.forEach(k=>q.add(k)); } const L=[...WANT[cls+':'+g]].filter(k=>q.has(k)); FAM[cls+':'+g]=L[0]||[...q][0]; }
  const setPc=(slot,S)=>{ IT_BUSY=1; let it; try{ it=best(()=>makeItem(slot,500,5,cls,+S.cf.split(':')[1]),x=>x.rar===5&&x.gk===FAM[S.cf],30); }finally{IT_BUSY=0;} it.set=S.id; it.ln=S.n; return fin(it); };
  const wp=(slot,g,rar,i)=>{ const it=mk(slot,rar,g,x=>x.slot===slot&&x.rar===rar&&x.fm===g&&!x.uq&&!(x.set)); it.sv={id:cls+':'+g+':'+i,v:rar===4?'xm':'xl'}; return fin(it); };
  const svL=g=>Object.keys(SFV_T).filter(k=>k.startsWith(cls+':'+g+':')).map(k=>+k.split(':')[2]);
  const G={}; for(const s of SLOTS) G[s]=null; const used={};
  const pick=(g,k)=>{ const L=svL(g), pref=[...PS(g,'a').s,...PS(g,'b').s].map(x=>sk(g,x)).filter(i=>L.includes(i)), all=[...new Set([...pref,...L])]; return all[k]; };
  for(const g of [f,1-f]){ const q=g===f?'':'2'; G['weapon'+q]=wp('weapon',g,4,pick(g,0)); G['offhand'+q]=wp('offhand',g,4,pick(g,1)); }
  for(const s of ['head','armor','hands','feet']) G[s]=setPc(s,PS(f,'a'));
  for(const s of ['neck','ear','ring','belt']) G[s]=fin(mk(s,s==='belt'?3:4,f,x=>x.slot===s&&!x.uq&&!x.set));
  P.gear=G; P.bag=[];
  for(const [g,w] of [[f,'b'],[1-f,'a'],[1-f,'b']]) for(const s of ['head','armor','hands','feet']) P.bag.push(setPc(s,PS(g,w)));
  P.bag.push(wp('weapon',f,3,pick(f,0)),wp('offhand',f,3,pick(f,1)));
  P.bagN=5; P.gold=5000000; try{ addPot('both',3,99); addPot('hp',3,99); addPot('mp',3,99); }catch(e){} P.beltPots=[{k:'both',g:3},{k:'hp',g:3},{k:'mp',g:3}].map(o=>({...o,s:o.k}));
  // 세트 별자리: 숙련 최고, 고를 수 있는 별 일곱
  P.psxW={}; for(const g of [0,1]) for(const w of ['a','b']) P.psxW[cls+':'+g+':'+w]={xp:600,on:['atk','def','spd','slash','ward','f1','sense']};
  // 스킬 칸: 세트 두 벌의 스킬 → 단계 높은 공격 → 켜고 끄는 것 둘
  P.bars=[null,null]; P.atk=[[null,null,null,null],[null,null,null,null]]; P.tog={};
  for(const g of [0,1]){ const S=C.forms[g].s, B=[]; for(const w of ['a','b']) for(const x of PS(g,w).s){ const i=sk(g,x); if(i>=0&&!B.includes(i)) B.push(i); }
    const ok=i=>P.skills[g+':'+i]&&!S[i].tog&&!B.includes(i), atk=i=>/피해/.test(S[i].desc||''), L=S.map((s,i)=>i).filter(i=>S[i]&&S[i].name&&ok(i));
    const light=L.filter(i=>atk(i)&&S[i].cd<=4)[0]; if(light!=null) P.atk[g][0]=light;
    const rest=L.filter(i=>i!==light).sort((x,y)=>(atk(y)-atk(x))||(S[y].req-S[x].req)); const tg=S.map((s,i)=>i).filter(i=>S[i].tog&&P.skills[g+':'+i]).sort((x,y)=>S[y].req-S[x].req).slice(0,2);
    while(B.length<10-tg.length&&rest.length) B.push(rest.shift()); for(const i of tg) if(B.length<10){ B.push(i); P.tog[g+':'+i]=true; } while(B.length<10) B.push(null); P.bars[g]=B.slice(0,10); }
  // 이야기: 모두 끝난 상태(99) · 일곱 보석 · 볼 영상과 안내는 모두 본 것으로
  const all=STONES.map(s=>s.id), one=k=>Object.fromEntries(k.map(x=>[x,1])), zs=Object.keys(ZONES);
  Object.assign(Q,{stage:99,sq:{s:99,i:0,c:0},wicks:99,kills:5000,elites:200,guild:1,legend:1,maxGold:5000000,prologue:1,furn:[1,1,1],stones:all.slice(),pure:all.slice(),sock:all.slice(),
    v23:1,vj:1,hf7:1,vj47:1,sk50:1,gemSh:1,pt3:1,svMig:1,ctv:1,haulRest:1,tut:99,tutG:1,tutR:1,tutM:one(typeof TU_MORE!=='undefined'?Object.keys(TU_MORE):['stat','gear']),
    vJade:1,vAmber:1,vGem:one(all),gem1:'pure',gemUp:1,gemWait:0,vCh2:1,vCh3:1,vCh4:1,vCh5:1,vCh6:1,cs1b:1,cs1f:1,cs2:1,cs4j:1,cs5top:1,cs6a:1,cs6b:1,cs6c:1,cs6ref:1,cs7b:1,cs7c:1,btLast:1,
    beaTold:1,c3cart:2,c3stolen:1,c3lent:0,c3abel:1,c4dad:1,c5bel:1,c6ind:1,c6top:1,c6legDown:1,idols:[1,1,1],beasts:30,obj:{spire:[1,1,1],observ:[1,1,1],roots:[1,1,1]},wvis:one(zs),
    bdn:one(Object.keys(MT)),pname:'만렙 '+(f?C.alt:C.name),tst:cls+f});
  MATS().enh=999; MATS().star=30; MATS().gem=GEMS.map(()=>[0,0,0,0,20]); 
  recalc(true); P.hp=P.maxhp; P.mp=P.maxmp; const d=saveData();
  return {d:JSON.parse(JSON.stringify(d)),i:{pow:P.power|0,hp:P.maxhp,mp:P.maxmp,haste:+P.haste.toFixed(2),crit:+P.crit.toFixed(2),speed:+P.speed.toFixed(2),armor:P.armor|0,cdr:P.cdr,
    gear:Object.entries(P.gear).map(([k,x])=>k+':'+(x?x.name+(x.sv?'«'+svSkillOf(x.sv).name+'»':''):'-')),bar:P.bars.map((b,g)=>b.map(i=>i==null?'-':C.forms[g].s[i].name).join(' ')),atk:P.atk.map((b,g)=>b.map(i=>i==null?'-':C.forms[g].s[i].name).join(' ')),bag:P.bag.length,set:JSON.stringify(setCounts())}};
}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server','--mute-audio'])
    g=b.new_page(viewport={'width':844,'height':390}); err=[]; g.on('pageerror',lambda e:err.append(str(e)[:200]))
    g.goto('http://127.0.0.1:8813/'); g.wait_for_function("typeof SAVES!=='undefined'&&typeof startGame==='function'",timeout=120000); g.wait_for_timeout(9000)
    out=[]
    for c in ['sword','lance','rogue','priest','mage','mech','gun','tamer']:
        for f in (0,1):
            r=g.evaluate(JS,[c,f]); out.append(r['d']); i=r['i']; print(r['d']['q']['pname'],{k:v for k,v in i.items() if k not in('gear','bar','atk')}); 
            if '-v' in sys.argv: print('  ',i['gear']); print('  ',i['bar']); print('  ',i['atk'])
    s=json.dumps(out,ensure_ascii=False,separators=(',',':')); open('tstch.json','w',encoding='utf8').write(s); print(len(s),err[:5]); b.close()
