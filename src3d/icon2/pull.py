import json,glob,os,subprocess,sys
R='/dev/shm/ic/raw/'; n=0
for f in sorted(glob.glob('/tmp/claude-tool-results/*/toolu_*'),key=os.path.getmtime)[-6:]:
    t=open(f).read()
    if '"ic_' not in t: continue
    try: d=json.loads(t[t.index('{'):])
    except Exception: continue
    for i in d.get('items',[]):
        q=i.get('request_id') or ''
        if q.startswith('ic_'):
            o=R+q[3:]+'.webp'
            if not os.path.exists(o) or os.path.getsize(o)<9000: subprocess.run(['curl','-s','-o',o,i['url']]); n+=1
print('new',n,len(glob.glob(R+'*.webp')))
