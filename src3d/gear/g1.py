import asyncio,base64,io,http.server,threading,functools,sys,math
from PIL import Image
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8931),functools.partial(Q,directory='/home/claude')); threading.Thread(target=srv.serve_forever,daemon=True).start()
def im(u): return Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']); g=await b.new_page(); g.on('console',lambda m:print('C',m.text[:200]) if m.type=='error' else 0)
        await g.goto('http://127.0.0.1:8931/r3d/gear.html'); await g.wait_for_function('window.READY')
        print(await g.evaluate("init('/inq/rebuild/inq_body2.glb')"))
        print(await g.evaluate("addItem('/inq/rebuild/mace2.glb','R_Wrist','MACE')"))
        print(await g.evaluate("addClip('thrust','/lfk/thrust.glb')"))
        await g.evaluate("MACE.visible=false")
        sh=Image.new('RGBA',(256*8,512),(84,72,58,255))
        for k in range(8):
            for row,(n,t) in enumerate((('walk',.1),('thrust',.5))):
                await g.evaluate(f"pose('{n}',{t})"); i=im(await g.evaluate(f"shot({k*math.pi/4})")); sh.alpha_composite(i,(k*256,row*256))
        sh.convert('RGB').save('/tmp/g1.jpg')
        print(await g.evaluate("(()=>{pose('walk',0);root.rotation.y=0;root.updateMatrixWorld(true);const v=new THREE.Vector3();return JSON.stringify({h:B.Head.getWorldPosition(v).toArray(),n:B.Neck.getWorldPosition(v.clone()).toArray(),hq:B.Head.getWorldQuaternion(new THREE.Quaternion()).toArray(),hs:B.Head.getWorldScale(v.clone()).toArray()})})()"))
        await b.close()
asyncio.run(main())
