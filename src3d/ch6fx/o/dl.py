import json,sys,os,subprocess,glob
# dl.py 목록파일 → /home/claude/ch6o/{vo,img}
t=open(sys.argv[1]).read(); d=json.JSONDecoder().raw_decode(t[t.index('{'):])[0]; U='/home/claude/ch6o/urls.txt'; have=open(U).read() if os.path.exists(U) else ''; c={}
for it in d['items']:
    r=it.get('request_id') or ''
    if not r.startswith('c6o_'): continue
    u=it['url']; k=c[r]=c.get(r,0)+1; n=r[4:]+('' if k==1 else f'_{k}'); e=os.path.splitext(u)[1]; f=f"/home/claude/ch6o/{'vo' if e in('.mp3','.wav') else 'img'}/{n}{e}"
    if os.path.exists(f): continue
    subprocess.run(['curl','-sf','-o',f,u]); print(n,os.path.getsize(f) if os.path.exists(f) else 'X'); open(U,'a').write(f'{n} {u}\n')
