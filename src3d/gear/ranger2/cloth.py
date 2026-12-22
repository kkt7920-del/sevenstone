# 레인저 전용 옷: 원래 옷 그림을 재질(가죽·망토·속옷·바지·쇠)로 나누고, 등급마다 색·무늬·테두리를 새로 그린다 → out/g_rn<N|R|E|L|M|S>.wasm (그림만)
import sys,json,io,numpy as np,cv2
from PIL import Image
sys.path.insert(0,'/home/claude/deploy3'); sys.path.insert(0,'/home/claude/gear3d/sculpt'); from bundle import read_wasm,write_bin,bin_to_wasm
import os
O='/home/claude/gear3d/out/'; q=np.load('/tmp/rnx/uvm.npz'); M=q['M'].astype(np.float32); Z=q['Z']; S=2048
T=np.array(Image.open(io.BytesIO(read_wasm(O+'g_rng.wasm')['webp'])).convert('RGB')).astype(np.float32)/255
hsv=cv2.cvtColor(cv2.GaussianBlur(T,(0,0),2.2),cv2.COLOR_RGB2HSV); H,Sa,V=hsv[...,0],hsv[...,1],hsv[...,2]; ok=Z<255; X,Y,ZZ=M[...,0],M[...,1],M[...,2]; NX,NY,NZ=M[...,3],M[...,4],M[...,5]
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
TB=cv2.GaussianBlur(T,(0,0),2.2); lumB=TB@np.array([.3,.59,.11],np.float32); red=ok&(Z!=1)&((H>338)|(H<9))&(Sa>.68)&(V>.30)&(Z!=2)&(Y>.02)
hair=ok&(Z==3)
skin=ok&~hair&(H>8)&(H<30)&(V>.62)&(Sa>.35)&(TB[...,0]-TB[...,2]>.26)&((Z==1)|(Y>.05))&(cv2.GaussianBlur(T,(0,0),4)[...,0]/(cv2.GaussianBlur(T,(0,0),4)[...,1]+.01)>1.36)
_ra=np.hypot(X+.002,ZZ+.006); neck=ok&(Z==0)&(Y>.118)&(_ra<.082); fore=ok&(Z==1)&(H>9)&(H<27)&(V>.50)&(Sa>.30)&(TB[...,0]/(TB[...,1]+.01)>1.27)
hair|=neck&((V<.24)|(Sa<.30))&(ZZ<-.005)&(Y>.124)&~((Y<.150)&(Sa>.33)); hair|=ok&(Z==0)&(Y>.152)&(ZZ<-.02)&(V<.42)&(Sa<.42); skin|=(neck&~red&~hair&(H>6)&(H<26)&(Sa>.34)&(TB[...,0]/(TB[...,1]+.01)>1.30)&(V>.31)&(ZZ>-.03))|fore; skin&=~hair
beige=ok&~hair&~red&~skin&(H>18)&(H<48)&(V>.36)&(Sa>.24)&(Sa<.68)&(Z<2)   # 갈색 셔츠
brass=ok&(Z==0)&(H>22)&(H<48)&(Sa>.68)&(V>.42); beige&=~brass
steel_=ok&~hair&~red&~beige&(Sa<.20)&(V>.50)&(Z==0)
_f=ok.astype(np.float32); _g=cv2.GaussianBlur(_f,(0,0),5); TS=cv2.GaussianBlur(T*_f[...,None],(0,0),5)/np.maximum(_g,1e-4)[...,None]; RB=(TS[...,0]+.012)/(TS[...,2]+.012); base=ok&~hair&~red&~beige&~skin&~steel_&~brass&(Z<3)
pants=base&(Z!=1)&(Y>-.448)&~((ZZ>.012)&(Y<-.405))&(RB<1.55)&((Y<-.140)|(RB<1.10)&(Y<-.10))
green=base&(Z==0)&~pants&(Y>=-.150)&(RB<1.98)   # 조끼
lea=base&~pants&~green   # 띠·권총집·장갑·신발
def clean(m,k=5): m=m.astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); return cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((k,k),np.uint8)).astype(bool)&ok
beige,pants,lea,steel_,red,green=[clean(m) for m in(beige,pants,lea,steel_,red,green)]; pants=(cv2.morphologyEx(pants.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((11,11),np.uint8))>0)&ok&~hair&~red&~beige&(Z!=1)&(Y<-.12)&(Y>-.448)&~((ZZ>.012)&(Y<-.405)); green&=~pants; lea&=~(beige|pants|steel_|hair|skin|red|green)
if __name__=='__main__' and 'mask' in sys.argv: C=np.zeros((S,S,3),np.uint8); [C.__setitem__(m,c) for m,c in((lea,(150,90,40)),(green,(40,160,70)),(beige,(220,210,170)),(pants,(60,60,90)),(steel_,(180,200,255)),(hair,(255,120,20)),(brass,(255,210,0)),(red,(230,20,60)),(skin,(255,180,160)))]; Image.fromarray(C).resize((1024,1024)).save('/tmp/rnx/mask.jpg')
for _m in (lea,green,beige,steel_,pants):   # 작은 섬 얼룩은 둘레 재질을 따른다
    n_,lb,st,_c=cv2.connectedComponentsWithStats(_m.astype(np.uint8)); sml=(st[:,4]<140)[lb]&_m; _m&=~sml
_a=(np.abs(X)-.19)*.389-(Y+.115)*.888+(ZZ-.009)*.23; slv=ok&~skin&~hair&~red&(((Z==0)&(np.abs(X)>.120)&(Y>-.03))|((Z==1)&(_a<-.066)))   # 소매 그늘도 소매다
for _m in (lea,green,steel_,pants,brass): _m&=~slv
beige|=slv
_lab=np.zeros((S,S),np.uint8)
for i_,_m in enumerate((lea,green,beige,steel_,pants,brass,red,hair,skin)): _lab[_m]=i_+1
_dt,_ix=cv2.distanceTransformWithLabels((_lab==0).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); _v=np.zeros(_ix.max()+1,np.uint8); _v[_ix[_lab>0]]=_lab[_lab>0]; _un=ok&(_lab==0)&(Z<3)
for i_,_m in enumerate((lea,green,beige,steel_,pants,brass,red,hair,skin)): _m|=_un&(_v[_ix]==i_+1)
lum=cv2.GaussianBlur(T,(0,0),.6)@np.array([.3,.59,.11],np.float32)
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
if __name__=='__main__':
    for k in ([a for a in sys.argv[1:] if a!='mask'] or ('' if 'mask' in sys.argv else 'NRELMS')): paint(k)
