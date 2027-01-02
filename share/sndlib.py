# 소리 만들기 도구: 퍼블릭 도메인(CC0) 녹음을 자르고 겹치고, 자연음(바람·불·모래·물방울·번개·얼음)을 물리식으로 만든다
import json,subprocess,functools,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve,stft,istft
SR=44100; R='/tmp/cc0/a/'; KEYS=[k for k,v in json.load(open('/tmp/cc0/ana.json')).items() if v]; rng=np.random.default_rng(7)
def N(t): return max(1,int(round(t*SR)))
@functools.lru_cache(None)
def raw(name):
    c=[k for k in KEYS if k.rsplit('.',1)[0].endswith(name)]; assert c,name; k=min(c,key=len)
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',R+k,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float); i=np.where(np.abs(x)>np.abs(x).max()*.02)[0]; x=x[i[0]:i[-1]+1]; return x/np.abs(x).max()
def fd(x,a=.003,b=.02):
    x=x.copy(); n,m=min(N(a),len(x)//2),min(N(b),len(x)//2); x[:n]*=np.linspace(0,1,n); x[-m:]*=np.linspace(1,0,m)**1.5; return x
def S(name,p=1,a=0,d=None,lo=None,hi=None,fi=.002,fo=.03,rev=0):   # p<1 = 낮고 느리게
    x=raw(name); x=x[N(a) if a else 0:]; 
    if d: x=x[:N(d*p)]
    if rev: x=x[::-1]
    if p!=1: x=np.interp(np.arange(0,len(x)-1,p),np.arange(len(x)),x)
    if lo or hi: x=F(x,lo,hi)
    return fd(x/max(1e-9,np.abs(x).max()),fi,fo)
def F(x,lo=None,hi=None,o=2):
    if lo: x=sosfilt(butter(o,lo,'hp',fs=SR,output='sos'),x)
    if hi: x=sosfilt(butter(o,min(hi,SR/2.1),'lp',fs=SR,output='sos'),x)
    return x
def E(x,*pts): t=np.arange(len(x))/SR; return x*np.interp(t,[p[0] for p in pts],[p[1] for p in pts])   # 세기 곡선
def nm(x,g=1): return x/max(1e-9,np.abs(x).max())*g
def mix(d,*L):   # (시각, 소리, 세기)
    o=np.zeros(N(d))
    for t,x,g in L:
        i=N(t) if t>0 else 0; n=min(len(x),len(o)-i)
        if n>0: o[i:i+n]+=x[:n]*g
    return o
def sub(f0,f1,d,c=3): t=np.arange(N(d))/SR; f=f1+(f0-f1)*np.exp(-t*c*3/d); return fd(np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*c/d),.002,.03)
def wn(d): return rng.standard_normal(N(d))
def slow(n,hz,lo=0,hi=1):   # 느리게 흔들리는 값
    m=max(4,int(n/SR*hz)+3); return lo+(hi-lo)*np.interp(np.linspace(0,m-1,n),np.arange(m),rng.random(m))
def spec(d,fn):   # 잡음에 시간·주파수 그림을 입힌다
    f,t,Z=stft(wn(d+.1),SR,nperseg=1024,noverlap=768); M=fn(t[None,:],f[:,None]); _,x=istft(Z*M,SR,nperseg=1024,noverlap=768); return nm(x[:N(d)])
bell=lambda f,c,w: np.exp(-.5*(np.log2(np.maximum(f,20)/c)/w)**2)
def swoosh(d,f0,f1,pk=.5,w=.55,sh=2.2): return fd(spec(d,lambda t,f: bell(f,f0*(f1/f0)**np.clip(t/d,0,1),w)*np.exp(-((t/d-pk)/(.30))**2*sh)),.01,.04)
def wind(d,c=520,dep=.9,w=.34,hz=3):   # 휘몰아치는 바람: 울리는 대역이 오르내린다
    n=400; a=slow(n,hz*SR/n*d,-1,1); b=slow(n,hz*SR/n*d,-1,1); g=lambda q,t: np.interp(t,np.linspace(0,d+.2,n),q)
    return spec(d,lambda t,f: bell(f,c*2**(dep*g(a,t)),w)*(.6+.4*g(b,t))+.45*bell(f,c*2.7*2**(dep*.8*g(b,t)),w*.8)+.5*bell(f,c*.4,.7)+.06*bell(f,5200,.7))
def rumble(d,hi=120,hz=9): x=F(F(wn(d),28,hi),None,hi); return nm(x*slow(len(x),hz,.35,1))
def crackle(d,rate=40,lo=1200,hi=9000,dec=.004):
    o=np.zeros(N(d)+4000)
    for _ in range(rng.poisson(rate*d)):
        i=int(rng.random()*N(d)); n=N(dec*(1+4*rng.random()**3)); o[i:i+n]+=rng.standard_normal(n)*np.exp(-np.arange(n)/n*5)*rng.random()**2.2
    return nm(F(o[:N(d)],lo,hi))
def fire(d,c=300): x=spec(d,lambda t,f: bell(f,c,1.0)+.20*bell(f,c*6,1.1)); return nm(nm(x*slow(len(x),16,.25,1))+.35*crackle(d,55))
def sand(d,rate=1400,lo=1800,hi=9500):   # 모래알: 아주 많은 잔알갱이
    x=np.zeros(N(d)); i=rng.integers(0,len(x),int(rate*d*4)); np.add.at(x,i,rng.standard_normal(len(i))*rng.random(len(i))**3); return nm(F(x,lo,hi)*slow(len(x),14,.45,1)+.25*nm(F(wn(d),900,5200))*slow(len(x),9,.2,1)*np.abs(F(x,lo,hi)).mean()*3)
def bubbles(d,rate=14,f0=240,f1=1100,ln=.06):   # 물방울(Minnaert): 커지며 살짝 올라가는 짧은 울림
    o=np.zeros(N(d)+N(.5))
    for _ in range(max(1,rng.poisson(rate*d))):
        i=int(rng.random()*N(d)); f=f0*(f1/f0)**rng.random(); n=N(ln*(1+2*rng.random())*(400/f)**.3); t=np.arange(n)/SR; o[i:i+n]+=np.sin(2*np.pi*(f*t+f*1.6*t*t))*np.exp(-t*5/(n/SR))*np.minimum(1,t/.003)*(.3+.7*rng.random())
    return nm(o[:N(d)])
def ring(fs,d,dec=1,jit=.004):   # 쇠·수정 울림
    t=np.arange(N(d))/SR; o=0
    for k,f in enumerate(fs): o=o+np.sin(2*np.pi*f*(1+jit*rng.standard_normal())*t+rng.random()*6)*np.exp(-t*(3+k*1.3)/(d*dec))*(.9**k)*(.6+.4*rng.random())
    return fd(nm(o),.001,.05)
PL=[1,1.58,2.24,2.92,3.48,4.07,5.18,6.3]   # 쇠판의 불협 배음
steel=lambda f,d=.6,dec=.8: ring([f*r for r in PL],d,dec,.012)
def icecrack(d,n=16,f0=1800,f1=7000,sp=1):   # 얼음이 쩍쩍 번지는 소리
    o=np.zeros(N(d)+N(.3))
    for k in range(n):
        i=int(N(d)*(rng.random()**sp)); f=f0*(f1/f0)**rng.random(); m=N(.012+.05*rng.random()); t=np.arange(m)/SR; o[i:i+m]+=(rng.standard_normal(m)*np.exp(-t*420)*1.3+.5*np.sin(2*np.pi*f*t)*np.exp(-t*90)+.3*np.sin(2*np.pi*f*1.73*t)*np.exp(-t*130))*(.25+.75*rng.random())
    return nm(F(o[:N(d)],700))
def zap(d,rate=90,lo=900,hi=12000):   # 전기가 튀는 소리: 불규칙하게 끊기는 방전
    n=N(d); g=np.zeros(n); i=0
    while i<n: m=int(SR*rng.exponential(1/rate)); k=int(SR*.001*(1+9*rng.random()**2)); g[i:i+k]=rng.random()**.6; i+=m+k
    g=sosfilt(butter(1,2500,'lp',fs=SR,output='sos'),g); t=np.arange(n)/SR; buzz=np.sign(np.sin(2*np.pi*118*t+2*slow(n,30)))*.25; return nm(F((wn(d)+buzz*2)*g,lo,hi))
def bolt(d=1.2,cr=1,far=0):   # 벼락: 찢어지는 첫소리 + 갈라지는 파열 + 굵은 울림
    n=N(d); o=np.zeros(n); t=np.arange(n)/SR
    for k in range(int(70*cr)):
        i=int(N(.13)*rng.random()**1.6); m=N(.0015+.004*rng.random()); w=np.linspace(1,-1,m)*np.sign(rng.random()-.5); o[i:i+m]+=w*(.2+.8*rng.random())*np.exp(-i/N(.07))
    o=nm(F(o,60)); o+=.55*nm(wn(d)*np.exp(-t*26)); tail=nm(F(wn(d),35,420)*slow(n,13,.15,1)*np.exp(-t*3.4/d)*np.minimum(1,t/.03)); x=o*(1-.7*far)+1.0*tail; return fd(nm(F(x,None,2500) if far else x),.0005,.15)
@functools.lru_cache(None)
def ir(rt,hi): t=np.arange(N(rt))/SR; r=np.random.default_rng(3); x=F(r.standard_normal(len(t)),180,hi)*np.exp(-t*6.9/rt); return x/np.sqrt((x**2).sum())
def rv(x,rt=.9,w=.22,hi=5200,tail=None): y=np.concatenate([x,np.zeros(N(tail if tail is not None else rt*.6))]); z=fftconvolve(y,ir(rt,hi))[:len(y)]; return y+z*w*np.sqrt((x**2).mean()/max(1e-12,(z**2).mean()))*1.2
def drive(x,g=1.6): return np.tanh(nm(x)*g)/np.tanh(g)
def fin(x,db=-12,lo=38):   # 가장 큰 0.1초를 db에 맞추고, 튀는 봉우리는 부드럽게 눌러 준다
    x=F(x,lo); n=len(x)//4410; 
    if n<2: x=np.concatenate([x,np.zeros(9000)]); n=len(x)//4410
    for _ in range(3):
        e=np.sqrt((x[:n*4410].reshape(n,4410)**2).mean(1)).max(); x=x*10**(db/20)/e; x=np.where(np.abs(x)>.6,np.sign(x)*(.6+.32*np.tanh((np.abs(x)-.6)/.32)),x)
    return fd(x,.001,.06)
