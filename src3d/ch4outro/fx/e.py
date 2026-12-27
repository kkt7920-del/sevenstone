import json,re,subprocess,numpy as np,glob,sys,os
import sherpa_onnx as so
s=open('/home/claude/deploy3/index.html').read()
src=open('/home/claude/gun/game/c5_body.js').read(); i=src.index('const Q5V = ['); Q=json.JSONDecoder().raw_decode(src[i+12:])[0]
c3=open('/home/claude/gun/game/c3_body.js').read()+open('/home/claude/gun/game/c4_body.js').read()
S={}
V='/home/claude/gun/game/srv/vo/'
st=set()
for m in re.finditer(r"npc: 'abel'",c3): st.add(m.start())
strip=lambda t: re.sub(r'<[^>]+>','',t)
seg=[strip(c3[a:a+2600]) for a in st]
i=c3.find("'아벨', 62.4"); seg.append(strip(c3[i:i+900]))
seg2=[]
for x in seg: seg2.append(re.split(r"\{ t: '",x)[0])
for k,t in Q:
    if any(t[:25] in x for x in seg2) and os.path.exists(V+'q5_'+k+'.mp3'): S['3장 '+k]=(V+'q5_'+k+'.mp3',t)
S['4장 끝 aadb12d9']=(V+'q5_aadb12d9.mp3',dict(Q).get('aadb12d9','?'))
for n in ['ab3','ab8','ab11','ab12']: S['영상 '+n]=('/home/claude/ch4o/vo/'+n+'.mp3','')
S['견본 s_abel']=('/home/claude/evenstone/src3d/ch4outro/voice/s_abel.mp3','')
for n in ['jo1','jo11','bel','cr4']: S['(비교) '+n]=('/home/claude/ch4o/vo/'+n+'.mp3','')
def pcm(f,a=0,d=None):
    c=['ffmpeg','-v','error','-ss',str(a)]+(['-t',str(d)] if d else [])+['-i',f,'-ac','1','-ar','16000','-f','f32le','-']
    return np.frombuffer(subprocess.run(c,capture_output=True).stdout,np.float32)
ex=[so.SpeakerEmbeddingExtractor(so.SpeakerEmbeddingExtractorConfig(model=m,num_threads=2)) for m in sorted(glob.glob('/tmp/spk/*.onnx'))]
def emb(x):
    o=[]
    for e in ex:
        t=e.create_stream(); t.accept_waveform(16000,x); t.input_finished(); v=np.array(e.compute(t)); o.append(v/np.linalg.norm(v))
    return o
def f0(x):
    P=[]
    for i in range(0,len(x)-1024,256):
        w=x[i:i+1024]*np.hanning(1024)
        if np.sqrt((w**2).mean())<.012: continue
        r=np.fft.irfft(np.abs(np.fft.rfft(w,4096))**2)[:400]; r=r/r[0]; j=40+np.argmax(r[40:250]); 
        if r[j]>.45: P.append(16000/j)
    return np.percentile(P,[25,50,75]).round() if P else None
