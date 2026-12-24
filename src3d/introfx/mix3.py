import numpy as np,subprocess,sys
sys.argv=['x']; from build3 import N,TOTAL
SR=48000; n=int(TOTAL*SR)
def rd(f,s=None,e=None):
    a=['ffmpeg','-loglevel','error']+(['-ss',str(s),'-to',str(e)] if e else [])+['-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-']
    return np.frombuffer(subprocess.run(a,capture_output=True).stdout,np.float32).reshape(-1,2).copy()
nar=np.zeros((n,2),np.float32); mk=np.zeros(n,np.float32)
for k,a,b,t in N:
    x=rd(f'/home/claude/intro/n3/n{k}.mp3',a,b); f=int(.02*SR); w=np.ones(len(x),np.float32); w[:f]=np.linspace(0,1,f); w[-f:]=np.linspace(1,0,f); x*=w[:,None]; i=int(t*SR); x=x[:n-i]; nar[i:i+len(x)]+=x; mk[i:i+len(x)]=np.maximum(mk[i:i+len(x)],1)
rms=np.sqrt((nar[np.abs(nar[:,0])>.01]**2).mean()); nar*=.135/rms
# 천천히 울리는 잔향 조금
rng=np.random.default_rng(1); ir=(rng.standard_normal((int(1.6*SR),2))*np.exp(-np.arange(int(1.6*SR))/SR*4.2)[:,None]).astype(np.float32); ir/=np.sqrt((ir**2).sum(0)); L=1<<int(np.ceil(np.log2(n+len(ir))))
rev=lambda x:np.fft.irfft(np.fft.rfft(x,L,axis=0)*np.fft.rfft(ir,L,axis=0),axis=0)[:n].astype(np.float32)
nar=nar+rev(nar)*.10
SHX=[0,34.9,44,50.2,56,112.6]; SHY=[0,34.4,50.7,56.9,66.9,123.5]; sh=lambda t:float(np.interp(t,SHX,SHY))
def env(p): t=np.arange(n)/SR; p=[(sh(a),b) for a,b in p]; return np.interp(t,[a for a,_ in p],[b for _,b in p]).astype(np.float32)[:,None]
bg=rd('/home/claude/intro/bgm_keep.mp3'); st=int(2.0*SR); m=np.zeros((n,2),np.float32); c=bg[:n-st]; m[st:st+len(c)]=c
m*=env([(0,0),(2,0),(6,.30),(12.5,.36),(14.5,.75),(21,.80),(24,.40),(43,.34),(50,.26),(55,.30),(68,.36),(74,.30),(80,.10),(84,.08),(87,.26),(91,.34),(97.5,.38),(99,.09),(102.6,.09),(105,.34),(106.4,.22),(109.2,.24),(110,.46),(110.2,.36),(111.0,.0)])
fx=np.zeros((n,2),np.float32)
def put(x,t,g):
    i=int(t*SR); x=x[:n-i]; fx[i:i+len(x)]+=x*g
put(rd('/home/claude/gemfx/out/cosmos.wav'),1.0,.46); k=1.0
gm=rd('/home/claude/gemfx/out/gem.wav'); idx=np.arange(int(len(gm)*k))/k; gm=np.stack([np.interp(idx,np.arange(len(gm)),gm[:,c]) for c in(0,1)],1).astype(np.float32); put(gm,56.9,.55)
t=np.arange(int(4*SR))/SR
def boom(f0,f1,d): p=2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-t*5))/SR; y=np.tanh(np.sin(p)*np.exp(-t/d)*1.6)*np.minimum(1,t/.008); return np.stack([y,y],1).astype(np.float32)
for T,g in((56.1,.17),(58.7,.12),(60.85,.12),(68.5,.24),(86.3,.13),(106.0,.20)): put(boom(82,34,1.1),sh(T),g)
def pad(fs,d,at): t=np.arange(int(d*SR))/SR; y=sum(np.stack([np.sin(2*np.pi*f*t+i),np.sin(2*np.pi*f*1.003*t+i*2)],1)/(1+i*.6) for i,f in enumerate(fs)); return (y*(np.minimum(1,t/at)*np.minimum(1,(d-t)/2.2))[:,None]/len(fs)).astype(np.float32)
put(pad([41.2,55.,61.7],9.5,4),84.4,.20)                      # 어둠
put(pad([293.7,440,587.3,880,1174.7],6.5,2.6),92.9,.085)       # 한 점의 빛
for i,f in enumerate([523.3,587.3,659.3,784,880,1046.5,1174.7]):   # 일곱 보석이 차례로
    d=np.exp(-t*2.1)*np.minimum(1,t/.004); y=(np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*5))*d; p=.5+.35*np.sin(i*2*np.pi/7); put(np.stack([y*(1-p),y*p],1).astype(np.float32),114.35+i*.26,.075)
put(pad([146.8,220,293.7,440],5.5,.8),117.85,.05)
fx=fx+rev(fx)*.30
y=m+nar+fx; pk=np.abs(y).max(); y=np.tanh(y*1.05)/1.05 if pk>.9 else y; y*=min(1,.87/np.abs(y).max())
y.astype(np.float32).tofile('/home/claude/intro/v3/mix.f32')
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','v3/mix.f32','-c:a','pcm_s16le','v3/mix.wav'],check=True)
print('peak',pk); g=lambda x,a,b:20*np.log10(np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())+1e-9)
for k,a,b,T in N: e=T+(b-a); print(f'{T:6.1f}-{e:6.1f} voice {g(nar,T,e):6.1f}  other {g(m+fx,T,e):6.1f}')
