# 레인저 쌍권총 6종 → out/g_gn<N|R|E|L|M|S>.wasm.  그림에서는 총구가 위, 총 윗면이 오른쪽(+x), 손잡이가 왼쪽 아래
from others import *
import mesh,json,os
from bows import shard
from spears import IRN
O='/home/claude/gear3d/out/'; BX=.150; CX=.104; K=.255; GC=(-.120,.098)   # 총열 줄 · 실린더 줄 · 크기 · 쥐는 자리
from spears import IRN
O='/home/claude/gear3d/out/'
WD=lambda a,b,c,sd=6:(lambda X,Y:np.clip(col(a,b,c)*(.66+.50*fbm(*X.shape,9,4,22,sd)+.25*fbm(*X.shape,4,2,40,sd+1))[...,None],0,1))
def tube(o,p,r,mat,z=0.): R,m,H,t,u,X,Y,rr,L=o.tube(p,r,z=z); o.put(R,m,H,np.clip(mat(X,Y),0,1))
def cyl(o,x,y0,y1,r,mat,z=0.,f=None,bev=.006,oct=0):
    """끝이 반듯하게 잘린 원기둥"""
    q=o.poly(np.array([(x-r,y0),(x+r,y0),(x+r,y1),(x-r,y1)])); R,m,d,X,Y=q; u=(X-x)/r; v=np.abs(u)
    if oct: v=np.where(v<.42,0,np.where(v<.92,(v-.42)*1.05,.525+(v-.92)*5.0))
    H=z+r*np.sqrt(np.clip(1-v*v,0,1)); e=np.minimum(Y-y0,y1-Y); H=H-np.clip(bev-e,0,bev)*.9; c=mat(X,Y); c=c*(1-.30*(np.clip(1-e/.0035,0,1)))[...,None]
    if f: H,c=f(H,c,u,X,Y)
    o.put(R,m,H,np.clip(c,0,1))
def ln(o,P,w,mat,h):   # 새김 줄
    n=len(P); tube(o,P,[w]*n,mat,z=h)
def gun(o,ba,fr,cy,gr,tr,top=1.03,gem_=None,grip_edge=None,sight=1,rod=1):
    """서부 리볼버: 총열 · 틀(위 띠·아래 띠·뒤 방패) · 실린더 · 방아쇠울 · 휜 손잡이 · 공이치기"""
    # 공이치기 (틀 뒤에서 솟아 뒤로 젖혀진 손가락걸이)
    slab(o,spline([(.120,.190),(.215,.200),(.236,.160),(.262,.108),(.292,.070,1),(.272,.066,1),(.232,.096),(.205,.118),(.130,.130)]),.016,.013,tr,z=.002,edge=None,pw=1.6)
    # 방아쇠울: 틀에 양 끝이 붙은 닫힌 고리 · 방아쇠
    tube(o,[(-.020,.436),(-.072,.430),(-.112,.396),(-.126,.340),(-.112,.284),(-.074,.246),(-.022,.232)],[.0125,.0115,.0110,.0110,.0110,.0120,.0135],tr,z=.001)
    tube(o,[(-.020,.330),(-.058,.338),(-.092,.322)],[.0120,.0095,.0060],IRN,z=.001)
    # 손잡이: 가운데가 잘록하고 끝이 앞으로 휘어 벌어진다
    G=[(.128,.118),(.060,.074),(-.030,.052),(-.120,.026),(-.200,-.018),(-.262,-.066),(-.290,-.060),(-.304,-.004),(-.300,.066),(-.276,.112),(-.210,.128),(-.130,.150),(-.060,.188),(-.010,.236),(.060,.230)]
    slab(o,spline(G),.040,.050,gr,z=.004,edge=grip_edge or tr,ew=.0105,pw=2.0)
    # 뒤 방패 + 아래 띠 + 앞 틀 + 위 띠
    slab(o,spline([(-.030,.190,1),(.060,.150),(.150,.150),(.205,.186),(.226,.236),(.228,.300,1),(-.030,.300,1)]),.030,.062,fr,z=.004,pw=2.4)
    slab(o,[(-.034,.200),(.012,.200),(.012,.560),(-.034,.545)],.012,.044,fr,z=.004,pw=2.2)
    slab(o,[(-.034,.500),(.226,.500),(.226,.535),(.200,.575),(.010,.575),(-.034,.545)],.020,.054,fr,z=.004,pw=2.4)
    slab(o,[(.192,.270),(.228,.262),(.232,.300),(.230,.545),(.200,.552),(.192,.500)],.010,.036,fr,z=.004,pw=2.2)
    # 실린더: 짧고 굵다. 앞쪽 2/3에 홈
    def fl(H,c,u,X,Y):
        t=(Y-.300)/.200; th=np.arcsin(np.clip(u,-1,1)); w=np.abs(np.mod(th/(math.pi/3)+.5,1)-.5)*2; s=smooth(.30,.44,t); g=(w<.50)*s; k=np.sqrt(np.clip(1-(w/.50)**2,0,1)); nt=(w>.86)*(np.abs(t-.14)<.055); return H-.017*k*g-.006*nt,c*(1-.45*k*g)[...,None]*(1-.55*nt)[...,None]
    cyl(o,CX,.302,.498,.106,cy,z=.002,f=fl,bev=.010)
    # 총열 · 아래 막대집 · 가늠쇠
    if rod: cyl(o,BX-.060,.575,top-.115,.0235,tr if rod==2 else ba,z=.004,bev=.006); tube(o,[(BX-.060,top-.112),(BX-.060,top-.098)],[.010,.010],IRN,z=.006)
    cyl(o,BX,.570,top,.0440,ba,z=.006,oct=1,bev=.004); 
    if sight: slab(o,spline([(BX+.036,top-.090,1),(BX+.082,top-.040),(BX+.084,top-.022,1),(BX+.036,top-.016,1)]),.006,.007,tr,z=.002)
    # 나사
    for x,y in ((-.010,.268),(.030,.545),(-.150,.090)): gem(o,x,y,.0095,.0095,.070 if y>.2 else .062,*(gem_ or ((.72,.70,.66),(.42,.40,.37))),.3 if not gem_ else 1.,tr,.003)
def bl(c=(.20,.24,.32),s=9): return lambda X,Y:np.clip(steel(X,Y,c,s)*1.05,0,1)
BR=lambda X,Y:steel(X,Y,(.72,.55,.27),7)
def scroll(o,x,y,s,mat,h,w=.0032):   # 덩굴 새김
    for sg in (1,-1): ln(o,[(x,y),(x+.016*sg*s,y+.022*s),(x+.030*sg*s,y+.012*s),(x+.026*sg*s,y-.008*s),(x+.012*sg*s,y-.004*s)],w,mat,h)
def N_(): o=Relief(); gun(o,bl(),bl((.25,.28,.35),5),bl((.29,.32,.39),8),WD(.42,.22,.10),BR); return o.finish()
def R_():
    o=Relief(); en=lambda X,Y:np.clip(dark(X,Y,(.06,.17,.44),31)*(1+.30*fbm(*X.shape,60,3,1,4))[...,None],0,1); g=((.55,.85,1.),(.05,.30,.85))
    gun(o,en,SV,en,WD(.10,.13,.24,4),SV,gem_=g,rod=2)
    for i in range(4): feather(o,.215,.600+.012*i,-(.04+.10*i),.200-.030*i,.0150,.006+.001*i,i,tint=0)   # 총열 위에 접은 날개
    [cyl(o,BX,y,y+.016,.0480,SV,z=.007) for y in (.590,1.000)]; [feather(o,.105,.240,a,.105,.0150,.062+.001*i,i+3,tint=0) for i,a in enumerate((2.2,1.75,1.35))]; gem(o,.105,.236,.0210,.0210,.074,*g,1.,SV,.005); return o.finish()
def E_():
    o=Relief(); DK=lambda X,Y:dark(X,Y,(.17,.13,.235),31); MT=lambda X,Y:steel(X,Y,(.56,.48,.66),9); c=lambda x,y,a,l,w,z,i:shard(o,1,x,y-.45,a,l,w,z,i); g=((.95,.70,1.),(.45,.08,.80))
    for i,(y,l) in enumerate(((.600,.150),(.665,.165),(.735,.150),(.800,.120))): c(BX+.030,y,1.36,l,.0170,.004+.002*(i%2),i)
    gun(o,DK,MT,DK,WD(.17,.11,.25,4),MT,gem_=g,rod=2,sight=0); [cyl(o,BX,y,y+.015,.0480,MT,z=.007) for y in (.590,.985)]; gem(o,.105,.236,.0220,.0260,.076,*g,1.,MT,.005); [c(-.150,.090,a,.055,.0100,.056,i+7) for i,a in enumerate((.3,1.35,2.4,3.45,4.5,5.55))]; gem(o,-.150,.090,.0120,.0120,.070,*g,1.,MT,.003); return o.finish()
def L_():
    o=Relief(); RD=lambda X,Y:np.clip(dark(X,Y,(.34,.045,.03),31)*(1+.3*fbm(*X.shape,50,3,1,4))[...,None],0,1); g=(AMB,FIRE)
    gun(o,G,G,RD,WD(.38,.09,.045,4),G2,gem_=g,rod=2,sight=0,top=.985)
    # 용 비늘이 총열을 감싸고, 총구는 작은 용 머리
    q=o.poly(np.array([(BX-.047,.585),(BX+.047,.585),(BX+.047,.900),(BX-.047,.900)])); r,m,d,X,Y=q; sc,iv=scales(X,Y,.0195,up=1); u=(X-BX)/.047; o.put(r,m,.006+.047*np.sqrt(np.clip(1-u*u,0,1))+.0035*sc,np.clip(G(X,Y)*(1-.42*(1-sc))[...,None]*(.88+.24*iv)[...,None],0,1))
    P=[(BX-.054,.880,1),(BX+.054,.876),(BX+.070,.920),(BX+.062,.965),(BX+.068,1.005),(BX+.040,1.050,1),(BX+.022,1.010),(BX,.998),(BX-.022,1.008),(BX-.044,1.036,1),(BX-.062,.985),(BX-.062,.925)]; r,m,d,X,Y=o.poly(spline(P)); o.put(r,m,.012+.050*np.sqrt(np.clip(1-(1-np.clip(d/.040,0,1))**2,0,1)),G2(X,Y))
    horn(o,[(BX+.045,.915),(BX+.088,.860),(BX+.100,.790)],.0170,.0010,.026,G2,rib=9); gem(o,BX+.026,.952,.0110,.0135,.060,*g,1.,G2,.004); gem(o,.105,.236,.0230,.0230,.074,*g,1.,G2,.005); return o.finish()
def M_():
    o=Relief(); BT=lambda X,Y:np.clip(steel(X,Y,(.52,.46,.45),19),0,1)
    for y,l in ((.610,.070),(.690,.064),(.770,.056),(.850,.048)): horn(o,[(BX+.030,y),(BX+.062+l*.25,y+.012),(BX+.066+l*.45,y+.050)],.0170,.0010,.010,BT,rib=6)
    gun(o,BK,BN,BK,WD(.15,.045,.045,4),ED,rod=2,sight=0); r,m,d,X,Y=o.poly(np.array([(BX-.036,.60),(BX+.036,.60),(BX+.036,1.00),(BX-.036,1.00)])); g=smooth(.30,.8,cracks(X,Y,46,91,.045))*(d>.004); o.put(r,m&(g>.12),np.full_like(d,.0515),core(X,Y,92),g,force=True)
    [cyl(o,BX,y,y+.018,.0490,ED,z=.007) for y in (.588,1.006)]; eye(o,.105,.236,.0370,.0700,ang=0,lid=.0110); return o.finish()
def S_():
    o=Relief(); WH=lambda X,Y:steel(X,Y,(.80,.82,.82),7,.08); g=(TL,TE)
    for i in range(5): feather(o,.212,.590+.014*i,-(.03+.085*i),.270-.038*i,.0165,.005+.001*i,i,tint=.75)
    gun(o,WH,GD,WH,WD(.66,.58,.44,4),GD,gem_=g,rod=2,sight=0); [cyl(o,BX,y,y+.016,.0480,GD,z=.007) for y in (.588,.700,1.004)]; gem(o,BX,.850,.0130,.0800,.054,*g,1.,GD,.004); [feather(o,.105,.240,a,.100,.0145,.062+.001*i,i+3,tint=.4) for i,a in enumerate((2.2,1.75,1.35))]; gem(o,.105,.236,.0210,.0210,.074,*g,1.,GD,.005); return o.finish()
def pack(k,o):
    """몸 좌표로: 총구 = +X, 손잡이 위쪽 = +Y (쥐는 틀과 같다)"""
    f0=mesh.simp; c=0
    def sh(name,P,N,V,I,t):
        P,N,V,R=f0(name,P,N,V,I,t); q=P-np.array([GC[0],GC[1],0]); 
        P2=np.stack([q[:,1],q[:,0],-q[:,2]],1)*K; N2=np.stack([N[:,1],N[:,0],-N[:,2]],1); return P2.astype(np.float32),N2.astype(np.float32),V,R
    mesh.simp=sh; mesh.build('gn'+k,cv2.resize(o.H,(TW,TH),interpolation=cv2.INTER_AREA),o.tex,o.alpha,4200); mesh.simp=f0
    im=np.dstack([cv2.imread(f'/tmp/gn_{k}.jpg'),(np.clip(o.alpha,0,1)*255).astype(np.uint8)]); cv2.imwrite(O+f'th/gn{k}_rel.png',cv2.resize(im,(512,1024),interpolation=cv2.INTER_AREA)); os.remove(f'/tmp/gn_{k}.jpg')
if __name__=='__main__':
    import sys
    for k in sys.argv[1:] or 'NRELMS': o=globals()[k+'_'](); o.look(f'/tmp/gn_{k}.jpg'); pack(k,o)
