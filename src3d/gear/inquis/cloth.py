# 이단심판관 전용 옷: 원래 옷 그림을 재질(판금·테두리·앞치마·검은 천·가죽·쇠사슬·문장)로 나누고 등급마다 새로 칠한다 → out/g_qn<N|R|E|L|M|S>.wasm (그림만)
import sys,json,io,os,numpy as np,cv2
from PIL import Image
sys.path.insert(0,'/home/claude/deploy3'); sys.path.insert(0,'/home/claude/gear3d/sculpt'); from bundle import read_wasm,write_bin,bin_to_wasm
O='/home/claude/gear3d/out/'; q=np.load('/tmp/iqx/uvm.npz'); M=q['M'].astype(np.float32); Z=q['Z']; S=2048
T=np.array(Image.open(io.BytesIO(read_wasm(O+'g_iqb.wasm')['webp'])).convert('RGB')).astype(np.float32)/255
ok=Z<255; X,Y,ZZ=M[...,0],M[...,1],M[...,2]; sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
_f=ok.astype(np.float32); BL=lambda s:cv2.GaussianBlur(T*_f[...,None],(0,0),s)/np.maximum(cv2.GaussianBlur(_f,(0,0),s),1e-4)[...,None]
TB=BL(2.0); hsv=cv2.cvtColor(TB,cv2.COLOR_RGB2HSV); H,Sa,V=hsv[...,0],hsv[...,1],hsv[...,2]; TS=BL(6.); hs2=cv2.cvtColor(TS,cv2.COLOR_RGB2HSV); lum=cv2.GaussianBlur(T,(0,0),.6)@np.array([.3,.59,.11],np.float32)
head=ok&(Z==3); skin=ok&(Z<3)&(H>8)&(H<32)&(V>.70)&(Sa>.22)&(Sa<.62)&(Y>.10); fix=head|skin
B0=ok&~fix; redh=(H>338)|(H<11)
tab=B0&(Z==0)&((H>350)|(H<24))&(Sa>.72)&(V>.42)&(ZZ>.0)                       # 붉은 앞치마
emb=B0&(V>.70)&(Sa<.24)&~tab                                                   # 흰 문장
_in=(M[...,3]*X+M[...,5]*(ZZ+.005)<-.02)&(np.hypot(X,ZZ+.005)>.055); tabR=B0&(Z==0)&(Y<-.082)&(ZZ>.040)&(np.abs(X)<.050)&~_in&(((redh|(H<26))&((Sa>.45)|(V<.16)))|((np.abs(X)<.041)&(ZZ>.052)&(Y<-.095)))&~emb; tab|=tabR
trim=B0&~tab&~emb&redh&(Sa>.40)&(V>.17)
lin=B0&~tab&~emb&~trim&redh&(Sa>.50)&(V<=.17)
lea=B0&~tab&~emb&~trim&~lin&(H>13)&(H<48)&(Sa>.20)&(V>.16)
bone=lea&(H>38)&(V>.55); lea&=~bone
inn=B0&(Z==0)&(Y<-.055)&(M[...,3]*X+M[...,5]*(ZZ+.005)<-.02*1.)&(np.hypot(X,ZZ+.005)>.055); tab&=~inn; emb&=~inn; trim&=~inn; lea&=~(inn&(np.hypot(X,ZZ)>.09)); lin|=inn&~lea
rest=B0&~(tab|emb|trim|lin|lea|bone)
chain=rest&(Z==1)&(Sa<.17)&(V>.19)
cloth=rest&~chain&(((V<.155)&(Sa<.22))|((Y>.085)&(V<.2)&(Sa<.2)))
cloth&=~((Z==0)&(Y<-.055)&(np.hypot(X,ZZ+.005)>.105)); plate=rest&~chain&~cloth
NM=['tab','emb','trim','lin','lea','bone','chain','cloth','plate']; MM=[tab,emb,trim,lin,lea,bone,chain,cloth,plate]
def clean(m,k=5): m=m.astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); return cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((k,k),np.uint8)).astype(bool)&B0
lab=np.zeros((S,S),np.uint8)
for i,m in enumerate(MM): m=clean(m); n_,lb,st,_c=cv2.connectedComponentsWithStats(m.astype(np.uint8)); m&=(st[:,4]>130)[lb]; lab[m&(lab==0)]=i+1
dt,ix=cv2.distanceTransformWithLabels((lab==0).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); v_=np.zeros(ix.max()+1,np.uint8); v_[ix[lab>0]]=lab[lab>0]; lab=np.where(B0&(lab==0),v_[ix],lab); lab[~B0]=0
tab,emb,trim,lin,lea,bone,chain,cloth,plate=[lab==i+1 for i in range(9)]
if __name__=='__main__' and 'mask' in sys.argv: CC=np.array([(20,20,20),(255,60,0),(255,255,255),(200,30,60),(90,0,30),(150,100,50),(230,220,150),(90,200,255),(50,60,110),(150,150,170)],np.uint8); im=CC[lab]; im[fix]=(255,180,160); Image.fromarray(im).resize((1024,1024)).save('/tmp/iqx/mask.jpg')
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
GL['N']=C(1.,.46,.14)
def paint(k):
    P=dict(N=dict(plate=C(.255,.265,.285),trim=C(.46,.44,.41),tab=C(.330,.085,.060),lin=C(.120,.060,.050),lea=C(.265,.165,.105),cloth=C(.115,.105,.100),chain=C(.30,.30,.31)),
           R=dict(plate=C(.070,.165,.410),trim=C(.72,.76,.82),tab=C(.150,.340,.720),lin=C(.040,.070,.180),lea=C(.120,.130,.200),cloth=C(.060,.080,.140),chain=C(.52,.58,.68)),
           E=dict(plate=C(.215,.115,.350),trim=C(.66,.57,.80),tab=C(.430,.120,.620),lin=C(.120,.045,.190),lea=C(.165,.100,.205),cloth=C(.085,.055,.120),chain=C(.46,.38,.58)),
           L=dict(plate=C(.120,.085,.070),trim=C(.88,.61,.22),tab=C(.560,.090,.030),lin=C(.260,.060,.030),lea=C(.330,.165,.065),cloth=C(.105,.055,.045),chain=C(.62,.43,.17)),
           M=dict(plate=C(.150,.120,.135),trim=C(.47,.075,.070),tab=C(.420,.020,.020),lin=C(.180,.020,.020),lea=C(.200,.060,.055),cloth=C(.075,.050,.058),chain=C(.30,.26,.28)),
           S=dict(plate=C(.800,.825,.805),trim=C(.92,.72,.34),tab=C(.060,.420,.300),lin=C(.050,.220,.170),lea=C(.560,.490,.360),cloth=C(.120,.230,.195),chain=C(.86,.70,.36)))[k]; g=GL[k]
    out=T.copy(); med=lambda m:np.median(lum[m]) if m.any() else 1
    def dye(m,c,gm=1.,n=.16,lo=.30,hi=2.3): s=np.clip((lum/med(m)),lo,hi)**gm*(1-n/2+n*N1); return np.clip(c*s[...,None],0,1)
    pl=dye(plate,P['plate'],.85,.22)
    # 판금: 등급마다 다른 새김
    if k in 'NR': w_,_=cracks(.030,7,.05); pl=np.clip(pl*(1-.18*w_*(N2>.5))[...,None],0,1)
    if k=='E': w,d1=cracks(.024,5,.060); pl=pl*(.78+.50*np.mod(np.sin(np.floor(d1*9)*12.9+N1*31)*4.37,1))[...,None]
    if k=='L': z=scales(.0200); pl=pl*(.62+.66*z)[...,None]; r=sm(.30,.12,z)*sm(.0,.05,z); pl=pl*(1-.75*r[...,None])+P['trim']*.75*r[...,None]
    if k=='S': z=scales(.0260,-1); pl=pl*(.78+.28*z)[...,None]
    if k=='M': w,_=cracks(.045,17,.045); ln=np.clip(w*sm(.44,.60,N1),0,1)[...,None]; pl=pl*(1-ln)+g*ln
    A=dict(plate=pl,trim=dye(trim,P['trim']*.86,.62,.16,.45,1.7),tab=dye(tab,P['tab'],.55,.14,.45,1.8),lin=dye(lin,P['lin'],.8,.1),lea=dye(lea,P['lea'],.9),cloth=dye(cloth,P['cloth'],.70,.14),chain=dye(chain,P['chain'],1.0,.10),bone=np.clip(dye(bone,P['trim'],.9),0,1),emb=np.clip((g*.92+.12)*np.clip(lum/med(emb),.6,1.2)[...,None],0,1))
    D=dict(plate=plate,trim=trim,tab=tab,lin=lin,lea=lea,cloth=cloth,chain=chain,bone=bone,emb=emb)
    # 앞치마: 가장자리 금실, 판금 안쪽을 따라 흐르는 빛줄
    for n,m in D.items(): out[m]=A[n][m]
    d=edge(plate,1.)
    if k!='N' and k!='M': l=np.clip(1.5-np.abs(d-11.)/1.5,0,1)*(plate); l*=.55+.45*sm(.42,.55,N1); l=np.clip(l,0,1)[...,None]; out=out*(1-l)+np.clip(g+.10,0,1)*l
    if k=='N': l=(np.clip(1.4-np.abs(d-10.)/1.4,0,1)*plate)[...,None]*.6; out=out*(1-l)+P['trim']*l
    tb2=cv2.morphologyEx((tab|emb).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((25,25),np.uint8))>0; d=edge(tb2&B0,1.); b=np.clip(1.6-np.abs(d-6.)/1.9,0,1)*tab; b=np.clip(b,0,1)[...,None]; out=out*(1-b)+P['trim']*b
    d=edge(lea,5.0); b=(d<1)&lea; z=np.sqrt(np.clip(1-(d*2-1)**2,0,1)); c=P['trim']*(.50+.55*z)[...,None]; mk=b&(Z<3); out[mk]=(out*.35+np.clip(c,0,1)*.65)[mk]
    a=cv2.GaussianBlur((lab>0).astype(np.float32),(0,0),.8)[...,None]; out=T*(1-a)+out*a; out=np.where(fix[...,None],T,out)
    im8=(np.clip(out,0,1)*255).astype(np.uint8); near=(cv2.dilate((lab>0).astype(np.uint8),np.ones((9,9),np.uint8))>0)&~fix; im=np.where(near[...,None],pad(im8,cv2.erode(ok.astype(np.uint8),np.ones((3,3),np.uint8))>0),(T*255).astype(np.uint8)); r,w=cv2.imencode('.webp',im[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,84]); write_bin(O+'t.bin',{'webp':w.tobytes(),'man':json.dumps({'texOnly':1}).encode()}); bin_to_wasm(O+'t.bin',O+f'g_qn{k}.wasm'); os.remove(O+'t.bin'); print('qn'+k,os.path.getsize(O+f'g_qn{k}.wasm')//1024,'K',flush=True)
from pad import pad
if __name__=='__main__':
    for k in ([a for a in sys.argv[1:] if a!='mask'] or ('' if 'mask' in sys.argv else 'NRELMS')): paint(k)
