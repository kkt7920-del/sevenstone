exec(open('/tmp/spk/e.py').read())
N=list(S); E=[]
for n in N:
    x=pcm(S[n][0]); E.append(emb(x)); print(f'{n:22s} {len(x)/16000:5.1f}초 음높이 {f0(x)}', S[n][1][:50])
for q in range(2):
    M=np.array([e[q] for e in E]); C=(M@M.T*100).round().astype(int); print('모델',q)
    for n,r in zip(N,C): print(f'{n:20s}',' '.join(f'{v:4d}' for v in r))
