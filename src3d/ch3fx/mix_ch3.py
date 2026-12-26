import sys; sys.argv=['x','none']
exec(open('/home/claude/ch3v/build_ch3.py').read().split("if __name__=='__main__':")[0])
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
for a in(('1',0,7.95,8.9,0,-31),('2',0,7.95,8.9,8.3,-28),('3',0,8.95,9.5,16.6,-27),('4',0,7.95,7.6,26.2,-27),('5',0,8.95,9.2,33.4,-29),('6',0,6.3,7.7,42.1,-24),('7',0,7.95,9.4,49.5,-31),('8',0,9.95,11.3,58.4,-30)): amb(*a)
add(fx,boom(60,30,1.4),25.5,.20); add(fx,boom(80,34,.5),26.75,.12); add(fx,boom(70,30,1.7),42.05,.10)
b=44.9
while b<49.2: add(fx,boom(66,42,.12),b,.20); add(fx,boom(60,40,.10),b+.22,.13); b+=.82
add(fx,bell(196),65.1,.075); add(fx,boom(66,30,1.9),65.0,.24)
M=rd(f'{R}/vo/mus.mp3'); q=M[int(2.4*SR):int(2.4*SR)+n]; q=np.pad(q,((0,n-len(q)),(0,0)))
q=sosfiltfilt(butter(2,45,'hp',fs=SR,output='sos'),q,axis=0); q=q-sosfiltfilt(butter(1,170,'lp',fs=SR,output='sos'),q,axis=0)*.30; q=q/np.sqrt((q**2).mean())*.098
mus=q.astype(np.float32)*env([(0,0),(1.4,.9),(16.5,.95),(18,.55),(25.2,.5),(25.8,.05),(26.8,.35),(29,.9),(42,1.1),(42.5,.45),(44.6,.7),(46,1.2),(49.3,1.2),(50.4,.55),(58,.8),(61,1),(65.2,1.15),(TOTAL-1.6,1),(TOTAL-.05,0)])
h=SR//10; k=n//h; v=np.sqrt((voc[:k*h].reshape(k,h,2)**2).mean((1,2))); d=(v>.02).astype(float); w=np.hanning(13); w/=w.sum(); d=np.convolve(np.pad(np.convolve(np.pad(d,2),np.ones(5),'valid')>0,6,'edge').astype(float),w,'valid'); D=np.interp(np.arange(n)/SR,(np.arange(k)+.5)*h/SR,10**(-7*d/20))[:,None].astype(np.float32)
o=(mus*D+(fx+rev(fx,R1)*.2)*np.sqrt(D))*env([(0,0),(.5,1),(TOTAL-1.4,1),(TOTAL-.05,0)]); y=o+voc; pk=np.abs(y).max(); y=np.tanh(y*1.05)/1.05 if pk>.9 else y; y*=min(1,.87/np.abs(y).max())
y.astype(np.float32).tofile('/tmp/mix.f32'); subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','/tmp/mix.f32','-c:a','pcm_s16le',f'{R}/open.wav'],check=True); os.remove('/tmp/mix.f32')
g=lambda x,a,b:20*np.log10(np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())+1e-9); hp=butter(3,250,'hp',fs=SR,output='sos'); vh,oh=[sosfiltfilt(hp,x,axis=0) for x in (voc,o)]
print('peak',round(float(pk),2))
for k,a,b,T in V: print(f'{T:5.1f} 말 {g(voc,T,T+b-a):6.1f} 나머지 {g(o,T,T+b-a):6.1f} | 250Hz↑ {g(vh,T,T+b-a):6.1f} {g(oh,T,T+b-a):6.1f}')
print(' '.join(f'{t}:{g(y,t,t+2):.0f}' for t in range(0,69,2)))
