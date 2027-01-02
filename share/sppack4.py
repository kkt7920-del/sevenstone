# 아티팩트용(파일 수 512개 제한): 정령마다 네 단계를 한 장으로 세로로 쌓고, 그 목록으로 바꾼 index_art.html을 만든다
import json,os
from PIL import Image
from puppet import bake,N
ADD=json.load(open('sp1/addman.json')); C=5; rows=(N+C-1)//C; os.makedirs('a8sp4',exist_ok=True)
for k in ('fire','water','wind','thunder'):
    off=0; parts=[]
    for st in (1,2,3,4):
        pad=Image.open(f'a8sp/ally_{k}{st}_pk.webp').size; im=Image.new('RGBA',pad)
        for act in ('move','rest'):
            for d in ('SE','NE'):
                e=ADD[f'ally_{k}{st}_{act}_{d}']; fr,m=bake(act,k,st,d); assert m['fw']==e['fw'] and m['fh']==e['fh']
                for t,g in enumerate(fr): im.paste(g,(e['ox']+t%C*m['fw'],e['oy']+t//C*m['fh']))
                e['oy']+=off; e['pack']=f'ally_{k}_pk'
        parts.append((off,im)); off+=im.size[1]
    A=Image.new('RGBA',(max(i.size[0] for _,i in parts),off))
    for o,i in parts: A.paste(i,(0,o))
    A.save(f'a8sp4/ally_{k}_pk.webp',quality=91,alpha_quality=95,method=6); print(k,A.size,os.path.getsize(f'a8sp4/ally_{k}_pk.webp')//1024,'KB')
s=open('index_new.html',encoding='utf8').read(); i=s.index('const A8_MAN = {'); j=s.index('\n',i); man=json.loads(s[i+15:j].rstrip(';')); man.update(ADD)
open('index_art.html','w',encoding='utf8').write(s[:i]+'const A8_MAN = '+json.dumps(man,separators=(',',':'),ensure_ascii=False)+';'+s[j:])
