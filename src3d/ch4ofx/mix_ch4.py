import sys; sys.argv=['x','none']; OFF=0.0
exec(open('/home/claude/ch4v/build_ch4.py').read().split("if __name__=='__main__':")[0])
from scipy.signal import butter,sosfiltfilt
src=open('/home/claude/ch1/mix3_ch1.py').read(); SR=48000; n=int(TOTAL*SR)
exec(src[src.index('def rd('):src.index('VT={k')]); exec(src[src.index('def lev('):src.index('voc=lev')])
VT=np.zeros((n,2),np.float32)
for k,a,b,t in V:
    x=fade(rd(f'{R}/vo/{k}.mp3',a,b)); q=x[np.abs(x[:,0])>.01]; add(VT,x*min(2.2,(.12/np.sqrt((q**2).mean()))**.75),t)
voc=lev(VT,.135); voc=voc+rev(voc,R1)*.10
fx=np.zeros((n,2),np.float32)
def amb(f,a,L,out,t,db,fa=.4,fb=.5):
    x=rd(f'{R}/vid/{f}.mp4',a,a+L,f'atempo={max(.5,min(2,L/out)):.4f}'); r=np.sqrt((x**2).mean()); x=np.tanh(x*(10**(db/20)/r)/.5)*.5; add(fx,fade(x,fa,min(fb,len(x)/SR/3)),t)
i=src.index('t4=np.arange'); exec(src[i:src.index("town=rd(")])
for a in(('1h',1.75,2.75,3.1,0,-29),('1',2.64,2.2,2.7,3.0,-28),('1s',1.0,2.8,3.0,5.6,-30),('2n',0,7.4,8.8,8.0,-31),('3',0,7.95,8.6,16.3,-34),('4',0,7.95,8.5,24.4,-32),('5',0,7.9,9.1,32.3,-31),('6n',0,7.2,7.8,40.9,-29),('7n',0,7.9,7.95,48.2,-26),('8n',0,9.35,9.4,55.6,-28),('9n',0,9.3,11.0,64.5,-31)): amb(*a)
add(fx,boom(58,30,1.8),55.75,.24); add(fx,bell(196),70.1,.075); add(fx,boom(66,30,1.9),70.0,.24)
M=rd(f'{R}/vo/mus.mp3'); q=M[int(OFF*SR):int(OFF*SR)+n]; q=np.pad(q,((0,n-len(q)),(0,0)))
q=sosfiltfilt(butter(2,45,'hp',fs=SR,output='sos'),q,axis=0); q=q-sosfiltfilt(butter(1,170,'lp',fs=SR,output='sos'),q,axis=0)*.30; q=q/np.sqrt((q**2).mean())*.098
mus=q.astype(np.float32)*env([(0,0),(1.4,.9),(16,.95),(30,.8),(33,.6),(41,.6),(48,.7),(55,.85),(56.2,1.2),(63.8,1.15),(65.5,.75),(69.5,.9),(70.5,1.1),(TOTAL-1.8,1),(TOTAL-.05,0)])
h=SR//10; k=n//h; v=np.sqrt((voc[:k*h].reshape(k,h,2)**2).mean((1,2))); d=(v>.02).astype(float); w=np.hanning(13); w/=w.sum(); d=np.convolve(np.pad(np.convolve(np.pad(d,2),np.ones(5),'valid')>0,6,'edge').astype(float),w,'valid'); D=np.interp(np.arange(n)/SR,(np.arange(k)+.5)*h/SR,10**(-7*d/20))[:,None].astype(np.float32)
o=(mus*D+(fx+rev(fx,R1)*.2)*np.sqrt(D))*env([(0,0),(.5,1),(TOTAL-1.4,1),(TOTAL-.05,0)]); y=o+voc; pk=np.abs(y).max(); y=np.tanh(y*1.05)/1.05 if pk>.9 else y; y*=min(1,.87/np.abs(y).max())
y.astype(np.float32).tofile('/tmp/mix.f32'); subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','/tmp/mix.f32','-c:a','pcm_s16le',f'{R}/open.wav'],check=True); os.remove('/tmp/mix.f32')
g=lambda x,a,b:20*np.log10(np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())+1e-9); hp=butter(3,250,'hp',fs=SR,output='sos'); vh,oh=[sosfiltfilt(hp,x,axis=0) for x in (voc,o)]
print('peak',round(float(pk),2))
for k,a,b,T in V: print(f'{T:5.1f} 말 {g(voc,T,T+b-a):6.1f} 나머지 {g(o,T,T+b-a):6.1f} | 250Hz↑ {g(vh,T,T+b-a):6.1f} {g(oh,T,T+b-a):6.1f}')
print(' '.join(f'{t}:{g(y,t,t+2):.0f}' for t in range(0,75,2)))
