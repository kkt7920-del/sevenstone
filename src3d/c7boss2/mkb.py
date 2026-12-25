import asyncio,sys,json,os; exec(open('../c7boss/t1.py').read().split('async def main')[0])
from PIL import Image
G='../c7s4/glb/'; CF=json.load(open('../c7s4/cf.json')); OUT='/home/claude/gun/game/srv/a8/'; lin=lambda a,b,n,end=0:[a+(b-a)*i/(n-end) for i in range(n)]
SP={'torch':dict(key='tb7',px=325,ds=.88,lift=1.75,atk=[1.7,1.95,2.12,2.25,2.36,2.47,2.62,2.85,3.1,3.45,3.9,4.4],atk2=[1.15,1.3,1.42,1.52,1.62,1.72,1.85,2.05,2.35,2.7,3.1,3.7],cast=[0,.4,.75,1.0,1.25,1.42,1.54,1.66,2.2,2.95,3.4,4.1],die=lin(.4,3.6,12,1),ms=(76,64,64,90,165)),
'lost':dict(key='lg7',px=325,ds=.90,lift=1.45,atk=[1.15,1.3,1.42,1.5,1.58,1.68,1.78,1.95,2.3,2.75,3.05,3.5],atk2=[.45,.65,.85,1.02,1.2,1.38,1.55,1.75,2.0,2.3,2.8,3.5],cast=[0,.3,.55,.75,.92,1.05,1.15,1.3,1.5,2.0,2.7,3.6],die=lin(.3,3.4,12,1),ms=(125,64,66,90,170)),
'sum':dict(key='ds7',px=335,ds=.94,lift=1.9,atk=[.75,1.0,1.2,1.35,1.48,1.6,1.75,1.95,2.3,2.8,3.2,3.9],atk2=[.2,.32,.42,.5,.58,.66,.76,.9,1.08,1.25,1.42,1.7],cast=[0,.15,.28,.4,.5,.58,.66,.8,1.1,1.8,1.95,2.15],die=lin(.4,3.9,12,1),ms=(92,66,64,90,175))}
D={'S':0,'SE':45,'E':90,'NE':135,'N':180}
def grade(f,l): q=1-(1-f[:,:,:3].astype(np.float32)/255)**l; return np.dstack([(np.clip(q,0,1)*255).astype(np.uint8),f[:,:,3:]])
async def main():
  man=json.load(open('man_c7q.json')) if os.path.exists('man_c7q.json') else {}; rows=[]; test=len(sys.argv)>2
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']); g=await b.new_page(); g.on('pageerror',lambda e:print('E',str(e)[:400]))
    await g.goto('http://127.0.0.1:8931/c7s3/m.html'); await g.wait_for_function('!!(window.READY&&window.bossman)')
    for k in sys.argv[1].split(','):
      S=SP[k]; C=CF[k]; await g.evaluate("([k,o])=>{window.POSE=null;window.WPN=null;return init(k,{},o)}",[G+k+'.glb',C.get('init',{})])
      if 'w' in C: await g.evaluate("([s,u,o])=>weapon(s,u,o)",C['w'])
      A={a:G+k+a+'.glb' for a in('walk','atk','atk2','cast','die')}; await g.evaluate("([s,c,o])=>bossman(s,c,o)",[G+C['src']+'.glb',A,C.get('opt',{})]); t0,Tc,e=await g.evaluate("()=>bossCycle('walk',30)"); print(k,'cycle',t0,Tc,round(e,4)); await g.evaluate("([s,c,o])=>bossman(s,c,o)",[G+C['src']+'.glb',A,{**C.get('opt',{}),'cf':1/Tc,'paint':None if k=='sum' else None}])
      px=S['px']; W,H,AY=int(px*3),int(px*2.8),int(px*1.85); tot=0
      for (a,T),ms in zip({'move':lin(t0,t0+Tc,14),'atk':S['atk'],'atk2':S['atk2'],'cast':S['cast'],'die':S['die']}.items(),S['ms']):
        for d in (sys.argv[2].split(',') if test else D):
          F=[grade(dec(await g.evaluate("a=>shot(...a)",['walk' if a=='move' else a,t,D[d]*np.pi/180,px,W,H,AY,{'fr':C.get('fr',0),'fl':C.get('fl',0)}])),S['lift']) for t in T]
          M=np.max([f[:,:,3] for f in F],0)>8; ys,xs=np.where(M); x0,x1,y0,y1=max(0,xs.min()-2),xs.max()+3,max(0,ys.min()-2),ys.max()+3; fw,fh=int(x1-x0),int(y1-y0); n=len(F); cols=4
          if ys.min()<=1 or xs.min()<=1 or xs.max()>=W-2 or ys.max()>=H-2: print('잘림',k,a,d)
          if test: rows.append(np.hstack([cv2.resize(over(f),(165,154),interpolation=cv2.INTER_AREA) for f in F]+[np.zeros((154,165,3),np.uint8)]*(14-n))); continue
          sh=np.zeros((fh*-(-n//cols),fw*cols,4),np.uint8)
          for j,f in enumerate(F): sh[j//cols*fh:(j//cols+1)*fh,j%cols*fw:(j%cols+1)*fw]=f[y0:y1,x0:x1]
          nm=f"mon_{S['key']}_{a}_{d}"; Image.fromarray(np.dstack([sh[:,:,2::-1],sh[:,:,3]])).save(OUT+nm+'.webp',quality=87,method=5,alpha_quality=92); tot+=os.path.getsize(OUT+nm+'.webp')
          man[nm]={'ax':round(float(W/2-x0),1),'ay':round(float(AY-y0),1),'fw':fw,'fh':fh,'ms':ms,'n':n,'cols':cols,'ds':S['ds']}
      if not test: print(k,man[f"mon_{S['key']}_move_SE"],tot//1024,'KB',flush=True); json.dump(man,open('man_c7q.json','w'))
    await b.close()
  if test: cv2.imwrite('/tmp/mkb.jpg',np.vstack(rows),[1,88])
asyncio.run(main())
