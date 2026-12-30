# sfw_all(기본 그림) + sdf2 → deploy3/art/sfw.webp, sfh_body.js 의 SFW 표 고치기
from PIL import Image; import json,glob,os,re
B='/home/claude/gear3d/out/'; base='/home/claude/gear3d/out/sfw_base.png'
if not os.path.exists(base): Image.open('/home/claude/deploy3/art/sfw.webp').convert('RGBA').save(base)
im=Image.open(base); M=json.load(open(B+'sfw_all.json')); W=im.width; x=0; y=im.height+4; rh=0; L=[]
for f in sorted(glob.glob(B+'sdf2/*.png'),key=lambda f:-Image.open(f).height):
    a=Image.open(f); bb=a.getchannel('A').point(lambda v:255*(v>20)).getbbox(); a=a.crop(bb)
    if x+a.width>W: x=0; y+=rh+4; rh=0
    L.append((a,x,y)); M[os.path.basename(f)[:-4]]=[x,y,a.width,a.height]; x+=a.width+4; rh=max(rh,a.height)
O=Image.new('RGBA',(W,y+rh),(0,0,0,0)); O.paste(im,(0,0))
for a,x,y in L: O.paste(a,(x,y))
O.save('/home/claude/deploy3/art/sfw.webp',quality=88,method=6); p='/home/claude/gun/game/sfh_body.js'; s=open(p).read(); s=re.sub(r'const SFW = \{.*?\};',lambda m:'const SFW = '+json.dumps(M,separators=(',',':'))+';',s,1) if 'const SFW = {' in s else re.sub(r'const SFW=\{.*?\};',lambda m:'const SFW={'+json.dumps(M,separators=(',',':'))[1:]+';',s,1)
open(p,'w').write(s); print(O.size,os.path.getsize('/home/claude/deploy3/art/sfw.webp'),{k:v[2:] for k,v in M.items() if len(k)==3})
