# 3장 보스 처치 후 "루비가 담은 진실"   사용: build_ch3o.py prep | still t,.. | video      (환경: CLEAN=1 입자 없이, CRF)
import sys; A=sys.argv[1:]; sys.argv=['x']+(['still',A[1]] if A[0]=='still' else [])
sys.path[:0]=['/home/claude/intro','/home/claude/ch2v']; import build3 as B, cv2, numpy as np, subprocess, os
R='/home/claude/ch3o'; W,H,F=1920,1080,30; TOTAL=136.0
class C(B.Clip):
    def __init__(s,n,a,L,out,mi=True):
        super().__init__(f'{R}/vid/{n}.mp4',a,L,out,mi); s.q=f'{R}/tmp/{n}_{a:.2f}_{out:.2f}.mp4'
src=open('/home/claude/ch1/build_ch1.py').read(); src=src[src.index('class Dive:'):src.index("if MODE=='open':")]
for a,b in(("s.g=C('gemrev',4.2,1.28,3.8)","s.g=cv2.imread(R+'/fx/ruby_full.png')"),('g=s.g.get(0,min(t,3.7))','g=s.g.copy()'),('[148,242,87]','[96,110,255]'),('[56,107,25]','[22,18,120]'),('[120,215,150]','[110,130,240]'),('[150,205,165]','[150,165,225]'),('[.42,.10,.55]','[.55,.45,.02]'),('(s.yy-549)/330','(s.yy-546)/337')): assert src.count(a)==1,a; src=src.replace(a,b)
exec(src)
class Van:   # 6: 손끝부터 번지던 투명함이 온몸을 덮고, 루비만 남는다
    T1=8.0
    def __init__(s): s.c=C('6',0,7.9,8.1); s.q=s.c.q; s.k=None
    def prep(s): s.c.prep()
    def get(s,u,t):
        if t<=s.T1: return s.c.get(u,t)
        if s.k is None:
            up=lambda n,m=1:cv2.resize(cv2.imread(f'{R}/fx/{n}.png',m),(W,H),interpolation=cv2.INTER_CUBIC); s.k=s.c.get(u,s.T1).astype(np.float32); s.p=up('plate').astype(np.float32); m=(up('m0',0)>127).astype(np.uint8); s.d=cv2.GaussianBlur(cv2.distanceTransform(m,cv2.DIST_L2,5),(0,0),2)
            e=cv2.morphologyEx(cv2.GaussianBlur(m*255,(0,0),2),cv2.MORPH_GRADIENT,np.ones((3,3),np.uint8)).astype(np.float32); s.e=cv2.GaussianBlur(e,(0,0),1.6); s.e=(s.e/s.e.max())[...,None]*np.float32([255,225,190]); s.r=(up('rubym',0)/255.).astype(np.float32)[...,None]
            y,x=np.mgrid[0:H,0:W].astype(np.float32); q=np.hypot(x-980,y-903); s.o=q/q.max(); g=np.exp(-(q/230)**2)[...,None]; s.g=g*np.float32([22,18,120])
        a=np.clip((t-s.T1)/1.9*1.35-s.o*.35-.0,0,1); a=(a*a*(3-2*a))[...,None]; f=s.k*(1-a)+s.p*a; f=f+s.e*(4*a*(1-a))*.42+s.e*a*.10*(1-B.sm(1.4,2.4,t-s.T1)); b=1+.12*np.sin((t-s.T1)*4)*B.sm(.8,1.4,t-s.T1); f=f*(1-s.r)+s.k*s.r*b+s.g*a*(.55+.12*np.sin((t-s.T1)*4))
        return np.clip(f,0,255).astype(np.uint8)
S=[(0,.1,Dive()),(3.1,.5,C('2',0,8.95,13.4)),(15.9,.6,C('3',0,7.95,9.0)),(24.2,.7,C('4',0,9.95,12.0)),(35.6,.6,C('5',0,8.95,10.1)),(45.1,.6,Van()),(55.2,.7,C('7',0,7.95,8.6)),(63.2,.6,C('8',0,7.95,9.4)),(72.2,.7,C('9',0,6.85,9.1)),(80.7,.7,C('10',0,7.95,8.8)),
   (88.9,.6,C('11',0,6.95,7.4)),(95.7,.6,C('12',0,6.95,8.1)),(103.2,.6,C('13',0,6.95,8.7)),(111.2,.7,C('14',0,7.95,9.7)),(120.0,1.0,C('15',0,4.95,5.45)),(124.6,1.0,C('16',0,6.95,8.4))]
k8,k15=9.4/7.95,5.45/4.95
V=[('orna',0,4.9,4.0),('orna',5.7,12.05,9.3),('orna',12.82,15.45,17.0),('orna',16.05,19.8,20.1),('grey',0,1.95,26.0),('grey',2.25,5.1,28.3),('grey',5.62,8.95,31.7),('grey',9.28,10.8,36.8),('grey',11.05,12.9,38.9),('grey',13.1,14.9,41.6),
   ('orna',20.4,25.4,46.8),('orna',26.03,29.3,56.4),('orna',29.85,31.7,60.2),('sis',1.05,2.0,63.2+2.42*k8-.52),('sis',2.52,3.55,63.2+2.80*k8-.05),('orna',32.13,34.65,68.4),('orna',35.13,38.0,73.4),('orna',38.24,40.75,76.7),('orna',41.25,45.2,82.4),
   ('orna',45.72,48.95,90.0),('orna',49.38,53.75,96.9),('rk',0,3.9,104.9),('rk',4.6,6.08,109.3),('orna',54.27,58.35,113.6),('sis',4.66,5.4,120+2.28*k15-.33),('sis',6.27,6.6,120+3.08*k15),('sis',6.66,7.05,120+3.74*k15-.03),('orna',58.85,61.6,127.0)]
V=[(a,b,c,round(d,2)) for a,b,c,d in V]
t8=[v[3] for v in V if v[0]=='sis']
SUB=[(3.9,8.9,'라칸은 본래, 부모를 잃고 배고픔에 굶주린 소년이었다.'),(9.2,12.0,'그에게 남은 것은 여동생뿐이었고,'),(12.1,15.8,'그가 사랑한 것도 오직 그 아이뿐이었다.'),(16.9,19.7,'남매는 매일 배고픔에 헐떡였다.'),(20.0,24.0,'그러나 아무도, 이 어린아이들을 돌보아 주지 않았다.'),
     (25.9,28.1,'회색 망토의 사내:  배고픈 것은 죄가 아니지.'),(28.2,31.3,'너희를 지켜 주지 않은 자들이 죄인이다.'),(31.6,35.1,'너희는… 그들에게 복수해야 한다.'),(36.7,38.7,'회색 망토의 사내:  이 돌을 받아라.'),(38.8,41.2,'너희를 지켜 줄 것이다.'),(41.5,44.0,'너희가 무엇을 하든…'),
     (46.7,52.1,'하지만 그 선택이 어떤 결과를 불러올지, 그는 알지 못했다.'),(56.3,59.9,'그날 밤 소년은, 처음으로 빵을 훔쳤다.'),(60.1,62.5,'아무도 그를 보지 못했다.'),(t8[0]+.1,68.1,'여동생:  오빠… 어디 있어?'),(68.3,71.4,'여동생도, 그를 보지 못했다.'),
     (73.3,76.5,'그의 보석은 항상 그의 곁에 머물며,'),(76.6,79.8,'그의 몸을 원래대로 돌려놓지 않았다.'),(82.3,86.9,'보이지 않는 오빠를 찾아 나선 동생은, 돌아오지 않았다.'),(89.9,93.7,'홀로 남은 그는, 빼앗고 또 빼앗았다.'),(96.8,101.8,'그가 길을 막자, 이번엔 다른 아이들이 굶주리고, 팔려 갔다.'),
     (104.8,109.0,'라칸:  아무리 먹어도… 배가 고프다.'),(109.2,111.0,'왜일까.'),(113.5,118.4,'그의 품에는, 동생에게 주지 못한 빵 하나가 남아 있었다.'),(t8[2]-.1,t8[4]+1.1,'오빠, 찾았다.'),(126.9,130.4,'그제야 그는, 배가 고프지 않았다.')]
B.S=S; B.TOTAL=TOTAL; sm=B.sm
import look as LK
if os.environ.get('CLEAN'): LK.G=[g*0 for g in LK.G]
KP=[(0,0),(1.7,0),(3.1,.4),(15.9,.4),(16.5,.35),(24.2,.35),(24.9,.3),(88.9,.3),(95.7,.35),(103.2,.3),(120,.3),(121,.15),(TOTAL,.15)]
def frame(T):
    f=B.frame(T)
    if 55.2<=T<63.9: u=sm(56,64,T); z=1+.10*u; f=cv2.warpAffine(f,np.float32([[z,0,800*(1-z)],[0,z,700*(1-z)]]),(W,H),flags=cv2.INTER_CUBIC)
    f=LK.look(f,float(np.interp(T,*zip(*KP))),int(round(T*F)))
    if 119.3<T<122: a=np.exp(-((T-120.35)/.5)**2)*.30; f=cv2.addWeighted(f,1-a,np.full_like(f,(190,225,250)),a,0)   # 빛이 번지며 동생이 나타난다
    if T>TOTAL-1.7: f=cv2.convertScaleAbs(f,alpha=1-sm(TOTAL-1.7,TOTAL-.1,T))
    return f
def ass():
    ts=B.ts; a=['[Script Info]','ScriptType: v4.00+',f'PlayResX: {W}',f'PlayResY: {H}','WrapStyle: 0','','[V4+ Styles]','Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
     'Style: Sub,Noto Sans CJK KR,68,&H00E8F2F6,&H000000FF,&H00101010,&H96000000,0,0,0,0,100,100,1,0,1,3.8,1.8,2,90,90,62,1','','[Events]','Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text']
    for x,y,s in SUB: a.append(f'Dialogue: 0,{ts(x)},{ts(y)},Sub,,0,0,0,,{{\\fad(180,220)}}{s}')
    open(f'{R}/truth.ass','w',encoding='utf-8').write('\n'.join(a)+'\n')
if __name__=='__main__':
    ass(); os.makedirs(R+'/tmp',exist_ok=True)
    if A[0]=='prep':
        for _,_,c in S[1:]: c.prep(); print(c.q,flush=True)
    elif A[0]=='still':
        L=[]
        for t in B.ONLY:
            cv2.imwrite('/tmp/_s.png',frame(t)); subprocess.run(['ffmpeg','-loglevel','error','-y','-i','/tmp/_s.png','-vf',f'setpts=PTS+{t}/TB,ass={R}/truth.ass,scale=640:-1','/tmp/_t.png'],check=True,stdin=subprocess.DEVNULL); L.append(cv2.imread('/tmp/_t.png')); cv2.putText(L[-1],f'{t:.1f}',(8,24),0,.7,(0,255,255),2)
        while len(L)%3: L.append(L[0]*0)
        cv2.imwrite('/tmp/c3o.jpg',np.vstack([np.hstack(L[i:i+3]) for i in range(0,len(L),3)]),[1,90])
    else:
        p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-vf',(f'setpts=PTS+{int(os.environ["F0"])/F}/TB,' if 'F0' in os.environ else '')+f'ass={R}/truth.ass'+(',setpts=PTS-STARTPTS' if 'F0' in os.environ else '')]+'-c:v libsvtav1 -preset 5 -crf 36 -g 90 -svtav1-params tune=0:enable-overlays=1:scd=1 -pix_fmt yuv420p -video_track_timescale 15360'.split()+[f'{R}/'+os.environ.get('OUT','av.mp4')],stdin=subprocess.PIPE)
        for n in range(int(os.environ.get('F0',0)),int(os.environ.get('F1',round(TOTAL*F)))): p.stdin.write(frame(n/F).tobytes())
        p.stdin.close(); p.wait(); print('done',flush=True)
