# 토글·비약 그림: 사암 방패판 al_slab · 현자의 돌 al_gem · 연성진 al_circle · 독 안개 al_fog · 어둠의 눈동자 al_iris
import numpy as np, cv2; from PIL import Image, ImageDraw
src=open('/home/claude/alch/poison.py').read(); exec(src[:src.index("W,H,CY,RX=")].replace("import numpy","import numpy"))
OUT='/home/claude/alch/fx/'; a=Image.open('/dev/shm/hand/aura.png').convert('RGBA'); a.crop((0,0,1440,480)).save(OUT+'al_slab.webp',quality=92,method=6); a.crop((0,480,1440,660)).save(OUT+'al_gem.webp',quality=94,method=6)
# 연성진 (흰 선 + 알파, 쓸 때 물들인다)
S=1536; I=Image.new('L',(S,S)); d=ImageDraw.Draw(I); c=S/2; ci=lambda r,w,v=255:d.ellipse((c-r,c-r,c+r,c+r),outline=v,width=w); pt=lambda r,a:(c+np.cos(a)*r,c+np.sin(a)*r)
ci(740,10);ci(712,4);ci(596,9);ci(570,3);ci(300,7);ci(284,3)
d.line([pt(596,np.pi/4+i*np.pi/2) for i in (0,1,2,3,0)],fill=255,width=9,joint='curve'); d.line([pt(596,np.pi/4+.055+i*np.pi/2) for i in (0,1,2,3,0)],fill=150,width=3)
d.line([pt(596,-np.pi/2+i*2*np.pi/3) for i in (0,1,2,0)],fill=255,width=8,joint='curve')
for i in range(4): x,y=pt(596,np.pi/4+i*np.pi/2); d.ellipse((x-74,y-74,x+74,y+74),fill=0,outline=255,width=8); d.ellipse((x-60,y-60,x+60,y+60),outline=220,width=3)
def sym(i,x,y,s):
    L=lambda *p:d.line([(x+u*s,y+v*s) for u,v in p],fill=255,width=7,joint='curve'); E=lambda u,v,r:d.ellipse((x+(u-r)*s,y+(v-r)*s,x+(u+r)*s,y+(v+r)*s),outline=255,width=6)
    if i==0:L((-.8,.6),(.8,.6),(0,-.8),(-.8,.6))
    if i==1:L((-.8,-.6),(.8,-.6),(0,.8),(-.8,-.6))
    if i==2:E(0,0,.7);d.ellipse((x-6,y-6,x+6,y+6),fill=255)
    if i==3:E(0,-.2,.45);L((0,.25),(0,.9));L((-.4,.6),(.4,.6))
    if i==4:L((-.8,.6),(.8,.6),(0,-.8),(-.8,.6));L((-.5,.1),(.5,.1))
    if i==5:L((-.8,-.6),(.8,-.6),(0,.8),(-.8,-.6));L((-.5,-.1),(.5,-.1))
for i,k in enumerate((0,1,4,5)): sym(k,*pt(596,np.pi/4+i*np.pi/2),36)
rg2=np.random.default_rng(3)
for i in range(72):
    a_=i/72*2*np.pi; k=rg2.integers(0,5); r0,r1=622,692
    if k==0: d.line([pt(r0,a_),pt(r1,a_)],fill=235,width=5)
    elif k==1: d.line([pt(r0,a_-.012),pt(r1,a_),pt(r0,a_+.012)],fill=235,width=5)
    elif k==2: x,y=pt(656,a_); d.ellipse((x-13,y-13,x+13,y+13),outline=235,width=5)
    elif k==3: d.line([pt(r0,a_),pt(r1,a_)],fill=235,width=5); d.line([pt(656,a_-.018),pt(656,a_+.018)],fill=235,width=5)
    else: d.line([pt(r0,a_-.014),pt(656,a_+.014),pt(r1,a_-.014)],fill=235,width=5)
for i in range(12): d.line([pt(300,i*np.pi/6),pt(344 if i%2 else 380,i*np.pi/6)],fill=255,width=6)
d.ellipse((c-150,c-150,c+150,c+150),fill=0,outline=255,width=6); d.line([(c,c-150),(c,c+150)],fill=255,width=5); d.line([(c-150,c),(c+150,c)],fill=255,width=5); ci(100,7)
m=cv2.resize(np.asarray(I),(512,512),interpolation=cv2.INTER_AREA).astype(np.float32)/255; g=cv2.GaussianBlur(m,(0,0),5)*.9+cv2.GaussianBlur(m,(0,0),14)*.7; al=np.clip(m*.95+g*.55,0,1); Image.fromarray(np.dstack([np.full((512,512,3),255,np.uint8),(al*255).astype(np.uint8)])).save(OUT+'al_circle.webp',quality=90,method=6)
# 땅을 기는 독 안개 16장 되풀이
W,H=480,260; py,px=np.mgrid[0:H,0:W].astype(np.float32); gx=(px-W/2)/225; gy=(py-H/2)/112; r=np.hypot(gx,gy); an=np.arctan2(gy,gx); Q=[]; z=np.zeros_like(r)
for i in range(16):
    t=i/16; cs,sn=np.cos(2*np.pi*t),np.sin(2*np.pi*t); w1=fbm(gx*1.6+cs*.3,gy*1.6+sn*.3,z+2,3)-.5; w2=fbm(gx*1.6+7+sn*.3,gy*1.6+cs*.3,z+5,3)-.5; n=fbm(gx*2.4+w1*2.6+cs*.25,gy*2.4+w2*2.6+sn*.25,z+3,5); f=ss(-r,-1.0,-.45)*(.55+.45*ss(r,.05,.45)); k=ss(n,.24,.60)*f; hi=ss(n,.50,.76)
    c=mix(C(52,64,22),C(158,170,84),(hi*.8+.2*k)[...,None]); Q.append((np.concatenate([c,(k*.80)[...,None]],-1)*255).clip(0,255).astype(np.uint8))
rows=[np.hstack(Q[i:i+4]) for i in range(0,16,4)]; Image.fromarray(np.vstack(rows)).save(OUT+'al_fog.webp',quality=82,method=6)
# 눈동자: 보랏빛 홍채와 세로로 찢어진 동공
N=256; y,x=np.mgrid[0:N,0:N].astype(np.float32); X=(x-N/2)/120; Y=(y-N/2)/120; r=np.hypot(X,Y); an=np.arctan2(Y,X); z=np.zeros_like(r); fib=fbm(np.cos(an)*9+r*.6,np.sin(an)*9,z+3,4); fi2=fbm(np.cos(an)*24,np.sin(an)*24+r*1.4,z+7,3); cl=ss(r,.1,.95); col=mix(C(232,200,255),C(150,70,240),ss(r,.12,.5)[...,None]); col=mix(col,C(46,14,96),ss(r,.55,.92)[...,None]); col=col*(.45+1.1*fib*.7+.45*fi2)[...,None]; pw=.13*np.sqrt(np.clip(1-(Y/.86)**2,0,1)); pup=ss(pw-np.abs(X),-.018,.018)*(np.abs(Y)<.86); col=col+C(214,160,255)*(np.exp(-((np.abs(X)-pw-.02)/.05)**2)*(np.abs(Y)<.9)*.55)[...,None]; col=mix(col,C(4,1,8),pup[...,None]); sp=np.exp(-(((X+.34)/.13)**2+((Y+.40)/.09)**2)); col=col+sp[...,None]*.95; al=ss(-r,-1.0,-.95); Image.fromarray((np.clip(np.dstack([col,al]),0,1)*255).astype(np.uint8)).save(OUT+'al_iris.webp',quality=94,method=6)
B=Image.new('RGBA',(1440,1180),(110,80,56,255)); B.alpha_composite(a.crop((0,0,1440,660)),(0,0)); B.alpha_composite(Image.open(OUT+'al_circle.webp').convert('RGBA'),(0,665)); B.alpha_composite(Image.fromarray(Q[0]),(520,665)); B.alpha_composite(Image.fromarray(Q[6]),(520,920)); B.alpha_composite(Image.open(OUT+'al_iris.webp').convert('RGBA'),(1040,700)); B.convert('RGB').save('/tmp/fa.jpg',quality=90)
