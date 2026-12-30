from PIL import Image
import numpy as np,os
R='/home/claude/w3src/ref/'; O=R+'p/'; os.makedirs(O,exist_ok=True)
N=dict(h1=['armet','norman','kettle','corin'],h2=['hood','nasal','furhat','great'],h3=['wing','skull','horn','crown'],h4=['plume','king','halo','dark'],b0=['wrap','plate','brig','gamb'],b1=['scale','lamel','fur','surco'],b2=['knight','beast','dragon','rune'],b3=['lord','demon','range','strap'],g1=['g_plate','g_leat','g_fur','g_scale'],g2=['g_rune','g_lam','g_demon','g_beast'],f1=['f_fold','f_ride','f_plate','f_fur'],f2=['f_scale','f_rune','f_cuff','f_demon'])
from scipy import ndimage as nd
for k,v in N.items():
    im=Image.open(R+'w4_%s.webp'%k).convert('RGBA'); a=np.asarray(im); al=a[...,3]; H,W=al.shape
    lb,n=nd.label(nd.binary_dilation(al>40,iterations=2)); ob=nd.find_objects(lb); com=nd.center_of_mass(al>40,lb,range(1,n+1))
    for q,nm in enumerate(v):
        ids=[i+1 for i,c in enumerate(com) if (c[1]>W/2)==(q%2) and (c[0]>H/2)==(q//2) and (ob[i][0].stop-ob[i][0].start)*(ob[i][1].stop-ob[i][1].start)>150]
        m=np.isin(lb,ids); b=np.where(m[...,None],a,0).astype('uint8'); ys,xs=np.where(m&(al>40)); c=Image.fromarray(b,'RGBA').crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1))
        s=900/max(c.size); c=c.convert('RGBa').resize((round(c.width*s),round(c.height*s)),Image.LANCZOS).convert('RGBA'); o=Image.new('RGBA',(1024,1024),(0,0,0,0)); o.alpha_composite(c,((1024-c.width)//2,(1024-c.height)//2)); o.save(O+nm+'.png')
L=sorted(os.listdir(O)); print(len(L),sum(os.path.getsize(O+x) for x in L)//1e6)
s=Image.new('RGB',(12*200,800),(120,120,120))
for i,x in enumerate(L): g=Image.open(O+x).resize((200,200)); s.paste(g,(i%12*200,i//12*200),g)
s.save('/dev/shm/w3/p.jpg'); print(L)
