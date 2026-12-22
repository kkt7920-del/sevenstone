# 스피릿 전용 옷: 원래 옷 그림을 재질(겉옷·바지·가죽·장갑·목도리·고글·탄띠·수류탄)로 나누고 등급마다 새로 칠한다 → out/g_tn<N|R|E|L|M|S>.wasm (그림만)
import sys,json,io,os,numpy as np,cv2
from PIL import Image
sys.path.insert(0,'/home/claude/deploy3'); sys.path.insert(0,'/home/claude/gear3d/sculpt'); from bundle import read_wasm,write_bin,bin_to_wasm
O='/home/claude/gear3d/out/'; q=np.load('/tmp/spx/uvm.npz'); M=q['M'].astype(np.float32); Z=q['Z']; S=2048
T=np.array(Image.open(io.BytesIO(read_wasm(O+'g_spr.wasm')['webp'])).convert('RGB')).astype(np.float32)/255
ok=Z<255; X,Y,ZZ=M[...,0],M[...,1],M[...,2]; sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
_f=ok.astype(np.float32); BL=lambda s:cv2.GaussianBlur(T*_f[...,None],(0,0),s)/np.maximum(cv2.GaussianBlur(_f,(0,0),s),1e-4)[...,None]
TB=BL(2.0); hsv=cv2.cvtColor(TB,cv2.COLOR_RGB2HSV); H,Sa,V=hsv[...,0],hsv[...,1],hsv[...,2]; lum=cv2.GaussianBlur(T,(0,0),.6)@np.array([.3,.59,.11],np.float32)
collar=ok&(Z==3)&(Y<.232)&(((H>195)&(H<232)&(Sa>.30))|(((H>345)|(H<8))&(Sa>.66)&(V>.22)&(Y<.215))); head=ok&(Z==3)&~collar; skin=ok&(Z<3)&(((H<30)|(H>350))&(V>.62)&(Sa>.22)&(Sa<.62)&(Y>.10)&(ZZ<.095)); blk=ok&(Z<3)&(V<.03)&False; fix=head|skin
B0=ok&~fix; blue=(H>192)&(H<232)
glove=B0&(Z==1)&blue&(Sa>.70)&(V>.30); line=B0&(Z==1)&(V>.62)&(Sa<.62)&((H>190)&(H<230)); arm_=(np.abs(X)>.20); glove|=B0&(Z==1)&arm_&blue&(Sa>.70); 
lens=B0&(Z==0)&(H>172)&(H<202)&(Sa>.42)&(V>.55)
scarf=B0&((Z==0)|(Z==3))&((H>342)|(H<9))&(Sa>.55)&(V>.20)&(Y>.02)
green=B0&(Z!=1)&(H>50)&(H<95)&(Sa>.22)&(V>.10)&(Y<.02)
brass=B0&(H>26)&(H<56)&(((Sa>.42)&(V>.47))|((V>.72)&(Sa>.16)))&~green
steel_=B0&~line&~lens&(Sa<.17)&(V>.55)
lea=B0&~scarf&~brass&~green&~lens&((H<48)|(H>345))&(Sa>.16)
rest=B0&~(glove|line|lens|scarf|green|brass|steel_|lea)
pants=rest&((Y<-.150)|(Z==2)); jacket=rest&~pants
NM=['jacket','pants','lea','glove','line','scarf','lens','brass','green','steel_']; MM=[jacket,pants,lea,glove,line,scarf,lens,brass,green,steel_]
def clean(m,k=5): m=m.astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); return cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((k,k),np.uint8)).astype(bool)&B0
lab=np.zeros((S,S),np.uint8)
for i,m in enumerate(MM): m=clean(m); n_,lb,st,_c=cv2.connectedComponentsWithStats(m.astype(np.uint8)); m&=(st[:,4]>(20 if NM[i]=='line' else 90))[lb]; lab[(m&(lab==0))|(m&(NM[i] in ('line','lens')))]=i+1
dt,ix=cv2.distanceTransformWithLabels((lab==0).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); v_=np.zeros(ix.max()+1,np.uint8); v_[ix[lab>0]]=lab[lab>0]; lab=np.where(B0&(lab==0),v_[ix],lab); lab[~B0]=0
jacket,pants,lea,glove,line,scarf,lens,brass,green,steel_=[lab==i+1 for i in range(10)]
if __name__=='__main__' and 'mask' in sys.argv: CC=np.array([(20,20,20),(60,110,220),(90,90,110),(150,90,40),(0,60,255),(255,255,255),(230,20,60),(0,255,255),(255,210,0),(60,160,40),(200,200,220)],np.uint8); im=CC[lab]; im[fix]=(255,180,160); Image.fromarray(im).resize((1024,1024)).save('/tmp/spx/mask.jpg')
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
GL=dict(N=C(.30,.80,.95),R=C(.05,.30,1.),E=C(.70,.16,1.),L=C(1.,.33,.03),M=C(1.,.11,.06),S=C(.04,.92,.48))
def paint(k):
    P=dict(N=dict(j=C(.215,.240,.165),p=C(.195,.190,.170),l=C(.150,.125,.100),g=C(.110,.115,.110),s=C(.165,.170,.150),b=C(.52,.50,.45)),
           R=dict(j=C(.050,.125,.320),p=C(.095,.120,.200),l=C(.120,.135,.185),g=C(.060,.110,.260),s=C(.62,.68,.78),b=C(.72,.76,.82)),
           E=dict(j=C(.165,.090,.265),p=C(.120,.090,.165),l=C(.150,.105,.195),g=C(.150,.080,.240),s=C(.300,.090,.430),b=C(.66,.57,.80)),
           L=dict(j=C(.145,.090,.065),p=C(.110,.085,.075),l=C(.215,.080,.040),g=C(.230,.070,.030),s=C(.400,.060,.025),b=C(.92,.64,.22)),
           M=dict(j=C(.125,.095,.108),p=C(.085,.070,.080),l=C(.140,.045,.045),g=C(.190,.030,.035),s=C(.330,.020,.022),b=C(.50,.32,.32)),
           S=dict(j=C(.780,.810,.780),p=C(.330,.380,.360),l=C(.330,.255,.165),g=C(.080,.215,.170),s=C(.060,.520,.360),b=C(.92,.72,.34)))[k]; g=GL[k]
    out=T.copy(); med=lambda m:np.median(lum[m]) if m.any() else 1
    def dye(m,c,gm=1.,n=.16,lo=.30,hi=2.3): s=np.clip((lum/med(m)),lo,hi)**gm*(1-n/2+n*N1); return np.clip(c*s[...,None],0,1)
    jk=dye(jacket,P['j'],.92,.20); pt=dye(pants,P['p'],.92,.18)
    # 겉옷과 바지: 등급마다 다른 무늬
    if k=='N': q=sm(.50,.53,rng(.060,3,21)); r2=sm(.56,.59,rng(.045,3,33)); f=(1-.42*q)[...,None]; jk=jk*f+C(.10,.075,.045)*r2[...,None]*.55; pt=pt*(1-.35*q)[...,None]+C(.10,.075,.045)*r2[...,None]*.35      # 위장 무늬
    if k=='R':
        a,b=.017,.015; qx=TH/a+np.floor(VV/b)*.5; hx=np.minimum(np.abs(np.mod(qx,1)-.5)*2,1); hy=np.abs(np.mod(VV/b,1)-.5)*2; e=np.maximum(hx,hy); jk=jk*(1.05-.30*sm(.80,.95,e))[...,None]                                       # 누빔
    if k=='E': w,d1=cracks(.026,5,.060); jk=jk*(.80+.46*np.mod(np.sin(np.floor(d1*9)*12.9+N1*31)*4.37,1))[...,None]; ln=(w*.45)[...,None]; jk=jk*(1-ln)+(g*.7)*ln
    if k=='L': z=scales(.0190); jk=jk*(.60+.70*z)[...,None]; r=sm(.30,.12,z)*sm(.0,.05,z); jk=jk*(1-.70*r[...,None])+P['b']*.70*r[...,None]
    if k=='M': w,_=cracks(.042,17,.045); ln=np.clip(w*sm(.44,.60,N1),0,1)[...,None]; jk=jk*(1-ln)+g*ln; ln=ln*.5; pt=pt*(1-ln)+g*ln
    if k=='S': z=scales(.0240,-1); jk=jk*(.80+.26*z)[...,None]
    A=dict(jacket=jk,pants=pt,lea=dye(lea,P['l'],.95,.14),glove=dye(glove,P['g'],.75,.10),line=np.broadcast_to(np.clip(g*.92+.10,0,1),T.shape),scarf=dye(scarf,P['s'],.85,.12),lens=np.clip((g*.80+.10)*np.clip(lum/med(lens),.55,1.5)[...,None],0,1),brass=dye(brass,P['b']*.92,.85,.10,.30,1.7),green=dye(green,P['b']*.50+P['p']*.4,.9,.1),steel_=dye(steel_,P['b'],.8,.05,.4,1.5))
    D=dict(jacket=jacket,pants=pants,lea=lea,glove=glove,line=line,scarf=scarf,lens=lens,brass=brass,green=green,steel_=steel_)
    for n,m in D.items(): out[m]=A[n][m]
    # 겉옷이 가죽 띠와 만나는 곳을 따라 흐르는 빛줄 (희귀부터) · 가죽 가장자리 쇠 테두리
    if k!='N': d=edge(jacket,1.); l=np.clip(1.5-np.abs(d-12.)/1.5,0,1)*jacket*(.55+.45*sm(.42,.55,N1)); l=np.clip(l,0,1)[...,None]; out=out*(1-l)+np.clip(g+.10,0,1)*l
    d=edge(lea,4.6); b=(d<1)&lea; z=np.sqrt(np.clip(1-(d*2-1)**2,0,1)); c=P['b']*(.45+.50*z)[...,None]; w_=(.35 if k=='N' else .62); boot=(Z==2)&(Y<-.40); b&=~boot; out[b]=(out*(1-w_)+np.clip(c,0,1)*w_)[b]
    a=cv2.GaussianBlur((lab>0).astype(np.float32),(0,0),.8)[...,None]; out=T*(1-a)+out*a; out=np.where(fix[...,None],T,out)
    im8=(np.clip(out,0,1)*255).astype(np.uint8); near=(cv2.dilate((lab>0).astype(np.uint8),np.ones((9,9),np.uint8))>0)&~fix; im=np.where(near[...,None],pad(im8,cv2.erode(ok.astype(np.uint8),np.ones((3,3),np.uint8))>0),(T*255).astype(np.uint8)); r,w=cv2.imencode('.webp',im[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,84]); write_bin(O+'t.bin',{'webp':w.tobytes(),'man':json.dumps({'texOnly':1}).encode()}); bin_to_wasm(O+'t.bin',O+f'g_tn{k}.wasm'); os.remove(O+'t.bin'); print('tn'+k,os.path.getsize(O+f'g_tn{k}.wasm')//1024,'K',flush=True)
from pad import pad
if __name__=='__main__':
    for k in ([a for a in sys.argv[1:] if a!='mask'] or ('' if 'mask' in sys.argv else 'NRELMS')): paint(k)
