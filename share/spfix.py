# 1단계 바람·번개 정령의 몸 비율을 불·물 정령(3등신 가까이)에 맞춘다: 머리를 줄이고 몸·다리를 늘인다 (크레딧 없이 그림만 손질)
import json,re,numpy as np,cv2
from PIL import Image
s=open('index_new.html',encoding='utf8').read(); i=s.index('const A8_MAN = {'); j=s.index('\n',i); MAN=json.loads(s[i+15:j].rstrip(';'))
PRM={'wind1':dict(h=.74,sy=1.24,sx=1.05,low=6),'thunder1':dict(h=.68,sy=1.27,sx=1.04,low=7)}
def masks(k,a):
    rgb=a[...,:3].astype(np.uint8); hsv=cv2.cvtColor(rgb,cv2.COLOR_RGB2HSV); H,S,V=[hsv[...,q].astype(int) for q in range(3)]; on=a[...,3]>40
    if k=='wind1': hair=on&(H>74)&(H<100)&(S>35)&(V>110); body=on&(H>25)&(H<72)&(S>70)
    else: hair=on&(((H>6)&(H<26)&(S>165)&(V>120))|((H>125)&(H<170)&(S>90)&(V>90))); body=on&(V<95)
    hm=cv2.morphologyEx(hair.astype(np.uint8),cv2.MORPH_OPEN,np.ones((2,2),np.uint8)); n,l,st,c=cv2.connectedComponentsWithStats(cv2.dilate(hm,np.ones((3,3),np.uint8)))
    b=1+int(np.argmax(st[1:,4])); return on,(l==b)&hair,body
def one(k,fr,P):
    a=np.asarray(fr).astype(np.float32); on,hair,body=masks(k,a); ys,xs=np.nonzero(hair); h,w=on.shape
    hull=cv2.convexHull(np.stack([xs,ys],1).astype(np.int32)); m=np.zeros((h,w),np.uint8); cv2.fillConvexPoly(m,hull,1); m=m>0; yc=ys.mean(); bot=np.percentile(ys,97); top=ys.min(); xc=xs.mean()
    skin=on&~hair&~body; near=cv2.dilate(m.astype(np.uint8),np.ones((7,7),np.uint8))>0; yy,xx=np.mgrid[:h,:w]
    head=on&m&~(body&(yy>yc)); head|=near&skin&(yy<bot+3)&(np.abs(xx-xc)<(xs.max()-xs.min())*.36); head|=on&(yy<top+7)&(np.abs(xx-xc)<(xs.max()-xs.min())*.3)
    head=cv2.morphologyEx(head.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))>0; head&=on
    soft=np.where(head,1.,0.).astype(np.float32); hb=head&(yy>bot-8); edge=cv2.dilate(head.astype(np.uint8),np.ones((3,3),np.uint8))>0; con=edge&on&~head
    xn=float(np.median(np.nonzero(con)[1])) if con.sum()>4 else xc; xn=.5*xn+.5*xc; yn=float(np.percentile(np.nonzero(head)[0],97))
    BL=on&~head; op=cv2.morphologyEx(BL.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); keep=cv2.dilate(op,np.ones((5,5),np.uint8))>0; nh=cv2.dilate(head.astype(np.uint8),np.ones((13,13),np.uint8))>0; drop=BL&~keep&nh   # 머리 가장자리에 남은 실 같은 찌꺼기
    BL&=~drop; n,l,st,c=cv2.connectedComponentsWithStats(BL.astype(np.uint8)); ext=[]
    if n>2:
        mb=1+int(np.argmax(st[1:,4]))
        for z in range(1,n):
            if z==mb: continue
            cm=l==z
            if st[z,4]<14: drop|=cm; continue
            t=np.nonzero(cv2.dilate(cm.astype(np.uint8),np.ones((5,5),np.uint8))>0) ; t=np.nonzero((cv2.dilate(cm.astype(np.uint8),np.ones((5,5),np.uint8))>0)&head)
            if len(t[0]): ext.append((cm,float(t[1].mean()),float(t[0].mean())))   # 머리 뒤로 뻗은 손: 머리에 붙여 함께 옮긴다
    a[...,3]=np.where(drop,0,a[...,3]); a[...,3]=np.where(on,a[...,3],np.where(cv2.dilate((on&~drop).astype(np.uint8),np.ones((3,3),np.uint8))>0,a[...,3],0))
    pm=a.copy(); pm[...,:3]*=pm[...,3:]/255.; E=[]
    for cm,px,py in ext:
        g=cv2.dilate(cm.astype(np.uint8),np.ones((3,3),np.uint8))>0; g&=~head; E.append((pm*g[...,None],px,py)); pm=pm*(~g)[...,None]
    return pm,soft,xn,yn,E
def comp(k,pm,soft,xn,yn,foot,ax,P,OW,OH,oax,ofoot,E=()):
    B=pm*(1-soft[...,None]); Hd=pm*soft[...,None]; U=3   # 세 배로 키워 합친 뒤 줄인다
    yn2=ofoot-(foot-yn)*P['sy']; xn2=oax+(xn-ax)*P['sx']
    Mb=np.float32([[P['sx']*U,0,(oax-ax*P['sx'])*U],[0,P['sy']*U,(ofoot-foot*P['sy'])*U]]); q=P['h']; Mh=np.float32([[q*U,0,(xn2-xn*q)*U],[0,q*U,(yn2+P['low']-yn*q)*U]])
    W=lambda im,M:np.clip(cv2.warpAffine(im,M,(OW*U,OH*U),flags=cv2.INTER_CUBIC,borderValue=0),0,255)
    b=W(B,Mb); hd=W(Hd,Mh)
    for im,px,py in E:
        r=.86; tx=xn2-xn*q+px*q-(px-xn)*.06; ty=yn2+P['low']-yn*q+py*q; e=W(im,np.float32([[r*U,0,(tx-px*r)*U],[0,r*U,(ty-py*r)*U]])); b=b+e*(1-b[...,3:]/255.)
    o=hd+b*(1-hd[...,3:]/255.); o=cv2.resize(o,(OW,OH),interpolation=cv2.INTER_AREA); al=o[...,3:]; o[...,:3]=np.where(al>0,np.clip(o[...,:3]*255./np.maximum(al,1),0,255),0); return Image.fromarray(np.clip(o+.5,0,255).astype(np.uint8),'RGBA')
OUT={}
def run(k,save=True):
    P=PRM[k]
    for act in ('move','atk'):
        for d in ('SE','NE'):
            K=f'ally_{k}_{act}_{d}'; m=MAN[K]; im=Image.open(f'sp1/{K}.webp').convert('RGBA'); F=[]
            for f in range(m['n']): x,y=f%m['cols']*m['fw'],f//m['cols']*m['fh']; F.append(one(k,im.crop((x,y,x+m['fw'],y+m['fh'])),P))
            # 목 자리가 장면마다 튀지 않게 부드럽게
            X=np.array([q[2] for q in F]); Y=np.array([q[3] for q in F]); cyc=act=='move'; sm=lambda v:np.array([np.mean([v[(t+o)%len(v)] if cyc else v[min(len(v)-1,max(0,t+o))] for o in((-1,0,1))]) for t in range(len(v))]); X,Y=sm(X),sm(Y)
            foot=m['ay']; OW=int(m['fw']*1.1)+8; OH=int(m['fh']*1.12)+8; oax=m['ax']*P['sx']+4; of=OH-4-(m['fh']-m['ay'])*P['sy']
            fr=[comp(k,q[0],q[1],X[t],Y[t],foot,m['ax'],P,OW,OH,oax,of,q[4]) for t,q in enumerate(F)]
            bb=[g.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox() for g in fr]; L=max(0,min(b[0] for b in bb)-1); T=max(0,min(b[1] for b in bb)-1); R=min(OW,max(b[2] for b in bb)+1); Bm=min(OH,max(b[3] for b in bb)+1); fw,fh=R-L,Bm-T
            sh=Image.new('RGBA',(fw*m['cols'],fh*((m['n']+m['cols']-1)//m['cols'])))
            for t,g in enumerate(fr): sh.paste(g.crop((L,T,R,Bm)),(t%m['cols']*fw,t//m['cols']*fh))
            if save: sh.save(f"sp1/ally_{k}n_{act}_{d}.png")
            OUT[f'ally_{k}n_{act}_{d}']={**{q:v for q,v in m.items()},'ax':round(oax-L,1),'ay':round(of-T,1),'fw':fw,'fh':fh}
if __name__=='__main__':
    for k in PRM: run(k)
    json.dump(OUT,open('sp1/man.json','w')); print({k:(v['fw'],v['fh'],v['ax'],v['ay']) for k,v in OUT.items()})
    M={**MAN,**OUT}; bg=(90,106,74,255); im=Image.new('RGBA',(1500,1300),bg); Z=3
    def put(K,f,x,y):
        import os; m=M[K]; p=f'sp1/{K}.png' if os.path.exists(f'sp1/{K}.png') else f'sp1/{K}.webp'; g=Image.open(p).convert('RGBA').crop((f%m['cols']*m['fw'],f//m['cols']*m['fh'],f%m['cols']*m['fw']+m['fw'],f//m['cols']*m['fh']+m['fh'])).resize((int(m['fw']*Z),int(m['fh']*Z)),Image.LANCZOS); im.alpha_composite(g,(max(0,int(x-m['ax']*Z)),max(0,int(y-m['ay']*Z))))
    for c,(K,f) in enumerate([('ally_fire1_move_SE',0),('ally_water1_move_SE',0),('ally_wind1_move_SE',0),('ally_wind1n_move_SE',0),('ally_thunder1_move_SE',0),('ally_thunder1n_move_SE',0)]): put(K,f,130+c*240,410)
    for c,(K,f) in enumerate([('ally_fire1_move_NE',0),('ally_water1_move_NE',0),('ally_wind1_move_NE',0),('ally_wind1n_move_NE',0),('ally_thunder1_move_NE',0),('ally_thunder1n_move_NE',0)]): put(K,f,130+c*240,830)
    for c,(K,f) in enumerate([('ally_wind1n_atk_SE',1),('ally_wind1n_atk_SE',5),('ally_wind1n_atk_NE',5),('ally_thunder1n_atk_SE',1),('ally_thunder1n_atk_SE',5),('ally_thunder1n_atk_NE',5)]): put(K,f,130+c*240,1260)
    im.convert('RGB').save('/tmp/spfix.png')
