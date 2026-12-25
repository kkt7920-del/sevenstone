import sys; sys.argv=['x','none']
exec(open('/home/claude/ch2v/build_ch2.py').read().split("if __name__=='__main__':")[0].replace("A[0]=='still'","False"))
from scipy.signal import butter,sosfiltfilt
src=open('/home/claude/ch1/mix3_ch1.py').read(); SR=48000; n=int(TOTAL*SR)
exec(src[src.index('def rd('):src.index('VT={k')])   # 소리 읽기·울림·섞기 도구는 1장 것을 그대로 쓴다
exec(src[src.index('def lev('):src.index('voc=lev')])
VT={k:np.zeros((n,2),np.float32) for k in('a','wh2')}
for i,(k,a,b,t) in enumerate(V):
    x=fade(rd(f'{R}/vo/{k}.mp3',a,b)); q=x[np.abs(x[:,0])>.01]; x=x*min(2.2,(.12/np.sqrt((q**2).mean()))**.75)
    if k=='wh2':
        m=x.mean(1); d=int(.013*SR); D=np.concatenate([np.zeros(d,np.float32),m])[:len(m)]; x=np.stack([m,D*.4] if i%2 else [D*.4,m],1)*(.62 if t<46 else .74)
    add(VT[k],x,t)
voc=lev(VT['a'],.135); voc=voc+rev(voc,R1)*.10; w=lev(VT['wh2'],.090); voc=voc+w+rev(w,R2)*.6
fx=np.zeros((n,2),np.float32)
def amb(f,a,L,out,t,db,fa=.4,fb=.5):
    x=rd(f if '/' in f else f'{R}/vid/{f}.mp4',a,a+L,f'atempo={max(.5,min(2,L/out)):.4f}'); r=np.sqrt((x**2).mean()); x=np.tanh(x*(10**(db/20)/r)/.5)*.5; add(fx,fade(x,fa,min(fb,len(x)/SR/3)),t)
i=src.index('t4=np.arange'); exec(src[i:src.index("town=rd(")])
for a in(('/home/claude/ch1/vid/o1.mp4',0,5.1,6.1,0,-31),('2',0,6.5,7.0,5.4,-31),('3',0,7.95,8.7,11.7,-31),('4',0,6.5,6.8,19.8,-29),('5',.05,6.45,6.6,26.3,-31),('6',0,5.78,7.2,32.4,-31),('7',0,12.2,13.0,39.0,-34),('8',0,7.95,8.3,51.6,-29),('9',0,7.95,10.8,59.8,-29)): amb(*a)
for t in(1.0,3.3): add(fx,bell(392),t,.028)
add(fx,whoosh(1.3),11.2,.20)
# 땅속의 심장 소리: 42.9초부터 뛰다가 북소리로 이어진다
b=42.9
while b<51.4:
    u=(b-42.9)/8.5; g=.10+.18*u; add(fx,boom(66,44,.12),b,g); add(fx,boom(60,40,.10),b+.26,g*.65); add(fx,boom(150,95,.05),b,g*.30); b+=1.16-.22*u
add(fx,pad([55,58.3,82.4],9.5,3.0,1.0),42.4,.10)
def drum(g,p=1.): m=int(1.2*SR); t=np.arange(m)/SR; y=np.tanh(np.sin(2*np.pi*np.cumsum(62*p+58*p*np.exp(-t*26))/SR)*np.exp(-t*4.6)*1.8)+.35*np.sin(2*np.pi*np.cumsum(170*p+60*np.exp(-t*30))/SR)*np.exp(-t*13); z=rng.standard_normal((m,2))*np.exp(-t*60)[:,None]*.35; return (np.stack([y,y],1)+z).astype(np.float32)*g
b=51.6; k=0
while b<59.7: add(fx,drum([.21,.09,.14,.09][k%4],[1,1.25,1,1.25][k%4]),b); b+=.47; k+=1
add(fx,boom(80,32,1.3),51.6,.24); add(fx,boom(70,30,1.7),59.75,.26); add(fx,bell(196),65.3,.075); add(fx,boom(66,30,1.9),65.2,.26)
def env(p): t=np.arange(n)/SR; return np.interp(t,[a for a,_ in p],[b for _,b in p]).astype(np.float32)[:,None]
M=rd(f'{R}/vo/mus.mp3')
def cue(off,L,t0,lv,pts,ref=None):
    x=np.zeros((n,2),np.float32); i0=int(t0*SR); q=M[int(off*SR):int((off+L)*SR)][:n-i0]
    q=sosfiltfilt(butter(2,45,'hp',fs=SR,output='sos'),q,axis=0); low=sosfiltfilt(butter(1,170,'lp',fs=SR,output='sos'),q,axis=0); q=q-low*.35
    r=q[:int(ref*SR)] if ref else q; x[i0:i0+len(q)]=q/np.sqrt((r**2).mean())*lv; return x*env(pts)
mus=cue(4.6,21.4,5.0,.105,[(0,0),(5.0,0),(6.2,1),(24,1.1),(26.3,0),(TOTAL,0)])+cue(26.6,17,26.2,.105,[(0,0),(26.2,0),(27.2,1),(38,1),(40.5,.7),(42.6,0),(TOTAL,0)]) \
   +cue(45,11,51.6,.10,[(0,0),(51.6,0),(52.3,.8),(59.0,1.2),(59.7,1.2),(61.9,0),(TOTAL,0)],9.2)+cue(58.2,8.6,59.1,.095,[(0,0),(59.1,0),(60.9,1),(64.9,1.05),(65.3,.8),(66.6,0),(TOTAL,0)])+cue(69.9,7,65.15,.085,[(0,0),(65.14,0),(65.2,1),(69,1),(TOTAL-.1,0),(TOTAL,0)])
h=SR//10; k=n//h; v=np.sqrt((voc[:k*h].reshape(k,h,2)**2).mean((1,2))); d=(v>.02).astype(float); w=np.hanning(13); w/=w.sum(); d=np.convolve(np.pad(np.convolve(np.pad(d,2),np.ones(5),'valid')>0,6,'edge').astype(float),w,'valid'); D=np.interp(np.arange(n)/SR,(np.arange(k)+.5)*h/SR,10**(-7*d/20))[:,None].astype(np.float32)
o=(mus*D+(fx+rev(fx,R1)*.2)*np.sqrt(D))*env([(0,1),(TOTAL-1.4,1),(TOTAL-.05,0)]); y=o+voc; pk=np.abs(y).max(); y=np.tanh(y*1.05)/1.05 if pk>.9 else y; y*=min(1,.87/np.abs(y).max())
y.astype(np.float32).tofile('/tmp/mix.f32'); subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','/tmp/mix.f32','-c:a','pcm_s16le',f'{R}/open.wav'],check=True); os.remove('/tmp/mix.f32')
g=lambda x,a,b:20*np.log10(np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())+1e-9); hp=butter(3,250,'hp',fs=SR,output='sos'); HP=lambda x:sosfiltfilt(hp,x,axis=0)
print('peak',pk,[round(i*.5,1) for i in range(int(TOTAL*2)) if np.abs((o+voc)[int(i*.5*SR):int((i*.5+.5)*SR)]).max()>.9]);print('peak',pk); vh,oh=HP(voc),HP(o)
for k,a,b,T in V: print(f'{k:3}{T:5.1f} 말 {g(voc,T,T+b-a):6.1f} 나머지 {g(o,T,T+b-a):6.1f} | 250Hz↑ 말 {g(vh,T,T+b-a):6.1f} 나머지 {g(oh,T,T+b-a):6.1f}')
print(' '.join(f'{t}:{g(y,t,t+2):.0f}' for t in range(0,69,2)))
