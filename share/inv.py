import re,os,json,glob,hashlib,pickle
S='/tmp/claude-tool-results/c6488217-4bb6-59b0-a9a6-af42103d0999/'
f=glob.glob('/tmp/claude-tool-results/*/mcp-claude-artifacts-list_assets-inryspocnbhk*.txt')[0]; x=open(f).read(); A={a['opaque_id']:a for a in json.loads(x[x.index('{'):x.rindex('}')+1])['assets']}
y=json.load(open(S+'toolu_01KewzBBZZAZ2mSL2HX4PGhy-6fc8f669.json')); F=json.loads(y[0]['text'])['files']
t=open('index.html').read(); ids=[i for i in A if i in t]
H={}
for d,_,fs in os.walk('/home/claude/evenstone'):
    if '/.git' in d: continue
    for g in fs:
        p=d+'/'+g; H.setdefault(hashlib.sha256(open(p,'rb').read()).hexdigest(),p)
ma=[i for i in ids if A[i]['sha256'] not in H]; mf=[q for q in F if q.get('sha256') and q['sha256'] not in H and q['path']!='index.html']
print('쓰는 자산',len(ids),round(sum(A[i]['size_bytes'] for i in ids)/1e6),'MB, 없는 것',len(ma),round(sum(A[i]['size_bytes'] for i in ma)/1e6,1)); print('아티팩트 파일',len(F),round(sum(q.get('size') or 0 for q in F)/1e6),'없는 것',len(mf),round(sum(q['size'] for q in mf)/1e6,1),[q['path'] for q in mf][:60])
import collections; print(collections.Counter(q['path'].split('/')[0] for q in F)); print('sha 없는 파일',[q['path'] for q in F if not q.get('sha256')][:5])
pickle.dump((A,F,ids,ma,mf,H),open('inv.pkl','wb')); print(sorted((A[i]['size_bytes'],i) for i in ma)[-6:])
