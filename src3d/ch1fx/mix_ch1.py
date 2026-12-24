import sys; MODE=sys.argv[1]; sys.argv=['x',MODE]
exec(open('/home/claude/ch1/build_ch1.py').read().split("if __name__=='__main__':")[0])
SR=48000; n=int(TOTAL*SR)
def rd(f,s=None,e=None,af=None):
    a=['ffmpeg','-loglevel','error']+(['-ss',str(s),'-to',str(e)] if e else [])+['-i',f,'-vn']+(['-af',af] if af else [])+['-ac','2','-ar',str(SR),'-f','f32le','-']
    return np.frombuffer(subprocess.run(a,capture_output=True).stdout,np.float32).reshape(-1,2).copy()
rng=np.random.default_rng(1)
def IR(d,k): x=(rng.standard_normal((int(d*SR),2))*np.exp(-np.arange(int(d*SR))/SR*k)[:,None]).astype(np.float32); return x/np.sqrt((x**2).sum(0))
def rev(x,ir): L=1<<int(np.ceil(np.log2(len(x)+len(ir)))); return np.fft.irfft(np.fft.rfft(x,L,axis=0)*np.fft.rfft(ir,L,axis=0),axis=0)[:len(x)].astype(np.float32)
R1=IR(1.6,4.2); R2=IR(3.2,1.9)
def fade(x,a=.02,b=.03):
    i,j=int(a*SR),int(b*SR); x=x.copy(); x[:i]*=np.linspace(0,1,i)[:,None]; x[-j:]*=np.linspace(1,0,j)[:,None]; return x
def add(buf,x,t,g=1.):
    i=int(t*SR); x=x[:max(0,n-i)]; buf[i:i+len(x)]+=x*g
def env(p): t=np.arange(n)/SR; return np.interp(t,[a for a,_ in p],[b for _,b in p]).astype(np.float32)[:,None]
VT={k:np.zeros((n,2),np.float32) for k in('a','grey','wh','lord')}; VT['b']=VT['a']
pan=0
for k,a,b,t in V:
    x=fade(rd(f'{R}/vo/{k}.mp3',a,b)); q=x[np.abs(x[:,0])>.01]; x=x*min(2.2,(.12/np.sqrt((q**2).mean()))**.75)
    if k=='wh': pan^=1; m=x.mean(1); l,r=(1.,.34) if pan else (.34,1.); d=int(.013*SR); x=np.stack([m*l,np.concatenate([np.zeros(d,np.float32),m])[:len(m)]*r] if pan else [np.concatenate([np.zeros(d,np.float32),m])[:len(m)]*l,m*r],1)
    add(VT[k],x,t)
def lev(x,r): q=x[np.abs(x[:,0])>.01]; return x*(r/np.sqrt((q**2).mean())) if len(q) else x
voc=lev(VT['a'],.135); voc=voc+rev(voc,R1)*.10
if MODE=='open':
    g=lev(VT['grey'],.150); voc=voc+g+rev(g,R2)*.20; w=lev(VT['wh'],.120); voc=voc+w+rev(w,R2)*.55
else: l=lev(VT['lord'],.125); voc=voc+l+rev(l,R2)*.30
fx=np.zeros((n,2),np.float32)
def amb(f,a,L,out,t,db,rv=False,fa=.4,fb=.5):   # 영상에 들어 있던 장면 소리
    k=L/out; x=rd(f'{R}/vid/{f}.mp4',a,a+L,('areverse,' if rv else '')+f'atempo={max(.5,min(2,k)):.4f}'); 
    if len(x)<SR//2: return
    r=np.sqrt((x**2).mean()); x=np.tanh(x*(10**(db/20)/r)/.5)*.5; add(fx,fade(x,fa,min(fb,len(x)/SR/3)),t)
t4=np.arange(int(4*SR))/SR
def boom(f0,f1,d): p=2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-t4*5))/SR; y=np.tanh(np.sin(p)*np.exp(-t4/d)*1.6)*np.minimum(1,t4/.008); return np.stack([y,y],1).astype(np.float32)
def pad(fs,d,at,rl=2.2): t=np.arange(int(d*SR))/SR; y=sum(np.stack([np.sin(2*np.pi*f*t+i),np.sin(2*np.pi*f*1.003*t+i*2)],1)/(1+i*.6) for i,f in enumerate(fs)); return (y*(np.minimum(1,t/at)*np.minimum(1,(d-t)/rl))[:,None]/len(fs)).astype(np.float32)
def bell(f): y=sum(a*np.sin(2*np.pi*f*m*t4)*np.exp(-t4*d) for m,a,d in((.5,.5,.8),(1,1,1.1),(1.19,.5,1.6),(1.5,.35,2),(2,.45,2.4),(2.74,.25,3.4)))*np.minimum(1,t4/.003); return np.stack([y,y],1).astype(np.float32)
def whoosh(d): m=int(d*SR); x=rng.standard_normal((m,2)).astype(np.float32); x=np.cumsum(x,0); x-=np.stack([np.convolve(x[:,c],np.ones(400)/400,'same') for c in(0,1)],1); x/=np.abs(x).max(); return x*((np.arange(m)/m)**3)[:,None].astype(np.float32)
town=rd('/home/claude/intro/bgm_town.mp3'); keep=rd('/home/claude/intro/bgm_keep.mp3')
def music(x,t0,off,e): b=np.zeros((n,2),np.float32); i=int(t0*SR); y=x[int(off*SR):][:n-i]; b[i:i+len(y)]=y; return b*env(e)
if MODE=='open':
    mus=music(town,0,0,[(0,0),(1.5,.40),(11.2,.42),(12.6,0),(85.8,0)])+music(keep,12,20,[(12,0),(14,.28),(30,.27),(35.4,.26),(36.3,0),(44.5,0),(47,.16),(57,.20),(66,.20),(73.2,.20),(73.6,0),(76,0),(80,.12),(85.5,.14),(86.4,.10),(89,.30),(92.5,.34),(94.9,0),(TOTAL,0)])
    for a in(('o1',0,5.1,6.2,0,-31),('o2',0,6.45,7.0,5.6,-31),('o3',3.75,3.15,4.8,12.0,-33),('o3',.9,2.65,3.9,16.4,-31),('o3',7.1,3.0,4.2,19.9,-28),('fire',0,4.0,3.9,23.6,-30),('march',.3,3.9,4.1,27.0,-31),('o6',0,8,8.4,36.4,-31),('o7',0,8,9.0,44.4,-31),('o8',0,5.1,4.6,53.0,-34),('o9',0,9.4,10.7,57.2,-30),('orna',0,5.1,9.0,86.0,-34)): amb(*a)
    amb('fire',0,4.6,3.2,30.6,-28,True); amb('o3',.9,2.65,1.45,33.4,-29,True,.1,.1); amb('o2',0,5.2,2.6,34.4,-31,True,.1,.1); amb('pend',0,5.1,6.0,67.4,-34,False,.4,.1)
    for t in(1.0,3.4): add(fx,bell(392),t,.030)
    add(fx,whoosh(1.9),34.6,.20); add(fx,boom(74,33,1.0),36.45,.30); add(fx,boom(82,34,1.1),12.05,.22); add(fx,boom(70,32,1.2),23.0,.22)
    add(fx,pad([36.7,55,58.3],9.5,3),45.0,.13); add(fx,pad([41.2,61.7,87.3],17,5,.08),56.8,.17)
    b=52.9; k=0
    while b<73.2:   # 심장 소리: 갈수록 빨라지다 움켜쥐는 순간 멎는다
        g=.10+.13*min(1,(b-52.9)/16); add(fx,boom(62,44,.10),b,g); add(fx,boom(56,40,.09),b+.24,g*.7); b+=1.10-.42*min(1,(b-52.9)/19)
    add(fx,boom(90,30,1.6),73.55,.0); add(fx,pad([34.6,51.9,55.0],11.0,2.5),75.3,.17)
    for i in range(9): add(fx,boom(60,42,.10),75.8+i*1.18,.12)
    mute=env([(0,1),(73.45,1),(73.55,.0),(75.0,.0),(75.4,1),(TOTAL,1)])
    ms=mute*env([(0,1),(64.6,1),(65.2,.68),(73.4,.68),(75.4,1),(TOTAL,1)])
else:
    mus=music(keep,0,30,[(0,0),(4,.16),(7,.30),(20,.36),(26,.30),(28,.13),(34.5,.12),(36.2,0),(TOTAL,0)])+music(town,36.5,0,[(36.5,0),(40,.12),(43.5,.34),(48,.44),(TOTAL-1.8,.30),(TOTAL,0)])
    g=rd('/home/claude/gemfx/out/gem.wav')[::-1]; idx=np.arange(int(len(g)*1.2))/1.2; g=np.stack([np.interp(idx,np.arange(len(g)),g[:,c]) for c in(0,1)],1).astype(np.float32); add(fx,fade(g,.1,.3),0,.40)
    for a in(('forest',.2,4.9,4.6,5.7,-27),('march',.9,3.8,3.8,9.9,-31),('t3',0,7.2,8.0,13.3,-29),('dead',.2,4.9,5.6,20.9,-28)): amb(*a)
    add(fx,boom(82,34,1.1),20.95,.20); add(fx,pad([36.7,55,58.3],10,3),26.2,.13); add(fx,boom(60,30,1.4),34.2,.20)
    add(fx,pad([293.7,440,587.3,880],9,3),41.0,.060)
    for i,f in enumerate((587.3,880,1174.7)): y=(np.sin(2*np.pi*f*t4)+.35*np.sin(2*np.pi*f*2.76*t4)*np.exp(-t4*5))*np.exp(-t4*2.1)*np.minimum(1,t4/.004); add(fx,np.stack([y,y],1).astype(np.float32),4.6+i*.18,.05)
    ms=1.
y=(mus+fx+rev(fx,R1)*.22)*ms+voc; pk=np.abs(y).max(); y=np.tanh(y*1.05)/1.05 if pk>.9 else y; y*=min(1,.87/np.abs(y).max())
y.astype(np.float32).tofile(f'{R}/mix.f32'); subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i',f'{R}/mix.f32','-c:a','pcm_s16le',f'{R}/{MODE}.wav'],check=True); os.remove(f'{R}/mix.f32')
g=lambda x,a,b:20*np.log10(np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())+1e-9); o=(mus+fx)*ms
print('peak',pk)
for k,a,b,T in V: print(f'{k:5}{T:6.1f} voice {g(voc,T,T+b-a):6.1f} other {g(o,T,T+b-a):6.1f}')
