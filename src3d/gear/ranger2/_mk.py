# 창술사 갑옷 그림 만드는 법을 레인저 옷에 맞게 바꾼 cloth.py 를 만든다
s=open('/home/claude/gear3d/lancer/cloth.py').read()
a=s.index("TB=cv2.GaussianBlur(T,(0,0),2.2); red="); b=s.index("def clean(")
s=s[:a]+"""TB=cv2.GaussianBlur(T,(0,0),2.2); lumB=TB@np.array([.3,.59,.11],np.float32); red=ok&(Z!=1)&((H>338)|(H<9))&(Sa>.68)&(V>.30)&(Z!=2)&(Y>.02)
hair=ok&(Z==3)
skin=ok&~hair&(H>8)&(H<30)&(V>.62)&(Sa>.35)&(TB[...,0]-TB[...,2]>.26)&((Z==1)|(Y>.05))&(cv2.GaussianBlur(T,(0,0),4)[...,0]/(cv2.GaussianBlur(T,(0,0),4)[...,1]+.01)>1.36)
beige=ok&~hair&~red&~skin&(H>18)&(H<48)&(V>.36)&(Sa>.24)&(Sa<.68)&(Z<2)   # 갈색 셔츠
brass=ok&(Z==0)&(H>22)&(H<48)&(Sa>.68)&(V>.42); beige&=~brass
steel_=ok&~hair&~red&~beige&(Sa<.20)&(V>.50)&(Z==0)
_f=ok.astype(np.float32); _g=cv2.GaussianBlur(_f,(0,0),5); TS=cv2.GaussianBlur(T*_f[...,None],(0,0),5)/np.maximum(_g,1e-4)[...,None]; RB=(TS[...,0]+.012)/(TS[...,2]+.012); base=ok&~hair&~red&~beige&~skin&~steel_&~brass&(Z<3)
pants=base&(Z!=1)&(Y>-.448)&~((ZZ>.012)&(Y<-.405))&(RB<1.55)&((Y<-.140)|(RB<1.10)&(Y<-.10))
green=base&(Z==0)&~pants&(Y>=-.150)&(RB<1.98)   # 조끼
lea=base&~pants&~green   # 띠·권총집·장갑·신발
"""+s[b:]
a=s.index("beige,pants,lea,steel_,red=[clean"); b=s.index("if __name__=='__main__' and 'mask'")
s=s[:a]+"""beige,pants,lea,steel_,red,green=[clean(m) for m in(beige,pants,lea,steel_,red,green)]; pants=(cv2.morphologyEx(pants.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((11,11),np.uint8))>0)&ok&~hair&~red&~beige&(Z!=1)&(Y<-.12)&(Y>-.448)&~((ZZ>.012)&(Y<-.405)); green&=~pants; lea&=~(beige|pants|steel_|hair|skin|red|green)
"""+s[b:]
s=s.replace("(hair,(255,120,20))","(hair,(255,120,20)),(brass,(255,210,0))").replace("g_lan","g_rng").replace("/tmp/lnx","/tmp/rnx").replace("g_ln{k}","g_rn{k}").replace("'ln'+k","'rn'+k").replace("창술사 전용 갑옷","레인저 전용 옷").replace("g_ln<","g_rn<")
open('/home/claude/gear3d/ranger2/cloth.py','w').write(s)
s=open('/home/claude/gear3d/ranger2/cloth.py').read(); a=s.index("def paint(k):"); b=s.index("if __name__=='__main__':",a)
s=s[:a]+'''GL=dict(N=C(.10,.74,.95),R=C(.05,.30,1.),E=C(.70,.16,1.),L=C(1.,.33,.03),M=C(1.,.11,.06),S=C(.04,.92,.48))
def paint(k):
    P=dict(N=dict(lea=C(.235,.140,.090),pl=C(.215,.225,.245),tun=C(.44,.37,.27),pan=C(.095,.095,.105),tr=C(.55,.56,.58)),
           R=dict(lea=C(.105,.120,.190),pl=C(.070,.170,.420),tun=C(.56,.61,.70),pan=C(.060,.075,.130),tr=C(.78,.81,.85)),
           E=dict(lea=C(.150,.090,.190),pl=C(.225,.120,.360),tun=C(.34,.27,.45),pan=C(.080,.055,.115),tr=C(.66,.58,.78)),
           L=dict(lea=C(.300,.150,.060),pl=C(.150,.095,.065),tun=C(.46,.085,.045),pan=C(.095,.050,.040),tr=C(.95,.72,.30)),
           M=dict(lea=C(.230,.055,.050),pl=C(.175,.145,.160),tun=C(.38,.060,.055),pan=C(.085,.060,.068),tr=C(.55,.49,.50)),
           S=dict(lea=C(.56,.50,.38),pl=C(.80,.83,.80),tun=C(.110,.400,.300),pan=C(.190,.220,.210),tr=C(.90,.71,.35)))[k]; g=GL[k]
    out=T.copy(); med=lambda m:np.median(lum[m]) if m.any() else 1
    def dye(m,c,gm=1.,n=.16): s=np.clip((lum/med(m)),.30,2.2)**gm*(1-n/2+n*N1); return np.clip(c*s[...,None],0,1)
    A={'lea':dye(lea,P['lea'],.85),'vest':dye(green,P['pl'],.75),'tun':dye(beige,P['tun'],.95,.10),'pan':dye(pants,P['pan'],.45,.2)}
    # 조끼: 각진 장갑판 + 이음새를 따라 흐르는 빛줄
    w_,h_={'N':(.040,.052),'R':(.044,.050),'E':(.036,.046),'L':(.034,.040),'M':(.042,.054),'S':(.044,.048)}[k]; j=np.floor(VV/h_); f=VV/h_-j; u=TH/w_-np.mod(j,2)*.5; cx=u-np.floor(u)-.5; dx=(.5-np.abs(cx))*w_; dy=np.minimum(f,1-f)*h_; ch=(dx+dy)*.7071-.0055; d=np.minimum(np.minimum(dx,dy),ch+.0008)
    V_=A['vest']*(.74+.46*sm(0,.0050,d))[...,None]; V_=V_*(1+.30*(sm(.0042,.0052,d)*sm(.0068,.0056,d)))[...,None]
    if k=='L': z=scales(.0185); V_=V_*(.62+.62*z)[...,None]; r=sm(.30,.12,z)*sm(.0,.05,z); V_=V_*(1-.8*r[...,None])+P['tr']*.8*r[...,None]
    if k=='S': z=scales(.0240,-1); V_=V_*(.76+.30*z)[...,None]
    if k=='E': w,d1=cracks(.022,5,.055); V_=V_*(.80+.45*np.mod(np.sin(np.floor(d1*9)*12.9+N1*31)*4.37,1))[...,None]
    seam=1-sm(.0010,.0019,d); V_=V_*(1-.80*seam)[...,None]
    pick=np.mod(np.sin(j*12.9898+np.floor(u)*78.233)*43758.5453,1); ln=(1-sm(.0012,.0021,np.abs(d-.0033)))*(pick>.52); node=(1-sm(.0026,.0036,np.hypot(cx*w_,(f-.5)*h_)))*(pick>.80)
    if k=='M': w,_=cracks(.045,17,.05); ln=np.maximum(ln*.0,w*sm(.42,.56,N1))
    e=np.clip(np.maximum(ln,node),0,1)[...,None]; V_=V_*(1-e)+np.clip(g*1.0+.12*e,0,1)*e; A['vest']=np.clip(V_,0,1)
    # 가죽: 결 + 장갑·신발의 덧댄 판과 빛줄
    L_=A['lea']; b2=(Z==1)|(Z==2); bd=np.mod(VV/.046,1); up=np.where(Z==2,Y>-.440,np.abs(X)<.205)&b2; q=((bd>.50)&(bd<.96)&up)[...,None]; pl=P['pl']*np.clip(lum/med(lea),.5,1.8)[...,None]*(.9+.2*N1)[...,None]*1.15; L_=np.where(q,pl,L_); rim=(np.clip(1-np.abs(bd-.50)/.045,0,1)+np.clip(1-np.abs(bd-.96)/.045,0,1))*up; rim=np.clip(rim*1.6,0,1)[...,None]; L_=L_*(1-rim)+P['tr']*rim; gl=(np.clip(1.6-np.abs(bd-.73)/.040,0,1)*up*(Z==2))[...,None]; L_=L_*(1-gl)+g*gl; A['lea']=np.clip(L_,0,1)
    # 바지: 옆줄
    for m,n in((lea,'lea'),(green,'vest'),(beige,'tun'),(pants,'pan')): out[m]=A[n][m]
    for m,w in((lea,6.0),(green,7.5)):
        e=edge(m,w); b=(e<1)&m&(Z<3); z=np.sqrt(np.clip(1-(e*2-1)**2,0,1)); c=P['tr']*(.50+.60*z)[...,None]*(1-.10+.20*N2)[...,None]; out[b]=np.clip(c,0,1)[b]
    out[steel_]=np.clip(P['tr']*(lum/med(steel_))[...,None],0,1)[steel_]
    if brass.any(): out[brass]=np.clip((g*.85+.10)*(lum/med(brass))[...,None],0,1)[brass] if k!='N' else T[brass]   # 탄띠 = 에너지 전지
    a=cv2.GaussianBlur(np.max([m.astype(np.float32) for m in(lea,green,beige,pants,steel_,brass)],0),(0,0),.8)[...,None]; out=T*(1-a)+out*a; out=np.where((ok&(red|hair|skin))[...,None],T,out)
    from pad import pad
    rp=(lea|green|beige|pants|steel_|brass); im=pad((np.clip(out,0,1)*255).astype(np.uint8),cv2.erode(ok.astype(np.uint8),np.ones((3,3),np.uint8))>0); near=(cv2.dilate(rp.astype(np.uint8),np.ones((9,9),np.uint8))>0)&~(hair|skin|red); im=np.where(near[...,None],im,(T*255).astype(np.uint8)); r,w=cv2.imencode('.webp',im[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,84]); write_bin(O+'t.bin',{'webp':w.tobytes(),'man':json.dumps({'texOnly':1}).encode()}); bin_to_wasm(O+'t.bin',O+f'g_rn{k}.wasm'); os.remove(O+'t.bin'); print('rn'+k,os.path.getsize(O+f'g_rn{k}.wasm')//1024,'K',flush=True)
'''+s[b:]
open('/home/claude/gear3d/ranger2/cloth.py','w').write(s)
