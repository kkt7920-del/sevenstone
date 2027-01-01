import re
from playwright.sync_api import sync_playwright
s=open('index.html',encoding='utf8').read(); ff=''.join(m for m in re.findall(r"@font-face\{font-family:'Cinzel'[^}]*\}",s))
h=open('og.html').read().replace('<html>','<html><meta charset=utf8><style>'+ff+'</style>'); open('og2.html','w').write(h)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-proxy-server']); g=b.new_page(viewport={'width':1200,'height':630}); g.goto('file:///home/claude/work/og2.html'); g.wait_for_timeout(800); g.screenshot(path='og.jpg',type='jpeg',quality=88)
    c=b.new_context(viewport={'width':1280,'height':720},device_scale_factor=6); g=c.new_page(); g.goto('http://127.0.0.1:8801/',wait_until='domcontentloaded'); g.wait_for_timeout(5000)
    print(g.evaluate("[...document.querySelectorAll('#intro *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>60&&r.width<110&&r.height>60}).map(e=>[e.tagName,e.className,e.id,Math.round(e.getBoundingClientRect().x),Math.round(e.getBoundingClientRect().y),Math.round(e.getBoundingClientRect().width)]+'')"))
    g.screenshot(path='em.png',clip={'x':133,'y':63,'width':96,'height':96}); b.close()
from PIL import Image
im=Image.open('em.png').convert('RGB'); print(im.size); im.resize((512,512),Image.LANCZOS).save('icon512.png'); im.resize((192,192),Image.LANCZOS).save('icon192.png')
