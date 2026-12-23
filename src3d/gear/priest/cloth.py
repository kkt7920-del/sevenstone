# 사제 전용 옷: 원래 옷 그림을 재질(판금·소매·치마·바지·푸른 천·금테·가죽·장갑)로 나누고 등급마다 새로 칠한다 → out/g_pn<N|R|E|L|M|S>.wasm (그림만)
import sys,json,io,os,numpy as np,cv2
from PIL import Image
sys.path.insert(0,'/home/claude/deploy3'); sys.path.insert(0,'/home/claude/gear3d/sculpt'); from bundle import read_wasm,write_bin,bin_to_wasm
O='/home/claude/gear3d/out/'; q=np.load('/tmp/prx/uvm.npz'); M=q['M'].astype(np.float32); Z=q['Z']; S=2048
T=np.array(Image.open(io.BytesIO(read_wasm(O+'g_prs.wasm')['webp'])).convert('RGB')).astype(np.float32)/255
ok=Z<255; X,Y,ZZ=M[...,0],M[...,1],M[...,2]; sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
_f=ok.astype(np.float32); BL=lambda s:cv2.GaussianBlur(T*_f[...,None],(0,0),s)/np.maximum(cv2.GaussianBlur(_f,(0,0),s),1e-4)[...,None]
TB=BL(2.0); hsv=cv2.cvtColor(TB,cv2.COLOR_RGB2HSV); H,Sa,V=hsv[...,0],hsv[...,1],hsv[...,2]; TS=BL(6.); hs2=cv2.cvtColor(TS,cv2.COLOR_RGB2HSV); lum=cv2.GaussianBlur(T,(0,0),.6)@np.array([.3,.59,.11],np.float32)
hair_=ok&(Z==3)&(Y>.205); blue_=(H>188)&(H<232)&(Sa>.34)&(V>.16)
skin=ok&(Z!=1)&(Y>.135)&(H>5)&(H<34)&(V>.45)&(Sa>.22)&(Sa<.72)&(np.abs(X)<.085)&~blue_; hd_=ok&(Z==3)&~(blue_&(Y<.225)); fix=(hd_&(Y>.16))|skin; B0=ok&~fix
blue=B0&blue_; gold=B0&~blue&(H>31)&(H<62)&(Sa>.34)&(V>.30); lea=B0&~blue&~gold&((H<=31)|(H>345))&((Sa>.42)|(V<.34)); glove=lea&(Z==1); lea&=~glove; white=B0&~(blue|gold|lea|glove)
ab=((np.arctan2(X,ZZ)+np.pi)/(2*np.pi)*96).astype(int).clip(0,95); yb=((-Y)/.006).astype(int).clip(0,59); rr_=np.hypot(X,ZZ); mx=np.zeros((96,60),np.float32); zz=B0&(Z!=1)&(Y<0)&(Y>-.27)&~lea; np.maximum.at(mx,(ab[zz],yb[zz]),rr_[zz]); opn=(X>-.046)&(X<.030)&(ZZ>0)&(Y<-.055)
dA=np.abs(X)*.8-Y*.6; cu=B0&(Z==1)&white&(dA>.200); glove|=cu; white&=~cu; bt=white&(Z==2)&(Y<-.335); lea|=bt; white&=~bt
gm=gold&(Z!=1)&(Y<-.17)&(Y>-.28)&(rr_>.085); hem=np.full(96,-.262,np.float32); import collections
for a_ in range(96):
    w_=gm&(ab==a_)
    if w_.sum()>40: hem[a_]=np.percentile(Y[w_],12)
hem=np.median(np.stack([np.roll(hem,i) for i in(-2,-1,0,1,2)]),0); print('치마 끝',hem[::12].round(3))
legz=white&((Y<np.maximum(hem[ab]-.004,-.262))|((Y<-.045)&(Z!=1)&((rr_<mx[ab,yb]-.022)|opn))); skirt=white&~legz&(Y<-.012)&(Z!=1)&(np.abs(X)<.19); slv=white&~legz&~skirt&(Z==1); up=white&~legz&~skirt&~slv; plate=up
NM=['plate','slv','skirt','pants','blue','gold','lea','glove']; MM=[plate,slv,skirt,legz,blue,gold,lea,glove]
def clean(m,k=5): m=m.astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); return cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((k,k),np.uint8)).astype(bool)&B0
lab=np.zeros((S,S),np.uint8)
for i,m in enumerate(MM): m=clean(m); n_,lb,st,_c=cv2.connectedComponentsWithStats(m.astype(np.uint8)); m&=(st[:,4]>130)[lb]; lab[m&(lab==0)]=i+1
dt,ix=cv2.distanceTransformWithLabels((lab==0).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); v_=np.zeros(ix.max()+1,np.uint8); v_[ix[lab>0]]=lab[lab>0]; lab=np.where(B0&(lab==0),v_[ix],lab); lab[~B0]=0
plate,slv,skirt,pants,blue,gold,lea,glove=[lab==i+1 for i in range(8)]
if __name__=='__main__' and 'mask' in sys.argv: CC=np.array([(20,20,20),(150,150,170),(90,200,255),(255,90,200),(255,255,255),(20,60,255),(255,210,0),(130,70,30),(90,20,10)],np.uint8); im=CC[lab]; im[fix]=(255,180,160); Image.fromarray(im).resize((1100,1100)).save('/tmp/prx/mask.jpg')
def rng(cell,oct=4,seed=1):   # 몸 위 자리로 뽑는 얼룩 (펼친 그림의 이음매가 보이지 않는다)
    r=np.random.default_rng(seed); o=np.zeros((S,S),np.float32); a=1.; t=0
    for k in range(oct):
        g=r.random((48,48,48),dtype=np.float32); p=(M[...,:3]/(cell/2**k)); i=np.floor(p).astype(int); f=p-i; f=f*f*(3-2*f); v=0
        for dx in(0,1):
            for dy in(0,1):
                for dz in(0,1): v=v+g[(i[...,0]+dx)%48,(i[...,1]+dy)%48,(i[...,2]+dz)%48]*(f[...,0] if dx else 1-f[...,0])*(f[...,1] if dy else 1-f[...,1])*(f[...,2] if dz else 1-f[...,2])
        o+=a*v; t+=a; a*=.5
    return o/t
N1=rng(.05,4,3); N2=rng(.012,3,9)
# 둘레 좌표: 몸통·팔·다리마다 축을 달리한다
def uvcyl():
    th=np.arctan2(X,ZZ+.01)*.105; v=Y.copy()
    arm=(Z==1); s=np.sign(X); ax=np.array([.80,-.60]); d=np.abs(X)*ax[0]+Y*ax[1]; per=np.abs(X)*.60+Y*.80; v=np.where(arm,-d,v); th=np.where(arm,np.arctan2(ZZ,per-.10)*.04,th); leg=(Z==2); th=np.where(leg,np.arctan2(np.abs(X)-.062,ZZ)*.045,th); return th,v
TH,VV=uvcyl()
def edge(m,w,others=None):   # 재질 경계에서의 거리 (다른 재질과 맞닿은 곳만)
    o=ok&~m; near=np.zeros((S,S),bool)
    for dx,dy in((2,0),(-2,0),(0,2),(0,-2)): near|=m&np.roll(o,(dy,dx),(0,1))&(np.abs(M[...,:3]-np.roll(M[...,:3],(dy,dx),(0,1))).max(-1)<.0065)   # 몸 위에서 정말 맞닿은 곳만
    near=cv2.morphologyEx(near.astype(np.uint8),cv2.MORPH_OPEN,np.ones((2,2),np.uint8))>0
    n_,lb,st,_c=cv2.connectedComponentsWithStats(cv2.dilate(near.astype(np.uint8),np.ones((5,5),np.uint8))); near&=(st[:,4]>260)[lb]&(lb>0)   # 짧은 부스러기는 버린다
    d=cv2.distanceTransform((~near).astype(np.uint8),cv2.DIST_L2,5); return np.where(m,d,1e3)/w
def scales(sz,up=1):
    a,b=sz,sz*.62; best=np.zeros((S,S),np.float32); j0=np.floor(VV*up/b)
    for dj in(2,1,0,-1,-2):
        j=j0+dj; ox=np.mod(j,2)*.5; i=np.round(TH/a-ox); dx=(TH-(i+ox)*a)/(a*.58); dy=(VV*up-j*b)/(b*2.05); r=np.sqrt(dx*dx+np.where(dy>0,dy*dy,dy*dy*1.6)); z=(1-r*r)*.55+.45*np.clip(-dy*.5+.5,0,1); k=(r<1)&(best==0); best[k]=z[k]
    return best
def cracks(cell,seed,w):
    r=np.random.default_rng(seed); p=M[...,:3]/cell+ (N2[...,None]-.5)*.5; i=np.floor(p).astype(int); d1=np.full((S,S),9.,np.float32); d2=d1.copy(); g=r.random((32,32,32,3),dtype=np.float32)
    for dx in(-1,0,1):
        for dy in(-1,0,1):
            for dz in(-1,0,1):
                c=i+np.array([dx,dy,dz]); q=c+g[c[...,0]%32,c[...,1]%32,c[...,2]%32]; e=np.sqrt(((p-q)**2).sum(-1)); n=e<d1; d2=np.where(n,d1,np.minimum(d2,e)); d1=np.where(n,e,d1)
    return 1-sm(0,w,d2-d1),d1
C=lambda *c:np.array(c,np.float32)
GL=dict(N=C(.10,.74,.95),R=C(.05,.30,1.),E=C(.70,.16,1.),L=C(1.,.33,.03),M=C(1.,.11,.06),S=C(.04,.92,.48))
smo=lambda a,b,x:np.clip((a-x)/(a-b),0,1)
GL['N']=C(1.,.74,.30)
def paint(k):
    P=dict(N=dict(plate=C(.50,.51,.53),slv=C(.40,.36,.30),skirt=C(.075,.140,.300),pants=C(.31,.28,.24),blue=C(.62,.56,.44),gold=C(.62,.52,.34),lea=C(.190,.115,.070),glove=C(.200,.115,.070)),
           R=dict(plate=C(.075,.180,.440),slv=C(.60,.64,.72),skirt=C(.80,.82,.86),pants=C(.150,.190,.300),blue=C(.055,.140,.420),gold=C(.76,.80,.86),lea=C(.110,.125,.200),glove=C(.075,.120,.260)),
           E=dict(plate=C(.235,.125,.380),slv=C(.300,.255,.360),skirt=C(.125,.070,.200),pants=C(.115,.085,.155),blue=C(.480,.140,.680),gold=C(.68,.59,.82),lea=C(.155,.095,.195),glove=C(.165,.085,.250)),
           L=dict(plate=C(.560,.370,.130),slv=C(.250,.070,.040),skirt=C(.430,.050,.028),pants=C(.150,.095,.070),blue=C(.120,.070,.045),gold=C(.86,.60,.24),lea=C(.250,.110,.045),glove=C(.300,.120,.040)),
           M=dict(plate=C(.150,.118,.135),slv=C(.105,.080,.092),skirt=C(.105,.072,.084),pants=C(.075,.060,.068),blue=C(.460,.022,.022),gold=C(.50,.090,.080),lea=C(.150,.045,.045),glove=C(.190,.032,.036)),
           S=dict(plate=C(.820,.850,.830),slv=C(.560,.640,.600),skirt=C(.050,.330,.250),pants=C(.640,.650,.590),blue=C(.86,.82,.68),gold=C(.94,.74,.36),lea=C(.350,.255,.150),glove=C(.070,.250,.195)))[k]; g=GL[k]
    out=T.copy(); med=lambda m:np.median(lum[m]) if m.any() else 1
    def dye(m,c,gm=1.,n=.14,lo=.30,hi=2.0): s=np.clip((lum/med(m)),lo,hi)**gm*(1-n/2+n*N1); return np.clip(c*s[...,None],0,1)
    pl=dye(plate,P['plate'],1.05,.16); sk=dye(skirt,P['skirt'],1.25,.14); sv=dye(slv,P['slv'],1.1,.12)
    if k=='N': sv=sv*(1-.22*(np.abs(np.mod(TH/.012,1)-.5)<.06))[...,None]; w_,_=cracks(.030,7,.05); pl=np.clip(pl*(1-.22*w_*(N2>.5))[...,None],0,1)
    if k=='R': q=(np.abs(np.mod(TH/.030+.0*VV,1)-.5)+np.abs(np.mod(VV/.038,1)-.5)); f=smo(.17,.13,q)[...,None]*.80; sk=sk*(1-f)+C(.08,.20,.55)*f            # 푸른 마름모 무늬
    if k=='E': w,d1=cracks(.026,5,.060); pl=pl*(.78+.50*np.mod(np.sin(np.floor(d1*9)*12.9+N1*31)*4.37,1))[...,None]; ln=(w*.45)[...,None]; pl=pl*(1-ln)+(g*.7)*ln
    if k=='L': z=scales(.0200); pl=pl*(.55+.70*z)[...,None]; sk=sk*(.86+.22*sm(.45,.55,rng(.030,2,41)))[...,None]
    if k=='M': w,_=cracks(.042,17,.045); ln=np.clip(w*sm(.44,.60,N1),0,1)[...,None]; pl=pl*(1-ln)+g*ln; ln=ln*.65*np.clip((-.10-Y)/.10,0,1)[...,None]; sk=sk*(1-ln)+g*ln
    if k=='S': z=scales(.0250,-1); pl=pl*(.80+.25*z)[...,None]; q=(np.abs(np.mod(TH/.034,1)-.5)+np.abs(np.mod(VV/.044,1)-.5)); f=smo(.12,.09,q)[...,None]*.75; sk=sk*(1-f)+P['gold']*f
    A=dict(plate=pl,slv=sv,skirt=sk,pants=dye(pants,P['pants'],1.15,.14),blue=dye(blue,P['blue'],.90,.10,.35,1.8),gold=dye(gold,P['gold'],.80,.08,.35,1.6),lea=dye(lea,P['lea'],.95,.12),glove=dye(glove,P['glove'],.90,.10))
    D=dict(plate=plate,slv=slv,skirt=skirt,pants=pants,blue=blue,gold=gold,lea=lea,glove=glove)
    for n,m in D.items(): out[m]=A[n][m]
    d=edge(plate,1.)      # 판금 가장자리를 따라 도는 빛줄 (희귀부터)
    if k!='N': l=np.clip(1.5-np.abs(d-13.)/1.5,0,1)*plate*(.55+.45*sm(.42,.55,N1)); l=np.clip(l,0,1)[...,None]; out=out*(1-l)+np.clip(g+.10,0,1)*l
    d=edge(lea,4.4); boot=(Z==2)&(Y<-.40); b=(d<1)&lea&~boot; z=np.sqrt(np.clip(1-(d*2-1)**2,0,1)); c=P['gold']*(.45+.50*z)[...,None]; w_=.30 if k=='N' else .55; out[b]=(out*(1-w_)+np.clip(c,0,1)*w_)[b]
    a=cv2.GaussianBlur((lab>0).astype(np.float32),(0,0),.8)[...,None]; out=T*(1-a)+out*a; out=np.where(fix[...,None],T,out)
    im8=(np.clip(out,0,1)*255).astype(np.uint8); near=(cv2.dilate((lab>0).astype(np.uint8),np.ones((9,9),np.uint8))>0)&~fix; im=np.where(near[...,None],pad(im8,cv2.erode(ok.astype(np.uint8),np.ones((3,3),np.uint8))>0),(T*255).astype(np.uint8)); r,w=cv2.imencode('.webp',im[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,84]); write_bin(O+'t.bin',{'webp':w.tobytes(),'man':json.dumps({'texOnly':1}).encode()}); bin_to_wasm(O+'t.bin',O+f'g_pn{k}.wasm'); os.remove(O+'t.bin'); print('pn'+k,os.path.getsize(O+f'g_pn{k}.wasm')//1024,'K',flush=True)
from pad import pad
if __name__=='__main__':
    for k in ([a for a in sys.argv[1:] if a!='mask'] or ('' if 'mask' in sys.argv else 'NRELMS')): paint(k)
