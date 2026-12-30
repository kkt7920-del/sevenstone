import sys,json; sys.path.insert(0,'/home/claude/icon2'); from cs import *; from tint import tint
M=json.load(open('/home/claude/w3src/map.json')); part=int(sys.argv[1]); rng=slice(*[int(x) for x in sys.argv[2].split(':')]); q=110; C=11
import functools
@functools.lru_cache(None)
def ref(n): return np.asarray(Image.open('/home/claude/w3src/ref/p/%s.png'%n).resize((q,q))).astype(np.float32)/255
Ls=L[rng]; o=Image.new('RGB',(C*q*2,-(-len(Ls)//C)*q),(70,70,72)); d=ImageDraw.Draw(o)
for n,(k,f) in enumerate(Ls):
    x,y=n%C*q*2,n//C*q; g=rs(f(part),q); o.paste(g,(x,y),g); sh,m,s,t=M['%s_%d'%(k,part)]
    if sh!='H':
        a=ref(('','','g_','f_')[part]+sh); c=tint(a[...,:3],m,s,t); im=Image.fromarray((np.dstack([c,a[...,3]])*255).astype('uint8'),'RGBA'); o.paste(im,(x+q-8,y),im)
    d.text((x+3,y),k,font=F,fill=(255,230,120))
    for j,c in enumerate((m,s,t)):
        if c: d.rectangle((x+q-22,y+q-34+j*11,x+q-10,y+q-25+j*11),fill=tuple(int(v*255) for v in c),outline=(0,0,0))
o.save('/dev/shm/w3/prev%d.jpg'%part,quality=85)
