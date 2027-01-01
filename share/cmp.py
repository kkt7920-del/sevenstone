import asyncio,json,sys,time,urllib.request
from playwright.async_api import async_playwright
PORT=sys.argv[1]; ZS=sys.argv[2].split(','); MOB=len(sys.argv)>3
op=urllib.request.build_opener(urllib.request.ProxyHandler({})); stat=lambda: json.load(op.open(f'http://127.0.0.1:{PORT}/__stat'))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server'])
    cx=await b.new_context(viewport={'width':760,'height':350},has_touch=MOB,is_mobile=MOB); E=[]; stat()
    for turn in (1,2):
        g=await cx.new_page(); g.on('pageerror',lambda e:E.append(str(e)[:160])); t0=time.time()
        await g.goto(f'http://127.0.0.1:{PORT}/',wait_until='domcontentloaded',timeout=180000); a=time.time()-t0; await g.wait_for_timeout(6000); s0=stat()
        t0=time.time(); await g.evaluate("()=>{startGame('sword');P.invulT=1e9;P.hp=P.maxhp=1e8}")
        while not await g.evaluate("!LD.up&&!!LD.rel"): await g.wait_for_timeout(150)
        s=stat(); print(f'[{turn}번째] 첫 화면 {a:.1f}초 {s0["b"]/1e6:.1f}MB · 시작→마을 {time.time()-t0:.1f}초 {s["b"]/1e6:.1f}MB',sorted(s['log'],key=lambda x:-x[1])[:4]); await g.wait_for_timeout(9000)
        for z in ZS:
            s=stat(); t0=time.time(); await g.evaluate("z=>{travel(z)}",z); w=None
            while time.time()-t0<40:
                # 지금 지역의 몬스터 걷기·공격 그림이 다 준비되었나
                r=await g.evaluate("()=>{const S=new Set(monsters.map(m=>m.def.spr).filter(Boolean));let n=0,ok=0;const P0=[...S].map(x=>'mon_'+x+'_');for(const m of monsters){if(!m.def.spr)continue;const d=Math.hypot(m.x-P.x,m.y-P.y);if(d<25)a8Want('mon_'+m.def.spr+'_')}for(const k in A8_MAN)if(P0.some(q=>k.startsWith(q))){n++;if(A8_ST[k]>=2)ok++}return [ok,n]}")
                if r[1] and r[0]>=r[1]: w=time.time()-t0; break
                await g.wait_for_timeout(100)
            s=stat(); print('   ',z,'몬스터 그림 다 준비',f'{w:.1f}초' if w else '40초 넘음',r,f'{s["b"]/1e6:.1f}MB'); await g.wait_for_timeout(6000)
        await g.close()
    print('오류',E[:4],[x for x in s['log'] if x[1]==404][:5]); await b.close()
asyncio.run(main())
