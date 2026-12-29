# 만든 목록(json)에서 이름표별로 내려받는다: dl.py 목록파일 접두어 폴더
import json,re,sys,os,subprocess
t=open(sys.argv[1]).read(); d=json.JSONDecoder().raw_decode(t[t.index('{'):])[0]; pre,out=sys.argv[2],sys.argv[3]; U='/home/claude/ch5v/urls.txt'; have=open(U).read() if os.path.exists(U) else ''
c={}
def shrink(f):
    from PIL import Image; im=Image.open(f).convert('RGB'); im.save(f,'WEBP',quality=92)
for it in d['items']:
    r=it.get('request_id') or ''
    if not r.startswith(pre): continue
    u=it.get('url'); k=c[r]=c.get(r,0)+1; n=r[len(pre):]+('' if k==1 else f'_{k}'); f=f'{out}/{n}{os.path.splitext(u)[1]}'
    if os.path.exists(f): continue
    subprocess.run(['curl','-sf','-o',f,u],check=False); f.endswith(('.webp','.png','.jpg')) and os.path.exists(f) and shrink(f); print(n,os.path.getsize(f) if os.path.exists(f) else '실패')
    if u not in have: open(U,'a').write(f'{n} {u}\n')
