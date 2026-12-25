import asyncio,base64,json,os,cv2,numpy as np
from playwright.async_api import async_playwright
from PIL import Image,ImageEnhance
dec=lambda d: cv2.imdecode(np.frombuffer(base64.b64decode(d.split(',')[1]),np.uint8),-1)
SRV='/home/claude/gun/game/srv/art/'; W3=lambda f,k=1.06: 2*f*32*k
# 이름: (모델, 방향, 화면 너비 또는 높이, 배율, 옵션)
B={'amb':1.9,'ki':2.9,'sat':.76}; S={'amb':2.3,'ki':3.2,'sky':0xd4d8ea}
R={'tw_c7_gem':('gem',315,('w',W3(3)),3,B),'tw_c7_smithy':('smithy',315,('w',W3(4,1.12)),3,B),'tw_c7_store':('store',315,('w',W3(4,1.02)),3,B),'tw_c7_house_a':('house_a',335,('w',W3(3)),3,B),'tw_c7_house_b':('house_b',315,('w',W3(3,1.2)),3,B),
'c7_men':('mark',20,('h',104),3,{**B,'clip':.40}),'c7_men_b':('mark',215,('h',96),3,{**B,'clip':.40}),
'c7_adam':('adam',315,('w',W3(3,1.12)),3,B),'tw_c7_mark':('mark',340,('w',W3(3,.96)),3,B),
'c7_stA':('stA',330,('h',112),3,S),'c7_stA_b':('stA',30,('h',112),3,S),'c7_stB':('stB',320,('h',108),3,{**S,'fit':'stand','lean':.1}),'c7_stB_b':('stB',38,('h',104),3,{**S,'fit':'stand','lean':.1}),
'c7_stC':('stC',315,('w',118),3,{**S,'fit':'flat'}),'c7_stC_b':('stC',45,('w',118),3,{**S,'fit':'flat'}),'c7_stD':('stD',330,('h',205),3,S),
'c7_temple':('temple',315,('w',590),2,S),'c7_pillar':('pillar',330,('h',158),3,S),'c7_pillar_b':('pillar',120,('h',158),3,S),'c7_altar':('altar',45,('w',W3(2,1.02)),3,S)}
import sys
if os.path.exists('over.json'):
    for k,v in json.load(open('over.json')).items(): R[k]=(v[0],v[1],tuple(v[2]),v[3],{**(S if v[4]=='S' else B),**(v[5] if len(v)>5 else {})})
async def main():
  out={}; tot=0; prev=[]
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']); g=await b.new_page(); g.on('pageerror',lambda e:print('E',str(e)[:300]))
    await g.goto('http://127.0.0.1:8931/c7s2/s.html'); await g.wait_for_function('window.READY'); cur=None
    for n,(k,yaw,(ax,v),q,o) in R.items():
      if cur!=(k,str(o)): await g.evaluate("([k,o])=>load('glb/'+k+'.glb',o)",[k,o]); cur=(k,str(o))
      await g.evaluate('y=>CLIP(y)',o.get('clip',0)); a=dec(await g.evaluate("a=>shot(...a)",[yaw*np.pi/180,400,800,900,640])); ys,xs=np.where(a[:,:,3]>12); L=(xs.max()-xs.min()+1) if ax=='w' else (ys.max()-ys.min()+1)
      px=400*v*q*1.5/L; Z=int(px*1.75); a=dec(await g.evaluate("a=>shot(...a)",[yaw*np.pi/180,px,Z,Z,int(Z*.72)])); ys,xs=np.where(a[:,:,3]>12); a=a[ys.min():ys.max()+1,xs.min():xs.max()+1]
      sc=v*q/(a.shape[1] if ax=='w' else a.shape[0]); al=a[:,:,3:].astype(np.float32)/255; pm=np.dstack([a[:,:,:3]*al,a[:,:,3]]).astype(np.float32); pm=cv2.resize(pm,(round(a.shape[1]*sc),round(a.shape[0]*sc)),interpolation=cv2.INTER_AREA); A=pm[:,:,3:]; rgb=np.clip(pm[:,:,:3]/np.maximum(A/255,1e-3),0,255); im=Image.fromarray(np.dstack([rgb[:,:,::-1],A[:,:,0]]).astype(np.uint8))
      x=im.convert('RGB'); x=ImageEnhance.Color(x).enhance(o.get('sat',.9)); x=ImageEnhance.Contrast(x).enhance(1.04); x.putalpha(im.getchannel('A')); x.save(SRV+n+'.webp',quality=90,method=5); tot+=os.path.getsize(SRV+n+'.webp'); out[n]=[round(im.width*2/q),round(im.height*2/q)]; prev.append((n,x)); print(n,im.size,out[n],flush=True)
    await b.close()
  json.dump(out,open('art.json','w')); print(tot//1024,'KB'); C=Image.new('RGB',(6*330,4*330),(88,92,80))
  for i,(n,x) in enumerate(prev): y=x.copy(); y.thumbnail((320,320)); C.paste(y,(i%6*330,i//6*330),y)
  C.save('/tmp/art7.jpg',quality=90)
asyncio.run(main())
