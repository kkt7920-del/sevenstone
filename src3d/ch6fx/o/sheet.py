import sys
from PIL import Image,ImageDraw
L=sys.argv[2:]; w=int(1500/min(3,len(L))); h=int(w*768/1344); W=Image.new('RGB',(w*min(3,len(L)),h*((len(L)+2)//3)))
for i,n in enumerate(L):
    im=Image.open(f'/home/claude/ch6o/img/{n}.webp').convert('RGB').resize((w,h)); ImageDraw.Draw(im).text((8,8),n,fill='yellow'); W.paste(im,(i%3*w,i//3*h))
W.save(sys.argv[1],quality=86)
