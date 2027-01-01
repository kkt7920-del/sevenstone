import pickle,re,json,os
A,F,ids,ma,mf,H=pickle.load(open('inv.pkl','rb')); t=open('index.html').read(); L=t.split('\n')[5]; BL=json.loads(re.search(r'var BL=(\{[^}]*\})',t)[1]); fz={q['path']:q['size'] for q in F}
m=re.search(r'\)\("([^"]{100,})"\)',L); G={}
for x in m[1].split(';'): a=x.split(':'); G.setdefault(int(a[0]),[]).append((a[1],a[2],a[3].split(',')))
def sz(i): return A[BL[str(i)]]['size_bytes']/1e6 if str(i) in BL and BL[str(i)] in A else fz.get('c/%03d.wasm'%i,0)/1e6
R=sorted(((sz(i),i) for i in G),reverse=True); print(round(sum(r[0] for r in R)))
for s,i in R[:45]: print(round(s,1),i,[(d,len(n),n[0],n[-1]) for d,e,n in G[i]][:2])
pickle.dump(G,open('G.pkl','wb'))
