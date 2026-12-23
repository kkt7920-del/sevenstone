# 격투가 도복: 원래 옷 그림의 주름은 살리고 등급마다 천 색·깃·띠·붕대·자수를 새로 칠한다 → out/g_wn<N|R|E|L|M|S>.wasm (그림만)
import sys,json,io,os,numpy as np,cv2
from PIL import Image
sys.path.insert(0,'/home/claude/deploy3'); from bundle import read_wasm,write_bin,bin_to_wasm
O='/home/claude/gear3d/out/'; q=np.load('/tmp/ftx/uvm.npz'); M=q['M'].astype(np.float32); Z=q['Z']; S=2048
T=np.array(Image.open(io.BytesIO(read_wasm(O+'g_fit.wasm')['webp'])).convert('RGB')).astype(np.float32)/255
ok=Z<255; X,Y,ZZ=M[...,0]+.002,M[...,1],M[...,2]; NZ=M[...,5]; sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); C=lambda *c:np.array(c,np.float32)
_f=ok.astype(np.float32); BL=lambda s:cv2.GaussianBlur(T*_f[...,None],(0,0),s)/np.maximum(cv2.GaussianBlur(_f,(0,0),s),1e-4)[...,None]
TB=BL(1.8); h=cv2.cvtColor(TB,cv2.COLOR_RGB2HSV); H,Sa,V=h[...,0],h[...,1],h[...,2]; L_=cv2.GaussianBlur(T,(0,0),.7)@C(.3,.59,.11)
AX=np.abs(X); arm=AX>.098+np.maximum(0,-(Y+.05))*.35
gi=ok&(H>205)&(H<285)&(Sa>.22)&(Z!=3)
gi|=ok&(Z==0)&(V<.16)&(Y>-.36)
belt=ok&(Z==0)&~gi&((H<42)|(H>340))&(Sa>.30)&(Y<-.018)&(Y>-.142)&~arm
wrap1=ok&(Z==1)&~gi&(Sa<.24)&(V>.34); wrap2=ok&(Z!=3)&(Y<-.335)&(Y>-.455)&~gi&(Sa<.30)&(V>.30)
shoe=ok&(Y<-.415)&~wrap2&(V<.42)
band=ok&(Z==3)&(Sa<.17)&(V>.52)&(Y>.225)&(Y<.285)
def cl(m,k=7): m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); return cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((k,k),np.uint8)).astype(bool)&ok
belt=cl(belt); wrap1=cl(wrap1)&(Z==1); wrap2=cl(wrap2,9); shoe=cl(shoe,9)&~wrap2; gi=cl(gi,5)&~belt&~wrap1&~wrap2&~shoe
skin=ok&(Z==0)&~gi&~belt&(H<40)&(Y>.06); gi&=~skin
soft=lambda m,s=1.2:np.clip(cv2.GaussianBlur(m.astype(np.float32),(0,0),s),0,1)
def rng(cell,oct=4,seed=1):
    r=np.random.default_rng(seed); o=np.zeros((S,S),np.float32); a=1.; t=0
    for k in range(oct):
        g=r.random((48,48,48),dtype=np.float32); p=(M[...,:3]/(cell/2**k)); i=np.floor(p).astype(int); f=p-i; f=f*f*(3-2*f); v=0
        for dx in(0,1):
            for dy in(0,1):
                for dz in(0,1): v=v+g[(i[...,0]+dx)%48,(i[...,1]+dy)%48,(i[...,2]+dz)%48]*(f[...,0] if dx else 1-f[...,0])*(f[...,1] if dy else 1-f[...,1])*(f[...,2] if dz else 1-f[...,2])
        o+=a*v; t+=a; a*=.5
    return o/t
N1=rng(.05,4,3); N2=rng(.010,2,9)
# ---- 몸 앞·뒤에서 비춰 그리는 무늬판 (한 판 = 0.30 × 0.36, 1px = 0.0002)
PX=5000; X0,Y1=-.15,.19; PW,PH=1500,1900
px=lambda P:np.round(np.stack([(np.asarray(P,float)[:,0]-X0)*PX,(Y1-np.asarray(P,float)[:,1])*PX],1)*16).astype(np.int32)
class Can:
    def __init__(s): s.c=np.zeros((PH,PW,3),np.float32); s.a=np.zeros((PH,PW),np.float32)
    def poly(s,P,col,a=1.,mirror=False):
        for sg in ((1,-1) if mirror else (1,)):
            Q=np.asarray(P,float).copy(); Q[:,0]*=sg; m=np.zeros((PH,PW),np.uint8); cv2.fillPoly(m,[px(Q)],255,cv2.LINE_AA,4); w=m.astype(np.float32)/255*a; s.c=s.c*(1-w[...,None])+np.asarray(col,np.float32)*w[...,None]; s.a=s.a+(1-s.a)*w
    def line(s,P,wd,col,a=1.,mirror=False,closed=False):
        for sg in ((1,-1) if mirror else (1,)):
            Q=np.asarray(P,float).copy(); Q[:,0]*=sg; m=np.zeros((PH,PW),np.uint8); cv2.polylines(m,[px(Q)],closed,255,max(1,int(wd*PX)),cv2.LINE_AA,4); w=m.astype(np.float32)/255*a; s.c=s.c*(1-w[...,None])+np.asarray(col,np.float32)*w[...,None]; s.a=s.a+(1-s.a)*w
    def samp(s,x,y):
        u=((x-X0)*PX).astype(np.float32); v=((Y1-y)*PX).astype(np.float32); return cv2.remap(s.c,u,v,cv2.INTER_AREA),cv2.remap(s.a,u,v,cv2.INTER_AREA)
circ=lambda x,y,r,n=90,ry=None:np.stack([x+r*np.cos(np.linspace(0,2*np.pi,n,endpoint=False)),y+(ry or r)*np.sin(np.linspace(0,2*np.pi,n,endpoint=False))],1)
def spl(P,n=14):
    P=np.asarray(P,float); o=[]
    for i in range(len(P)-1):
        a,b,c,d=P[max(0,i-1)],P[i],P[i+1],P[min(len(P)-1,i+2)]
        for t in np.linspace(0,1,n,endpoint=False): o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return np.array(o+[P[-1]])
def leaf(x,y,ang,l,w,bend=0.,n=26,tip=1.):
    t=np.linspace(0,1,n); wd=w*np.sin(np.pi*np.clip(t,0,1)**.62)**.8*(1-.15*t); cx=t*l; cy=bend*l*t*t; ca,sa=np.cos(ang),np.sin(ang); up=np.stack([cx,cy+wd],1); dn=np.stack([cx,cy-wd],1)[::-1]; P=np.concatenate([up,dn]); return np.stack([x+P[:,0]*ca-P[:,1]*sa,y+P[:,0]*sa+P[:,1]*ca],1)
def wings(c,cx,cy,sc,a,b,edge,n=9,sweep=(-.35,1.25)):
    for row,(k0,l0,w0) in enumerate(((n,.094,.0105),(n-2,.066,.0095),(n-4,.040,.0085))):
        for i in range(k0):
            u=i/max(1,k0-1); an=sweep[0]+(sweep[1]-sweep[0])*u; l=l0*sc*(.72+.42*np.sin(np.pi*(.25+.62*u))); x=cx+.010*sc+.018*sc*u; y=cy+.030*sc*u-.004*row*sc; P=leaf(x,y,an,l,w0*sc,.10); c.poly(P,edge,1,True); P2=leaf(x+.001,y,an,l*.94,w0*sc*.72,.10); f=.55+.45*u; c.poly(P2,np.asarray(a)*f+np.asarray(b)*(1-f),1,True); c.line([(x,y),(x+l*.8*np.cos(an),y+l*.8*np.sin(an)+.10*l*.64*np.cos(an))],.0007,edge,.7,True)
def emb(c,a,g,e):   # 가슴의 작은 날개 문장
    for sg in (1,-1):
        for i,(an,l) in enumerate(((.15,.016),(.55,.018),(.95,.017),(1.32,.013))): an=an if sg>0 else np.pi-an; c.poly(leaf(.062+sg*.002,.064+.0012*i,an,l,.0024,.10*sg),a)
    c.poly([(.062,.083),(.0665,.070),(.062,.057),(.0575,.070)],e); c.poly([(.062,.0805),(.0650,.070),(.062,.0595),(.0590,.070)],g)
def tiger(c,cx,cy,s,g,k,w):
    t=lambda P:[(cx+x*s,cy+y*s) for x,y in P]
    G=lambda P,col,a=1.,m=True:[c.poly([(cx+sg*(x)*s,cy+y*s) for x,y in P],col,a) for sg in ((1,-1) if m else (1,))]
    G([(.30,.62),(.66,1.02),(.92,.92),(.90,.46)],g); G([(.46,.66),(.68,.88),(.80,.80),(.78,.52)],k)
    G(spl([(0,.84),(.42,.80),(.80,.52),(.92,.08),(.86,-.34),(.58,-.66),(.30,-.92),(0,-.98)]).tolist()+[(0,.84)],g)
    G([(.86,.10),(1.18,.16),(.94,-.04),(1.20,-.16),(.88,-.22),(1.06,-.46),(.72,-.46)],g)
    G(spl([(0,-.18),(.24,-.22),(.44,-.42),(.40,-.70),(.20,-.88),(0,-.90)]).tolist()+[(0,-.18)],w)
    G([(.22,.20),(.62,.34),(.70,.24),(.58,.10),(.30,.06)],w); G([(.20,.22),(.64,.42),(.76,.26),(.64,.31),(.30,.15)],k); G([(.38,.14),(.50,.25),(.60,.20),(.52,.10)],C(1.,.72,.08)); G([(.45,.13),(.50,.23),(.54,.12)],k)
    G([(0,-.20),(.17,-.18),(.13,-.32),(0,-.42)],k); G([(0,-.40),(.02,-.52),(.24,-.62),(.40,-.52),(.36,-.66),(.18,-.74),(0,-.64)],k); G([(.16,-.62),(.22,-.90),(.29,-.62)],C(1,1,.96))
    for P in ([(0,.80),(.05,.62),(0,.38)],[(.12,.80),(.30,.62),(.13,.46),(.19,.62)],[(.36,.78),(.58,.54),(.34,.46),(.46,.58)],[(.90,.18),(.66,.06),(.90,.02)],[(.92,-.06),(.64,-.10),(.88,-.18)],[(.86,-.28),(.56,-.24),(.76,-.42)],[(.66,-.54),(.50,-.40),(.56,-.64)]): G(P,k)
def flames(c,cx,cy,r,col,n,seed,l=.030,a=1.):
    rr=np.random.default_rng(seed)
    for i in range(n): an=2*np.pi*i/n+rr.uniform(-.1,.1); c.poly(leaf(cx+r*np.cos(an),cy+r*np.sin(an),an+.55,l*rr.uniform(.7,1.35),.0052,.45),col,a)
def board(k):
    B,F=Can(),Can(); g=P_[k]; a,b=g['th'],g['tr']
    if k=='N':   # 붓으로 그은 둥근 선과 대나무
        t=np.linspace(.35,2*np.pi+.05,70); r=.047; [B.line([(r*np.cos(t[i]),.062+r*np.sin(t[i])),(r*np.cos(t[i+1]),.062+r*np.sin(t[i+1]))],.0085-.0065*(i/69)**1.5,b,.95) for i in range(69)]
        for x,y0,y1 in ((-.010,.026,.098),(.010,.022,.086)):
            for q_ in range(4): u=y0+(y1-y0)*q_/4; B.line([(x+.0006*q_,u),(x+.0006*q_,u+(y1-y0)/4*.86)],.0052,b)
        for x,y,an,l in ((-.010,.078,.6,.026),(-.010,.078,2.6,.024),(.010,.066,.5,.028),(.010,.050,2.4,.020),(-.010,.050,-.3,.018)): B.poly(leaf(x,y,an,l,.0036),b)
        F.poly(circ(.062,.072,.0085),b); F.poly(circ(.062,.072,.0062),g['gi'])
    if k=='R': wings(B,0,.036,.88,C(.92,.96,1.),C(.42,.66,1.),C(.04,.10,.26)); B.poly([(0,.092),(.012,.066),(0,.022),(-.012,.066)],C(.05,.10,.24)); B.poly([(0,.086),(.0085,.066),(0,.030),(-.0085,.066)],C(.30,.72,1.)); B.poly([(0,.086),(0,.030),(-.0085,.066)],C(.66,.90,1.)); emb(F,C(.95,.97,1.),C(.30,.72,1.),C(.05,.12,.30))
    if k=='E':
        for j,(n,l,w,c0) in enumerate(((11,.066,.0125,.55),(9,.048,.0115,.78),(5,.030,.0095,1.05))):
            for i in range(n):
                an=np.pi*(.02+.96*i/(n-1)); x,y=0+.006*np.cos(an),.040; ca,sa=np.cos(an),np.sin(an); L=l*(1+.18*np.sin(an)); f=lambda u,v:(x+u*ca-v*sa,y+u*sa+v*ca); B.poly([f(0,-w*.3),f(L*.62,-w),f(L,0),f(L*.62,w),f(0,w*.3)],C(.16,.03,.28)); B.poly([f(.002,-w*.2),f(L*.61,-w*.74),f(L*.95,0),f(.002,0)],C(.62,.24,.95)*c0); B.poly([f(.002,0),f(L*.95,0),f(L*.61,w*.74),f(.002,w*.2)],np.clip(C(.86,.58,1.)*c0,0,1))
        for s in (1,-1): B.line(spl([(s*.004,.036),(s*.034,.020),(s*.062,.030),(s*.070,.046)]),.0026,C(.86,.62,1.)); B.line(spl([(s*.004,.032),(s*.024,.008),(s*.050,.008)]),.0020,C(.72,.42,.98))
        for i in range(5): an=np.pi*(.1+.8*i/4); F.poly(leaf(.062,.064,an,.014,.0028),C(.84,.55,1.))
    if k=='L': B.poly(circ(0,.056,.062),C(.62,.40,.10)); B.poly(circ(0,.056,.0585),C(.26,.030,.022)); B.line(circ(0,.056,.0535),.0014,C(.96,.70,.24),closed=True); [B.poly(leaf(.0555*np.cos(t_),.056+.0555*np.sin(t_),t_+1.57,.012,.0022,.3),C(.96,.70,.24)) for t_ in np.linspace(0,2*np.pi,16,endpoint=False)]; tiger(B,0,.060,.0375,C(.98,.68,.16),C(.10,.022,.016),C(1.,.93,.78)); F.poly(circ(.062,.072,.0135),C(.70,.46,.12)); tiger(F,.062,.073,.0088,C(1.,.74,.22),C(.12,.02,.015),C(1.,.95,.82))
    if k=='M':
        flames(B,0,.056,.036,C(.42,.015,.012),26,3,.036); flames(B,0,.056,.034,C(.88,.07,.03),24,5,.026); flames(B,0,.056,.032,C(1.,.42,.12),20,8,.012); B.poly(circ(0,.056,.037),C(.05,.010,.012)); B.poly(np.concatenate([spl([(-.032,.056),(-.014,.072),(.014,.072),(.032,.056)]),spl([(.032,.056),(.014,.040),(-.014,.040),(-.032,.056)])]),C(.95,.12,.04)); B.poly(circ(0,.056,.0135),C(1.,.55,.14)); B.poly([(0,.072),(.0042,.056),(0,.040),(-.0042,.056)],C(.04,.0,.0))
        for s in (1,-1): B.line(spl([(s*.040,.034),(s*.066,.018),(s*.074,.040),(s*.086,.030)]),.0030,C(.80,.05,.03)); B.line(spl([(s*.036,.084),(s*.058,.100),(s*.074,.092),(s*.084,.106)]),.0026,C(.80,.05,.03))
        F.poly(np.concatenate([spl([(.050,.070),(.057,.077),(.067,.077),(.074,.070)]),spl([(.074,.070),(.067,.063),(.057,.063),(.050,.070)])]),C(.95,.12,.04)); F.poly([(.062,.0765),(.0638,.070),(.062,.0635),(.0602,.070)],C(.04,0,0))
    if k=='S': wings(B,0,.022,.95,C(1.,1.,1.),C(.62,.92,.84),C(.60,.44,.14),11,(-.40,1.38)); B.line(circ(0,.112,.017,60,.0062),.0026,C(1.,.82,.34),closed=True); B.poly([(0,.092),(.010,.062),(0,.006),(-.010,.062)],C(.72,.50,.14)); B.poly([(0,.085),(.0066,.062),(0,.016),(-.0066,.062)],C(.10,.86,.62)); B.poly([(0,.085),(0,.016),(-.0066,.062)],C(.62,1.,.86)); emb(F,C(.95,.80,.42),C(.10,.80,.58),C(.55,.40,.14))
    return B,F
# 깃: 앞에서 본 모양 (왼깃이 위)
LA=[(.036,.165),(.020,.120),(-.002,.082),(-.030,.035),(-.062,-.024),(-.029,-.024),(-.012,.018),(.012,.060),(.034,.100),(.049,.135),(.053,.165)]; LB=[(-.038,.165),(-.018,.118),(-.002,.082),(-.018,.058),(-.034,.088),(-.047,.115),(-.057,.145),(-.053,.165)]; LC=[(-.068,-.050),(-.048,-.050),(-.084,-.157),(-.114,-.153)]
FR=NZ>.05
def band2(P,edge=.0016):
    c=Can(); c.poly(P,(1,1,1)); m=c.samp(X,Y)[1]; e=cv2.erode((c.a>.5).astype(np.uint8),np.ones((3,3),np.uint8)); d=cv2.distanceTransform((c.a>.5).astype(np.uint8),cv2.DIST_L2,5)/PX; dd=cv2.remap(d.astype(np.float32),((X-X0)*PX).astype(np.float32),((Y1-Y)*PX).astype(np.float32),cv2.INTER_LINEAR); return m*(FR&(Z==0)&~arm&(ZZ>.0)),dd
BA,DA=band2(LA); BB,DB=band2(LB); BC,DC=band2(LC); BB=BB*(1-(BA>.5)); LAP=np.clip(BA+BB+BC,0,1); DL=np.where(BA>.5,DA,np.where(BB>.5,DB,DC))
rad=np.hypot(X/1.0,ZZ*1.35)
hem=gi&~arm&(Z==0)&(Y<-.1385)&(Y>-.170)&(rad>.066); hemd=np.minimum(np.abs(Y+.1395),np.abs(Y+.158)); cuff=gi&arm&(Y<-.034+(.0)*AX); 
leg=gi&(Y<-.165)&~hem; lx=AX-.064; side=np.abs(np.arctan2(ZZ-.004,lx)); knee=gi&(Y<-.331)&(Y>-.36)
P_=dict(N=dict(gi=C(.80,.77,.69),pt=C(.76,.73,.65),tr=C(.075,.070,.075),th=C(.20,.18,.17),belt=C(.085,.080,.085),wr=C(.80,.76,.66),sh=C(.10,.09,.085),st=0),
        R=dict(gi=C(.045,.135,.375),pt=C(.038,.095,.27),tr=C(.64,.72,.82),th=C(.62,.80,1.),belt=C(.62,.70,.80),wr=C(.60,.68,.78),sh=C(.060,.095,.20),st=1),
        E=dict(gi=C(.190,.080,.320),pt=C(.115,.060,.195),tr=C(.480,.270,.680),th=C(.86,.60,1.),belt=C(.420,.165,.590),wr=C(.300,.200,.400),sh=C(.110,.060,.170),st=1),
        L=dict(gi=C(.40,.042,.034),pt=C(.095,.055,.048),tr=C(.70,.48,.16),th=C(1.,.76,.30),belt=C(.72,.49,.15),wr=C(.62,.48,.28),sh=C(.21,.085,.045),st=1),
        M=dict(gi=C(.070,.058,.066),pt=C(.060,.048,.055),tr=C(.40,.028,.024),th=C(.88,.13,.06),belt=C(.45,.032,.026),wr=C(.215,.060,.055),sh=C(.075,.040,.042),st=1),
        S=dict(gi=C(.80,.83,.80),pt=C(.74,.79,.76),tr=C(.042,.40,.315),th=C(.86,.66,.24),belt=C(.72,.53,.19),wr=C(.84,.84,.76),sh=C(.62,.50,.24),st=1))
def paint(k):
    g=P_[k]; out=T.copy(); mg=np.median(L_[gi]); mb=np.median(L_[belt]) if belt.any() else .2; mw=np.median(L_[wrap1|wrap2]); ms=np.median(L_[shoe])
    sh=lambda m0,p=.95,lo=.30,hi=1.75:np.clip((L_/m0),lo,hi)**p
    dark=float(g['gi'].mean())<.3; f=sh(mg,1.0 if dark else .55,.25 if dark else .30,2.1 if dark else 1.32); base=np.where(leg[...,None],g['pt'],g['gi'])*(.93+.14*N1[...,None]); base=base*(.965+.07*N2[...,None])
    if k=='L':   # 호랑이 줄무늬: 어깨·소매·바지 옆
        v=Y*150+np.sin(X*70+N1*7)*1.6+(N1-.5)*12; st=sm(.52,.70,np.sin(v)*.5+.5)*(sm(.070,.105,AX)*(Y>-.03)*(Y<.135)+leg*sm(.9,.3,side)*(Y>-.32)); base=base*(1-.88*st[...,None])+(np.where(leg[...,None],C(.80,.52,.14),C(.085,.022,.020)))*.88*st[...,None]
    if k=='M':   # 밑단에서 타오르는 불씨
        w=np.where(leg,sm(-.215,-.325,Y),sm(-.045,-.150,Y)*(~arm)*(Z==0)); n=N1*.75+N2*.25; e=sm(.64,.50,n+(1-w)*.42)*(w>0); hot=sm(.52,.40,n+(1-w)*.42)*(w>0); base=base*(1-e[...,None]*.9)+C(.42,.030,.022)*.9*e[...,None]; base=base*(1-hot[...,None]*.8)+C(.86,.20,.05)*.8*hot[...,None]; f=np.where(e>.4,np.maximum(f,.75),f)
    if k in 'RES':   # 밑단에서 피어오르는 무늬
        w=sm(-.050,-.135,Y)*(~arm)*(Z==0)*(Y>-.17)+leg*sm(-.225,-.320,Y); u=np.where(leg,np.arctan2(ZZ,lx)*.050,np.arctan2(X,ZZ+.004)*.098); a_=.0210; b_=.0098 if k!='E' else .0125
        if k=='E': li=np.maximum(np.exp(-((np.abs(np.mod(u/a_+Y/b_*.5,1)-.5)-.0)/.055)**2),np.exp(-((np.abs(np.mod(u/a_-Y/b_*.5,1)-.5)-.0)/.055)**2))   # 마름모 창살
        else:   # 물결 비늘
            li=np.zeros((S,S),np.float32); done=np.zeros((S,S),bool); j0=np.floor(Y/b_)
            for dj in (-1,0,1):
                jj=j0+dj-1; ox=np.mod(jj,2)*.5; i_=np.round(u/a_-ox); r=np.hypot((u-(i_+ox)*a_),(Y-jj*b_))/(a_*.56); inn=(r<1)&~done; li=np.where(inn,np.maximum(np.exp(-((r-.95)/.07)**2),np.maximum(np.exp(-((r-.66)/.06)**2),np.exp(-((r-.38)/.06)**2))),li); done|=inn
        li=li*w; base=base*(1-.62*li[...,None])+g['th']*.62*li[...,None]
    col=base*f[...,None]
    # 자수판
    B,F=board(k); cb,ab=B.samp(X,Y); m=ab*(NZ<-.15)*gi*(~arm)*sm(-.15,-.40,NZ); lf=np.clip(.62+.38*sh(mg,.9),.45,1.12); th=.90+.16*np.sin((X+Y)*2600)*.5; col=col*(1-m[...,None])+cb/np.maximum(ab,1e-3)[...,None]*(lf*th)[...,None]*m[...,None]
    cb,ab=F.samp(X,Y); m=ab*(NZ>.10)*gi*(~arm)*(LAP<.5); col=col*(1-m[...,None])+cb/np.maximum(ab,1e-3)[...,None]*lf[...,None]*m[...,None]
    # 깃·밑단·소매끝: 단 색 + 두 줄 박음
    def trim(m,d,w=.0125):
        nonlocal col
        c=g['tr']*np.clip(sh(mg,.7,.4,1.6),.4,1.5)[...,None]; ln=np.exp(-((d-.0032)/.0009)**2)*.85; c=c*(1-ln[...,None])+g['th']*(1 if k!='N' else .0)*ln[...,None]+(C(.55,.52,.46)*ln[...,None] if k=='N' else 0); col=col*(1-m[...,None])+c*m[...,None]
    trim(LAP*gi,DL); trim(soft(hem,.8)*gi,hemd); cd=np.abs(Y+.036+0*AX); trim(soft(cuff,.8)*gi,cd)
    if g['st']: m=sm(.27,.20,side)*leg*(Y<-.170)*(Y>-.331); e=np.exp(-((side-.23)/.03)**2)*leg*(Y>-.331); c=g['tr']*np.clip(sh(mg,.7,.4,1.6),.4,1.5)[...,None]; col=col*(1-m[...,None])+c*m[...,None]; col=col*(1-e[...,None])+g['th']*e[...,None]
    m=soft(knee,.8)*gi*.9; col=col*(1-m[...,None])+g['tr']*np.clip(sh(mg,.8,.35,1.5),.35,1.4)[...,None]*m[...,None]
    w=soft(gi,1.); out=out*(1-w[...,None])+col*w[...,None]
    c=g['belt']*sh(mb,.95,.35,1.9)[...,None]; 
    if k in 'EMR': c=c*1.0
    w=soft(belt,1.); out=out*(1-w[...,None])+c*w[...,None]
    c=g['wr']*sh(mw,1.15,.35,1.35)[...,None]; w=soft(wrap1|wrap2,1.); out=out*(1-w[...,None])+c*w[...,None]
    c=g['sh']*sh(ms,.8,.4,2.4)[...,None]; w=soft(shoe,1.); out=out*(1-w[...,None])+c*w[...,None]
    return np.clip(out,0,1)
if __name__=='__main__':
    from pad import pad
    if 'mask' in sys.argv: im=np.zeros((S,S,3),np.uint8); [im.__setitem__(m,c) for m,c in ((ok,(60,60,60)),(gi,(60,80,220)),(belt,(180,90,30)),(wrap1,(240,240,220)),(wrap2,(200,240,200)),(shoe,(20,20,20)),(hem,(0,255,255)),(cuff,(255,0,255)),(LAP>.5,(255,255,0)),(knee,(0,255,0)),(skin,(255,170,140)))]; Image.fromarray(im).resize((1024,1024)).save('/tmp/ftx/mask.jpg'); sys.exit()
    for k in [a for a in sys.argv[1:]] or 'NRELMS':
        im=pad((paint(k)*255).astype(np.uint8),ok); o=io.BytesIO(); Image.fromarray(im).save(o,'WEBP',quality=88,method=5); it={'webp':o.getvalue(),'man':json.dumps({'texOnly':1}).encode()}; write_bin(O+'t.bin',it); bin_to_wasm(O+'t.bin',O+f'g_wn{k}.wasm'); os.remove(O+'t.bin'); print('wn'+k,os.path.getsize(O+f'g_wn{k}.wasm')//1024,'K',flush=True)
