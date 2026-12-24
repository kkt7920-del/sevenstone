# 라스트 가디언 인트로 3판 (2026-12-24): 우주 → 행성 → 창조 → 가디언 → 타락 → 어둠 속 한 점의 빛 → 보내심 → 일곱 보석
import cv2, numpy as np, subprocess, os, sys, glob
R='/home/claude/intro'; G='/home/claude/gemfx'; W,H,F=1920,1080,30; TOTAL=123.5
ONLY=[float(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 and sys.argv[1]=='still' else None
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(min(1,max(0,(x-a)/(b-a))))
def clean(p):   # 예전 그림에 박힌 검은 점·노란 점을 지운다
    a=cv2.imread(p)
    if '/x_s' in p or p.endswith('.webp'): return a
    g=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY); bh=cv2.morphologyEx(g,cv2.MORPH_BLACKHAT,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
    b=a.astype(np.int16); yel=((b[...,2]-b[...,0]>90)&(b[...,1]-b[...,0]>60)&(cv2.morphologyEx(g,cv2.MORPH_TOPHAT,np.ones((9,9),np.uint8))>14))
    m=np.zeros_like(g)
    for q in (((bh>22)&(g<34)),yel):
        n,l,s,_=cv2.connectedComponentsWithStats(q.astype(np.uint8),connectivity=8)
        ok=[i for i in range(1,n) if s[i,4]<=40 and s[i,2]<=8 and s[i,3]<=8 and abs(s[i,2]-s[i,3])<=2]
        m|=np.isin(l,ok).astype(np.uint8)
    return cv2.inpaint(a,cv2.dilate(m,np.ones((5,5),np.uint8)),4,cv2.INPAINT_TELEA)
rng=np.random.default_rng(5)
def fogtex():
    s=np.zeros((540,1920),np.float32); a=1
    for k in (5,10,20,40):
        n=rng.random((k,k*3)).astype(np.float32); n=np.hstack([n,n[:,:2]]); u=cv2.resize(n,(int(1920*(k*3+2)/(k*3)),540),interpolation=cv2.INTER_CUBIC)[:,:1920]; s+=u*a; a*=.55
    s=(s-s.min())/(s.max()-s.min()); return np.clip((s-.42)*2.0,0,1)
FOG=fogtex(); YM=np.linspace(0,1,540,dtype=np.float32)[:,None]
class Still:
    def __init__(s,p,a,b,fog=.10,fc=(200,205,210),motes=0,mc=(150,210,255),fy=.35):
        s.p,s.a,s.b,s.fog,s.fc,s.mo,s.mc,s.fy=p,a,b,fog,np.array(fc,np.float32),motes,np.array(mc,np.float32),fy; s.im=None
    def get(s,u,t):
        if s.im is None:
            s.im=clean(p:=f'{R}/{s.p}' if '/' not in s.p else s.p); s.M=rng.random((max(s.mo,1),5))
        e=u*u*(3-2*u)*.55+u*.45; z=s.a[2]*(s.b[2]/s.a[2])**e; cx=s.a[0]+(s.b[0]-s.a[0])*e; cy=s.a[1]+(s.b[1]-s.a[1])*e
        h,w=s.im.shape[:2]; k=max(W/w,H/h)*z; hw,hh=W/2/k/w,H/2/k/h; cx=min(1-hw,max(hw,cx)); cy=min(1-hh,max(hh,cy))
        o=cv2.warpAffine(s.im,np.float32([[k,0,W/2-cx*w*k],[0,k,H/2-cy*h*k]]),(W,H),flags=cv2.INTER_CUBIC if k>=1 else cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE)
        if s.fog>0:
            f=np.roll(FOG,int(t*26),1)*.6+np.roll(FOG[:,::-1],-int(t*15)+500,1)*.6; f=f*s.fog*np.clip((YM-s.fy)/.35,0,1)
            L=(f[...,None]*s.fc); o=cv2.add(o,cv2.resize(np.clip(L,0,255).astype(np.uint8),(W,H),interpolation=cv2.INTER_CUBIC))
        if s.mo:
            l=np.zeros((H//2,W//2,3),np.uint8)
            for x,y,r,v,ph in s.M:
                X=(x+.018*np.sin(t*.7+ph*9)+t*.006*(v-.3))%1*W/2; Y=(y-t*.022*(.4+v))%1*H/2; A=(.35+.65*np.sin(t*1.6+ph*20)**2)*(.25+.75*r**3)
                cv2.circle(l,(int(X*8),int(Y*8)),int((.7+2.0*r**4)*8),tuple(float(c*A) for c in s.mc),-1,cv2.LINE_AA,3)
            l=cv2.add(l,cv2.GaussianBlur(l,(0,0),4)); o=cv2.add(o,cv2.resize(l,(W,H),interpolation=cv2.INTER_LINEAR))
        return o
class Clip:   # 필요한 길이로 늘린 뒤 사이 그림을 만들어 끊기지 않게
    def __init__(s,p,a,L,out,mi=True):
        s.q=f'{R}/v3/{os.path.basename(p)[:-4]}_{out:.2f}.mp4'.replace(' ','_'); s.v=None; s.i=-1; s.A=(p,a,L,out,mi)
    def prep(s):
        p,a,L,out,mi=s.A
        if not os.path.exists(s.q):
            k=out/L; vf=f'trim={a}:{a+L},setpts=(PTS-STARTPTS)*{k:.5f},'+('minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1' if mi else 'fps=30')+f',scale={W}:{H}:flags=lanczos'
            subprocess.run(['ffmpeg','-loglevel','error','-y','-i',p,'-an','-vf',vf,'-c:v','libx264','-crf','10','-preset','veryfast','-pix_fmt','yuv420p',s.q],check=True)
    def get(s,u,t):
        n=int(round(t*30)); s.prep()
        if s.v is None or n<s.i: s.v=cv2.VideoCapture(s.q); s.i=-1; s.f=None
        if ONLY and n>s.i+1: s.v.set(cv2.CAP_PROP_POS_FRAMES,n); s.i=n-1
        while s.i<n:
            ok,f=s.v.read(); s.i+=1
            if ok: s.f=f
        return s.f.copy()
class Black:
    def get(s,u,t): return np.zeros((H,W,3),np.uint8)
class Ring:
    K=['1light','2sky','3land','4star','5nature','6animal','7guard']; C=[(90,200,255),(255,170,70),(50,130,255),(255,110,110),(110,230,110),(70,80,255),(255,100,190)]
    def __init__(s): s.g=None
    def load(s):
        s.g=[[cv2.imread(f) for f in sorted(glob.glob(f'{G}/gem7/{k}/0*.png'))] for k in s.K]
        s.bg=np.zeros((H,W,3),np.uint8)
        for _ in range(420):
            x,y,b=rng.random(3); v=int(30+150*b**5); cv2.circle(s.bg,(int(x*W*8),int(y*H*8)),int((.5+.8*b**6)*8),(v,v,int(v*.93)),-1,cv2.LINE_AA,3)
        l=np.zeros((H,W,3),np.uint8); c=(960*8,392*8)
        for r,w,a in ((288,2,.75),(280,1,.45),(150,1,.40),(143,2,.6),(352,1,.25)): cv2.circle(l,c,r*8,(int(120*a),int(190*a),int(245*a)),w,cv2.LINE_AA,3)
        P=[(960+288*np.sin(i*2*np.pi/7),392-288*np.cos(i*2*np.pi/7)) for i in range(7)]
        for i in range(7): cv2.line(l,tuple(int(v*8) for v in P[i]),tuple(int(v*8) for v in P[(i+3)%7]),(34,54,74),1,cv2.LINE_AA,3)
        s.ln=cv2.add(l,cv2.GaussianBlur(l,(0,0),7))
        y,x=np.mgrid[0:H//2,0:W//2].astype(np.float32); r=np.hypot(x-480,y-196); an=np.arctan2(y-196,x-480); s.core=(np.exp(-(r/9)**2)*1.2+np.exp(-r/26)*.55+np.exp(-r/90)*.18+np.exp(-r/60)*np.abs(np.cos(an*3.5))**24*.5)[...,None]*np.array([150,215,255],np.float32)
    def get(s,u,t):
        if s.g is None: s.load()
        o=cv2.convertScaleAbs(s.bg,alpha=sm(0,1.5,t)*.9); on=sm(3.0,4.6,t)
        if on>0: o=cv2.add(o,cv2.convertScaleAbs(s.ln,alpha=on*(1+.10*np.sin(t*1.7))))
        gl=np.zeros((H//4,W//4,3),np.uint8); k=sm(.6,3.9,t); rr=560+(288-560)*k; rot=-1.35*(1-k)
        spr=[]
        for i in range(7):
            ap=sm(.10+i*.26,.75+i*.26,t)
            if ap<=0: continue
            a=i*2*np.pi/7+rot; x=960+rr*np.sin(a)*(1+.25*(1-k)); y=392-rr*np.cos(a)*(1-.42*(1-k)); fl=np.exp(-((t-(.45+i*.26))/.22)**2); st=np.exp(-((t-4.0)/.35)**2)
            sc=(.60+.12*k); n=len(s.g[i]); q=min(n-1.001,t*8+0); j=int(q); w=q-j; im=cv2.addWeighted(s.g[i][j],1-w,s.g[i][j+1],w,0)
            cv2.circle(gl,(int(x*2),int(y*2)),int(26*8),tuple(float(c*(.34*ap+.7*fl+.45*st)) for c in s.C[i]),-1,cv2.LINE_AA,3)
            spr.append((im,x,y,sc*(1+.05*fl),ap*(1+.8*fl+.35*st)))
        o=cv2.add(o,cv2.resize(cv2.GaussianBlur(gl,(0,0),19),(W,H),interpolation=cv2.INTER_CUBIC))
        for im,x,y,sc,a in spr:
            hN=im.shape[0]/2; S=cv2.warpAffine(im,np.float32([[sc,0,x-hN*sc],[0,sc,y-hN*sc]]),(W,H),flags=cv2.INTER_AREA); cut=cv2.threshold(cv2.cvtColor(S,cv2.COLOR_BGR2GRAY),26,255,cv2.THRESH_BINARY)[1]
            cut=cv2.GaussianBlur(cv2.morphologyEx(cut,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)),(0,0),.9); x0,x1,y0,y1=max(0,int(x-120)),min(W,int(x+120)),max(0,int(y-120)),min(H,int(y+120))
            if x1<=x0 or y1<=y0: continue
            m=(cut[y0:y1,x0:x1,None].astype(np.float32)/255)*min(1,a); o[y0:y1,x0:x1]=np.clip(o[y0:y1,x0:x1]*(1-m)+np.maximum(S[y0:y1,x0:x1].astype(np.float32)*a*1.05,0)*np.maximum(m,.0),0,255).astype(np.uint8)
        c=sm(3.7,4.3,t)*(.8+.2*np.sin(t*2.1))+1.5*np.exp(-((t-4.05)/.30)**2)
        if c>.01: o=cv2.add(o,cv2.resize(np.clip(s.core*c,0,255).astype(np.uint8),(W,H),interpolation=cv2.INTER_LINEAR))
        return o
OLD='/home/claude/evenstone/intro/'
warm=(130,190,235); cold=(215,205,195)
# 시작 시각, 겹침, 장면
V=lambda n,a,L,o:Clip(f'{R}/v3/gen/{n}.mp4',a,L,o)
S=[(0.0,.1,Black()),
 (1.0,.1,Clip(G+'/out/cosmos.mp4',0,12.53,12.53,False)),
 (13.40,.7,V('stars',0,5.0,4.15)),
 (16.90,.6,V('nature',0,4.4,3.15)),
 (19.40,.6,V('animals',.2,3.6,3.6)),
 (22.20,.7,Clip(R+'/s_b.mp4',0,5.1,7.2)),
 (28.40,.9,V('guardians',0,7.2,7.1)),
 (34.40,.8,Clip(G+'/out/cosmos.mp4',2.2,4.2,5.0)),
 (38.90,.8,Clip(R+'/s_c.mp4',0,2.6,4.0)),
 (42.35,.6,V('planetrev',0,3.55,4.6)),
 (46.35,.6,Clip(R+'/s_c.mp4',2.6,2.5,4.85)),
 (50.70,.5,V('hands',0,7.1,6.7)),
 (56.90,.4,Clip('/tmp/인트로 8번 갈라지는 보석.mp4',0,5.46,5.5)),
 (61.00,.5,Clip(R+'/s_e.mp4',.2,4.2,3.55)),
 (64.00,.5,Clip(R+'/s_f.mp4',2.3,2.8,3.35)),
 (66.90,.4,Clip(R+'/s_g.mp4',.8,4.0,3.1)),
 (69.50,.4,V('tower',.2,3.6,2.65)),
 (71.65,.4,V('desert',.2,3.4,2.5)),
 (73.65,.4,V('lakeb',.2,4.8,2.2)),
 (75.35,.4,V('forest',.3,3.0,2.2)),
 (77.05,.4,V('famine',.2,3.2,3.05)),
 (79.50,.5,Clip(R+'/s_h.mp4',0,5.1,6.4)),
 (85.10,.7,Clip(G+'/out/dark.mp4',0,12.7,12.7,False)),
 (97.30,.5,Clip(R+'/s_l.mp4',0,2.4,4.9)),
 (101.60,.5,V('glove',0,4.6,4.1)),
 (105.10,.5,V('l1',0,5.1,5.1)),
 (109.30,.8,Black()),
 (113.90,.5,Ring())]
def frame(T):
    i=max(k for k in range(len(S)) if S[k][0]<=T); t0,x,c=S[i]; e=S[i+1][0]+S[i+1][1] if i+1<len(S) else TOTAL
    o=c.get(min(1,(T-t0)/(e-t0)),T-t0)
    if i and T<t0+x:
        p0,_,pc=S[i-1]; p=pc.get(min(1,(T-p0)/(t0+x-p0)),T-p0); w=(T-t0)/x; w=w*w*(3-2*w); o=cv2.addWeighted(o,w,p,1-w,0)
    return o
# 내레이션 구절: (파일, 시작, 끝, 놓을 시각)
N=[(1, 0, 4.25, 0.9), (1, 4.42, 6.35, 5.75), (1, 6.35, 8.33, 8.0), (1, 8.33, 10.45, 10.45), (1, 10.45, 13.28, 14.05), (1, 13.28, 15.34, 17.05), (1, 15.34, 17.7, 19.55), (1, 17.9, 18.58, 22.0), (1, 20.03, 24.15, 22.86), (1, 24.15, 30.4, 28.0), (4, 0, 7.9, 34.8), (4, 8.3, 16.05, 42.7), (2, 8.8, 15.3, 50.5), (4, 16.4, 26.04, 56.9), (2, 21.35, 28.05, 67.1), (2, 28.05, 34.1, 73.65), (2, 34.1, 39.4, 79.9), (3, 0, 7.05, 85.9), (3, 7.05, 11.05, 93.2), (3, 11.05, 15.5, 97.6), (3, 15.5, 19.0, 101.7), (3, 19.0, 23.1, 105.1), (3, 23.1, 26.8, 109.9), (3, 26.8, 29.95, 117.1)]
SUB=[(0.9, 5.1, '엘은 말씀으로 태초를 창조하였다.'), (5.85, 7.75, '첫째 날은 빛,'), (8.15, 10.1, '둘째 날은 하늘,'), (10.6, 13.1, '셋째 날은 땅.'), (14.2, 16.75, '넷째 날은 별과 달,'), (17.2, 19.25, '다섯째 날은 자연,'), (19.65, 21.95, '여섯째 날은 동물,'), (22.05, 27.3, '그리고 엘은 자신을 닮은 가디언을 지었다.'), (28.3, 34.3, '엘은 이레의 힘을 일곱 보석에 담아, 가디언에게 맡겼다.'), (34.8, 39.3, '엘은 자신이 모든 것의 근본임을 알려 주기 위해,'), (39.4, 42.45, '세상 한가운데 나무를 두었다.'), (42.85, 46.45, '가디언들은 모든 것을 다스릴 수 있었지만,'), (46.6, 50.4, '그 권한이 누구에게 있는지 잊지 않도록.'), (50.85, 56.65, '그러나 가디언들은 엘을 바라보는 대신, 스스로 엘이 되고 싶었다.'), (57.15, 60.5, '마음이 돌아서자 보석은 깨어지고,'), (60.65, 66.7, '선함과 생명은 파괴가 되어 세상 가운데 나타나게 되었다.'), (67.4, 73.5, '빛은 우상이 되고, 하늘은 절망을 내리며, 땅은 기근을 불렀다.'), (73.95, 79.5, '별은 꺼지고, 자연은 시들고, 동물은 본능만 남았다.'), (80.1, 85.0, '그리고 일곱 악함의 가디언이, 그 위에 섰다.'), (85.9, 92.6, '세상은 지은 이를 잊었고, 사람은 스스로 그 어둠을 이길 수 없었다.'), (93.6, 96.9, '그러나 엘은, 세상을 버리지 않았다.'), (98.0, 101.4, '그때, 엘은 한 자녀를 세상에 보냈다.'), (102.1, 105.1, '잃어버린 선함과 생명을 되찾고,'), (105.3, 109.0, '무너진 세상에, 엘의 영광을 회복하도록.')]
ts=lambda x:f'{int(x//3600)}:{int(x%3600//60):02d}:{x%60:05.2f}'
def ass():
    a=['[Script Info]','ScriptType: v4.00+',f'PlayResX: {W}',f'PlayResY: {H}','WrapStyle: 0','','[V4+ Styles]','Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
     'Style: Sub,Noto Sans CJK KR,46,&H00E8F2F6,&H000000FF,&H00101010,&H96000000,0,0,0,0,100,100,1,0,1,2.6,1.5,2,160,160,70,1',
     'Style: Ask,Noto Serif CJK KR,72,&H00D8EAF4,&H000000FF,&H00000000,&H00000000,0,0,0,0,100,100,6,0,1,0,0,5,120,120,0,1',
     'Style: Title,Cinzel,132,&H0090D2EE,&H000000FF,&H00141A22,&H00000000,1,0,0,0,100,100,12,0,1,3,4,2,0,0,168,1','','[Events]','Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text']
    for x,y,s in SUB: a.append(f'Dialogue: 0,{ts(x)},{ts(y)},Sub,,0,0,0,,{{\\fad(180,220)}}{s}')
    a.append(f'Dialogue: 0,{ts(110.4)},{ts(113.8)},Ask,,0,0,0,,{{\\fad(700,600)\\blur.6}}너의 마음에, 무엇을 담겠는가.')
    a.append(f'Dialogue: 0,{ts(117.25)},{ts(120.5)},Sub,,0,0,0,,{{\\fad(180,220)}}여정이 지금 시작된다.')
    a.append(f'Dialogue: 1,{ts(117.6)},{ts(TOTAL)},Title,,0,0,0,,{{\\fad(1300,900)\\blur1.2}}LAST GUARDIAN')
    open(f'{R}/subs3.ass','w',encoding='utf-8').write('\n'.join(a)+'\n')
if __name__=='__main__':
    ass()
    if ONLY:
        L=[]
        for T in ONLY: L.append(cv2.resize(frame(T),(640,360),interpolation=cv2.INTER_AREA)); cv2.putText(L[-1],f'{T:.1f}',(8,24),0,.7,(0,255,255),2)
        while len(L)%4: L.append(L[0]*0)
        cv2.imwrite('/tmp/v3s.jpg',np.vstack([np.hstack(L[i:i+4]) for i in range(0,len(L),4)]),[1,88])
    elif sys.argv[1]=='video':
        p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-vf',f'ass={R}/subs3.ass,fade=t=out:st={TOTAL-1.2:.2f}:d=1.2','-c:v','libx264','-preset','medium','-crf','17','-profile:v','high','-level','4.0','-g','60','-pix_fmt','yuv420p',f'{R}/v3/video.mp4'],stdin=subprocess.PIPE)
        for n in range(int(round(TOTAL*F))): p.stdin.write(frame(n/F).tobytes())
        p.stdin.close(); p.wait()
