import sys; sys.argv=['x','none']
exec(open('/home/claude/ch4o/build_ch4o.py').read().split("if __name__=='__main__':")[0])
from scipy.signal import butter,sosfiltfilt
src=open('/home/claude/ch1/mix3_ch1.py').read(); SR=48000; n=int(TOTAL*SR)
exec(src[src.index('def rd('):src.index('VT={k')]); exec(src[src.index('def lev('):src.index('voc=lev')])
def env(p): t=np.arange(n)/SR; return np.interp(t,[a for a,_ in p],[b for _,b in p]).astype(np.float32)[:,None]
G=dict(orna='orna',bel='bel',jo3='jo',jo11='jo',n3='ab',n8a='ab',n8b='ab',n11='abk',n12='abk',mi12='mi',cr4='cr'); VT={k:np.zeros((n,2),np.float32) for k in set(G.values())}
for k,a,b,t in V:
    x=fade(rd(f'{R}/vo/{k}.mp3',a,b)); q=x[np.abs(x[:,0])>.01]; add(VT[G[k]],x*min(3.0,(.12/np.sqrt((q**2).mean()))**.85)*(1.6 if t==75.2 else 1.15 if t in(123.6,160.6) else 1),t)
voc=lev(VT['orna'],.135); voc=voc+rev(voc,R1)*.10
for k,l,ir,w in(('bel',.138,R2,.20),('jo',.135,R1,.12),('ab',.132,R1,.12),('abk',.135,R2,.22),('mi',.128,R1,.14),('cr',.115,R1,.14)): x=lev(VT[k],l); voc=voc+x+rev(x,ir)*w
fx=np.zeros((n,2),np.float32)
def amb(f,a,L,out,t,db,fa=.4,fb=.5,mute=()):
    x=rd(f'{R}/vid/{f}.mp4',a if a else 0,a+L,f'atempo={max(.5,min(2,L/out)):.4f}')
    for u,v in mute: e=np.interp(np.arange(len(x))/SR,[u-.12,u,v,v+.15],[1,0,0,1]); x=x*e[:,None].astype(np.float32)
    r=np.sqrt((x**2).mean())+1e-6; x=np.tanh(x*(10**(db/20)/r)/.5)*.5; add(fx,fade(x,fa,min(fb,len(x)/SR/3)),t)
i=src.index('t4=np.arange'); exec(src[i:src.index("town=rd(")])
g=rd('/home/claude/gemfx/out/gem.wav')[::-1]; add(fx,fade(g[:int(2.6*SR)],.1,.6),0,.22); add(fx,whoosh(2.7),.35,.34); add(fx,boom(96,26,1.0),2.95,.38); add(fx,pad([55,82.4,87.3],4.6,1.6,1.8),.2,.16)
for a in(('1',0,7.2,7.9,3.1,-34),('2n',.1,7.8,7.8,10.5,-35),('3',0,3.3,3.2,17.8,-35),('2',2.7,5.2,5.0,27.6,-33),('4',0,7.9,12.1,32.2,-31),('5',0,9.3,11.5,43.9,-33),('6',0,6.5,7.8,55.0,-30),('7',0,9.3,11.7,62.4,-34),('8a',0,7.4,10.5,73.6,-33),('8b',0,2.9,3.6,87.8,-35),('8a',5.4,3.9,6.9,94.1,-34),('8c',0,5.4,9.2,101.0,-33),('8c',5.4,4.65,9.5,113.0,-33),('9',0,9.3,10.8,121.9,-29),('10',0,7.2,9.4,132.3,-31),('11',0,1.7,3.5,141.4,-29),('11',1.6,4.9,8.2,159.2,-30),('14',0,9.3,12.1,180.4,-33)): amb(*a)
rng2=np.random.default_rng(7)
def noise(d,lo,hi): m=int(d*SR); x=rng2.standard_normal((m,2)).astype(np.float32); return sosfiltfilt(butter(2,[lo,hi],'bp',fs=SR,output='sos'),x,axis=0).astype(np.float32)
wn=noise(48,120,650); add(fx,wn*np.interp(np.arange(len(wn))/SR,[0,2,45,48],[0,.045,.05,0])[:,None].astype(np.float32),73.8)   # 호숫가 바람
add(fx,boom(60,28,1.8),51.2,.24)                                   # 능력이 사라지는 순간
rg=np.arange(int(6*SR))/SR; rg=(np.sin(2*np.pi*2790*rg)*np.exp(-rg*.7)*np.minimum(1,rg/.3)*.010).astype(np.float32); add(fx,np.stack([rg,rg],1),51.0,.9); add(fx,np.stack([rg,rg],1),101.3,1.0)
def heart(b0,b1,g0,g1,p0,p1):
    b=b0
    while b<b1: u=(b-b0)/(b1-b0); q=g0+(g1-g0)*u; add(fx,boom(66,44,.12),b,q); add(fx,boom(60,40,.10),b+.26,q*.65); b+=p0+(p1-p0)*u
heart(102.0,121.0,.05,.19,1.3,.9); add(fx,whoosh(1.9),120.5,.15); add(fx,boom(70,28,1.8),122.2,.22); add(fx,boom(58,28,1.8),132.6,.22); add(fx,bell(196),159.6,.06); add(fx,boom(66,30,1.6),159.5,.20)
M=rd(f'{R}/vo/mus.mp3')
def cue(off,L,t0,lv,pts):
    x=np.zeros((n,2),np.float32); i0=int(t0*SR); q=M[int(off*SR):int((off+L)*SR)][:n-i0]; q=sosfiltfilt(butter(2,45,'hp',fs=SR,output='sos'),q,axis=0); q=q-sosfiltfilt(butter(1,170,'lp',fs=SR,output='sos'),q,axis=0)*.32; x[i0:i0+len(q)]=q/np.sqrt((q**2).mean())*lv; return x*env(pts)
exec(open(R+'/cues.py').read())
h=SR//10; k=n//h; v=np.sqrt((voc[:k*h].reshape(k,h,2)**2).mean((1,2))); d=(v>.02).astype(float); w=np.hanning(13); w/=w.sum(); d=np.convolve(np.pad(np.convolve(np.pad(d,2),np.ones(5),'valid')>0,6,'edge').astype(float),w,'valid'); D=np.interp(np.arange(n)/SR,(np.arange(k)+.5)*h/SR,10**(-7.5*d/20))[:,None].astype(np.float32)
o=(mus*D+(fx+rev(fx,R1)*.16)*np.sqrt(D))*env([(0,1),(TOTAL-1.7,1),(TOTAL-.05,0)]); y=o+voc; pk=np.abs(y).max(); y=np.tanh(y*1.05)/1.05 if pk>.9 else y; y*=min(1,.87/np.abs(y).max())
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','aac','-b:a','192k',f'{R}/truth.m4a'],check=True,input=y.astype(np.float32).tobytes())
hp=butter(3,250,'hp',fs=SR,output='sos'); HP=lambda x:sosfiltfilt(hp,x,axis=0); vh,oh=HP(voc),HP(o); g=lambda x,a,b:20*np.log10(np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())+1e-9); print('peak',round(float(pk),2))
for k,a,b,T in V: print(f'{k:5}{T:6.1f} 말 {g(vh,T,T+b-a):6.1f} 나머지 {g(oh,T,T+b-a):6.1f}')
print(' '.join(f'{t}:{g(y,t,t+2):.0f}' for t in range(0,192,2)))
