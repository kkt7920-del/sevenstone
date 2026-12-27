import json,subprocess,os,glob,sys
f=max(glob.glob('/tmp/claude-tool-results/*/*.txt'),key=os.path.getmtime); s=open(f).read(); L=json.JSONDecoder().raw_decode(s[s.index('['):])[0]; N=[]
for j in reversed(L):
    r=j['request_id'] or ''
    if not r.startswith('ch4x_'): continue
    k=r[5:]; print(k,j['status'],j['credits_charged'],j.get('error') or '')
    if j['status']=='succeeded':
        for i,x in enumerate(j['result']):
            o=f'/home/claude/ch4o/img/{k}'+('' if len(j['result'])==1 else 'ab'[i])+'.webp'
            if not os.path.exists(o): subprocess.run(['curl','-s','-o',o,x['url']]); N.append(o); open('/home/claude/ch4o/urls.txt','a').write(f'{os.path.basename(o)} {x["url"]}\n')
from PIL import Image,ImageDraw
if N:
    T=[]
    for o in N:
        a=Image.open(o).convert('RGB'); print(o[-9:],a.size); a=a.resize((960,int(a.height*960/a.width))); ImageDraw.Draw(a).text((12,8),os.path.basename(o)[:-5],fill=(255,255,0),font_size=36); T.append(a)
    for g in range(0,len(T),6):
        t=T[g:g+6]; h=max(a.height for a in t); S=Image.new('RGB',(1920,h*((len(t)+1)//2)))
        for i,a in enumerate(t): S.paste(a,(i%2*960,i//2*h))
        S.save(f'/tmp/w{g//6}.jpg',quality=88)
