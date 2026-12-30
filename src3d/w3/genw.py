import json,sys; sys.path.insert(0,'/home/claude/icon2')
from map import *
hx=lambda c:''.join('%02x'%max(0,min(255,round(float(v)*255))) for v in c)
WHOLE=set('sh ps bk pf kg cl gn sg bw wh'.split())
def wpal(o,k):
    a=np.asarray(o.convert('RGBA').resize((128,128))).astype(np.float32)/255; yy,xx=np.mgrid[0:128,0:128]/128; al=a[...,3]>.8; p=a[...,:3]; h,s,v=rgb2hsv(p); u=xx-yy   # 오른쪽 위가 날·머리, 왼쪽 아래가 손잡이
    ok=al&(v>.10); gold=ok&(h>.08)&(h<.17)&(s>.42)&(v>.45); vivid=ok&(s>.55)&(v>.45)&~((h>.02)&(h<.17)); fire=ok&(s>.75)&(v>.75)
    def med(m,lo=30,hi=75):
        if m.sum()<25: return None
        q=p[m]; y=q.mean(1); a_,b_=np.percentile(y,[lo,hi]); return q[(y>=a_)&(y<=b_)].mean(0)
    base=ok&~gold&~vivid
    if k in WHOLE: head=med(base,35,85); grip=med(base&(v<np.median(v[base]) if base.any() else base),20,80) if base.any() else None
    else: cut={'gs':-.18,'dg':-.05,'pd':-.05,'sp':.42,'mg':.45,'cs':.18,'ax':.12,'mc':.12,'hm':.12,'sn':.1}.get(k,.1); head=med(base&(u>cut),40,90); grip=med(base&(u<cut-.06),25,80)
    head=head if head is not None else med(ok); grip=grip if grip is not None else head*.6; tr=med(gold,30,90); gl=med(vivid|fire,30,95)
    return hx(head)+hx(grip)+(hx(tr) if tr is not None else hx(np.minimum(1,head*1.15)))+(hx(gl) if gl is not None else 'xxxxxx')
R={}
for f,c in enumerate('HACTGN'):
    for d in (0,1):
        n='H_wp' if c=='H' and not d else 'w'+c+'fd'[d]
        for j,k in enumerate(GK_WK): R[4000+d*120+j*6+f]=wpal(W(n,k),k)
for j,k in enumerate(GK_WK): R[8072+j]=wpal(W('wJf',k),k); R[8092+j]=wpal(W('wJd',k),k)
for b in range(7):
    for j,k in enumerate(GK_WK): R[(8424+b*20 if b<6 else 8548)+j]=wpal(W('v%d'%(b+1),k),k)
print(len(R)); s=open('/home/claude/gun/game/w3t_body.js').read().split('const W3W')[0]
open('/home/claude/gun/game/w3t_body.js','w').write(s+'const W3W = '+json.dumps(R,separators=(',',':')).replace('":"',':"').replace(',"',',').replace('{"','{')+';   // 무기: 날 · 손잡이 · 테두리 · 보석\n')
