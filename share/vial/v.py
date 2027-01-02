import base64,io,json,sys,subprocess,time
from PIL import Image,ImageEnhance
from playwright.sync_api import sync_playwright
sv=subprocess.Popen(['python3','-m','http.server','8831','--bind','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server']); g=b.new_page(); g.on('pageerror',lambda e:print('E',e)); g.on('console',lambda m:print('C',m.text[:200]) if m.type=='error' else None)
    g.goto('http://127.0.0.1:8831/v.html'); g.wait_for_function('window.ok',timeout=60000)
    im=lambda *a: Image.open(io.BytesIO(base64.b64decode(g.evaluate('a=>shot(...a)',list(a)).split(',')[1]))).convert('RGBA')
    big=Image.new('RGBA',(384*3,384),(44,52,48,255)); N=24; C=112; sh=Image.new('RGBA',(C*12,C*6))
    for j,k in enumerate('pfi'):
        q=im(k,0,0,.98); big.alpha_composite(q,(384*j,0)); q.save(f'big_{k}.png')
        for i in range(N): sh.paste(im(k,i/N*6.28318,1,.98).resize((C,C),Image.LANCZOS),(i%12*C,(j*2+i//12)*C))
    big.save('big.png'); q=sh.crop((0,C*4,C*12,C*6)); al=q.getchannel('A').point(lambda v:int(255*(v/255)**.72)); q=ImageEnhance.Contrast(ImageEnhance.Color(q).enhance(1.45)).enhance(1.18); q.putalpha(al); sh.paste(q,(0,C*4)); sh.save('vial.png'); sh.save('al_vial.webp',quality=92,alpha_quality=95,method=6); bg=Image.new('RGBA',sh.size,(70,84,60,255)); bg.alpha_composite(sh); bg.save('sheet.png'); b.close()
sv.terminate()
