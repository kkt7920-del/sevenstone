exec(open('/tmp/spk/e.py').read())
R=[emb(pcm(S[k][0])) for k in S if k.startswith('3장')]; ref=[np.mean([r[q] for r in R],0) for q in (0,1)]; ref=[r/np.linalg.norm(r) for r in ref]; E=[]
for n in ['n3','n8a','n8b','n11','n12']:
    x=pcm(f'/home/claude/ch4o/vo/{n}.mp3'); v=emb(x); E.append(v[0]); print(n,round(len(x)/16000,2),f0(x),[round(float(v[q]@ref[q]),2) for q in (0,1)])
print((np.array(E)@np.array(E).T).round(2))
