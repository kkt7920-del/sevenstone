# 사용: g30.py 이름 still t,.. | mix | video
import sys,os,subprocess; NM,MODE=sys.argv[1:3]; A=sys.argv[3:]; sys.argv=['x']
sys.path[:0]=['/home/claude/intro','/home/claude/ch2v','/home/claude/s30']
import cv2,numpy as np,build3 as B; from spec import SP
import look as LK; LK.G=[g*0 for g in LK.G]
D=SP[NM]; T_=D.get('T',30.0); W,H_,F=1920,1080,30; R='/home/claude/s30/w_'+NM; os.makedirs(R,exist_ok=True); sm=B.sm
import inspect,textwrap
exec(textwrap.dedent(inspect.getsource(B.Clip.prep)).replace("'10'","'13'"),B.__dict__); B.Clip.prep=B.prep
class Pre:
    def __init__(s,q,a): s.q=q; s.a=a; s.v=None; s.i=-1; s.f=None
    def prep(s): pass
    def get(s,u,t):
        n=int(round((t+s.a)*F))
        if s.v is None or n<s.i or n>s.i+40: s.v=cv2.VideoCapture(s.q); s.v.set(cv2.CAP_PROP_POS_FRAMES,n); s.i=n-1
        while s.i<n:
            ok,f=s.v.read(); s.i+=1
            if ok: s.f=f
        return s.f.copy()
S=[]
for i,x in enumerate(D['S']):
    t,xf,p,a,L=x[:5]; xf=min(xf,.4); e=D['S'][i+1][0]+D['S'][i+1][1] if i+1<len(D['S']) else T_
    if p is None: c=B.Black()
    elif p=='RING': c=B.Ring()
    elif L is None: c=Pre(p,a)
    else:
        out=x[5] if len(x)>5 else L; need=e-t; assert out>=need*.84,(NM,i,out,need); print('늘림',NM,i,out,round(need,2)) if out<need-.01 else 0; out=max(out,need); c=B.Clip(p,a,L,out+.05); c.q=f'{R}/{i}.mp4'
    S.append((t,xf,c))
B.S=S; B.TOTAL=T_; LASTRING=D['S'][-1][2]=='RING'
def frame(T):
    f=B.frame(T)
    if D['K'] is not None: f=LK.look(f,D['K'],int(round(T*F)))
    for t,col in D.get('FL',[]):
        a=np.exp(-((T-t)/.35)**2)*.30
        if a>.01: f=cv2.addWeighted(f,1-a,np.full_like(f,col),a,0)
    if T<.4: f=cv2.convertScaleAbs(f,alpha=sm(0,.4,T))
    if T>T_-1.0: f=cv2.convertScaleAbs(f,alpha=1-sm(T_-1.0,T_-.1,T))
    return f
def ass():
    ts=B.ts; st=lambda n,f,z,c,b,sp,ol,sh,al,mv:f'Style: {n},{f},{z},{c},&H000000FF,&H00101010,&H60000000,{b},0,0,0,100,100,{sp},0,1,{ol},{sh},{al},90,90,{mv},1'
    a=['[Script Info]','ScriptType: v4.00+',f'PlayResX: {W}',f'PlayResY: {H_}','WrapStyle: 0','','[V4+ Styles]','Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
     st('Sub','Noto Sans CJK KR',68,'&H00E8F2F6',0,1,3.8,1.8,2,62),st('Wh','Noto Serif CJK KR',86,D.get('WC','&H00FFFFFF'),1,7,4,2,2,84),st('ChS','Noto Serif CJK KR',44,'&H00A8CCE0',0,14,2,3,5,0),st('Ch','Noto Serif CJK KR',90,'&H00A0D8F0',1,15,3,4,5,0),
     st('Ask','Noto Serif CJK KR',72,'&H00D8EAF4',0,6,0,0,5,0),st('Title','Cinzel',132,'&H0090D2EE',1,12,3,4,2,168),'','[Events]','Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text']
    for x,y,s in D['SUB']: a.append(f'Dialogue: 0,{ts(x)},{ts(y)},Sub,,0,0,0,,{{\\fad(150,180)}}{s}')
    for x,y,s in D.get('WH',[]): a.append(f'Dialogue: 0,{ts(x)},{ts(y)},Wh,,0,0,0,,{{\\fad(220,420)\\blur1.6}}{s}')
    if 'TT' in D:
        n,s,t,p=D['TT']; (x1,y1),(x2,y2)={'L':((400,396),(400,486)),'T':((960,170),(960,268)),'B':((960,820),(960,918))}[p]
        a+=[f'Dialogue: 1,{ts(t)},{ts(T_)},ChS,,0,0,0,,{{\\pos({x1},{y1})\\fad(700,500)\\blur.6}}{n}',f'Dialogue: 1,{ts(t+.25)},{ts(T_)},Ch,,0,0,0,,{{\\pos({x2},{y2})\\fad(800,500)\\blur.8}}{s}']
    if 'ASK' in D: x,y,s=D['ASK']; a.append(f'Dialogue: 0,{ts(x)},{ts(y)},Ask,,0,0,0,,{{\\fad(500,450)\\blur.6}}{s}')
    if 'LG' in D: a.append(f'Dialogue: 1,{ts(D["LG"])},{ts(T_)},Title,,0,0,0,,{{\\fad(1100,700)\\blur1.2}}LAST GUARDIAN')
    open(R+'/s.ass','w',encoding='utf-8').write('\n'.join(a)+'\n')
ass()
if MODE=='still':
    L=[]
    for t in [float(x) for x in A[0].split(',')]:
        cv2.imwrite(R+'/_s.png',frame(t)); subprocess.run(['ffmpeg','-loglevel','error','-y','-i',R+'/_s.png','-vf',f'setpts=PTS+{t}/TB,ass={R}/s.ass,scale=480:-1',R+'/_t.png'],check=True,stdin=subprocess.DEVNULL); L.append(cv2.imread(R+'/_t.png')); cv2.putText(L[-1],f'{NM} {t:.1f}',(8,22),0,.6,(0,255,255),2)
    while len(L)%5: L.append(L[0]*0)
    cv2.imwrite(f'/home/claude/s30/sh/s_{NM}.jpg',np.vstack([np.hstack(L[i:i+5]) for i in range(0,len(L),5)]),[1,85])
elif MODE=='video':
    p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H_}','-r','30','-i','-','-filter_complex',f'ass={R}/s.ass,format=yuv420p,split[a][b]','-map','[a]']+'-c:v libsvtav1 -preset 5 -crf 36 -g 90 -svtav1-params tune=0:enable-overlays=1:scd=1 -video_track_timescale 15360'.split()+[R+'/av.mp4','-map','[b]']+'-c:v libx264 -preset medium -crf 23 -g 60'.split()+[R+'/h.mp4'],stdin=subprocess.PIPE)
    for n in range(round(T_*F)): p.stdin.write(frame(n/F).tobytes())
    p.stdin.close(); assert p.wait()==0
    for i in range(len(S)):
        if os.path.exists(f'{R}/{i}.mp4'): os.remove(f'{R}/{i}.mp4')
    for x in('av','h'): subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'{R}/{x}.mp4','-i',R+'/m.m4a','-map','0:v','-map','1:a','-c','copy','-video_track_timescale','15360','-movflags','+faststart',f'/home/claude/s30/out/{NM}_{x}.mp4'],check=True)
    for i in range(len(S)):
        if os.path.exists(f'{R}/{i}.mp4'): os.remove(f'{R}/{i}.mp4')
    for x in('av','h'): os.remove(f'{R}/{x}.mp4')
    print(NM,'영상 끝',flush=True)
else:
    from scipy.signal import butter,sosfiltfilt
    SR=48000; TOTAL=T_; n=int(TOTAL*SR); src=open('/home/claude/ch1/mix3_ch1.py').read(); exec(src[src.index('def rd('):src.index('VT={k')]); exec(src[src.index('def lev('):src.index('voc=lev')])
    VT={}
    for k,f,a,b,t in D['V']:
        x=fade(rd(f,a if a else 0,b)); q=x[np.abs(x[:,0])>.01]; add(VT.setdefault(k,np.zeros((n,2),np.float32)),x*min(2.6,(.12/np.sqrt((q**2).mean()))**.8),t)
    LV=dict(na=(.135,R1,.10),grey=(.138,R2,.20),wh=(.105,R2,.55),lord=(.14,R2,.2),az=(.145,R1,.18),ya=(.14,R1,.16),sis=(.125,R1,.18),rk=(.135,R2,.18),jo=(.138,R1,.12),ab=(.135,R1,.13),abk=(.138,R2,.22)); voc=np.zeros((n,2),np.float32)
    for k,x in VT.items(): l,ir,w=LV[k]; x=lev(x,l); voc+=x+rev(x,ir)*w
    fx=np.zeros((n,2),np.float32); rng=np.random.default_rng(3)
    def boom(f0,f1,d): t=np.arange(int(3*SR))/SR; p=2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-t*5))/SR; y=np.tanh(np.sin(p)*np.exp(-t/d)*1.6)*np.minimum(1,t/.008); return np.stack([y,y],1).astype(np.float32)
    def whoosh(d): m=int(d*SR); x=np.cumsum(rng.standard_normal((m,2)).astype(np.float32),0); x-=np.stack([np.convolve(x[:,c],np.ones(400)/400,'same') for c in(0,1)],1); x/=np.abs(x).max(); return x*((np.arange(m)/m)**3)[:,None].astype(np.float32)
    def bell(f): t=np.arange(int(4*SR))/SR; y=sum(np.sin(2*np.pi*f*r*t)*g*np.exp(-t*d) for r,g,d in((1,1,.9),(2.01,.5,1.4),(2.76,.3,2.2),(5.4,.12,4)))*np.minimum(1,t/.004); return np.stack([y,y],1).astype(np.float32)
    for f,a,L,t,db in D.get('AM',[]):
        x=rd(f,a if a else 0,a+L)
        if len(x)<SR*.5: print('소리 없음',f); continue
        r=np.sqrt((x**2).mean())+1e-6
        if r<1e-4: continue
        add(fx,fade(np.tanh(x*(10**(db/20)/r)/.5)*.5,.3,.4),t)
    for t,g in D['BO']: add(fx,boom(72,30,1.4),t,g); add(fx,whoosh(1.2),max(0,t-1.15),g*.45)
    for t in D['BE']: add(fx,bell(196),t,.06)
    for b0,b1,g0,g1 in D.get('HB',[]):
        b=b0
        while b<b1: u=(b-b0)/(b1-b0); q=g0+(g1-g0)*u; add(fx,boom(66,44,.12),b,q); add(fx,boom(60,40,.10),b+.26,q*.65); b+=1.1-.3*u
    if 'GEM' in D:
        t=np.arange(int(4*SR))/SR
        for i,f in enumerate([523.3,587.3,659.3,784,880,1046.5,1174.7]):
            d=np.exp(-t*2.1)*np.minimum(1,t/.004); y=(np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*5))*d; p=.5+.35*np.sin(i*2*np.pi/7); add(fx,np.stack([y*(1-p),y*p],1).astype(np.float32),D['GEM']+.45+i*.26,.075)
        add(fx,rd('/home/claude/gemfx/out/cosmos.wav')[:int(5.6*SR)]*.40,0)
    mus=np.zeros((n,2),np.float32)
    for f,off,L,t0,lv,fi,fo in D['MU']:
        q=rd(f)[int(off*SR):int((off+L)*SR)]; q=q[:max(0,n-int(t0*SR))]; assert len(q)>SR*2,(f,off); q=sosfiltfilt(butter(2,45,'hp',fs=SR,output='sos'),q,axis=0); q=q-sosfiltfilt(butter(1,170,'lp',fs=SR,output='sos'),q,axis=0)*.32
        add(mus,fade((q/np.sqrt((q**2).mean())*lv).astype(np.float32),fi,fo),t0)
    h=SR//10; k=n//h; v=np.sqrt((voc[:k*h].reshape(k,h,2)**2).mean((1,2))); d=(v>.02).astype(float); w=np.hanning(13); w/=w.sum(); d=np.convolve(np.pad(np.convolve(np.pad(d,2),np.ones(5),'valid')>0,6,'edge').astype(float),w,'valid'); DK=np.interp(np.arange(n)/SR,(np.arange(k)+.5)*h/SR,10**(-7.5*d/20))[:,None].astype(np.float32)
    o=(mus*DK+(fx+rev(fx,R1)*.16)*np.sqrt(DK))*env([(0,1),(TOTAL-1.1,1),(TOTAL-.05,0)]); y=o+voc; pk=np.abs(y).max(); y=np.tanh(y*1.05)/1.05 if pk>.9 else y; y*=min(1,.87/np.abs(y).max())
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','aac','-b:a','160k',R+'/m.m4a'],check=True,input=y.astype(np.float32).tobytes())
    hp=butter(3,250,'hp',fs=SR,output='sos'); HP=lambda x:sosfiltfilt(hp,x,axis=0); vh,oh=HP(voc),HP(o); g=lambda x,a,b:20*np.log10(np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())+1e-9)
    e=0; w=[]
    for k,f,a,b,t in D['V']:
        gap=g(vh,t,t+b-a)-g(oh,t,t+b-a); x=rd(f,a if a else 0,b); m=np.abs(x).max(); w.append(f'{t:.1f}~{t+b-a:.1f} 차이 {gap:.0f}dB 끝 {np.abs(x[-1500:]).max()/m:.2f} 간격 {t-e:.2f}'); e=t+b-a
    print(NM,'peak',round(float(pk),2)); print('\n'.join('  '+q for q in w),flush=True)
