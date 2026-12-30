# 파도 조각 석 장: 물마루에 거품이 부서지는 물덩이 (여러 장을 겹쳐 파도 줄을 만든다)
src=open('bird.py').read().split('S=4; W,H')[0]; exec(src); D='/home/claude/gear3d/out/sdf2/'
W,H=200,150; S=2
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
for fi in range(3):
    y,x=np.mgrid[0:H*S,0:W*S].astype(np.float32)/S; T=fi*3.7+1
    def N(u,v,w,o=4): return fbm(np.stack([u,v,np.full_like(u,w)],-1),o)
    cx=(x-W/2)/(W/2); top=34+30*cx**2+ (N(x/22,x*0,T,3)-.47)*34; h=np.clip((y-top)/(H-16-top),-1,2)   # 0 물마루, 1 바닥
    st=N(x/7+(h*1.2),y/46-T*.3,T+3,4); f2=N(x/9,y/9,T+9,4)
    body=np.array([10,58,84])[None,None]*(1-sm(0,.8,1-h))[...,None]+np.array([38,142,168])[None,None]*sm(0,.8,1-h)[...,None]; lit=np.exp(-((h-.20)/.13)**2)[...,None]; body=body+lit*np.array([60,96,84]); body*= (.70+.62*st)[...,None]
    foam=np.clip(sm(.30,.0,h+(f2-.47)*.75)*1.25+sm(.60,.72,st+.12*(1-h))*.65*sm(1.05,.2,h)+sm(.80,1.05,h+(f2-.47)*.5)*.9,0,1)[...,None]; fc=np.array([226,240,244])*(.72+.5*f2)[...,None]; col=body*(1-foam)+fc*foam
    al=sm(-.03,.06,h+(f2-.47)*.30)*sm(1.16,.96,h+(f2-.5)*.25); ed=sm(1.,.52,np.abs(cx)+(f2-.47)*.5); al=al*ed*(.80+.2*foam[...,0])
    # 물보라
    sp=np.zeros((H*S,W*S),np.float32); r=np.random.default_rng(fi+3)
    for _ in range(150):
        px=W/2+r.normal()*W*.26; t=float(np.interp(px,x[0],top[0])) if 0<px<W else 60; py=t-abs(r.normal())*15+4; cv2.circle(sp,(int(px*S),int(py*S)),int(r.integers(1,3)),float(r.uniform(.35,.95)),-1,cv2.LINE_AA)
    a2=np.maximum(al,sp); col=np.where((sp>al)[...,None],np.array([232,244,248]),col); down(np.dstack([np.clip(col,0,255),a2*255]).astype(np.float32),S).save(D+f'wv{fi+1}.png')
