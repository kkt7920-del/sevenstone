import asyncio,sys,json,os,re; exec(open('../c7boss/t1.py').read().split('async def main')[0])
from PIL import Image
OUT='/home/claude/gun/game/srv/a8/'; R=1.2
HM=json.load(open('oldman.json'))
oldman=lambda k:HM[k]
BU=[0,.12,.24,.34,.4,.45,.49,.52,.55,.58,.62,.67,.74,.82,.91,1]; DU=[0,.06,.12,.18,.24,.3,.36,.42,.48,.54,.6,.67,.74,.82,.9,1]
S={'hyena':('ty','qhy'),'jackal':('jk','qjk'),'ratbig':('tr','qrb'),'ratsmall':('tq','qrs'),'goat':('a4','qgo'),'beast':('qb','qbe'),'hound':('ho7','qho'),'boar':('bo7','qbo')}
S.update(json.load(open('extra.json')) if os.path.exists('extra.json') else {})
D={'S':0,'SE':45,'E':90,'NE':135,'N':180}; lin=lambda n:[i/n for i in range(n)]
def bb(a): ys,xs=np.where(a>40); return xs.min(),ys.min(),xs.max()+1,ys.max()+1
async def main():
  man=json.load(open('man_q.json')) if os.path.exists('man_q.json') else {}
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']); g=await b.new_page(); g.on('pageerror',lambda e:print('E',str(e)[:400]))
    await g.goto('http://127.0.0.1:8931/c7s3/m.html'); await g.wait_for_function('!!(window.READY&&window.beast)')
    for k in sys.argv[1].split(','):
      old,key=S[k][:2]; await g.evaluate("()=>{window.POSE=null;window.WPN=null}"); await g.evaluate("k=>init('glb/'+k+'.glb',{})",k); await g.evaluate("k=>beast(k)",k)
      oi=np.array(Image.open(OUT+f'mon_{old}_atk_E.webp').convert('RGBA')); M=oldman(f'mon_{old}_atk_E'); f0=oi[:M['fh'],:M['fw']]; x0,y0,x1,y1=bb(f0[:,:,3]); q=M.get('ds',.6667)/.6667; ow,oh=(x1-x0)*q,(y1-y0)*q
      t=dec(await g.evaluate("a=>shot(...a)",['atk',0,np.pi/2,200,700,560,400,{}])); X0,Y0,X1,Y1=bb(t[:,:,3]); px={'hound':166,'boar':158,'ddog':182}.get(k) or 200*np.sqrt(ow/(X1-X0)*oh/(Y1-Y0)); 
      c0=f0[f0[:,:,3]>200][:,:3].astype(float).mean(0); c1=t[t[:,:,3]>200][:,2::-1].astype(float).mean(0); print(k,'너비',round(ow),round((X1-X0)*px/200),'높이',round(oh),round((Y1-Y0)*px/200),'px',round(px,1),'색',c0.round(),c1.round(),flush=True)
      # 밝기 곡선: 평균 밝기를 예전 그림에 맞춘다
      L0,L1=c0.mean()/255,c1.mean()/255; tt=t[t[:,:,3]>200][:,:3].astype(float)/255; lo,hi=.4,4.
      for _ in range(20):
        md=(lo+hi)/2; 
        if (1-(1-tt)**md).mean()<L0: lo=md
        else: hi=md
      lift=min(md,{'wolf':1.75,'dog':1.6,'ddog':1.45}.get(k,9)); tc=(1-(1-tt)**lift).mean(0)[::-1]*255; gain=np.clip(c0/tc,.86,1.16)
      wl=np.array([.114,.587,.299],np.float32); o_=f0[f0[:,:,3]>200][:,2::-1].astype(np.float32)/255; n_=np.clip((1-(1-tt)**lift)*gain[::-1],0,1).astype(np.float32); lo_,ln_=o_@wl,n_@wl; so_=np.abs(o_-lo_[:,None]).mean(); sn_=np.abs(n_-ln_[:,None]).mean(); CT=float(np.clip(lo_.std()/ln_.std(),1,1.45)); SA=float(np.clip(so_/max(1e-4,sn_*CT),.95,1.4)); mu=float(ln_.mean()); print('  대비',round(CT,2),'채도',round(SA,2),flush=True)
      def grade(f):
        a=f[:,:,3:]; z=(1-(1-np.clip(f[:,:,:3].astype(np.float32)/255,0,1))**lift)*gain[::-1].astype(np.float32); l_=(z@wl)[:,:,None]; z=mu+(l_-mu)*CT+(z-l_)*CT*SA; return np.dstack([(np.clip(z,0,1)*255).astype(np.uint8),a])
      P=px*R; Wd,Hd,AY=int(P*2.6),int(P*2.4),int(P*1.65); tot=0; acts=[('walk','stroll',lin(16),55),('move','run',lin(16),40)]+([] if k=='beast' else [('atk','atk',BU,M['ms']*M['n']/16),('die','die',DU,62)])
      for a,clip,T,ms in acts:
        for d in D:
          F=[grade(dec(await g.evaluate("a=>shot(...a)",[clip,t_,D[d]*np.pi/180,P,Wd,Hd,AY,{}]))) for t_ in T]
          A=np.max([f[:,:,3] for f in F],0)>8; ys,xs=np.where(A); x0,x1,y0,y1=max(0,xs.min()-2),xs.max()+3,max(0,ys.min()-2),ys.max()+3; fw,fh=int(x1-x0),int(y1-y0); n=len(F)
          if ys.min()<=1 or xs.min()<=1 or xs.max()>=Wd-2 or ys.max()>=Hd-2: print('잘림',k,a,d)
          sh=np.zeros((fh*4,fw*4,4),np.uint8)
          for j,f in enumerate(F): sh[j//4*fh:(j//4+1)*fh,j%4*fw:(j%4+1)*fw]=f[y0:y1,x0:x1]
          nm=f"mon_{key}_{a}_{d}"; Image.fromarray(np.dstack([sh[:,:,2::-1],sh[:,:,3]])).save(OUT+nm+'.webp',quality=86,method=5,alpha_quality=90); tot+=os.path.getsize(OUT+nm+'.webp')
          man[nm]={'ax':round(Wd/2-x0,1),'ay':round(AY-y0,1),'fw':fw,'fh':fh,'ms':round(ms),'n':n,'cols':4,'ds':round(.6667/R,4)}
      z=await g.evaluate("k=>[QUADS[k].st,QUADS[k].rs]",k); man['_'+key]=[old,round(px*.3333/45.25*2*z[0]/.64,4),round(px*.3333/45.25*2*z[1]/.34,4)]; print('  끝',tot//1024,'KB 밝기',round(lift,2),man['_'+key],flush=True); json.dump(man,open('man_q.json','w'),default=float)
    await b.close()
asyncio.run(main())
