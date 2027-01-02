# 연금술사 병 기술 그림 네 칸(맹독 병·화염 혼합·서리 혼합·대혼합)을 새 병 모양으로
import numpy as np
from PIL import Image,ImageFilter,ImageEnhance
src='/home/claude/work/al_icons_src.webp'
import os,shutil
if not os.path.exists(src): shutil.copyfile('/home/claude/site/art/al_icons.webp',src)
I=Image.open(src).convert('RGBA'); S=384; rng=np.random.default_rng(4); yy,xx=np.mgrid[0:S,0:S]/S-.5; rr=np.hypot(xx,yy)
def smoke(oct=5):
    o=np.zeros((S,S))
    for k in range(oct): n=3*2**k; o+=np.asarray(Image.fromarray((rng.random((n,n))*255).astype('uint8')).resize((S,S),Image.BICUBIC))/255/1.7**k
    o=(o-o.min())/(o.max()-o.min()); return o
def bg(c0,c1,c2):
    n=smoke(); m=smoke(); r=np.abs(np.sin((n*2.2+rr*1.5)*5.5))**3*(1-np.clip(rr*1.6,0,1)*.7); g=np.exp(-(rr/.34)**2); a=np.zeros((S,S,3))
    for i in range(3): a[...,i]=c0[i]*(.5+.7*m)+c1[i]*(g*.75+.25*n*(1-rr))+c2[i]*r*.30
    a*=(1-np.clip((np.maximum(abs(xx),abs(yy))-.36)/.14,0,1)**1.5*.85)[...,None]; return Image.fromarray(np.clip(a,0,255).astype('uint8')).convert('RGBA')
def add(b,x,y,r,c,al):   # 더하기 빛
    a=np.asarray(b).astype(float); g=np.exp(-(((xx+.5-x)/r)**2+((yy+.5-y)/r)**2))[...,None]*al; a[...,:3]=np.clip(a[...,:3]+g*np.array(c),0,255); return Image.fromarray(a.astype('uint8'))
def put(b,k,sz,x,y,an): 
    q=Image.open(f'/home/claude/vial/big_{k}.png'); q=q.crop(q.getbbox()); h=int(S*sz); q=q.resize((int(q.width*h/q.height),h),Image.LANCZOS).rotate(an,expand=True,resample=Image.BICUBIC); q=ImageEnhance.Contrast(ImageEnhance.Color(q).enhance(1.12)).enhance(1.12); X,Y=int(S*x-q.width/2),int(S*y-q.height/2)
    sh=Image.new('RGBA',(S,S)); sh.paste((0,0,0,190),(X+5,Y+9),q.split()[3]); b.alpha_composite(sh.filter(ImageFilter.GaussianBlur(9))); t=Image.new('RGBA',(S,S)); t.paste(q,(X,Y),q); b.alpha_composite(t); return b
def flame(b,x,y,h,w):
    a=np.asarray(b).astype(float); X=(xx+.5-x); Y=(y-(yy+.5))/h; n=smoke(4); wob=(n-.5)*.9*w+np.sin(Y*7)*w*.16*np.clip(Y,0,1); ww=w*np.clip(1-Y,0,1)**.75*np.clip((Y+.16)/.2,0,1)**.6
    d=np.clip(1-np.abs(X+wob*np.clip(Y,0,1))/np.maximum(ww,1e-4),0,1)*(Y>-.16)*(Y<1); 
    for c,p,g in(((255,70,10),.6,1),((255,170,40),1.3,1),((255,244,190),2.8,1)): a[...,:3]+=(d**p*g)[...,None]*np.array(c)*.75
    a[...,:3]=np.clip(a[...,:3],0,255); return Image.fromarray(a.astype('uint8')).filter(ImageFilter.GaussianBlur(.8))
P=put(add(bg((8,20,8),(34,120,20),(70,190,40)),.5,.55,.3,(90,200,40),.55),'p',.74,.5,.54,-9)
F=bg((30,9,3),(190,66,8),(255,140,30)); F=add(F,.56,.2,.28,(255,120,30),.8); F=put(F,'f',.80,.52,.60,14); F=flame(F,.565,.235,.24,.12); F=add(F,.565,.16,.16,(255,150,60),.45)
C=put(add(bg((6,16,34),(24,92,190),(130,210,255)),.5,.55,.3,(70,160,255),.5),'i',.80,.5,.52,-10)
G=bg((20,16,14),(120,90,40),(230,190,110)); G=add(G,.5,.52,.16,(255,240,190),.9); G=put(G,'i',.52,.27,.38,24); G=put(G,'p',.50,.74,.36,-22); G=put(G,'f',.54,.51,.70,10); G=flame(G,.515,.455,.17,.08)
for j,q in enumerate((P,F,C,G)): I.paste(q.resize((96,96),Image.LANCZOS),(j*96,96))
I.save('artnew/al_icons.webp',quality=95,method=6); I.crop((0,96,384,192)).resize((1152,288),Image.LANCZOS).convert('RGB').save('/tmp/ic.png'); print(I.size)
