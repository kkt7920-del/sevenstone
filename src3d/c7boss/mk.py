import asyncio,sys,json,os; exec(open('t1.py').read().split('async def main')[0])
from PIL import Image
OUT='/home/claude/gun/game/srv/a8/'; lin=lambda a,b,n,end=0:[a+(b-a)*i/(n-end) for i in range(n)]
SL=[2.04,2.25,2.42,2.55,2.65,2.75,2.88,3.0,3.07,3.2,3.4,3.7]
SPEC={'A':dict(key='g7a',px=340,ds=1.07,fx={'walk':[['Spine1',-16],['Spine3',-10],['Neck',-18]],'slam':[['Neck',-14]],'sky':[['Neck',-6]],'morph':[]},acts={
 'move':('walk',lin(0,1.25,14),88),'atk':('slam',SL,66),'atk2':('morph',[0,.12,.24,.36,.44,.52,.6,.7,.85,1.83,1.95,2.1],66),'cast':('sky',[0,.5,.68,.82,.98,1.15,1.35,1.8,2.4,4.05,4.35,4.75],90),'morph':('slam',lin(.3,1.5,10,1),110)}),
'B':dict(key='g7b',px=390,ds=1.23,fx={'walk':[['Spine1',-14],['Neck',-26]],'claw':[['Neck',-20]],'slam':[['Neck',-16]],'die':[]},acts={
 'move':('walk',lin(0,1.3,14),84),'atk':('claw',[.1,.22,.32,.42,.5,.56,.6,.66,.78,1.0,1.2,1.45],66),'atk2':('slam',SL,70),'rise':('slam',[1.43,1.75,2.04,2.2,2.33,2.45,2.55,2.65,2.7,2.86,3.1,4.3],120),'die':('die',[0,.4,.75,1.1,1.47,1.83,2.2,2.57,2.93,3.3,3.7,4.3],210)})}
D={'S':0,'SE':45,'E':90,'NE':135,'N':180}
async def main():
  man={}
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']); g=await b.new_page(); g.on('pageerror',lambda e:print('E',str(e)[:400]))
    await g.goto('http://127.0.0.1:8931/c7boss/r.html'); await g.wait_for_function('window.READY')
    for k,S in SPEC.items():
      i=await g.evaluate("([b,a])=>init(b,a)",[f'{k}.glb',{x:f'{k}{x}.glb' for x in S['fx']}]); await g.evaluate(f"U.kind.value={1 if k=='B' else 0};UY.value.set({i['min'][1]+(i['max'][1]-i['min'][1])*.74},0,0)")
      W,H,AY=int(S['px']*1.9),int(S['px']*2.0),int(S['px']*1.5); tot=0
      for a,(clip,T,ms) in S['acts'].items():
        for d,yaw in D.items():
          F=[dec(await g.evaluate("a=>shot(...a)",[clip,t,yaw*np.pi/180,S['px'],W,H,AY,S['fx'][clip]])) for t in T]
          A=np.max([f[:,:,3] for f in F],0)>8; ys,xs=np.where(A); x0,x1,y0,y1=max(0,xs.min()-2),xs.max()+3,max(0,ys.min()-2),ys.max()+3; fw,fh=int(x1-x0),int(y1-y0); n=len(F); cols=4; sh=np.zeros((fh*-(-n//cols),fw*cols,4),np.uint8)
          if ys.min()<=1 or xs.min()<=1 or xs.max()>=W-2: print('잘림',k,a,d)
          for j,f in enumerate(F): sh[j//cols*fh:(j//cols+1)*fh,j%cols*fw:(j%cols+1)*fw]=f[y0:y1,x0:x1]
          al=sh[:,:,3:]/255.; q=sh[:,:,:3]; nm=f"mon_{S['key']}_{a}_{d}"; Image.fromarray(np.dstack([q[:,:,::-1],sh[:,:,3]])).save(OUT+nm+'.webp',quality=88,method=6,alpha_quality=92); tot+=os.path.getsize(OUT+nm+'.webp')
          man[nm]={'ax':round(W/2-x0,1),'ay':round(AY-y0,1),'fw':fw,'fh':fh,'ms':ms,'n':n,'cols':cols,'ds':S['ds']}
        print(k,a,man[f"mon_{S['key']}_{a}_SE"],tot//1024,'KB',flush=True)
    await b.close(); json.dump(man,open('man_c7g.json','w'),default=float)
asyncio.run(main())
