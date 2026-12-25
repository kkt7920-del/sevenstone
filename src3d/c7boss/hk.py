import asyncio,os,json; exec(open('t1.py').read().split('async def main')[0])
from PIL import Image
O='/home/claude/gun/game/srv/a8/mon_g7h_grip_S.webp'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']); g=await b.new_page(); g.on('pageerror',lambda e:print('E',str(e)[:400]))
    await g.goto('http://127.0.0.1:8931/c7boss/h.html'); await g.wait_for_function('window.READY'); await g.evaluate("init('B.glb',{})"); await g.evaluate("U.kind.value=0;U.eye.value=0;U.ra.value=1;U.dark.value=1.15"); await g.evaluate("handInit('R')")
    PX,W,H,AY=520,190,250,224; rows=[]
    for cu in (-.32,-.12,.08,.3,.55,.85):
      rows.append(np.hstack([dec((await g.evaluate("a=>hand(...a)",[cu,0,k*np.pi/4,PX,W,H,AY,1]))[0]) for k in range(8)]))
    S=np.vstack(rows); A=S[:,:,3]; print(S.shape,[int(A[:, i*W:i*W+2].max()) for i in range(8)],int(A[0:2].max()),int(A[H-2:H].max())); Image.fromarray(np.dstack([S[:,:,2::-1],A])).save(O,quality=88,method=6,alpha_quality=92); print(os.path.getsize(O)//1024,'KB'); cv2.imwrite('/tmp/h2.jpg',cv2.resize(over(S),None,fx=.6,fy=.6,interpolation=3)); await b.close()
    m=json.load(open('man_c7g.json')); m['mon_g7h_grip_S']={'ax':W/2,'ay':AY,'fw':W,'fh':H,'ms':90,'n':48,'cols':8,'ds':1}; json.dump(m,open('man_c7g.json','w'))
asyncio.run(main())
