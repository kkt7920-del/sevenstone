# 통신이 자꾸 끊기는 곳에서 마구 사고팔아도 물건·돈이 늘거나 줄지 않는가 + 나쁜 물건 정보
from playwright.sync_api import sync_playwright
import subprocess,json
sql=lambda q:subprocess.run(['psql','-h','127.0.0.1','-p','5544','-U','postgres','-Atc',q],capture_output=True,text=True).stdout.strip()
sql("truncate lg_player, lg_sale, lg_mail, lg_op, lg_trade cascade")
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server']); E=[]; G=[]
    for nm in ('가','나'):
        c=b.new_context(viewport={'width':844,'height':390}); g=c.new_page(); g.add_init_script("window.__AHC={url:'http://127.0.0.1:8821',key:'t'}"); g.on('pageerror',lambda e:E.append(str(e)[:200])); g.goto('http://127.0.0.1:8813/',wait_until='domcontentloaded'); g.wait_for_timeout(2500)
        g.evaluate("n=>{startGame('sword');Q.pname=n;P.gold=10000;P.lvl=12;P.bag=[];for(let i=0;i<12;i++){const t=makeItem('ring',10,2,'sword');t.name=n+'반지'+i;P.bag.push(t)}AH.pt=Date.now()+1e9}",nm)
        for _ in range(300):
            if g.evaluate("!LD.up&&!!LD.rel"): break
            g.wait_for_timeout(200)
        g.evaluate("""async()=>{for(let i=0;i<20;i++){const r=await ahRpc('hello',{name:Q.pname,cls:'sword',lvl:1});if(r.d)break}}"""); G.append(g)
    for rd in range(6):
        for g in G: g.evaluate("""async()=>{for(let i=0;i<2;i++){const it=P.bag.find(ahOk);if(it)await ahOp('sell',{item:ahBare(it),start:50,buy:i?300:null,hours:12},[it])}for(let k=0;k<4;k++){const r=await ahRpc('list',{slot:null,cls:null,rar:null,word:'',sort:'end',page:0});if(!r.d)continue;const L=r.d.filter(s=>!s.mine&&!s.top);if(!L.length)break;const s=L[Math.floor(Math.random()*L.length)],g=Math.random()<.4&&s.buy?s.buy:ahNeed(s);await ahOp('bid',{sale:s.id,gold:g},[],g)}for(const o of AH.pend.slice())await ahSend(o);await ahCollect(1)}""")
    sql("update lg_sale set ends=now()-interval '1 second' where state='open'")
    for _ in range(3):
        for g in G: g.evaluate("async()=>{for(let i=0;i<12&&AH.pend.length;i++)for(const o of AH.pend.slice())await ahSend(o);for(let i=0;i<8;i++)await ahCollect(1)}")
    R=[g.evaluate("()=>({gold:P.gold,items:P.bag.map(i=>i.name).concat(STASH.items.map(i=>i.name)),pend:AH.pend.length})") for g in G]
    fee=int(sql("select coalesce(sum(bid/20),0) from lg_sale where state='sold'")); it=R[0]['items']+R[1]['items']; print('거래',sql("select state,count(*) from lg_sale group by 1").replace('\n',' '),'돈 합',R[0]['gold']+R[1]['gold'],'+ 수수료',fee,'=',R[0]['gold']+R[1]['gold']+fee,'(처음 20000) 물건',len(it),'겹침',len(it)-len(set(it)),'(처음 24) 남은 우편',sql('select count(*) from lg_mail'),[r['pend'] for r in R])
    bad=[{"slot":"ring","rar":2,"name":"x\" onmouseover=\"window.__X=1","st":{"power":5},"look":"');window.__X=1//"},{"slot":"weapon","rar":4,"cls":"없음","name":"나쁜칼","st":{}},{"slot":"ring","rar":3,"name":"나쁜반지","set":"없는세트","myth":"글자","pfx":[{"k":"zz"}],"st":{"power":"abc"}},{"slot":"potion","rar":1,"name":"물약","kind":"zz","grade":77,"n":5}]
    for j in bad: sql("insert into lg_sale(seller,sname,item,slot,rar,start,ends) select id,'<img src=x onerror=window.__X=1>','"+json.dumps(j,ensure_ascii=False).replace("'","''")+"','ring',1,10,now()+interval '1 hour' from lg_player limit 1")
    g=G[1]; g.evaluate("AHC.url='http://127.0.0.1:8820'; ahShow('buy')"); g.wait_for_timeout(1500); n=g.evaluate("document.querySelectorAll('[data-row]').length"); 
    for i in range(n): g.evaluate("i=>document.querySelectorAll('[data-row]')[i].click()",i); g.wait_for_timeout(100)
    print('나쁜 물건 넷 가운데 보인 것',n,'심은 글이 돌았나',g.evaluate('window.__X||0'),'오류',E); g.screenshot(path='mk10.png'); b.close()
