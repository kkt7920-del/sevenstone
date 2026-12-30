from fxw import *
import json
# (이름, 뒤집기) 모두 끝이 오른쪽(+x)을 보게
K=[('gsL','x-'),('gsM','x-'),('gs2','x-'),('spL','x-'),('spM','x-'),('dgL','x-'),('dgM','x-'),('hmL','x-'),('hmM','x-'),('mcL','x-'),('mcM','x-'),('snL','x-'),('snM','x-'),('mgL','x-'),('mgM','x-'),('sgL','x-'),('sgM','x-'),('bwL','x-'),('bwM','x-'),('bscep',''),('dgR','x-'),('spR','x-'),('great','x-'),('hmR','x-'),
 ('gsR','x-'),('shR','x-'),('mcR','x-'),('shL','x-'),('shM','Y'),('psL',''),('psM',''),('bkL',''),('bkM',''),('clL','x-'),('clM','x-'),('pfL','x-'),('pfM','x-'),('kgL','x-'),('kgM','x-'),('whL',''),('whM',''),('gnL','x-'),('gnM','x-')]
CW,CH=384,176; N=6; R=(len(K)+N-1)//N; OUT=Image.new('RGBA',(N*CW,R*CH),(0,0,0,0)); man={}
for i,(k,f) in enumerate(K):
    try: b=load(k)
    except Exception as e: print('없음',k,e); continue
    if f=='Y': b=flip(b,'y')
    S=768; im=shot(b,S)
    if f=='x-': im=im.transpose(Image.ROTATE_180)
    bb=im.getchannel('A').point(lambda v:255*(v>20)).getbbox(); im=im.crop(bb); s=min((CW-8)/im.width,(CH-8)/im.height); im=im.resize((max(1,round(im.width*s)),max(1,round(im.height*s))),Image.LANCZOS)
    x=i%N*CW+(CW-im.width)//2; y=i//N*CH+(CH-im.height)//2; OUT.paste(im,(x,y)); man[k]=[x,y,im.width,im.height]
OUT.save('/home/claude/gear3d/out/sfw.webp',quality=88,method=6); json.dump(man,open('/home/claude/gear3d/out/sfw.json','w')); print(os.path.getsize('/home/claude/gear3d/out/sfw.webp'))
bg=Image.new('RGBA',OUT.size,(96,88,76,255)); bg.alpha_composite(OUT); bg.convert('RGB').resize((OUT.width*2//3,OUT.height*2//3)).save('/tmp/fxw.jpg',quality=88)
