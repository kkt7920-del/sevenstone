from PIL import Image; import numpy as np, cv2
a=Image.open('/dev/shm/hand/raw.png').convert('RGBA'); print(a.size); rng=np.random.default_rng(4); S=[]
n=cv2.GaussianBlur(rng.random((400,240)).astype(np.float32),(0,0),sigmaX=1.6,sigmaY=9); n=(n-n.min())/(n.max()-n.min()); yy=np.linspace(0,1,400)[:,None]
for i in range(8):
    c=a.crop((i%4*480,i//4*800,i%4*480+480,i//4*800+800)); p=np.asarray(c).astype(np.float32)/255; p[...,:3]*=p[...,3:]; p=cv2.resize(p,(240,400),interpolation=cv2.INTER_AREA); al=p[...,3:]; rgb=p[...,:3]/np.maximum(al,1e-4)
    rgb=np.clip(rgb+(rgb-cv2.GaussianBlur(rgb,(0,0),1.2))*.45,0,1); rgb=np.clip((rgb-.5)*1.10+.5,0,1)
    k=np.clip((yy-.02)/.24,0,1); m=np.clip((k*1.6-n*1.05)/.42,0,1)[...,None]; al=al*m      # 팔 위쪽은 쇳가루처럼 결을 따라 흩어진다
    S.append((np.concatenate([rgb,al],2)*255).astype(np.uint8))
im=np.hstack(S); Image.fromarray(im,'RGBA').save('/home/claude/alch/fx/al_fist.webp',quality=94,method=6); b=Image.new('RGBA',(1920,400),(95,70,50,255)); b.alpha_composite(Image.fromarray(im,'RGBA')); b.convert('RGB').save('/tmp/f1.jpg',quality=92); print([int(np.where(s[...,3].max(1)>128)[0].max()) for s in S],[ (int(np.where(s[300:,:,3].max(0)>128)[0].min()),int(np.where(s[300:,:,3].max(0)>128)[0].max())) for s in S])
