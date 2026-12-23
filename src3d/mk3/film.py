import asyncio,base64,subprocess,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']); g=await b.new_page(); g.on('pageerror',lambda e:print('E',str(e)[:300]))
        await g.goto('http://127.0.0.1:8931/mk3/t.html'); await g.wait_for_function('window.ok&&ok()',timeout=30000)
        ff=subprocess.Popen('ffmpeg -y -loglevel error -f image2pipe -framerate 20 -c:v mjpeg -i - -c:v libx264 -pix_fmt yuv420p -crf 20 /tmp/robots.mp4',shell=True,stdin=subprocess.PIPE)
        SEQ=[('idle',9,28),('walk',20,40),('atk',50,16),('beam',50,24),('slam',50,22),('shout',50,20)]
        for c,r,n in SEQ:
            for f in range(n):
                fr=int(f*r/20); T=f+sum(q[2] for q in SEQ[:[q[0] for q in SEQ].index(c)])
                d=await g.evaluate("""([c,fr,T])=>{ sheet(1440,1040,[...'NRELMS'].map((t,i)=>{ const n=MK3.d.c.clip[c].n; return [bot(t.repeat(5),c,c==='idle'||c==='walk'?fr%n:Math.min(n-1,fr)),.7+T*.042,170,1.25,240+(i%3)*480,(i/3|0)*510+440]; })); const x=document.getElementById('c').getContext('2d'); x.font='700 26px "Noto Sans CJK KR",sans-serif'; x.fillStyle='#ffe0a0'; ['노말','희귀','에픽','전설','신화','세트'].forEach((s,i)=>x.fillText(s,(i%3)*480+20,(i/3|0)*510+44)); return document.getElementById('c').toDataURL('image/jpeg',.9) }""",[c,fr,T]); ff.stdin.write(base64.b64decode(d.split(',')[1]))
        ff.stdin.close(); ff.wait(); await b.close()
asyncio.run(main())
