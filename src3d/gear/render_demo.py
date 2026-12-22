import sys; exec(open('/tmp/g1.py').read().split('async def main')[0])
import json,os,subprocess,time
from PIL import ImageDraw,ImageFont,ImageFilter
N="['Head','bone_5']"; NF=20
LK=[(None,'MACE',0,'맨머리 + 향로 철퇴','지금 모습'),('HA','MACE',0,'강철 투구 + 향로 철퇴','투구만 바꿈'),('HA','SWORD',0,'강철 투구 + 장검','무기만 바꿈'),('HC','SWORD',0,'붉은 깃 황금 투구 + 장검','투구만 바꿈'),('HD','MACE',0,'검투사 투구 + 향로 철퇴','둘 다 바꿈')]
ft=lambda s:ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-%s.ttc'%('Bold' if os.path.exists('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc') else 'Regular'),s,index=1)
W,H=720,1080
def base():
    y,x=np.mgrid[0:H,0:W]; d=np.clip(1-np.hypot((x-W/2)/W,(y-420)/H)*1.1,.35,1)[...,None]; return Image.fromarray((np.array([112,92,68])*d).astype('uint8')).convert('RGBA')
import numpy as np
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']); g=await b.new_page()
        await g.goto('http://127.0.0.1:8931/r3d/gear.html?s=512'); await g.wait_for_function('window.READY')
        await g.evaluate("window.ZM=.56;init('/inq/rebuild/inq_body2.glb')"); await g.evaluate("frame()"); await g.evaluate(f"splitHead({N},.6)")
        for u,n,s,y in (('r3d/c3_gladC','HA',1.42,0),('r3d/c3b_dagan','HC',1.5,0),('r3d/c3_gladA','HD',1.5,-.035)): await g.evaluate(f"takeHead('/{u}.glb','{n}',{N},.6,{{}}).then(()=>{{{n}.scale.setScalar({s});{n}.position.y={y}}})")
        for f,n in (('w_mace2','MACE'),('w_sword','SWORD')):
            await g.evaluate(f"addItem('/r3d/{f}.glb','R_Wrist','{n}')")
        bg=base(); d=ImageDraw.Draw(bg)
        sh=Image.new('L',(W,H),0); q=ImageDraw.Draw(sh); q.ellipse((250,560,470,630),fill=150)
        for k in range(8): cx=90+(k%4)*180; cy=820+(k//4)*170; q.ellipse((cx-32,cy-9,cx+32,cy+11),fill=140)
        bg.paste((25,18,12,255),(0,0),sh.filter(ImageFilter.GaussianBlur(7)))
        ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','15','-i','-','-c:v','libx264','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart','/home/claude/장비_갈아끼우기_시험.mp4'],stdin=subprocess.PIPE)
        t0=time.time(); ns=0
        for li,(h,w,v,t1,t2) in enumerate(LK):
            pl=json.load(open(f'/tmp/v_{w}.json'))[v]; sc=[x*(1.12 if w=='SWORD' else 1) for x in pl['scale']]
            await g.evaluate(f"['HA','HC','HD'].forEach(n=>window[n].visible=n==='{h}'); ['MACE','SWORD'].forEach(n=>window[n].visible=n==='{w}'); headOn({'true' if h is None else 'false'}); {w}.position.fromArray({pl['position']}); {w}.quaternion.fromArray({pl['quaternion']}); {w}.scale.fromArray({sc})")
            F=[]
            for f in range(NF):
                us=await g.evaluate(f"(()=>{{pose('walk',{f/NF}); return [...Array(8)].map((_,k)=>shot(k*Math.PI/4))}})()"); ns+=8; F.append([im(u) for u in us])
            cap=bg.copy(); c=ImageDraw.Draw(cap); c.text((W/2,44),t1,font=ft(38),fill='white',anchor='mm'); c.text((W/2,88),t2,font=ft(26),fill='#ffc46a',anchor='mm')
            for fr in range(60):
                i=cap.copy(); s=F[fr%NF]; big=s[(fr//8+0)%8]; i.alpha_composite(big,(104,110))
                for k in range(8): i.alpha_composite(s[k].resize((200,200),3),(90+(k%4)*180-100,820+(k//4)*170-168))
                ff.stdin.write(i.convert('RGB').tobytes())
                if fr==10: i.convert('RGB').resize((360,540)).save(f'/tmp/k{li}.jpg')
        print(ns,'shots',time.time()-t0); ff.stdin.close(); ff.wait(); await b.close()
asyncio.run(main())
s=Image.new('RGB',(1800,540)); [s.paste(Image.open(f'/tmp/k{i}.jpg'),(i*360,0)) for i in range(5)]; s.save('/tmp/k.jpg')
