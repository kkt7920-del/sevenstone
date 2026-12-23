# 등급별 옷 그림: 몸 그림을 재질로 나누고 등급마다 새로 칠한다 (그림만 든 묶음). tier.py <직업> [등급들] [mask]
import sys,json,io,os,numpy as np,cv2; from PIL import Image
sys.path[:0]=['/home/claude/deploy3','/home/claude/gear3d/priest']; from bundle import write_bin,bin_to_wasm; from pad import pad
O='/home/claude/gear3d/out/'; K=sys.argv[1]; S=2048
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); smo=lambda a,b,x:np.clip((a-x)/(a-b),0,1); C=lambda *c:np.array(c,np.float32)
# 재질: plate 주 갑옷 · slv 속옷·사슬 · skirt 큰 천 · pants 바지 · blue 목도리·장식 천 · gold 금속 테 · lea 가죽 · glove 장갑.  위에서부터 먼저 맞는 것
def rules(k,H,Sa,V,X,Y,ZZ,Z,ok):
    a=np.abs(X); red=((H>335)|(H<9))&(Sa>.55); org=(H>8)&(H<30)&(Sa>.6)&(V>.40)
    if k=='war':
        blue=(H>212)&(H<245)&(Sa>.42); gold=(H>28)&(H<58)&(Sa>.24)&(V>.34)&(Y>-.05)|((H>25)&(H<55)&(Sa>.35)&(V>.45)&(a<.03)&(np.abs(Y+.035)<.03)); lea=(Sa>.34)&((H<34)|(H>350))&(V<.45); arm=(a>.105)&(Y<.13); white=(V>.62)&(Sa<.22)
        pad_=(X>.075)&(Y>.02)&(Y<.17)&(Sa<.25)&(V>.30); shin=(Y<-.26)&(Z==2)&(Sa<.22)&(ZZ>.012)&(V>.33)&(Y>-.40)
        return dict(fix=(H>8)&(H<30)&(Sa>.35)&(V>.55)&(Y>.12)&(a<.05),skirt=blue,plate=pad_|shin,lea=lea&(Z!=1),glove=(Z==1)&lea,gold=gold|(white&(Y>-.20)&(Z!=2)&~pad_),pants=(Y<-.12)&(Sa<.3),slv=ok)
    if k=='lan':
        cream=(V>.60)&(Sa<.36)&(H>25)&(H<62); hair=(H>14)&(H<34)&(Sa>.52)&(V>.30)&(Y>.085)&(ZZ<.02)
        return dict(fix=hair|((H<32)&(Sa>.2)&(Sa<.62)&(V>.62)&(Y>.10)),blue=red&(Y>.06),slv=cream&(Y>-.33),glove=(Z==1),pants=(Y<-.172)&(Y>-.30)&(V<.34)&(Z==0),gold=(Sa<.22)&(V>.42)&(np.abs(Y+.03)<.05)&(a<.05),lea=(Z==2)|((Y<-.29)),plate=ok)
    if k=='arc':
        cream=(V>.60)&(Sa<.34); braid=(H<24)&(Sa>.62)&(V>.28)&(X<-.02)&(Y>.02)&(ZZ>-.03); green=(H>62)&(H<170)&(Sa>.14)
        return dict(fix=braid|((H<30)&(Sa>.2)&(Sa<.6)&(V>.62)&(Y>.10)&(a<.055)&(Sa>.30)),gold=(((H>180)&(H<230))|(Sa<.12))&(V>.42)&(a<.05)&(Y>-.09)&(ZZ>0),skirt=green,slv=cream,glove=(Z==1),lea=(Z==2)|((Y<-.245)&(((Sa>.42)&(V>.115))|(Y<-.32))),pants=(V<.19)&(Y<-.195),plate=ok)
    if k=='iqb':
        lea=(H>10)&(H<36)&(Sa>.45)&(V>.30); pur=((H>270)|(H<8))&(Sa>.16)&(V>.10); cross=(V>.62)&(Sa<.22)
        return dict(fix=(H<30)&(Sa>.25)&(Sa<.6)&(V>.5)&(Y>.11)&(a<.05),gold=cross|((Z==1)&(Sa<.14)&(V>.42)),blue=(lea&(Y<-.05)&(a<.075)&(Y>-.36)&(ZZ>.02))|((a<.040)&(Y<-.055)&(Y>-.305)&(ZZ>.052)),glove=(Z==1)&pur,lea=(lea&~((Y<-.05)&(a<.08)&(ZZ<0)))|((Z==2)&(Y<-.40)),plate=((Y>-.045)&(Y<.118)&(a<.165)&~((ZZ<-.02)&(Y<-.02)))|(pur&(Y>-.045)&(a<.19)),pants=(Y<-.22)&((Z==2)|(a<.09)),slv=(Y>.115)&(a<.07),skirt=ok)
    if k=='rng':
        tan=(H>24)&(H<52)&(Sa>.2)&(Sa<.5)&(V>.42); brass=(H>36)&(H<62)&(Sa>.5)&(V>.40); skn=(H>8)&(H<28)&(Sa>.38)&(V>.48)&((a>.13)|((Y>.11)&(a<.05)))
        return dict(fix=skn,blue=red&(Y>.03)&(a<.09),gold=brass&(Y>-.06),slv=tan&(Y>-.14),glove=(Z==1),pants=(V<.20)&(Y<-.08)&(Y>-.42)&(Sa<.45),lea=(Z==2)|(Y<-.065),plate=ok)
    skin=(H>4)&(H<30)&(Sa>.18)&(Sa<.62)&(V>.45)
    if k=='mag':
        teal=(H>145)&(H<205)&(Sa>.28); cream=(H>22)&(H<68)&(Sa<.52)&(V>.36)
        return dict(gem=(H>205)&(H<250)&(Sa>.45)&(V>.22)&(a<.03)&(Y>.08)&(Y<.14),gold=(cream&((Z==3)|((Y>.105)&(a<.05)&(V>.5))))|((Y>-.075)&(Y<-.035)&(a<.03)&(ZZ>.05)&(Sa<.3)&(V>.42)),glove=(Z==1)&~(cream&(V>.55)&(Sa<.40)&(Y>-.12)),boot_=(Z==2)&~teal&((Y<-.350)|((V<.45)&(Sa>.50))),pants=teal&(Y<-.02),skirt=teal|(Z==3),slv=cream|((Y<-.05)&(Y>-.36)&(Sa<.42)),lea=(Z==2)|((H<34)&(Sa>.4)),plate=ok&False)
    if k=='tam':
        cream=(V>.50)&(Sa<.34)&(H>20); braid=(H>8)&(H<34)&(Sa>.60)&(V>.30)&(Y>.045)&(a>.018)&(a<.10)&(ZZ>-.06); sk_=(H>4)&(H<26)&(Sa>.25)&(Sa<.62)&(V>.40)
        return dict(fix=braid|((sk_|((V>.45)&(Sa<.3)))&(Y>.045)&(a<.045)&(ZZ>.02))|(sk_&(a>.155)&(Y<.0))|((a>.165)&(Y<-.108)),slv=cream&(Z!=2),blue=((Y>.075)&(H>14)&(H<42)&(Sa<.62)&(a<.17))|((Z==2)&(Y>-.305)&(Y<-.262)&(V>.15)&(H>14)),glove=(Z==1)|((a>.155)&(Y<.02)),pants=(Y<-.225)&(Z==0)&(V<.17),lea=(Z==2)|((Y>-.075)&(Y<-.035)),plate=ok)
    if k=='elm':
        olive=(H>54)&(H<100)&(Sa>.30); cream=(V>.42)&(Sa<.42)&(H>30)&(H<72); braid=(H>8)&(H<34)&(Sa>.40)&(V>.22)&(X>.012)&(X<.10)&(Y>-.03)&(ZZ>-.02)&(Y>.015); gm=((H<14)|(H>345)|((H>175)&(H<225)))&(Sa>.45)&(V>.35)&(a<.034)&(Y>.05)&(Y<.14)&(ZZ>.03)
        return dict(gem=gm,fix=braid|(skin&(a>.13)&(H<30))|(skin&(Y>.10)&(a<.05)&(H<26)),glove=(Z==1)|(olive&(a>.13)&(Y<.0)&(ZZ>-.1)&(Z!=0)),gold=olive&(Y<-.10),skirt=olive|((Y>.02)&(V<.20)),lea=(Z==2)|((H<36)&(Sa>.45)&(Y>-.09)),pants=(Y<-.215)&(Z==0)&(Sa>.35)&(V<.42),slv=ok)
    if k=='dru':
        green=(H>75)&(H<175)&(Sa>.18)&(V>.06); lt=(Sa>.42)&(V>.20)&(H<34); arm=(a>.155)&(Y<-.050)&(Y>-.130)&(Z!=1)|((a>.155)&(Y<-.050)&(Y>-.128)); leg=(Y<-.325)&(Y>-.422); belt=(Y<-.050)&(Y>-.118)&(a<.17)
        return dict(gold=((H>30)&(H<56)&(Sa>.35)&(V>.36)&(ZZ>.08)&(Y<.12)),skirt=green,glove=arm,lea=leg|(belt&lt)|((Y<-.05)&(Y>-.24)&lt&(V>.30)&(a<.19)),pants=(Y<-.095)&(Y>-.262)&(a<.150)&(Z==0),fix=ok)
    if k=='ibo':
        cy=(H>165)&(H<225)&(Sa>.38)&(V>.25); return dict(gem=cy,pants=(V<.24),slv=(V<.50)&(Sa<.30)&(((np.abs(Y+.06)<.05)&(a>.12))|((Y<-.24)&(Y>-.34))|((Y<-.40)&(V<.40))),plate=ok)
    if k=='mec':
        brown=(H>5)&(H<36)&(Sa>.35); cy=(H>170)&(H<222)&(Sa>.42)&(V>.28)
        return dict(gem=cy,glove=(Z==1)&(Y<-.055),lea=brown,pants=(V<.26),slv=(V<.44)&(ZZ<.0)&(Y>-.15)&(a<.09),plate=ok)
R_={'dru':'dn','ibo':'in','mag':'mn','tam':'bn','elm':'en','mec':'kn','war':'xn','lan':'ln','arc':'ra','iqb':'qn','rng':'rn'}
q=np.load(f'/tmp/tx/{K}.npz'); M=q['M'].astype(np.float32); Z=q['Z']; T=q['T'].astype(np.float32)/255; ok=Z<255; X,Y,ZZ=M[...,0],M[...,1],M[...,2]
_f=ok.astype(np.float32); BL=lambda s:cv2.GaussianBlur(T*_f[...,None],(0,0),s)/np.maximum(cv2.GaussianBlur(_f,(0,0),s),1e-4)[...,None]
TB=BL(2.6); hsv=cv2.cvtColor(TB,cv2.COLOR_RGB2HSV); H,Sa,V=hsv[...,0],hsv[...,1],hsv[...,2]; lum=cv2.GaussianBlur(T,(0,0),.6)@C(.3,.59,.11)
RL=rules(K,H,Sa,V,X,Y,ZZ,Z,ok); NM=['fix','plate','slv','skirt','pants','blue','gold','lea','glove','gem']; raw=np.zeros((S,S),np.uint8)
for n,m in RL.items(): raw[(raw==0)&m&ok]=NM.index('lea' if n=='boot_' else n)+1
# 작은 얼룩은 둘레 다수결로 정리한다
lab=raw.copy()
for ksz in (7,11,9): 
    cnt=np.stack([cv2.boxFilter((lab==i+1).astype(np.float32),-1,(ksz,ksz)) for i in range(len(NM))],-1); w=cnt.argmax(-1).astype(np.uint8)+1; lab=np.where(ok&(cnt.max(-1)>0),w,0).astype(np.uint8)
if K in ('mag','tam','elm','mec','dru','ibo'):   # 작은 조각은 몸 위에서(3D) 가장 가까운 큰 조각의 재질을 따른다
    from scipy.spatial import cKDTree
    keep=np.zeros((S,S),bool)
    for i in range(len(NM)): n_,lb,st,_=cv2.connectedComponentsWithStats((lab==i+1).astype(np.uint8)); keep|=((st[:,4]>=(90 if NM[i] in ('gold','gem') else 1500))[lb])&(lab==i+1)
    yy,xx=np.where(keep); q_=np.random.default_rng(1).permutation(len(yy))[:400000]; t_=cKDTree(M[yy[q_],xx[q_]]); y2,x2=np.where(ok&~keep); _,j_=t_.query(M[y2,x2],k=7); v7=lab[yy[q_],xx[q_]][j_]; cn=np.stack([(v7==i+1).sum(1) for i in range(len(NM))],1); lab[y2,x2]=cn.argmax(1)+1; lab[~ok]=0
else:
    for i in range(len(NM)):
        n_,lb,st,_=cv2.connectedComponentsWithStats((lab==i+1).astype(np.uint8)); lab[((st[:,4]<(90 if NM[i] in ('gold','gem') else 1500 if K=='mag' else 260))[lb])&(lab==i+1)]=0
    dt,ix=cv2.distanceTransformWithLabels((lab==0).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); v_=np.zeros(ix.max()+1,np.uint8); v_[ix[lab>0]]=lab[lab>0]; lab=np.where(ok&(lab==0),v_[ix],lab); lab[~ok]=0
D={n:lab==i+1 for i,n in enumerate(NM)}; fix=D['fix']; print({n:int(m.sum()) for n,m in D.items()})
if 'mask' in sys.argv:
    CC=np.array([(20,20,20),(255,180,160),(150,150,170),(90,200,255),(60,60,220),(255,255,255),(255,40,40),(255,210,0),(130,70,30),(40,160,40),(0,255,255)],np.uint8); np.savez('/tmp/tx/mask_'+K+'.npz',T=CC[lab])
def rngn(cell,oct=4,seed=1):
    r=np.random.default_rng(seed); o=np.zeros((S,S),np.float32); a=1.; t=0
    for k in range(oct):
        g=r.random((48,48,48),dtype=np.float32); p=(M/(cell/2**k)); i=np.floor(p).astype(int); f=p-i; f=f*f*(3-2*f); v=0
        for dx in(0,1):
            for dy in(0,1):
                for dz in(0,1): v=v+g[(i[...,0]+dx)%48,(i[...,1]+dy)%48,(i[...,2]+dz)%48]*(f[...,0] if dx else 1-f[...,0])*(f[...,1] if dy else 1-f[...,1])*(f[...,2] if dz else 1-f[...,2])
        o+=a*v; t+=a; a*=.5
    return o/t
N1=rngn(.05,4,3); N2=rngn(.012,3,9)
def uvcyl():
    th=np.arctan2(X,ZZ+.01)*.105; v=Y.copy(); arm=(np.abs(X)*.8-Y*.6>.13)&(Z<2)&(np.abs(X)>.105); d=np.abs(X)*.80-Y*.60; per=np.abs(X)*.60+Y*.80; v=np.where(arm,-d,v); th=np.where(arm,np.arctan2(ZZ,per-.10)*.04,th); leg=(Y<-.20); th=np.where(leg,np.arctan2(np.abs(X)-.062,ZZ)*.045,th); return th,v
TH,VV=uvcyl()
def edge(m,w):
    o=ok&~m; near=np.zeros((S,S),bool)
    for dx,dy in((2,0),(-2,0),(0,2),(0,-2)): near|=m&np.roll(o,(dy,dx),(0,1))&(np.abs(M-np.roll(M,(dy,dx),(0,1))).max(-1)<.0065)
    near=cv2.morphologyEx(near.astype(np.uint8),cv2.MORPH_OPEN,np.ones((2,2),np.uint8))>0; n_,lb,st,_c=cv2.connectedComponentsWithStats(cv2.dilate(near.astype(np.uint8),np.ones((5,5),np.uint8))); near&=(st[:,4]>260)[lb]&(lb>0); d=cv2.distanceTransform((~near).astype(np.uint8),cv2.DIST_L2,5); return np.where(m,d,1e3)/w
def scales(sz,up=1):
    a,b=sz,sz*.62; best=np.zeros((S,S),np.float32); j0=np.floor(VV*up/b)
    for dj in(2,1,0,-1,-2):
        j=j0+dj; ox=np.mod(j,2)*.5; i=np.round(TH/a-ox); dx=(TH-(i+ox)*a)/(a*.58); dy=(VV*up-j*b)/(b*2.05); r=np.sqrt(dx*dx+np.where(dy>0,dy*dy,dy*dy*1.6)); z=(1-r*r)*.55+.45*np.clip(-dy*.5+.5,0,1); k=(r<1)&(best==0); best[k]=z[k]
    return best
def cracks(cell,seed,w):
    r=np.random.default_rng(seed); p=M/cell+(N2[...,None]-.5)*.5; i=np.floor(p).astype(int); d1=np.full((S,S),9.,np.float32); d2=d1.copy(); g=r.random((32,32,32,3),dtype=np.float32)
    for dx in(-1,0,1):
        for dy in(-1,0,1):
            for dz in(-1,0,1): c=i+np.array([dx,dy,dz]); Q=c+g[c[...,0]%32,c[...,1]%32,c[...,2]%32]; e=np.sqrt(((p-Q)**2).sum(-1)); n=e<d1; d2=np.where(n,d1,np.minimum(d2,e)); d1=np.where(n,e,d1)
    return 1-sm(0,w,d2-d1),d1
GL=dict(N=C(1.,.74,.30),R=C(.05,.30,1.),E=C(.70,.16,1.),L=C(1.,.33,.03),M=C(1.,.11,.06),S=C(.04,.92,.48))
PAL=dict(N=dict(plate=C(.40,.41,.43),slv=C(.36,.33,.28),skirt=C(.20,.13,.10),pants=C(.20,.185,.165),blue=C(.36,.10,.08),gold=C(.55,.50,.42),lea=C(.190,.115,.070),glove=C(.200,.115,.070)),
   R=dict(plate=C(.075,.180,.440),slv=C(.60,.64,.72),skirt=C(.075,.140,.330),pants=C(.150,.190,.300),blue=C(.80,.82,.86),gold=C(.76,.80,.86),lea=C(.110,.125,.200),glove=C(.075,.120,.260)),
   E=dict(plate=C(.235,.125,.380),slv=C(.300,.255,.360),skirt=C(.200,.080,.320),pants=C(.115,.085,.155),blue=C(.480,.140,.680),gold=C(.68,.59,.82),lea=C(.155,.095,.195),glove=C(.165,.085,.250)),
   L=dict(plate=C(.560,.370,.130),slv=C(.250,.070,.040),skirt=C(.430,.050,.028),pants=C(.150,.095,.070),blue=C(.120,.070,.045),gold=C(.86,.60,.24),lea=C(.250,.110,.045),glove=C(.300,.120,.040)),
   M=dict(plate=C(.150,.118,.135),slv=C(.105,.080,.092),skirt=C(.300,.020,.022),pants=C(.075,.060,.068),blue=C(.460,.022,.022),gold=C(.50,.090,.080),lea=C(.150,.045,.045),glove=C(.190,.032,.036)),
   S=dict(plate=C(.820,.850,.830),slv=C(.560,.640,.600),skirt=C(.050,.330,.250),pants=C(.640,.650,.590),blue=C(.86,.82,.68),gold=C(.94,.74,.36),lea=C(.350,.255,.150),glove=C(.070,.250,.195)))
# 노말은 직업 고유색을 조금 낡게
NB={'war':dict(skirt=C(.30,.075,.060),slv=C(.33,.33,.34),pants=C(.24,.20,.16)),'lan':dict(plate=C(.33,.34,.36),blue=C(.10,.20,.34)),'arc':dict(skirt=C(.24,.165,.10),plate=C(.17,.20,.12),slv=C(.55,.50,.40)),'iqb':dict(plate=C(.37,.38,.40),skirt=C(.13,.085,.075),blue=C(.36,.05,.05)),'mag':dict(skirt=C(.135,.150,.285),slv=C(.46,.42,.35),pants=C(.13,.13,.20)),'tam':dict(plate=C(.215,.130,.075),slv=C(.50,.45,.36),blue=C(.27,.215,.165),pants=C(.12,.11,.10)),'elm':dict(skirt=C(.175,.215,.100),slv=C(.52,.47,.35),gold=C(.30,.36,.14),glove=C(.17,.20,.09)),'mec':dict(plate=C(.44,.45,.47),slv=C(.20,.21,.22),pants=C(.085,.088,.095)),'dru':dict(skirt=C(.33,.20,.10),glove=C(.26,.16,.10)),'ibo':dict(plate=C(.50,.51,.53),slv=C(.24,.25,.27),pants=C(.085,.088,.095)),'rng':dict(plate=C(.15,.17,.12),slv=C(.42,.40,.36),blue=C(.10,.22,.32))}
def paint(k):
    P=dict(PAL[k]); 
    if k=='N': P.update(NB[K])
    g=GL[k]; out=T.copy(); med=lambda m:np.median(lum[m]) if m.any() else 1
    dye=lambda m,c,gm=1.,n=.14,lo=.30,hi=2.0:np.clip(c*(np.clip((lum/med(m)),lo,hi)**gm*(1-n/2+n*N1))[...,None],0,1)
    A={n:dye(D[n],P[n],*G) for n,G in dict(plate=(1.0,.16,.30,2.2),slv=(1.0,.12),skirt=(1.1,.14),pants=(1.0,.14,.50),blue=(.9,.10,.35,1.8),gold=(.80,.08,.35,1.6),lea=(.95,.12,.45),glove=(.9,.10)).items()}; gc=C(.08,.50,.66) if k=='N' else g; gl_=np.clip(lum/med(D['gem']),.35,1.9)[...,None]; A['gem']=np.clip(gc*gl_*.95+np.clip(gl_-1.15,0,1)*.6,0,1)
    pl,sk,sv=A['plate'],A['skirt'],A['slv']
    if k=='R': f=smo(.17,.13,np.abs(np.mod(TH/.030,1)-.5)+np.abs(np.mod(VV/.038,1)-.5))[...,None]*.55; sk=sk*(1-f)+C(.55,.62,.75)*f
    if k=='E': w,d1=cracks(.026,5,.060); pl=pl*(.78+.50*np.mod(np.sin(np.floor(d1*9)*12.9+N1*31)*4.37,1))[...,None]; ln=(w*.45)[...,None]; pl=pl*(1-ln)+(g*.7)*ln
    if k=='L' and K not in ('mec','ibo'): z=scales(.0200); pl=pl*(.55+.70*z)[...,None]; sk=sk*(.86+.22*sm(.45,.55,rngn(.030,2,41)))[...,None]
    if k=='M': w,_=cracks(.042,17,.045); ln=np.clip(w*sm(.44,.60,N1),0,1)[...,None]; pl=pl*(1-ln)+g*ln; ln=ln*.55*np.clip((-.02-Y)/.10,0,1)[...,None]; sk=sk*(1-ln)+g*ln
    if k=='S' and K not in ('mec','ibo'): z=scales(.0250,-1); pl=pl*(.80+.25*z)[...,None]; f=smo(.12,.09,np.abs(np.mod(TH/.034,1)-.5)+np.abs(np.mod(VV/.044,1)-.5))[...,None]*.7; sk=sk*(1-f)+P['gold']*f
    A['plate'],A['skirt'],A['slv']=pl,sk,sv
    for n,m in D.items():
        if n!='fix': out[m]=A[n][m]
    if k!='N':
        for n in (('plate',) if K in ('iqb','mec','ibo') else ('plate','skirt')):   # 가장자리를 따라 도는 금속 테와 빛줄
            d=edge(D[n],1.); b=(d<9)&D[n]; z=np.sqrt(np.clip(1-((d/4.5)-1)**2,0,1)); out[b]=np.clip(P['gold']*(.45+.65*z)[...,None],0,1)[b]
            if n=='plate': l=np.clip(1.5-np.abs(d-14.)/1.5,0,1)*D[n]*(.55+.45*sm(.42,.55,N1)); l=np.clip(l,0,1)[...,None]; out=out*(1-l)+np.clip(g+.10,0,1)*l
    a=cv2.GaussianBlur(((lab>1)).astype(np.float32),(0,0),.8)[...,None]; out=T*(1-a)+out*a; out=np.where(fix[...,None],T,out)
    im8=(np.clip(out,0,1)*255).astype(np.uint8); near=(cv2.dilate((lab>1).astype(np.uint8),np.ones((9,9),np.uint8))>0)&~fix; im=np.where(near[...,None],pad(im8,cv2.erode(ok.astype(np.uint8),np.ones((3,3),np.uint8))>0),(T*255).astype(np.uint8)); r,w=cv2.imencode('.webp',im[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,86]); n=O+f'g_{R_[K]}{k}.wasm'; write_bin(O+'t.bin',{'webp':w.tobytes(),'man':json.dumps({'texOnly':1}).encode()}); bin_to_wasm(O+'t.bin',n); os.remove(O+'t.bin'); print(os.path.basename(n),os.path.getsize(n)//1024,'K',flush=True)
if __name__=='__main__':
    for k in ([a for a in sys.argv[2:] if a!='mask'] or ([] if 'mask' in sys.argv else 'NRELMS')): paint(k)
