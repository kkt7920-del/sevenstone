import json,sys,subprocess,collections,os
s=open(sys.argv[1]).read(); j=json.JSONDecoder().raw_decode(s[s.index('{'):])[0]; c=collections.Counter()
for i in sorted(j['items'],key=lambda x:x['url']):
    r=i.get('request_id') or ''
    if not r.startswith('ch3i'): continue
    c[r]+=1; f=f"{r[5:]}{'abcd'[c[r]-1]}.webp"
    if not os.path.exists(f): subprocess.run(['curl','-s','-o',f,i['url']])
    print(f,i['url'].split('/')[-1],os.path.getsize(f))
