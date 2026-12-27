exec(open('/tmp/spk/e.py').read())
R=[emb(pcm(S[k][0])) for k in S if k.startswith('3장')]; ref=[np.mean([r[q] for r in R],0) for q in (0,1)]; ref=[r/np.linalg.norm(r) for r in ref]
for n,f,a,d in [('내가 아니오','ab3',0,None),('엘이여','ab8',0,2.7),('그저 사람','ab8',3.05,None),('맞소','ab11',0,None),('엘의 능력으로','ab12',0,None)]:
    x=pcm('/home/claude/ch4o/vo/'+f+'.mp3',a,d); v=emb(x); print(n,round(len(x)/16000,2),f0(x),[round(float(v[q]@ref[q]),2) for q in (0,1)])
# 짧은 토막 기준값: 게임 음성을 3초로 잘랐을 때
z=[]
for k in S:
    if not k.startswith('3장'): continue
    x=pcm(S[k][0])
    for a in range(0,len(x)-48000,64000): z.append(float(emb(x[a:a+48000])[0]@ref[0]))
print('게임 음성 3초 토막',np.percentile(z,[5,25,50]).round(2),len(z))
