# 도적 전용 옷: 원래 옷 그림을 재질(가죽 상의·소매·바지·보랏빛 천·갈색 가죽·장갑·장화·쇠)로 나누고 등급마다 새로 칠한다 → out/g_vn<N|R|E|L|M|S>.wasm (그림만)
import sys,json,io,os,numpy as np,cv2
from PIL import Image
sys.path.insert(0,'/home/claude/deploy3'); sys.path.insert(0,'/home/claude/gear3d/sculpt'); from bundle import read_wasm,write_bin,bin_to_wasm
O='/home/claude/gear3d/out/'; q=np.load('/tmp/rgx/uvm.npz'); M=q['M'].astype(np.float32); Z=q['Z']; S=2048
T=np.array(Image.open(io.BytesIO(read_wasm(O+'g_rog.wasm')['webp'])).convert('RGB')).astype(np.float32)/255
ok=Z<255; X,Y,ZZ=M[...,0],M[...,1],M[...,2]; sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
_f=ok.astype(np.float32); BL=lambda s:cv2.GaussianBlur(T*_f[...,None],(0,0),s)/np.maximum(cv2.GaussianBlur(_f,(0,0),s),1e-4)[...,None]
TB=BL(2.0); hsv=cv2.cvtColor(TB,cv2.COLOR_RGB2HSV); H,Sa,V=hsv[...,0],hsv[...,1],hsv[...,2]; TS=BL(6.); hs2=cv2.cvtColor(TS,cv2.COLOR_RGB2HSV); lum=cv2.GaussianBlur(T,(0,0),.6)@np.array([.3,.59,.11],np.float32)
pur=(H>248)&(H<305)&(Sa>.26)&(V>.10); skin=ok&(((H<38)|(H>345))&(V>.46)&(Sa>.18)&(Sa<.66))&(((Z==3))|((Z==1)&(np.abs(X)>.20)&(V>.55))); mask_=ok&(Z==3)&pur&(Y<.246)&(ZZ>-.005); fix=(ok&(Z==3)&~mask_)|((Z==1)&skin); B0=ok&~fix
cloth=B0&pur; metal=B0&~cloth&(Sa<.20)&(V>.52)&(Z!=1); brown=B0&~cloth&~metal&(H>8)&(H<52)&(Sa>.26)&(V>.10)
glove=B0&(Z==1)&brown; boot=(B0&(Z==2)&brown)|(B0&~cloth&(Y<-.345)); strap=brown&~glove&~boot; rest=B0&~(cloth|metal|glove|boot|strap); dA=np.abs(X)*.8-Y*.6; sleeve=rest&((Z==1)|((dA>.060)&(Y>-.03)&(np.abs(X)>.10))); rr_=np.hypot(X,ZZ); hem=-.1465-.0060*np.clip(ZZ/.07,0,1); pants=rest&~sleeve&((Y<hem)|((Y<-.100)&(rr_<.060)&(ZZ>.0))|((np.abs(X+.002)<.030)&(ZZ>0)&(Y<-.116))); jer=rest&~sleeve&~pants
NM=['jer','sleeve','pants','cloth','strap','glove','boot','metal']; MM=[jer,sleeve,pants,cloth,strap,glove,boot,metal]
def clean(m,k=5): m=m.astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); return cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((k,k),np.uint8)).astype(bool)&B0
lab=np.zeros((S,S),np.uint8)
for i,m in enumerate(MM): m=clean(m); n_,lb,st,_c=cv2.connectedComponentsWithStats(m.astype(np.uint8)); m&=(st[:,4]>130)[lb]; lab[m&(lab==0)]=i+1
dt,ix=cv2.distanceTransformWithLabels((lab==0).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); v_=np.zeros(ix.max()+1,np.uint8); v_[ix[lab>0]]=lab[lab>0]; lab=np.where(B0&(lab==0),v_[ix],lab); lab[~B0]=0
jer,sleeve,pants,cloth,strap,glove,boot,metal=[lab==i+1 for i in range(8)]
if __name__=='__main__' and 'mask' in sys.argv: CC=np.array([(20,20,20),(150,150,170),(90,200,255),(255,255,255),(170,60,255),(130,70,30),(200,40,20),(90,40,10),(255,210,0)],np.uint8); im=CC[lab]; im[fix]=(255,180,160); Image.fromarray(im).resize((1100,1100)).save('/tmp/rgx/mask.jpg')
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
GL['N']=C(.62,.34,.95)
def paint(k):
    P=dict(N=dict(jer=C(.085,.110,.130),sleeve=C(.105,.115,.130),pants=C(.120,.115,.110),cloth=C(.075,.300,.330),strap=C(.260,.190,.120),glove=C(.200,.140,.090),boot=C(.165,.115,.080),metal=C(.55,.56,.58)),
           R=dict(jer=C(.060,.150,.390),sleeve=C(.110,.140,.210),pants=C(.085,.105,.165),cloth=C(.62,.68,.78),strap=C(.145,.165,.240),glove=C(.075,.120,.260),boot=C(.085,.110,.190),metal=C(.82,.86,.92)),
           E=dict(jer=C(.190,.095,.310),sleeve=C(.120,.085,.170),pants=C(.095,.070,.130),cloth=C(.520,.130,.740),strap=C(.200,.150,.260),glove=C(.170,.085,.255),boot=C(.120,.075,.165),metal=C(.72,.62,.86)),
           L=dict(jer=C(.460,.290,.095),sleeve=C(.150,.060,.040),pants=C(.115,.070,.050),cloth=C(.560,.050,.024),strap=C(.300,.150,.060),glove=C(.330,.120,.040),boot=C(.230,.095,.040),metal=C(.92,.68,.28)),
           M=dict(jer=C(.135,.105,.120),sleeve=C(.100,.075,.086),pants=C(.072,.058,.066),cloth=C(.440,.020,.022),strap=C(.165,.060,.060),glove=C(.180,.030,.034),boot=C(.120,.040,.042),metal=C(.52,.34,.34)),
           S=dict(jer=C(.780,.810,.790),sleeve=C(.480,.560,.520),pants=C(.220,.270,.250),cloth=C(.050,.420,.310),strap=C(.560,.430,.230),glove=C(.070,.250,.195),boot=C(.340,.260,.160),metal=C(.94,.75,.38)))[k]; g=GL[k]
    out=T.copy(); med=lambda m:np.median(lum[m]) if m.any() else 1
    def dye(m,c,gm=1.,n=.14,lo=.30,hi=2.4): s=np.clip((lum/med(m)),lo,hi)**gm*(1-n/2+n*N1); return np.clip(c*s[...,None],0,1)
    jk=dye(jer,P['jer'],.85,.16); pt=dye(pants,P['pants'],.90,.16)
    if k=='N': q=np.abs(np.mod((TH+VV)/.016,1)-.5)*2; q2=np.abs(np.mod((TH-VV)/.016,1)-.5)*2; jk=jk*(1-.34*sm(.86,.97,np.maximum(q,q2)))[...,None]      # 빗살 누빔
    if k=='R':
        a,b=.017,.015; qx=TH/a+np.floor(VV/b)*.5; hx=np.minimum(np.abs(np.mod(qx,1)-.5)*2,1); hy=np.abs(np.mod(VV/b,1)-.5)*2; e=np.maximum(hx,hy); jk=jk*(1.10-.36*sm(.80,.95,e))[...,None]
    if k=='E': w,d1=cracks(.026,5,.060); jk=jk*(.80+.46*np.mod(np.sin(np.floor(d1*9)*12.9+N1*31)*4.37,1))[...,None]; ln=(w*.45)[...,None]; jk=jk*(1-ln)+(g*.7)*ln
    if k=='L': z=scales(.0185); jk=jk*(.55+.75*z)[...,None]; r=sm(.30,.12,z)*sm(.0,.05,z); jk=jk*(1-.6*r[...,None])+P['metal']*.6*r[...,None]
    if k=='M': w,_=cracks(.040,17,.045); ln=np.clip(w*sm(.44,.60,N1),0,1)[...,None]; jk=jk*(1-ln)+g*ln; ln=ln*.45; pt=pt*(1-ln)+g*ln
    if k=='S': z=scales(.0230,-1); jk=jk*(.80+.26*z)[...,None]
    A=dict(jer=jk,sleeve=dye(sleeve,P['sleeve'],.88,.14),pants=pt,cloth=dye(cloth,P['cloth'],.90,.10,.30,2.0),strap=dye(strap,P['strap'],.90,.12),glove=dye(glove,P['glove'],.85,.10),boot=dye(boot,P['boot'],.90,.12),metal=dye(metal,P['metal']*.85,.60,.05,.45,1.3))
    D=dict(jer=jer,sleeve=sleeve,pants=pants,cloth=cloth,strap=strap,glove=glove,boot=boot,metal=metal)
    for n,m in D.items(): out[m]=A[n][m]
    if k!='N': d=edge(jer,1.); l=np.clip(1.5-np.abs(d-12.)/1.5,0,1)*jer*(.55+.45*sm(.42,.55,N1)); l=np.clip(l,0,1)[...,None]; out=out*(1-l)+np.clip(g+.10,0,1)*l
    d=edge(strap,4.2); b=(d<1)&strap; z=np.sqrt(np.clip(1-(d*2-1)**2,0,1)); c=P['metal']*(.45+.50*z)[...,None]; w_=.28 if k=='N' else .55; out[b]=(out*(1-w_)+np.clip(c,0,1)*w_)[b]
    a=cv2.GaussianBlur((lab>0).astype(np.float32),(0,0),.8)[...,None]; out=T*(1-a)+out*a; out=np.where(fix[...,None],T,out)
    im8=(np.clip(out,0,1)*255).astype(np.uint8); near=(cv2.dilate((lab>0).astype(np.uint8),np.ones((9,9),np.uint8))>0)&~fix; im=np.where(near[...,None],pad(im8,cv2.erode(ok.astype(np.uint8),np.ones((3,3),np.uint8))>0),(T*255).astype(np.uint8)); r,w=cv2.imencode('.webp',im[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,84]); write_bin(O+'t.bin',{'webp':w.tobytes(),'man':json.dumps({'texOnly':1}).encode()}); bin_to_wasm(O+'t.bin',O+f'g_vn{k}.wasm'); os.remove(O+'t.bin'); print('vn'+k,os.path.getsize(O+f'g_vn{k}.wasm')//1024,'K',flush=True)
from pad import pad
if __name__=='__main__':
    for k in ([a for a in sys.argv[1:] if a!='mask'] or ('' if 'mask' in sys.argv else 'NRELMS')): paint(k)
