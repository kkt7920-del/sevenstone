# 궁수 전용 가죽옷: 원래 옷 그림을 재질(가죽·망토·속옷·바지·쇠)로 나누고, 등급마다 색·무늬·테두리를 새로 그린다 → out/g_ra<N|R|E|L|M|S>.wasm (그림만)
import sys,json,io,numpy as np,cv2
from PIL import Image
sys.path.insert(0,'/home/claude/deploy3'); sys.path.insert(0,'/home/claude/gear3d/sculpt'); from bundle import read_wasm,write_bin,bin_to_wasm
import os
O='/home/claude/gear3d/out/'; q=np.load('/tmp/arx/uvm.npz'); M=q['M'].astype(np.float32); Z=q['Z']; S=2048
T=np.array(Image.open(io.BytesIO(read_wasm(O+'g_arc.wasm')['webp'])).convert('RGB')).astype(np.float32)/255
hsv=cv2.cvtColor(cv2.GaussianBlur(T,(0,0),2.2),cv2.COLOR_RGB2HSV); H,Sa,V=hsv[...,0],hsv[...,1],hsv[...,2]; ok=Z<255; X,Y,ZZ=M[...,0],M[...,1],M[...,2]; NX,NY,NZ=M[...,3],M[...,4],M[...,5]
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
green=ok&(Z<2)&(H>90)&(H<175)&(Sa>.10)&(Y>-.06)
green|=ok&(Z<2)&(H>62)&(H<200)&(V<.30)&(Y>.0)&(np.hypot(X,ZZ)>.07)
hair=ok&(H<32)&(Sa>.62)&(V>.30)&(Z!=2)|ok&(Z==3)
braid=ok&(Z==0)&(H<30)&(Sa>.66)&(V>.24)&(X<.02)&(ZZ>.02)&(Y>-.12)&(Y<.16); hair|=braid
skin=ok&~hair&(H<28)&(Sa>.14)&(Sa<.52)&(V>.55)&((Z==1)|(Y>.09))
beige=ok&~hair&~skin&~green&(V>.40)&(Sa<.40)&(Z<2)&(H>18)&(H<75)
pants=ok&~green&~hair&(Y<-.165)&(V<.27)&(Sa<.42)&(Z!=1)&((Z==0)|(Y>-.30))
TB=cv2.GaussianBlur(T,(0,0),2.2); steel_=ok&~hair&~green&~beige&(Sa<.20)&(V>.42)&(Z==0)&(TB[...,2]>TB[...,0]*1.0)   # 은은 푸른 기, 바랜 가죽은 붉은 기
lea=ok&~green&~hair&~skin&~beige&~pants&~steel_&(Z<3)
def clean(m,k=5): m=m.astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); return cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((k,k),np.uint8)).astype(bool)&ok
green,beige,pants,lea,steel_=[clean(m) for m in(green,beige,pants,lea,steel_)]; pants=(cv2.morphologyEx(pants.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))>0)&ok&~hair&(Z!=1)&(Y<-.165)&(V<.32); green=(cv2.morphologyEx(green.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((13,13),np.uint8))>0)&ok&~hair&~steel_&(Z<2); lea&=~(green|beige|pants|steel_|hair|skin)
if __name__=='__main__' and 'mask' in sys.argv: C=np.zeros((S,S,3),np.uint8); [C.__setitem__(m,c) for m,c in((lea,(150,90,40)),(green,(40,160,70)),(beige,(220,210,170)),(pants,(60,60,90)),(steel_,(180,200,255)),(hair,(255,120,20)),(skin,(255,180,160)))]; Image.fromarray(C).resize((1024,1024)).save('/tmp/arx/mask.jpg')
bk=ok&(Z==0)&(ZZ<-.03)&(Y>-.150)&(Y<.0)&~green&~beige; lea|=bk; steel_&=~bk; hair&=~bk; skin&=~bk; pants&=~bk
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
    P=dict(N=dict(lea=C(.255,.165,.105),cape=C(.30,.255,.185),tun=C(.60,.53,.40),pan=C(.20,.175,.15),tr=C(.50,.50,.50)),
           R=dict(lea=C(.080,.120,.230),cape=C(.095,.220,.460),tun=C(.50,.57,.68),pan=C(.105,.125,.215),tr=C(.76,.78,.81)),
           E=dict(lea=C(.120,.085,.170),cape=C(.265,.115,.420),tun=C(.36,.28,.47),pan=C(.130,.090,.190),tr=C(.66,.60,.76)),
           L=dict(lea=C(.250,.075,.045),cape=C(.400,.060,.030),tun=C(.62,.46,.24),pan=C(.215,.080,.050),tr=C(.90,.66,.27)),
           M=dict(lea=C(.105,.085,.095),cape=C(.270,.025,.030),tun=C(.215,.075,.080),pan=C(.085,.065,.075),tr=C(.56,.51,.51)),
           S=dict(lea=C(.70,.74,.70),cape=C(.085,.430,.310),tun=C(.86,.80,.58),pan=C(.165,.270,.225),tr=C(.84,.65,.32)))[k]
    out=T.copy(); med=lambda m:np.median(lum[m]) if m.any() else 1
    def dye(m,c,g=1.,n=.18): s=np.clip((lum/med(m)),.25,2.4)**g*(1-n/2+n*N1); return np.clip(c*s[...,None],0,1)
    A={'lea':dye(lea,P['lea'],.85),'cape':dye(green,P['cape'],.80,.24),'tun':dye(beige,P['tun'],.95,.10),'pan':dye(pants,P['pan'],.7,.2)}
    b2=(Z==2)|(Z==1); A['lea']=A['lea']*np.where(b2,.74 if k!='S' else .86,1.)[...,None]*(1+.30*sm(.62,.80,N2)*sm(.5,.7,N1))[...,None]
    # 가죽 무늬
    L=A['lea']; tors=(Z==0); eL=edge(lea,1.)
    if k=='N':
        g=np.abs(np.mod(TH/.021+.5,1)-.5)*.021; h=np.abs(np.mod(VV/.021+.5,1)-.5)*.021; st=1-sm(.0030,.0040,np.hypot(g,h)); L=L*(1-.22*(sm(.0095,.0105,np.maximum(g,h))))[...,None]; L=L*(1-st[...,None])+P['tr']*(.75+.5*sm(-.003,.003,h-g))[...,None]*st[...,None]
    if k=='R':   # 능직 누빔 + 은실
        a=np.abs(np.mod((TH+VV)/.030,1)-.5)*2; b=np.abs(np.mod((TH-VV)/.030,1)-.5)*2; e=np.minimum(a,b); L=L*(.70+.55*sm(0,.75,e))[...,None]; l=1-sm(.03,.07,e); L=L*(1-.55*l[...,None])+P['tr']*.55*l[...,None]
    if k=='E':   # 결정 조각면
        w,d1=cracks(.024,5,.055); f=np.mod(np.sin(np.floor(d1*9)*12.9+N1*31)*4.37,1); L=L*(.72+.62*f)[...,None]; L=L*(1-w[...,None]*.6)+C(.60,.36,.92)*w[...,None]*.6
    if k=='L':   # 황금 테 비늘
        s=scales(.0165); L=L*(.42+.95*s)[...,None]; r=sm(.30,.12,s)*sm(.0,.05,s); L=L*(1-.75*r[...,None])+P['tr']*.80*r[...,None]
    if k=='M':   # 검은 뼈가죽, 갈라진 틈에서 용암빛
        w,_=cracks(.040,11,.060); s=scales(.0190); L=L*(.55+.75*s)[...,None]; g=w*sm(.44,.58,N1); L=L*(1-g[...,None])+(C(1.,.30,.04)*g[...,None]+C(.0,.35,.10)*(g[...,None]**4))*g[...,None]
    if k=='S':   # 깃 무늬 돋을새김
        s=scales(.0230,-1); bar=.5+.5*np.sin((VV*900+np.abs(np.mod(TH/.023,1)-.5)*22)); L=L*(.66+.42*s+.06*bar)[...,None]; r=sm(.26,.10,s)*sm(.0,.04,s); L=L*(1-.5*r[...,None])+C(.30,.62,.50)*.5*r[...,None]
    A['lea']=np.clip(L,0,1)
    # 망토 가장자리 무늬 (아래 단에서의 높이를 옆 재질과의 거리로 잰다)
    K=A['cape']; eC=edge(green,1.)
    if k in 'RELMS':
        b=(sm(15,17,eC)*sm(24,22,eC)); K=K*(1-b[...,None]*.85)+P['tr']*b[...,None]*.85
        if k=='L': f=sm(.56,.74,rng(.030,3,21)-.9*(Y-.02)); K=K*(1-f[...,None]*.75)+C(.96,.42,.06)*f[...,None]*.75
        if k=='M': w,_=cracks(.055,17,.05); f=w*sm(.40,.60,N1); K=K*(1-f[...,None]*.8)+C(.80,.10,.03)*f[...,None]*.8
        if k=='E': f=sm(.60,.80,rng(.020,3,23)); K=K*(1+.55*f)[...,None]
        if k=='S': s=scales(.032,-1); K=K*(.80+.36*s)[...,None]
        if k=='R': s=np.abs(np.mod(TH/.040+.5*np.mod(np.floor(VV/.034),2),1)-.5)*.040; h=np.abs(np.mod(VV/.034,1)-.5)*.034; d=1-sm(.0040,.0052,s+h); K=K*(1-.8*d[...,None])+P['tr']*.8*d[...,None]
    A['cape']=np.clip(K,0,1)
    t=1-sm(3.,6.,edge(beige,1.)); 
    if k in 'RLS': A['tun']=A['tun']*(1-.7*t[...,None])+P['tr']*.7*t[...,None]
    for m,n in((lea,'lea'),(green,'cape'),(beige,'tun'),(pants,'pan')): out[m]=A[n][m]
    # 가죽·망토 테두리의 쇠 장식 (둥근 돋움처럼 가운데가 밝다)
    for m,w in((lea,8.5 if k!='N' else 4.5),(green,9.5)):
        if m is green and k=='N': continue
        e=edge(m,w); b=(e<1)&m; z=np.sqrt(np.clip(1-(e*2-1)**2,0,1)); c=P['tr']*(.52+.62*z)[...,None]*(1-.12+.24*N2)[...,None]; out[b]=np.clip(c,0,1)[b]; sh=(e>=1)&(e<1.9)&m; out[sh]*=(.55+.45*(e[sh]-1)/.9)[...,None]
    out[steel_]=np.clip(P['tr']*(lum/med(steel_))[...,None],0,1)[steel_]
    a=cv2.GaussianBlur(np.max([m.astype(np.float32) for m in(lea,green,beige,pants,steel_)],0),(0,0),.8)[...,None]; out=T*(1-a)+out*a
    # 빈자리는 가까운 색으로 번지게
    f=(ok).astype(np.float32); g=cv2.GaussianBlur(f,(0,0),4); b=cv2.GaussianBlur(out*f[...,None],(0,0),4)/np.maximum(g,1e-4)[...,None]; out=np.where(ok[...,None],out,np.where((g>1e-3)[...,None],b,T))
    im=(np.clip(out,0,1)*255).astype(np.uint8); r,w=cv2.imencode('.webp',im[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,84]); write_bin(O+'t.bin',{'webp':w.tobytes(),'man':json.dumps({'texOnly':1}).encode()}); bin_to_wasm(O+'t.bin',O+f'g_ra{k}.wasm'); os.remove(O+'t.bin'); print('ra'+k,os.path.getsize(O+f'g_ra{k}.wasm')//1024,'K',flush=True)
if __name__=='__main__':
    for k in ([a for a in sys.argv[1:] if a!='mask'] or ('' if 'mask' in sys.argv else 'NRELMS')): paint(k)
