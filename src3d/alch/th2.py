# 가방 그림(등급 옷·머리·장갑·신발·무기)에서 연금술사 칸(36~71)만 새로 그려 넣는다
import sys; sys.argv=['x']; src=open('/home/claude/gear3d/icons2.py').read(); src=src[:src.index("CK=B('ckm')")]; exec(src); from bundle import read_wasm
AT='/home/claude/deploy2/anim/gear/gear_th2.webp'; import os,shutil
if not os.path.exists('/home/claude/alch/gear_th2_0.webp'): shutil.copy(AT,'/home/claude/alch/gear_th2_0.webp')
OUT=Image.open('/home/claude/alch/gear_th2_0.webp').convert('RGBA'); print(OUT.size)
def put(i,im): im=im.resize((CS,CS),Image.LANCZOS); OUT.paste((0,0,0,0),(i%9*CS,i//9*CS,i%9*CS+CS,i//9*CS+CS)); OUT.paste(im,(i%9*CS,i//9*CS))
def wr2(b,t): w=B.__new__(B); w.__dict__.update(b.__dict__); w.T=np.asarray(Image.open(f'/dev/shm/c6/bn{t}.png').convert('RGB')); return w
b=B('alc'); hd=B('hdalc'); b0=36; nohat=np.concatenate([rg(b,i) for i in range(4)])
import colorsys
for i,t in enumerate('NRELMS'):   # 연성서: 정령사의 책보다 붉은 가죽빛으로
    s=OUT.crop(((72+i)%9*CS,(72+i)//9*CS,(72+i)%9*CS+CS,(72+i)//9*CS+CS)); a=np.asarray(s).astype(np.float32).copy(); h=cv2.cvtColor(a[...,:3]/255.,cv2.COLOR_RGB2HSV); h[...,0]=(h[...,0]+(-18 if t in 'NL' else 24))%360; h[...,1]=np.clip(h[...,1]*1.12,0,1); a[...,:3]=np.clip(cv2.cvtColor(h,cv2.COLOR_HSV2RGB)*255,0,255); put(b0+i,Image.fromarray(a.astype(np.uint8),'RGBA'))
for i,t in enumerate('NRELMS'): x=wr2(b,t); put(b0+6+i,shot([(x,nohat),(hd,hd.F)],.01,.225,.105,.45))
for i,t in enumerate(' NRELMS'):
    x=wr2(b,t) if t!=' ' else b; ps=[(x,nohat),(hd,hd.F)]; put(b0+13+i,shot(ps,0,.02,.165,.4)); put(b0+20+i,shot([ps[0]],-.18,-.10,.085,.35)); put(b0+27+i,shot([ps[0]],0,-.39,.125,.4))
OUT.save(AT,quality=88,method=6); print(os.path.getsize(AT)); bg=Image.new('RGBA',(9*CS,4*CS),(70,55,40,255)); bg.alpha_composite(OUT.crop((0,4*CS,9*CS,8*CS))); bg.convert('RGB').save('/tmp/f1.jpg')
