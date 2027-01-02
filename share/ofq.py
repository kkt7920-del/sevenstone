import json,sys
from playwright.sync_api import sync_playwright
MODE=sys.argv[2] if len(sys.argv)>2 else 'sw'
A=['--use-gl=swiftshader','--enable-unsafe-swiftshader'] if MODE=='sw' else ['--use-angle=gl-egl','--use-gl=angle','--ignore-gpu-blocklist','--enable-gpu-rasterization']
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=A+['--no-proxy-server']); c=b.new_context(viewport={'width':1024,'height':768}); g=c.new_page(); g.on('pageerror',lambda e:print('E',str(e)[:300])); g.set_default_timeout(0)
    g.goto('http://127.0.0.1:8813/',wait_until='domcontentloaded'); g.wait_for_timeout(2500)
    g.evaluate("s=>{startGame('tamer',s);window.perfTick=()=>{};P.invulT=1e9}",json.load(open('sv.json')))
    for _ in range(300):
        if g.evaluate("!LD.up&&!!LD.rel"): break
        g.wait_for_timeout(300)
    Z=sys.argv[1]; g.evaluate("z=>travel(z)",Z); g.wait_for_timeout(12000)
    print(g.evaluate("""()=>{const pn=performance.now.bind(performance),gl=document.createElement('canvas').getContext('webgl'),fb=gl.createFramebuffer(),tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);const sync=()=>{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tx,0);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))};
      const T=()=>{const q=[];for(let i=0;i<9;i++){const a=pn();render();sync();q.push(pn()-a)}return Math.round(q.sort((a,b)=>a-b)[4]*10)/10};for(let i=0;i<5;i++)render();const o={새:T()};const D=ofDraw;ofDraw=()=>{};o['묶음만 뺌']=T();const dp=drawProp;drawProp=()=>{};o['나무 전부 뺌']=T();ofDraw=D;drawProp=dp;OF.on=0;for(const m of OF.mem)m.ofb=0;o.옛=T();OF.on=1;for(const m of OF.mem)m.ofb=1;render();
      o.판수=OF.vis.reduce((a,r)=>a+r.sg.length,0);o.판화소=Math.round(OF.vis.reduce((a,r)=>a+r.sg.reduce((b,g)=>b+(g.cv?g.cv.width*g.cv.height:0),0),0)/cv.width/cv.height*10)/10;o.나무=OF.vis.reduce((a,r)=>a+r.m.length,0);o.크기=OF.runs.map(r=>r.m.length).reduce((a,n)=>(a[n>30?'30+':n>15?'16-30':n>6?'7-15':n>2?'3-6':'1-2']=(a[n>30?'30+':n>15?'16-30':n>6?'7-15':n>2?'3-6':'1-2']||0)+1,a),{});o.낱그루=statics.filter(s=>ofEl(s)&&!s.ofb).length;o.위치=[P.x|0,P.y|0];return o}"""),flush=True); b.close()
