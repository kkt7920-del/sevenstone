import sys,json,glob,os,subprocess,numpy as np; sys.path.insert(0,'.'); from sndtag import tag
L=json.load(open('sk_list.json')); NM={f'{f}_{x[0]}':x[1] for f in(0,1) for x in L[f][1] if x}
def rd(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
import re
for p in sorted(glob.glob('snd1/*.mp3'),key=lambda p:[int(q) if q.isdigit() else q for q in re.split(r'(\d+)',p)]):
    k=os.path.basename(p)[:-4]; 
    if sys.argv[1:] and k not in sys.argv[1:]: continue
    x=rd(p); n=max(1,len(x)//1600); e=np.sqrt((x[:n*1600].reshape(n,1600)**2).mean(1)); print(k,NM.get(k,''),f'{len(x)/16000:.1f}s 큰곳@{e.argmax()/10:.1f} pk{np.abs(x).max():.2f} |',' · '.join(f'{a} {b}' for a,b in tag(x,5)))
