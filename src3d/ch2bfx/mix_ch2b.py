import sys; sys.argv=['x','none']
s=open('/home/claude/ch2b/build_ch2b.py').read().split("if __name__=='__main__':")[0].replace("A[0]=='still'","False"); exec(s)
from scipy.signal import butter,sosfiltfilt
src=open('/home/claude/ch1/mix3_ch1.py').read(); SR=48000; n=int(TOTAL*SR)
exec(src[src.index('def rd('):src.index('VT={k')]); exec(src[src.index('def lev('):src.index('voc=lev')])
KS=('orna','grey','az1','az2','ya','wh'); VT={k:np.zeros((n,2),np.float32) for k in KS}
for i,(k,a,b,t) in enumerate(V):
    x=fade(rd(f'{R}/vo/{k}.mp3',a if a else 0,b)); q=x[np.abs(x[:,0])>.01]; x=x*min(2.2,(.12/np.sqrt((q**2).mean()))**.75)
    if k=='wh': m=x.mean(1); d=int(.013*SR); D=np.concatenate([np.zeros(d,np.float32),m])[:len(m)]; x=np.stack([m,D*.45] if i%2 else [D*.45,m],1)
    add(VT[k],x,t)
voc=lev(VT['orna'],.135); voc=voc+rev(voc,R1)*.10
for k,l,ir,w in(('grey',.132,R2,.20),('az1',.115,R1,.16),('az2',.150,R2,.22),('ya',.150,R1,.18),('wh',.095,R2,.6)): x=lev(VT[k],l); voc=voc+x+rev(x,ir)*w
fx=np.zeros((n,2),np.float32)
def amb(f,a,L,out,t,db,fa=.4,fb=.5):
    x=rd(f if '/' in f else f'{R}/vid/{f}.mp4',a if a else 0,a+L,f'atempo={max(.5,min(2,L/out)):.4f}')
    if len(x)<SR//2: print('짧음',f); return
    r=np.sqrt((x**2).mean())+1e-6; x=np.tanh(x*(10**(db/20)/r)/.5)*.5; add(fx,fade(x,fa,min(fb,len(x)/SR/3)),t)
i=src.index('t4=np.arange'); exec(src[i:src.index("town=rd(")])
def env(p): t=np.arange(n)/SR; return np.interp(t,[a for a,_ in p],[b for _,b in p]).astype(np.float32)[:,None]
g=rd('/home/claude/gemfx/out/gem.wav')[::-1]; add(fx,fade(g[:int(2.6*SR)],.1,.6),0,.22); add(fx,whoosh(2.7),.35,.34); add(fx,boom(96,26,1.0),2.95,.38); add(fx,pad([55,82.4,87.3],4.6,1.6,1.8),.2,.16)
for a in((O+'4.mp4',2.2,4.3,4.7,3.1,-32),(O+'5.mp4',2.5,3.9,4.2,7.3,-32),(O+'6.mp4',2.4,3.38,3.9,11.0,-33),('4',0,7.95,9.0,25.3,-35),(O+'7.mp4',4.4,7.8,9.3,34.3,-35),('8',0,9.35,10.2,60.6,-33),('9',0,7.95,8.9,71.0,-32),('11',0,6.5,11,91.4,-37)): amb(*a)
rng2=np.random.default_rng(7)
def noise(d,lo,hi): m=int(d*SR); x=rng2.standard_normal((m,2)).astype(np.float32); return sosfiltfilt(butter(2,[lo,hi],'bp',fs=SR,output='sos'),x,axis=0).astype(np.float32)
# 밤바람: 나그네가 다가오자 멎는다
wn=noise(12,120,700); add(fx,wn*np.interp(np.arange(len(wn))/SR,[0,1,3.4,5.0,12],[0,.10,.09,0,0])[:,None].astype(np.float32),14.1)
def heart(b0,b1,g0,g1,p0,p1):
    b=b0
    while b<b1: u=(b-b0)/(b1-b0); g=g0+(g1-g0)*u; add(fx,boom(66,44,.12),b,g); add(fx,boom(60,40,.10),b+.26,g*.65); add(fx,boom(150,95,.05),b,g*.3); b+=p0+(p1-p0)*u
heart(26.6,43.3,.07,.26,1.25,.92); add(fx,pad([55,58.3,82.4],19,4,2),25.2,.07)
def drum(g,p=1.): m=int(1.2*SR); t=np.arange(m)/SR; y=np.tanh(np.sin(2*np.pi*np.cumsum(62*p+58*p*np.exp(-t*26))/SR)*np.exp(-t*4.6)*1.8)+.35*np.sin(2*np.pi*np.cumsum(170*p+60*np.exp(-t*30))/SR)*np.exp(-t*13); z=rng.standard_normal((m,2))*np.exp(-t*60)[:,None]*.35; return (np.stack([y,y],1)+z).astype(np.float32)*g
add(fx,drum(.34),46.4); add(fx,boom(60,30,1.8),46.4,.22)
# 아자르가 들은 폭우와 천둥: 10번에서 뚝 끊긴다
def rain(d): x=noise(d,900,9000)*.55+noise(d,250,900)*.5; dr=np.zeros((int(d*SR),2),np.float32)
rn=noise(33,1200,9000)*.5+noise(33,300,1200)*.5
add(fx,rn[:int(10.7*SR)]*np.interp(np.arange(int(10.7*SR))/SR,[0,.05,9.2,10.3],[0,.16,.14,0])[:,None].astype(np.float32),50.0); add(fx,rn[:int(2.3*SR)]*np.interp(np.arange(int(2.3*SR))/SR,[0,.1,1.4,2.3],[0,.16,.14,0])[:,None].astype(np.float32),80.0)
def thunder(t0,g): x=noise(4,30,220); k=np.arange(len(x))/SR; add(fx,x*(np.exp(-k*1.1)*np.minimum(1,k/.02)*(1+.6*np.sin(k*9)))[:,None].astype(np.float32),t0,g)
thunder(50.0,1.3); thunder(54.6,.7); add(fx,boom(80,28,1.6),50.02,.30)
b=62.0; k=0
while b<79.6: u=(b-62)/17.6; add(fx,drum([.17,.07,.12,.07][k%4]*(.6+.6*u)*(.55 if 75.6<b<79.2 else 1),[1,1.25,1,1.25][k%4]),b); b+=.78-.42*u; k+=1
add(fx,boom(70,30,1.2),79.85,.26)
rg=np.arange(int(8*SR))/SR; rg=(np.sin(2*np.pi*3120*rg)*np.exp(-rg*.55)*np.minimum(1,rg/.4)*.010).astype(np.float32); add(fx,np.stack([rg,rg],1),81.6); add(fx,boom(52,30,1.4),87.65,.22)
import json as _j   # 방울이 손에 닿는 소리
def drip(r,v,seed):
    g=np.random.default_rng(seed); t=np.arange(int(.22*SR))/SR; f0=(1500-34*r)*g.uniform(.9,1.12); ph=2*np.pi*np.cumsum(f0*(1-.45*np.exp(-t/.012)))/SR; x=np.sin(ph)*np.exp(-t/.026)*np.minimum(1,t/.0012)*.55; b=g.normal(0,1,len(t)); b=np.convolve(b,np.ones(9)/9,'same')*np.exp(-t/.007)*1.1; return ((x+b)*v).astype(np.float32)
dr=np.zeros((n,2),np.float32)
for i,(t,r,sk,px) in enumerate(_j.load(open(R+'/drops.json'))+[[-1.08,6,True,.38],[-.58,6,True,.6],[-.2,6,True,.41]]):
    if 87.6+t>91.5: continue
    v=(.030+.0042*r)*(1 if sk else .45)*(1.5 if i<2 else 1)*(.55 if t<0 else 1)*float(np.interp(t,[0,3.3,3.9],[1,1,.2])); q=drip(r,v,i); add(dr,np.stack([q*(1.15-px),q*(.15+px)],1),87.6+t)
add(fx,(dr+rev(dr,R2)*.5)[:int(93*SR)],0)
r2=noise(9,1500,8000)*.45+noise(9,400,1500)*.35; add(fx,r2*np.interp(np.arange(len(r2))/SR,[0,1.2,5,8.2,9],[0,.05,.10,.09,0])[:,None].astype(np.float32),101.6)
for t in(101.2,101.75,102.1): q=np.arange(int(.12*SR))/SR; y=(np.sin(2*np.pi*(900+1400*np.exp(-q*60))*q)*np.exp(-q*42)*.16).astype(np.float32); add(fx,np.stack([y,y*.8],1),t)
add(fx,bell(196),106.9,.05); add(fx,boom(58,28,1.8),106.9,.18)
M=rd(f'{R}/vo/mus.mp3')
def cue(off,L,t0,lv,pts,ref=None):
    x=np.zeros((n,2),np.float32); i0=int(t0*SR); q=M[int(off*SR):int((off+L)*SR)][:n-i0]; q=sosfiltfilt(butter(2,45,'hp',fs=SR,output='sos'),q,axis=0); low=sosfiltfilt(butter(1,170,'lp',fs=SR,output='sos'),q,axis=0); q=q-low*.35
    r=q[:int(ref*SR)] if ref else q; x[i0:i0+len(q)]=q/np.sqrt((r**2).mean())*lv; return x*env(pts)
Z=(TOTAL,0)
mus=cue(5.5,12,3.6,.085,[(0,0),(3.6,0),(4.6,1),(12.5,1),(15.6,0),Z])+cue(16.6,26,15.2,.085,[(0,0),(15.2,0),(16.4,1),(41,1),(43.5,0),Z])+cue(48,36,50.05,.125,[(0,0),(50.04,0),(50.1,1.1),(60.4,1.1),(61.5,.75),(71,.8),(75.6,.8),(76.1,.5),(79.3,.55),(79.9,1.15),(80.3,.75),(81.5,.65),(84.2,0),Z],31.5)+cue(19.5,14.2,80.8,.075,[(0,0),(80.8,0),(83.2,1),(90.6,1),(94.2,0),Z])+cue(17,14.6,36.4,.07,[(0,0),(36.4,0),(39.5,.55),(43.5,.8),(45,1),(49.6,.9),(50.6,0),Z])+cue(91.6,17,91.6,.095,[(0,0),(91.6,0),(93.5,.8),(102,1),(108,.9),Z])
h=SR//10; k=n//h; v=np.sqrt((voc[:k*h].reshape(k,h,2)**2).mean((1,2))); d=(v>.02).astype(float); w=np.hanning(13); w/=w.sum(); d=np.convolve(np.pad(np.convolve(np.pad(d,2),np.ones(5),'valid')>0,6,'edge').astype(float),w,'valid'); D=np.interp(np.arange(n)/SR,(np.arange(k)+.5)*h/SR,10**(-7.5*d/20))[:,None].astype(np.float32)
E1=env([(0,1),(TOTAL-1.4,1),(TOTAL-.05,0)]); cutr=env([(0,1),(81.5,1),(81.53,0),(81.58,0),(81.6,1),(TOTAL,1)])
o=(mus*D+(fx+rev(fx,R1)*.16)*np.sqrt(D))*E1; y=o+voc; pk=np.abs(y).max(); ov=[round(i*.5,1) for i in range(int(TOTAL*2)) if np.abs(y[int(i*.5*SR):int((i*.5+.5)*SR)]).max()>.95]; y=np.tanh(y*1.05)/1.05 if pk>.9 else y; y*=min(1,.87/np.abs(y).max())
y.astype(np.float32).tofile('/tmp/mix.f32'); subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','/tmp/mix.f32','-c:a','pcm_s16le',f'{R}/truth.wav'],check=True); os.remove('/tmp/mix.f32')
g=lambda x,a,b:20*np.log10(np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())+1e-9); hp=butter(3,250,'hp',fs=SR,output='sos'); HP=lambda x:sosfiltfilt(hp,x,axis=0); vh,oh=HP(voc),HP(o); print('peak',pk,ov)
for k,a,b,T in V: print(f'{k:5}{T:6.1f} 말 {g(voc,T,T+b-a):6.1f} 나머지 {g(o,T,T+b-a):6.1f} | 250Hz↑ {g(vh,T,T+b-a):6.1f} {g(oh,T,T+b-a):6.1f}')
print(' '.join(f'{t}:{g(y,t,t+2):.0f}' for t in range(0,109,2)))
