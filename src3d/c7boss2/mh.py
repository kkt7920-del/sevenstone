import asyncio,sys,json; s=open('mkb.py').read(); exec(s.split(chr(10)+'async def main')[0])
async def main():
  man=json.load(open('man_c7q.json'))
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']); g=await b.new_page(); g.on('pageerror',lambda e:print('E',str(e)[:400]))
    await g.goto('http://127.0.0.1:8931/c7s3/m.html'); await g.wait_for_function('!!(window.READY&&window.bossman)')
    k='torch'; S=SP[k]; C=CF[k]; await g.evaluate("([k,o])=>init(k,{},o)",[G+k+'.glb',C.get('init',{})]); await g.evaluate("([s,u,o])=>weapon(s,u,o)",C['w'])
    A={a:G+k+a+'.glb' for a in('walk','atk','atk2','cast','die')}; await g.evaluate("([s,c,o])=>bossman(s,c,o)",[G+C['src']+'.glb',A,C['opt']]); t0,Tc,e=await g.evaluate("()=>bossCycle('walk',30)"); px=S['px']; tst=[]
    for a,T in {'move':lin(t0,t0+Tc,14),'atk':S['atk'],'atk2':S['atk2'],'cast':S['cast'],'die':S['die']}.items():
      W3=[]
      for j,t in enumerate(T):
        im=dec(await g.evaluate("a=>shot(...a)",['walk' if a=='move' else a,t,np.pi/4,60,200,200,130,{'fr':1,'fl':1}]))
        P,Dv=await g.evaluate("()=>[WPN.pos.toArray(),WPN.dir.toArray()]"); h=[P[i]+Dv[i]*.48 for i in range(3)]; W3.append(h)
        if j%4==1:
          y=np.pi/4; X=h[0]*np.cos(y)+h[2]*np.sin(y); Z=h[2]*np.cos(y)-h[0]*np.sin(y); q=over(im).copy(); cv2.circle(q,(int(100+60*X),int(130-60*(h[1]*.866-Z*.5))),4,(0,255,0),1); tst.append(q)
      for d,dg in D.items():
        y=dg*np.pi/180; man[f'mon_tb7_{a}_{d}']['tp']=[[round(px*(h[0]*np.cos(y)+h[2]*np.sin(y))),round(-px*(h[1]*.866-(h[2]*np.cos(y)-h[0]*np.sin(y))*.5))] for h in W3]
    json.dump(man,open('man_c7q.json','w')); cv2.imwrite('/tmp/mh.jpg',np.hstack(tst)); await b.close()
asyncio.run(main())
