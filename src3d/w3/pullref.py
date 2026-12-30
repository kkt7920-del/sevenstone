import json,glob,os,subprocess
from PIL import Image
R='/home/claude/w3src/ref/'; f=sorted(glob.glob('/tmp/claude-tool-results/*/toolu_*'),key=os.path.getmtime)[-1]
t=open(f).read(); d=json.loads(t[t.index('{'):]); n=[]
for i in d['items']:
    q=i.get('request_id') or ''
    if q.startswith('w4_'):
        o=R+q+'.webp'; n.append(q); json.dump(i['url'],open(R+q+'.url','w'))
        if not os.path.exists(o): subprocess.run(['curl','-s','-o',o,i['url']])
S=sorted(glob.glob(R+'w4_*.webp')); print(n,len(S))
if S:
    o=Image.new('RGB',(4*620,-(-len(S)//4)*620),(200,200,200))
    for k,s in enumerate(S): im=Image.open(s).convert('RGB'); im.thumbnail((612,612)); o.paste(im,(k%4*620,k//4*620))
    o.save('/dev/shm/w3/refs.jpg',quality=88); print([os.path.basename(s) for s in S],Image.open(S[0]).size)
