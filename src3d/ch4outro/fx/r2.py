exec(open('/tmp/spk/e.py').read())
ref=np.mean([emb(pcm(S[k][0]))[0] for k in S if k.startswith('3장')],0); ref/=np.linalg.norm(ref)
ref1=np.mean([emb(pcm(S[k][0]))[1] for k in S if k.startswith('3장')],0); ref1/=np.linalg.norm(ref1)
jo=emb(pcm(V+'cs_jo1.mp3'))
print('cs_jo1',f0(pcm(V+'cs_jo1.mp3')),'jo1~cs',emb(pcm('/home/claude/ch4o/vo/jo1.mp3'))[0]@jo[0],emb(pcm('/home/claude/ch4o/vo/jo11.mp3'))[0]@jo[0])
R=[]
for f in glob.glob(V+'*.mp3'):
    if 'bgm' in f or 'pack' in f: continue
    x=pcm(f)
    if len(x)<16000: continue
    v=emb(x[:16000*20]); R.append((float(v[0]@ref),float(v[1]@ref1),os.path.basename(f),dict(Q).get(os.path.basename(f)[3:-4],'')[:60]))
R.sort(reverse=True)
for r in R[:16]: print([round(z,2) if isinstance(z,float) else z for z in r])
# 견본(35.9초) 안에서 목소리가 고른지
x=pcm('/home/claude/evenstone/src3d/ch4outro/voice/s_abel.mp3')
for a in range(0,36,4):
    y=x[a*16000:(a+4)*16000]
    if len(y)>20000: print('견본',a,round(float(emb(y)[0]@ref),2),f0(y))
