# 새벽 장면의 소리(내레이션·종·들판 소리)를 뺀 앞부분을 만들고 9~10초에서 원래 소리로 잇는다 → /tmp/cut.wav (옛 4.8초부터)
import subprocess
s=open('/home/claude/ch2v/mix_ch2.py').read()
def r(a,b):
    global s; assert s.count(a)==1,a; s=s.replace(a,b)
r("from scipy.signal","V.pop(0)\nfrom scipy.signal"); r("('/home/claude/ch1/vid/o1.mp4',0,5.1,6.1,0,-31),",""); r("for t in(1.0,3.3): add(fx,bell(392),t,.028)\n",""); r("{R}/open.wav","/tmp/cutfull.wav")
exec(s)
a=rd('/tmp/cutfull.wav'); b=rd('/home/claude/ch2v/open.wav'); m=min(len(a),len(b)); i,j=9*SR,10*SR; q=np.sqrt((a[i:j]**2).mean())/np.sqrt((b[i:j]**2).mean()); print('크기비',q,'상관',np.corrcoef(a[i:j,0],b[i:j,0])[0,1])
w=np.clip((np.arange(m)-i)/(j-i),0,1)[:,None].astype(np.float32); o=a[:m]*(1-w)/q**np.clip(w*3,0,1)+b[:m]*w; o=o[230400:14*SR]; o[:4800]*=np.linspace(0,1,4800)[:,None]
o.astype(np.float32).tofile('/tmp/cut.f32'); subprocess.run('ffmpeg -loglevel error -y -f f32le -ar 48000 -ac 2 -i /tmp/cut.f32 -c:a aac -b:a 192k /tmp/cut.m4a',shell=True,check=True)
print([round(float(20*np.log10(np.sqrt((o[k*SR:(k+1)*SR]**2).mean())+1e-9)),1) for k in range(9)], [round(float(20*np.log10(np.sqrt((b[int((4.8+k)*SR):int((5.8+k)*SR)]**2).mean())+1e-9)),1) for k in range(9)])
