import sys; sys.argv=['x','none']
exec(open('/home/claude/ch3o/build_ch3o.py').read().split("if __name__=='__main__':")[0])
from scipy.signal import butter,sosfiltfilt
src=open('/home/claude/ch1/mix3_ch1.py').read(); SR=48000; n=int(TOTAL*SR)
exec(src[src.index('def rd('):src.index('VT={k')]); exec(src[src.index('def lev('):src.index('voc=lev')])
def env(p): t=np.arange(n)/SR; return np.interp(t,[a for a,_ in p],[b for _,b in p]).astype(np.float32)[:,None]
VT={k:np.zeros((n,2),np.float32) for k in('orna','grey','sis','rk')}; VK=dict(orna2='orna',sisD='sis')
for k,a,b,t in V:
    x=rd(f'{R}/vo/{dict(sis="sis1",rk="rk1").get(k,k)}.mp3',a,b); x=fade(x,.03,.05) if k=='sis' else fade(x); k=VK.get(k,k); q=x[np.abs(x[:,0])>.01]; add(VT[k],x*min(2.2,(.12/np.sqrt((q**2).mean()))**.75),t)
voc=lev(VT['orna'],.135); voc=voc+rev(voc,R1)*.10
for k,l,ir,w in(('grey',.135,R2,.20),('sis',.125,R1,.20),('rk',.140,R2,.26)): x=lev(VT[k],l); voc=voc+x+rev(x,ir)*w
fx=np.zeros((n,2),np.float32)
def amb(f,a,L,out,t,db,fa=.4,fb=.5,mute=()):
    x=rd(f'{R}/vid/{f}.mp4',a if a else 0,a+L,f'atempo={max(.5,min(2,L/out)):.4f}')
    for u,v in mute: e=np.interp(np.arange(len(x))/SR,[u-.12,u,v,v+.15],[1,0,0,1]); x=x*e[:,None].astype(np.float32)
    r=np.sqrt((x**2).mean())+1e-6; x=np.tanh(x*(10**(db/20)/r)/.5)*.5; add(fx,fade(x,fa,min(fb,len(x)/SR/3)),t)
i=src.index('t4=np.arange'); exec(src[i:src.index("town=rd(")])
g=rd('/home/claude/gemfx/out/gem.wav')[::-1]; add(fx,fade(g[:int(2.6*SR)],.1,.6),0,.22); add(fx,whoosh(2.7),.35,.34); add(fx,boom(96,26,1.0),2.95,.38); add(fx,pad([55,82.4,87.3],4.6,1.6,1.8),.2,.16)
for a in(('2',0,8.95,13.2,3.1,-33),('3n',0,7.95,8.8,15.9,-28),('4n',0,9.95,11.8,24.2,-33),('5',0,8.95,9.8,35.6,-33),('6',0,7.9,8.1,45.1,-34),('7n',0,7.95,8.4,55.2,-30),('9tn',0,5.95,6.2,72.2,-26),('9pn',0,5.95,7.4,78.1,-31),('10',0,7.95,8.6,85.2,-30),('11n',0,6.95,7.8,93.4,-33),('12n',0,7.95,8.6,100.8,-30),('13n',0,6.95,8.6,109.0,-31),('14n',0,7.95,9.6,117.2,-35),('16',0,6.95,8.4,131.3,-36)): amb(*a)
amb('8n',4.25,3.6,4.7,68.3,-36); amb('2',2,4.6,5.6,63.2,-37)
rng2=np.random.default_rng(7)
def noise(d,lo,hi): m=int(d*SR); x=rng2.standard_normal((m,2)).astype(np.float32); return sosfiltfilt(butter(2,[lo,hi],'bp',fs=SR,output='sos'),x,axis=0).astype(np.float32)
wn=noise(22,120,700); add(fx,wn*np.interp(np.arange(len(wn))/SR,[0,2,20,22],[0,.07,.06,0])[:,None].astype(np.float32),24)
def heart(b0,b1,g0,g1,p0,p1):
    b=b0
    while b<b1: u=(b-b0)/(b1-b0); q=g0+(g1-g0)*u; add(fx,boom(66,44,.12),b,q); add(fx,boom(60,40,.10),b+.26,q*.65); b+=p0+(p1-p0)*u
heart(37.0,53.0,.06,.20,1.25,.95); add(fx,pad([55,58.3,82.4],18,3,2),36.0,.07); add(fx,whoosh(1.9),53.1,.16); add(fx,boom(70,28,1.6),54.9,.26)
rg=np.arange(int(6*SR))/SR; rg=(np.sin(2*np.pi*2790*rg)*np.exp(-rg*.7)*np.minimum(1,rg/.3)*.010).astype(np.float32); add(fx,np.stack([rg,rg],1),54.0); add(fx,np.stack([rg,rg],1),80.2,.9); add(fx,np.stack([rg,rg],1),126.0,.8)
add(fx,boom(58,28,1.8),92.8,.16)
M=rd(f'{R}/vo/mus.mp3')
def cue(off,L,t0,lv,pts):
    x=np.zeros((n,2),np.float32); i0=int(t0*SR); q=M[int(off*SR):int((off+L)*SR)][:n-i0]; q=sosfiltfilt(butter(2,45,'hp',fs=SR,output='sos'),q,axis=0); q=q-sosfiltfilt(butter(1,170,'lp',fs=SR,output='sos'),q,axis=0)*.32; x[i0:i0+len(q)]=q/np.sqrt((q**2).mean())*lv; return x*env(pts)
exec(open(R+'/cues.py').read())
h=SR//10; k=n//h; v=np.sqrt((voc[:k*h].reshape(k,h,2)**2).mean((1,2))); d=(v>.02).astype(float); w=np.hanning(13); w/=w.sum(); d=np.convolve(np.pad(np.convolve(np.pad(d,2),np.ones(5),'valid')>0,6,'edge').astype(float),w,'valid'); D=np.interp(np.arange(n)/SR,(np.arange(k)+.5)*h/SR,10**(-7.5*d/20))[:,None].astype(np.float32)
o=(mus*D+(fx+rev(fx,R1)*.16)*np.sqrt(D))*env([(0,1),(TOTAL-1.7,1),(TOTAL-.05,0)]); y=o+voc; pk=np.abs(y).max(); y=np.tanh(y*1.05)/1.05 if pk>.9 else y; y*=min(1,.87/np.abs(y).max())
y.astype(np.float32).tofile('/tmp/mix.f32'); subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','/tmp/mix.f32','-c:a','pcm_s16le',f'{R}/truth.wav'],check=True,stdin=subprocess.DEVNULL); os.remove('/tmp/mix.f32')
hp=butter(3,250,'hp',fs=SR,output='sos'); HP=lambda x:sosfiltfilt(hp,x,axis=0); vh,oh=HP(voc),HP(o); g=lambda x,a,b:20*np.log10(np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())+1e-9); print('peak',round(float(pk),2))
for k,a,b,T in V: print(f'{k:5}{T:6.1f} 말 {g(vh,T,T+b-a):6.1f} 나머지 {g(oh,T,T+b-a):6.1f}')
print(' '.join(f'{t}:{g(y,t,t+2):.0f}' for t in range(0,142,2)))
