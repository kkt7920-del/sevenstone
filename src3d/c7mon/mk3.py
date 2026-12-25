import asyncio,sys,json,os; exec(open('../c7boss/t1.py').read().split('async def main')[0])
from PIL import Image
OUT='/home/claude/gun/game/srv/a8/'; R=1.3; lin=lambda a,b,n,end=0:[a+(b-a)*i/(n-end) for i in range(n)]
WP=json.load(open('wp.json')); BU=[.26,.33,.4,.45,.49,.52,.55,.58,.62,.66,.71,.77,.83,.89,.95,1]; DU=[0,.06,.12,.18,.24,.3,.36,.42,.48,.54,.6,.67,.74,.82,.9,1]
H=lambda **k:dict(hum=1,**k)
SPEC={
'raid':H(key='ra7',px=196,atk=[1.1,1.24,1.36,1.46,1.54,1.62,1.7,1.8,1.95,2.12,2.3,2.45,2.58,2.72,2.86,3.0],die=lin(.3,3.9,16,1),ms=(62,50,65),lift=2.0),
'arch':H(key='aw7',px=184,atk=[1.5,2.2,2.7,2.92,3.0,3.06,3.13,3.2,3.28,3.36,3.45,3.55,3.65,3.78,3.95,4.15],die=lin(.5,3.7,16,1),ms=(62,50,65),lift=2.2),
'spear':H(key='sr7',px=192,atk=[1.5,1.62,1.72,1.8,1.87,1.94,2.02,2.1,2.18,2.27,2.36,2.45,2.55,2.67,2.82,3.0],die=lin(.1,2.2,16,1),ms=(62,50,65),lift=1.8),
'acol':H(key='ak7',px=184,atk=[.8,.95,1.08,1.2,1.3,1.38,1.46,1.56,1.7,1.86,2.02,2.18,2.36,2.55,2.75,2.95],die=lin(1.3,3.4,16,1),ms=(66,52,65),lift=1.9),
'stat':H(key='st7',px=222,atk=[1.05,1.2,1.33,1.43,1.51,1.58,1.66,1.78,1.98,2.25,2.55,2.82,3.02,3.22,3.45,3.75],die=lin(.5,3.7,16,1),ms=(75,54,68),lift=.9,stone=1),
'dead':H(key='de7',px=188,atk=[.8,.92,1.02,1.1,1.17,1.24,1.31,1.38,1.46,1.55,1.66,1.8,2.0,2.2,2.4,2.6],die=lin(.05,1.85,16,1),ms=(80,50,62),lift=1.75),
'boar':dict(key='bo7',px=158,ms=(50,52,62),lift=1.15),'viper':dict(key='vi7',px=205,ms=(56,52,64),lift=1.1),'hound':dict(key='ho7',px=166,ms=(46,50,62),lift=1.6),'spid':dict(key='sp7',px=172,ms=(48,52,62),lift=1.15)}
D={'S':0,'SE':45,'E':90,'NE':135,'N':180}
def grade(f,S):
  a=f[:,:,3:]; q=f[:,:,:3].astype(np.float32)/255
  if S.get('stone'):
    g=q@np.array([.114,.587,.299],np.float32); warm=np.clip((q[:,:,2]-q[:,:,0])*4,0,1)[:,:,None]; st=g[:,:,None]*np.array([.98,.99,1.02],np.float32); q=q*(.25+.75*warm)+st*(.75-.75*warm)
  l=S['lift']; q=1-(1-np.clip(q,0,1))**l if l>1 else q*l
  return np.dstack([(np.clip(q,0,1)*255).astype(np.uint8),a])
CYC="""n=>{ const c=CTX(), T=c.T; return CYCLE(n); }"""
async def main():
  man=json.load(open('man_c7m.json')) if os.path.exists('man_c7m.json') else {}; ks=sys.argv[1].split(','); dirs=(sys.argv[2].split(',') if len(sys.argv)>2 else list(D)); test=len(sys.argv)>2; rows=[]
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']); g=await b.new_page(); g.on('pageerror',lambda e:print('E',str(e)[:400]))
    await g.goto('http://127.0.0.1:8931/c7s3/m.html'); await g.wait_for_function('!!(window.READY&&window.beast&&window.spearman)')
    for k in ks:
      S=SPEC[k]; hum=S.get('hum'); await g.evaluate("()=>{window.POSE=null;window.WPN=null}"); i=await g.evaluate("([k,h])=>init('glb/'+k+'.glb',h?{walk:'glb/'+k+'walk.glb',atk:'glb/'+k+'atk.glb',die:'glb/'+k+'die.glb'}:{})",[k,hum]); W=WP.get(k,{})
      if hum:
        if 'w' in W: await g.evaluate("([s,u,o])=>weapon(s,u,o)",W['w'])
        t0,Tc,e=await g.evaluate("n=>CYCLE(n)",'walk'); print(k,'cycle',round(t0,2),round(Tc,2),round(e,4)); acts={'move':('walk',lin(t0,t0+Tc,16),1),'atk':('atk',S['atk'],0),'die':('die',S['die'],.6)}
        if k=='spear': await g.evaluate("a=>spearman(a)",[t0,Tc]); acts={'move':('walk',lin(t0,t0+Tc,16),0),'atk':('atk',[0,.06,.12,.17,.22,.27,.33,.4,.47,.54,.61,.69,.77,.85,.93,1],0),'die':('die',lin(0,1,16,1),0)}
      else: await g.evaluate("k=>beast(k)",k); acts={'move':('walk',lin(0,1,16),0),'atk':('atk',BU,0),'die':('die',DU,0)}
      px=int(S['px']*R); Wd,Hd,AY=int(px*(3.3 if k=='spear' else 2.7)),int(px*2.5),int(px*1.7); tot=0
      for (a,(clip,T,nr)),ms in zip(acts.items(),S['ms']):
        for d in dirs:
          F=[]
          for t in T: F.append(grade(dec(await g.evaluate("a=>shot(...a)",[clip,t,D[d]*np.pi/180,px,Wd,Hd,AY,{'fr':W.get('fr',0)*(max(0,1-t/.2) if k=='spear' and clip=='die' else 1),'fl':W.get('fl',0)*(max(0,1-t/.2) if k=='spear' and clip=='die' else 1),'noroot':nr,'fix':W.get('fix',{}).get(clip,[]),'yo':W.get('yo',{}).get(clip,0)}])),S))
          A=np.max([f[:,:,3] for f in F],0)>8; ys,xs=np.where(A); x0,x1,y0,y1=max(0,xs.min()-2),xs.max()+3,max(0,ys.min()-2),ys.max()+3; fw,fh=int(x1-x0),int(y1-y0); n=len(F); cols=4
          if ys.min()<=1 or xs.min()<=1 or xs.max()>=Wd-2 or ys.max()>=Hd-2: print('잘림',k,a,d)
          if test: rows.append(np.hstack([cv2.resize(over(f)[int(AY-px*1.45):int(AY+px*.62),Wd//2-int(px*.95):Wd//2+int(px*.95)],(150,163),interpolation=cv2.INTER_AREA) for f in F])); continue
          sh=np.zeros((fh*-(-n//cols),fw*cols,4),np.uint8)
          for j,f in enumerate(F): sh[j//cols*fh:(j//cols+1)*fh,j%cols*fw:(j%cols+1)*fw]=f[y0:y1,x0:x1]
          nm=f"mon_{S['key']}_{a}_{d}"; Image.fromarray(np.dstack([sh[:,:,2::-1],sh[:,:,3]])).save(OUT+nm+'.webp',quality=86,method=5,alpha_quality=90); tot+=os.path.getsize(OUT+nm+'.webp')
          man[nm]={'ax':round(Wd/2-x0,1),'ay':round(AY-y0,1),'fw':fw,'fh':fh,'ms':ms,'n':n,'cols':cols,'ds':round(.6667/R,4)}
      if not test: print(k,man[f"mon_{S['key']}_move_SE"],tot//1024,'KB',flush=True); json.dump(man,open('man_c7m.json','w'),default=float)
    await b.close()
  if test: cv2.imwrite('/tmp/mk3.jpg',np.vstack(rows),[1,88])
asyncio.run(main())
