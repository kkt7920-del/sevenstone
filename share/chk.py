import asyncio,json,sys,time,urllib.request
from playwright.async_api import async_playwright
op=urllib.request.build_opener(urllib.request.ProxyHandler({})); stat=lambda: json.load(op.open('http://127.0.0.1:8801/'.replace('8801','8813')+'__stat'))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server','--autoplay-policy=no-user-gesture-required'])
    cx=await b.new_context(viewport={'width':760,'height':350},has_touch=True,is_mobile=True); E=[]; bad=[]; stat()
    g=await cx.new_page(); g.on('pageerror',lambda e:E.append(str(e)[:160])); g.on('response',lambda r: bad.append((r.status,r.url[-50:])) if r.status>=400 and 'favicon' not in r.url else None)
    await g.goto('http://127.0.0.1:8813/'); await g.wait_for_timeout(5000)
    print('이미지 저장',await g.evaluate("caches.open('lg-files').then(c=>c.keys()).then(k=>k.length)"))
    for k in ['intro','ch1','jade','ch2','amber','ch3','ruby','ch4','topaz','ch5','sapphire','ch6']:
        r=await g.evaluate("""async k=>{playIntro(()=>{},k);const v=document.getElementById('ivVid');const t0=performance.now();while(performance.now()-t0<9000){if(v.currentTime>.6)break;await new Promise(r=>setTimeout(r,80))}const o=[v.currentSrc.split('/').pop(),v.videoWidth,+v.duration.toFixed(1),+v.currentTime.toFixed(1),Math.round(performance.now()-t0)];const s=document.getElementById('ivSkip');s&&s.click();return o}""",k); print(k,r)
    await g.evaluate("()=>{startGame('mage');P.invulT=1e9;P.hp=P.maxhp=1e8}")
    while not await g.evaluate("!LD.up&&!!LD.rel"): await g.wait_for_timeout(150)
    print('소리',await g.evaluate("""async()=>{const o={};for(const u of ['vo/q5_cd7ec650.mp3','vo/q5_e5bar1.mp3','vo/c5v_bel4b.mp3','vo/bgm_c1town.mp3','sfx/hit_slash.mp3','vo/bt_sk_jump.mp3','vo/bt_die.mp3']){const r=await fetch(u);const a=await r.arrayBuffer();let d='X';try{d=(await new OfflineAudioContext(1,1,44100).decodeAudioData(a)).duration.toFixed(1)}catch(e){}o[u]=[r.status,a.byteLength,d]}return o}"""))
    for z in ['c1saw','c6d5','c7temple']:
        await g.evaluate("z=>travel(z)",z); await g.wait_for_timeout(6500); r=await g.evaluate("()=>{const S=[...new Set(monsters.map(m=>'mon_'+m.def.spr+'_'))];let n=0,o=0;for(const k in A8_MAN)if(S.some(q=>k.startsWith(q))&&/_move_|_idle_/.test(k)){n++;A8_ST[k]>=2&&o++}return [zoneId,monsters.length,o+'/'+n,LD.wait.size,A8_RUN]}"); print(r); await g.screenshot(path=f'z_{z}.png')
    print('404',bad[:10],[x for x in stat()['log'] if x[1]==404][:8]); print('오류',E[:5]); await b.close()
asyncio.run(main())
