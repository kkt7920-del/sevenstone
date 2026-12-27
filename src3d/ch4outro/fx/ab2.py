# 아벨 새 목소리(게임과 같은 기본 목소리 Determined man)에 쉼 넣기. 목소리는 건드리지 않는다.
import numpy as np,subprocess
R='/home/claude/ch4o/vo/'; SR=44100
def rd(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',R+'ab2/'+f+'.mp3','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2)
def mk(o,f,a,b,gaps,tail=.0):
    x=rd(f); out=[]; p=a
    for t,g in gaps:
        s=x[int(p*SR):int(t*SR)].copy(); k=int(.02*SR); s[-k:]*=np.linspace(1,0,k)[:,None]; out+=[s,np.zeros((int(g*SR),2),np.float32)]; p=t
    s=x[int(p*SR):int(b*SR)].copy(); k=int(.04*SR); s[-k:]*=np.linspace(1,0,k)[:,None]; out.append(s); y=np.concatenate(out)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-c:a','libmp3lame','-b:a','256k',R+o+'.mp3'],input=y.tobytes(),check=True); print(o,round(len(y)/SR,2))
mk('n3','1a',.1,2.5,[(1.0,.15)])
mk('n8a','2a',.15,2.45,[(.9,.45)])
mk('n8b','3a',.1,1.8,[(.8,.35)])
mk('n12','5e',.0,2.25,[(.98,.3)])
mk('n11','4a',.1,3.1,[(.95,.85)])
mk('n8c','2b',.1,2.2,[(.95,.25)])
