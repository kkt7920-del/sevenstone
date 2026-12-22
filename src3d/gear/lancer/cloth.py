# 창술사 전용 갑옷: 원래 옷 그림을 재질(가죽·망토·속옷·바지·쇠)로 나누고, 등급마다 색·무늬·테두리를 새로 그린다 → out/g_ln<N|R|E|L|M|S>.wasm (그림만)
import sys,json,io,numpy as np,cv2
from PIL import Image
sys.path.insert(0,'/home/claude/deploy3'); sys.path.insert(0,'/home/claude/gear3d/sculpt'); from bundle import read_wasm,write_bin,bin_to_wasm
import os
O='/home/claude/gear3d/out/'; q=np.load('/tmp/lnx/uvm.npz'); M=q['M'].astype(np.float32); Z=q['Z']; S=2048
T=np.array(Image.open(io.BytesIO(read_wasm(O+'g_lan.wasm')['webp'])).convert('RGB')).astype(np.float32)/255
hsv=cv2.cvtColor(cv2.GaussianBlur(T,(0,0),2.2),cv2.COLOR_RGB2HSV); H,Sa,V=hsv[...,0],hsv[...,1],hsv[...,2]; ok=Z<255; X,Y,ZZ=M[...,0],M[...,1],M[...,2]; NX,NY,NZ=M[...,3],M[...,4],M[...,5]
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
TB=cv2.GaussianBlur(T,(0,0),2.2); red=ok&(Z!=1)&((H>338)|(H<9))&(Sa>.62)&(V>.22)&(Z!=2)   # 목도리·머리띠는 그대로 둔다
hair=ok&~red&(H>8)&(H<34)&(Sa>.70)&(V>.36)&(Z!=2)&(Z!=1)|ok&(Z==3); hair=(cv2.morphologyEx(hair.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))>0)&ok&(Z!=2)&(Z!=1); red&=~hair|(Z==0)
skin=ok&~hair&~red&(H<26)&(Sa>.16)&(Sa<.52)&(V>.66)&((Z==3)|(Z==0)&(Y>.04))
beige=ok&~hair&~red&~skin&(Sa<.42)&(V>.36)&(H>16)&(H<75)&(Z<2)&(TB[...,0]-TB[...,2]<.30)
pants=ok&~hair&~red&(Z==0)&((Y<-.120)&(V<.27)&(Sa<.42)|(Y<-.180)&(V<.62)&(Sa>.0))
steel_=ok&~hair&~red&~beige&(Sa<.20)&(V>.42)&(Z==0)&(TB[...,2]>TB[...,0]*.98)
green=np.zeros_like(ok); lea=ok&~hair&~red&~skin&~beige&~pants&~steel_&(Z<3)
def clean(m,k=5): m=m.astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); return cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((k,k),np.uint8)).astype(bool)&ok
beige,pants,lea,steel_,red=[clean(m) for m in(beige,pants,lea,steel_,red)]; beige=(cv2.morphologyEx(beige.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((21,21),np.uint8))>0)&ok&~hair&~red&(Z<2)&(V>.30)
n_,l_,t_,_c=cv2.connectedComponentsWithStats(beige.astype(np.uint8)); beige&=(t_[:,4]>900)[l_]
pants=(cv2.morphologyEx(pants.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))>0)&ok&~hair&~red&~beige&(Z!=1)&(Y<-.12)&((V<.30)|(Y<-.180)); lea&=~(beige|pants|steel_|hair|skin|red)
if __name__=='__main__' and 'mask' in sys.argv: C=np.zeros((S,S,3),np.uint8); [C.__setitem__(m,c) for m,c in((lea,(150,90,40)),(green,(40,160,70)),(beige,(220,210,170)),(pants,(60,60,90)),(steel_,(180,200,255)),(hair,(255,120,20)),(red,(230,20,60)),(skin,(255,180,160)))]; Image.fromarray(C).resize((1024,1024)).save('/tmp/lnx/mask.jpg')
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
    o=ok&~m; near=cv2.dilate(o.astype(np.uint8),np.ones((3,3),np.uint8)).astype(bool)&m; d=cv2.distanceTransform((~near).astype(np.uint8),cv2.DIST_L2,5); return np.where(m,d,1e3)/w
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
def paint(k):
    P=dict(N=dict(lea=C(.235,.150,.095),pl=C(.40,.40,.41),tun=C(.60,.53,.40),pan=C(.17,.145,.125),tr=C(.60,.60,.61)),
           R=dict(lea=C(.085,.120,.225),pl=C(.105,.250,.560),tun=C(.56,.62,.72),pan=C(.095,.110,.190),tr=C(.80,.82,.85)),
           E=dict(lea=C(.135,.090,.195),pl=C(.330,.160,.520),tun=C(.42,.33,.54),pan=C(.115,.080,.170),tr=C(.70,.64,.80)),
           L=dict(lea=C(.300,.080,.040),pl=C(.700,.460,.135),tun=C(.62,.20,.10),pan=C(.215,.060,.035),tr=C(.96,.74,.32)),
           M=dict(lea=C(.110,.085,.090),pl=C(.155,.135,.145),tun=C(.30,.050,.050),pan=C(.085,.060,.065),tr=C(.58,.52,.52)),
           S=dict(lea=C(.60,.62,.58),pl=C(.84,.87,.84),tun=C(.140,.480,.360),pan=C(.120,.260,.215),tr=C(.88,.69,.33)))[k]
    out=T.copy(); med=lambda m:np.median(lum[m]) if m.any() else 1
    def dye(m,c,g=1.,n=.18): s=np.clip((lum/med(m)),.25,2.4)**g*(1-n/2+n*N1); return np.clip(c*s[...,None],0,1)
    A={'lea':dye(lea,P['lea'],.85),'tun':dye(beige,P['tun'],.95,.10),'pan':dye(pants,P['pan'],.7,.2)}
    b2=(Z==2)|(Z==1); A['lea']=A['lea']*np.where(b2,.74 if k!='S' else .86,1.)[...,None]*(1+.30*sm(.62,.80,N2)*sm(.5,.7,N1))[...,None]
    # 몸통·치마는 갑옷판, 손·발은 가죽에 판을 덧댄 모양
    L=A['lea']; e0=edge(lea,1.); arm=lea&(Z==0); lum2=np.clip(lum/med(lea),.45,1.7)[...,None]
    def lames(w,h,al=.0):   # 아래로 겹쳐 내린 갑옷판: (밝기, 테두리, 못)
        j=np.floor(VV/h); f=VV/h-j; ox=np.mod(j,2)*.5; u=TH/w-ox; g=u-np.floor(u); dx=np.abs(g-.5)*w; dy=f*h; r=np.minimum(w*.5-dx,dy); arc=(dx/(w*.5))**2*al; r=np.minimum(r,(f-arc)*h); br=.50+.62*sm(0,.0042,r)-.30*sm(.72,1.,f); tr=1-sm(.0013,.0021,np.abs(r-.0016)); st=1-sm(.0017,.0024,np.hypot(dx,(f-.72)*h)); return br,tr,st
    def plate(br,tr,st,kt=.8): X_=P['pl']*br[...,None]*(.88+.24*N1)[...,None]*lum2**.7; X_=X_*(1-kt*tr[...,None])+P['tr']*kt*tr[...,None]; return X_*(1-st[...,None])+P['tr']*1.1*st[...,None]
    if k=='N': Q=plate(*lames(.0165,.0270))
    if k=='R': Q=plate(*lames(.0230,.0290,.42))
    if k=='E': w,d1=cracks(.024,5,.055); f=np.mod(np.sin(np.floor(d1*9)*12.9+N1*31)*4.37,1); Q=P['pl']*(.62+.80*f)[...,None]*lum2**.7; Q=Q*(1-w[...,None]*.6)+C(.80,.58,1.)*w[...,None]*.6
    if k=='L': z=scales(.0190); Q=P['pl']*(.34+1.05*z)[...,None]*lum2**.6; r=sm(.30,.12,z)*sm(.0,.05,z); Q=Q*(1-.7*r[...,None])+P['tr']*.7*r[...,None]
    if k=='M': br,tr,st=lames(.0230,.0300,.55); w,_=cracks(.040,11,.060); g=w*sm(.42,.56,N1); Q=plate(br,tr*.6,st*0); Q=Q*(1-g[...,None])+(C(1.,.30,.04)*g[...,None]+C(.0,.35,.10)*(g[...,None]**4))*g[...,None]
    if k=='S': z=scales(.0250,-1); bar=.5+.5*np.sin((VV*900+np.abs(np.mod(TH/.025,1)-.5)*22)); Q=P['pl']*(.62+.44*z+.05*bar)[...,None]*lum2**.6; r=sm(.26,.10,z)*sm(.0,.04,z); Q=Q*(1-.6*r[...,None])+C(.36,.70,.56)*.6*r[...,None]
    hb=lea&(Z>0); band=sm(.55,.62,np.mod(VV/.052,1))*sm(1.,.93,np.mod(VV/.052,1)); bt=(1-sm(.03,.06,np.abs(np.mod(VV/.052,1)-.585)))+(1-sm(.03,.06,np.abs(np.mod(VV/.052,1)-.965))); bt=np.clip(bt,0,1)
    up=np.where(Z==2,Y>-.435,np.abs(X)<.215); GL=L.copy(); m2=(band*up)[...,None]; GL=GL*(1-m2)+Q*m2; m3=(bt*up)[...,None]*.85; GL=GL*(1-m3)+P['tr']*.85*m3
    A['lea']=np.clip(np.where(arm[...,None],Q,np.where(hb[...,None],GL,L)),0,1)
    t=1-sm(3.,6.,edge(beige,1.)); 
    if k in 'RLSM': A['tun']=A['tun']*(1-.7*t[...,None])+P['tr']*.7*t[...,None]
    for m,n in((lea,'lea'),(beige,'tun'),(pants,'pan')): out[m]=A[n][m]
    # 가죽·망토 테두리의 쇠 장식 (둥근 돋움처럼 가운데가 밝다)
    for m,w in((lea,8.0 if k!='N' else 6.0),):
        e=edge(m,w); b=(e<1)&m; z=np.sqrt(np.clip(1-(e*2-1)**2,0,1)); c=P['tr']*(.52+.62*z)[...,None]*(1-.12+.24*N2)[...,None]; out[b]=np.clip(c,0,1)[b]; sh=(e>=1)&(e<1.9)&m; out[sh]*=(.55+.45*(e[sh]-1)/.9)[...,None]
    out[steel_]=np.clip(P['tr']*(lum/med(steel_))[...,None],0,1)[steel_]
    a=cv2.GaussianBlur(np.max([m.astype(np.float32) for m in(lea,green,beige,pants,steel_)],0),(0,0),.8)[...,None]; out=T*(1-a)+out*a
    # 빈자리는 가까운 색으로 번지게
    f=(ok).astype(np.float32); g=cv2.GaussianBlur(f,(0,0),4); b=cv2.GaussianBlur(out*f[...,None],(0,0),4)/np.maximum(g,1e-4)[...,None]; out=np.where(ok[...,None],out,np.where((g>1e-3)[...,None],b,T))
    out=np.where((ok&(red|hair))[...,None],T,out); im=(np.clip(out,0,1)*255).astype(np.uint8); r,w=cv2.imencode('.webp',im[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,84]); write_bin(O+'t.bin',{'webp':w.tobytes(),'man':json.dumps({'texOnly':1}).encode()}); bin_to_wasm(O+'t.bin',O+f'g_ln{k}.wasm'); os.remove(O+'t.bin'); print('ln'+k,os.path.getsize(O+f'g_ln{k}.wasm')//1024,'K',flush=True)
if __name__=='__main__':
    for k in ([a for a in sys.argv[1:] if a!='mask'] or ('' if 'mask' in sys.argv else 'NRELMS')): paint(k)
