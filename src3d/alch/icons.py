# 스킬 그림 32칸 → fx/al_icons.webp (8×4, 한 칸 96)
from PIL import Image
A=[]
for f,(x0,y0,dx,dy,w) in (('ic1.webp',(47,47,177.4,177.4,173)),('ic2.webp',(857-800,47,174.3,178.6,164))):
    a=Image.open('/home/claude/alch/'+f).convert('RGB'); k=a.width/800
    for r in range(4):
        for c in range(4): x,y=x0+c*dx+3,y0+r*dy+3; A.append(a.crop([round(v*k) for v in (x,y,x+w-6,y+w-6)]).resize((96,96),Image.LANCZOS))
o=Image.new('RGB',(768,384)); [o.paste(i,(n%8*96,n//8*96)) for n,i in enumerate(A)]; o.save('/home/claude/alch/fx/al_icons.webp',quality=90,method=6); o.save('/tmp/f1.jpg')
