# 녹음 소리 목록의 길이·크기·밝기·여운 분석 → /tmp/cc0/ana.json
import os,subprocess,json,numpy as np
from concurrent.futures import ThreadPoolExecutor
R='/tmp/cc0/a'; L=[os.path.join(d,f) for d,_,fs in os.walk(R) for f in fs if f.lower().endswith(('.ogg','.wav','.mp3','.flac')) and not f.startswith('._') and '.git' not in d]
def one(p):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','32000','-t','20','-f','f32le','-'],capture_output=True).stdout,np.float32)
    if len(x)<400: return p[len(R)+1:],None
    n=len(x)//320; e=np.sqrt((x[:n*320].reshape(n,320)**2).mean(1)+1e-12); pk=e.argmax(); S=np.abs(np.fft.rfft(x))**2; f=np.fft.rfftfreq(len(x),1/32000); c=(S*f).sum()/S.sum(); b=lambda a,z:float(S[(f>=a)&(f<z)].sum()/S.sum())
    dc=np.where(e[pk:]<e[pk]*.1)[0]; flat=float(np.exp(np.log(S+1e-12).mean())/S.mean())
    return p[len(R)+1:],dict(d=round(len(x)/32000,2),pk=round(pk*.01,2),dec=round((dc[0] if len(dc) else n-pk)*.01,2),c=int(c),lo=round(b(0,200),2),mid=round(b(200,2000),2),hi=round(b(2000,16000),2),db=round(float(20*np.log10(np.abs(x).max()+1e-9)),1))
with ThreadPoolExecutor(8) as T: A=dict(T.map(one,L))
json.dump(A,default=float,fp=open('/tmp/cc0/ana.json','w'),ensure_ascii=False); print(len(A))
