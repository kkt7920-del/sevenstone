import json,sys,subprocess,collections,os,glob
f=max(glob.glob('/tmp/claude-tool-results/*/*01XsPZLSJKHGLCbDjK9YYK56*.txt')); s=open(f).read(); j=json.loads(s[s.index('{'):]); c=collections.Counter(); old={l.split()[1]:l.split()[0] for l in open('../urls.txt')} if os.path.exists('../urls.txt') else {}
out=open('../urls.txt','a')
for i in sorted(j['items'],key=lambda x:x['url']):
    r=i.get('request_id') or ''
    if not r.startswith('ch3o_'): continue
    k=r[5:]
    if k in('2','7','10','11','12','13') : continue
    if i['url'] in old: continue
    c[k]+=1; g=f"{k}{'abcd'[c[k]-1]}"; subprocess.run(['curl','-sf','-m','60','-o',g+'.webp',i['url']]); print(g,i['url'],file=out); print(g,os.path.exists(g+'.webp'))
