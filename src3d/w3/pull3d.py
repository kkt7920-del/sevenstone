import json,glob,os,subprocess
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
R='/home/claude/w3src/glb/'; S='/dev/shm/w3/snap/'; os.makedirs(S,exist_ok=True)
F=[f for f in sorted(glob.glob('/tmp/claude-tool-results/*/toolu_*'),key=os.path.getmtime)[-3:] if '"model_url"' in open(f).read(9000)]
t=open(F[-1]).read(); d=json.loads(t[t.index('{'):]); J=[]
for i in d['items']:
    q=i.get('request_id') or ''
    if q.startswith('w5_'):
        J.append((i['model_url'],R+q[3:]+'.glb')); J+=[(u,S+q[3:]+'_%d.png'%k) for k,u in enumerate(i['snapshots'][:4])]
def g(x):
    if not os.path.exists(x[1]): subprocess.run(['curl','-s','-m','90','-o',x[1],x[0]])
with ThreadPoolExecutor(8) as e: list(e.map(g,J))
L=sorted(set(os.path.basename(x)[:-4] for x in glob.glob(R+'*.glb'))); print(len(L),L)
import sys
W=sys.argv[1:] or L; o=Image.new('RGB',(4*4*160,-(-len(W)//4)*160),(110,110,110))
for n,k in enumerate(W):
    for j in range(4):
        try: im=Image.open(S+k+'_%d.png'%j).convert('RGBA').resize((160,160)); o.paste(im,((n%4*4+j)*160,n//4*160),im)
        except Exception as e: pass
o.save('/dev/shm/w3/snap.jpg',quality=88)
