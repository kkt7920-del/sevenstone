# 강철 창 무리 6가지(al_steel) · 세워 굴리는 톱날 8방향×5장(al_saw) · 아이콘 0,2
import numpy as np, cv2; from PIL import Image
def cut(im,box,sz,sh=.5):
    p=np.asarray(im.crop(box)).astype(np.float32)/255; p[...,:3]*=p[...,3:]; p=cv2.resize(p,sz,interpolation=cv2.INTER_AREA); al=p[...,3:]; c=p[...,:3]/np.maximum(al,1e-4); c=np.clip(c+(c-cv2.GaussianBlur(c,(0,0),1.1))*sh,0,1); c=np.clip((c-.45)*1.10+.47,0,1); return (np.concatenate([c,al],2)*255).astype(np.uint8)
L=Image.open('/dev/shm/hand/la_l.png').convert('RGBA'); S=[]
for i in range(6): X,Y=i%3*600,(1-i//3)*660; S.append(cut(L,(X,Y,X+450,Y+660),(300,440)))
yy=np.arange(440)[:,None]
for a in S: a[...,:3]=(a[...,:3]*np.clip(1-(yy-330)/110,.35,1)[...,None]).astype(np.uint8)    # 땅에 닿는 쪽은 그늘
S=[np.dstack([(np.clip((a[...,:3]/255.-.52)*1.22+.44,0,1)*255).astype(np.uint8),a[...,3]]) for a in S]; A=Image.fromarray(np.hstack(S)); A.save('/home/claude/alch/fx/al_steel.webp',quality=92,method=6)
W=Image.open('/dev/shm/hand/la_s.png').convert('RGBA'); T=np.vstack([np.hstack([cut(W,(y*220,220+k*220,y*220+220,440+k*220),(220,220),.4) for y in range(8)]) for k in range(5)]); B=Image.fromarray(T); B.save('/home/claude/alch/fx/al_saw.webp',quality=92,method=6)
H=384; y,x=np.mgrid[0:H,0:H]/H
def bg(cx,cy,c0,c1): k=np.clip(1-np.hypot(x-cx,y-cy)*1.1,0,1)[...,None]**1.5; return Image.fromarray(np.clip(np.array(c0)*(1-k)+np.array(c1)*k,0,255).astype(np.uint8)).convert('RGBA')
def fin(ic): v=np.asarray(ic.convert('RGB')).astype(float); e=np.minimum.reduce([x,y,1-x,1-y]); v*=np.clip(e/.05,.25,1)[...,None]; return Image.fromarray(v.astype(np.uint8))
i0=bg(.5,.95,(18,24,36),(196,136,80))
for v,X,q in ((1,10,.95),(3,190,.95),(2,70,1.22)): t=A.crop((v*300,0,v*300+300,440)).resize((int(300*q*.85),int(440*q*.85)),Image.LANCZOS); lay=Image.new('RGBA',i0.size); lay.paste(t,(X-40,H-int(t.height*.93))); i0.alpha_composite(lay)
i2=bg(.5,.75,(20,22,30),(214,120,50)); t=B.crop((220,0,440,220)).resize((390,390),Image.LANCZOS); rg=np.random.default_rng(2); sp=np.zeros((H,H,4),np.uint8)
for _ in range(70): a=rg.uniform(-2.9,-1.9); r=rg.uniform(60,230); p=(int(250+np.cos(a)*r),int(330+np.sin(a)*r*.8)); q=(int(250+np.cos(a)*(r+rg.uniform(8,34))),int(330+np.sin(a)*(r+16)*.8)); cv2.line(sp,p,q,(255,int(rg.uniform(170,240)),110,255),int(rg.integers(1,4)),cv2.LINE_AA)
lay=Image.new('RGBA',i2.size); lay.paste(t,(12,-14)); i2.alpha_composite(lay); i2.alpha_composite(Image.fromarray(sp))
I=Image.open('/home/claude/alch/fx/al_icons.webp').convert('RGB'); I.paste(fin(i0).resize((96,96),Image.LANCZOS),(0,0)); I.paste(fin(i2).resize((96,96),Image.LANCZOS),(192,0)); I.save('/home/claude/alch/fx/al_icons.webp',quality=94,method=6)
O=Image.new('RGBA',(1800,440+220+0),(110,80,56,255)); O.alpha_composite(A,(0,0)); O.alpha_composite(B.crop((0,0,1100,220)),(0,440)); O.paste(I.crop((0,0,384,96)).resize((640,160)),(1130,470)); O.convert('RGB').save('/tmp/fa.jpg',quality=90)
