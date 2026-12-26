# 3장 시작 영상 "본능의 도시"   사용: build_ch3.py prep | still t,t,.. | video
import sys; A=sys.argv[1:]; sys.argv=['x']+(['still',A[1]] if A[0]=='still' else [])
sys.path[:0]=['/home/claude/intro','/home/claude/ch2v']; import build3 as B, cv2, numpy as np, subprocess, os
R='/home/claude/ch3v'; W,H,F=1920,1080,30; TOTAL=69.8
class C(B.Clip):
    def __init__(s,n,a,L,out,mi=True):
        super().__init__(f'{R}/vid/{n}.mp4',a,L,out,mi); s.q=f'{R}/tmp/{n}_{a:.2f}_{out:.2f}.mp4'
S=[(0,.1,C('1',0,7.95,9.1)),(8.3,.8,C('2',0,7.95,9.1)),(16.6,.8,C('3',0,8.95,9.7)),(26.2,.0,C('4',0,7.95,7.8)),(33.4,.6,C('5',0,8.95,9.4)),(42.2,.35,C('6',0,6.3,7.95)),(49.5,.65,C('7',0,7.95,9.8)),(58.4,.9,C('8',0,9.95,11.5))]
V=[('a',0,2.5,1.5),('a',3.2,6.8,4.6),('a',7.4,11.8,9.9),('a',12.4,13.5,18.0),('a',13.8,16.1,19.6),('a',16.8,19.7,27.6),('a',20.05,25.45,35.0),('a',26.0,29.85,44.3),('a',30.45,32.75,51.3),('a',32.9,34.8,54.4),('a',35.35,39.85,60.4)]
SUB=[(1.4,4.1,'땅이 메마른 도시, 아인샘.'),(4.5,8.0,'땅이 메마른 만큼, 곡식 창고도 메말랐다.'),(9.8,14.2,'아인샘의 마차는, 동쪽의 큰 도시 카르세드로 향했다.'),(17.9,21.8,'협곡의 밤, 보이지 않는 손이 길을 막았다.'),(27.5,30.5,'길이 막힌 도시는, 문을 걸어 잠갔고,'),
     (34.9,40.4,'식량을 구하던 사람들은, 아이나 여자 할 것 없이 헐값에 팔려 갔다.'),(44.2,48.2,'사람들은 배고픔에, 먹을 것만 있으면 덤벼들었다.'),(51.2,56.3,'하루가 가고 한 달이 가도… 마차는 돌아오지 않았다.'),(60.3,64.8,'가디언은, 돌아오지 않는 마차를 찾아 동쪽으로 떠났다.')]
B.S=S; B.TOTAL=TOTAL; sm=B.sm
import look as LK
CLEAN=os.environ.get('CLEAN')
if CLEAN: LK.G=[g*0 for g in LK.G]   # 입자 없이: 입자는 게임 화면에서 덧입힌다
KP=[(0,.45),(8.5,.45),(9,.3),(16.8,.3),(17.4,.35),(49.5,.35),(50.1,.3),(58.6,.3),(59.2,.55),(TOTAL,.55)]
EY=np.load(f'{R}/eyes.npy'); K6=7.95/6.3
def eyes(f,T):   # 배고픈 눈에 번지는 붉은 빛
    t=(T-42.2)/K6; n=t*24
    if t<3.45 or n>len(EY)-1: return f
    a0=sm(3.45,4.7,t)*(1-.0*t); L=np.zeros((H//2,W//2,3),np.float32)
    for i in range(9):
        x,y=[np.interp(n,np.arange(len(EY)),EY[:,i,k]) for k in (0,1)]; a=a0*(.82+.18*np.sin(T*7+i*1.9))*(1 if i!=6 else 1-sm(5.0,5.5,t))
        if y<8: continue
        X,Y=x*W/1344/2,y*H/768/2
        for r,g,c in ((1.5,.72,(40,80,255)),(3.6,.55,(14,28,255)),(12,.15,(8,12,255))):
            m=int(r*3.2)+1; x0,y0=int(X)-m,int(Y)-m
            if x0<0 or y0<0 or x0+2*m>=W//2 or y0+2*m>=H//2: continue
            yy,xx=np.mgrid[y0:y0+2*m,x0:x0+2*m].astype(np.float32); G=np.exp(-((xx-X)**2+((yy-Y)*1.25)**2)/(2*r*r))*g*a; L[y0:y0+2*m,x0:x0+2*m]+=G[...,None]*np.float32(c)
    f=cv2.add(f,cv2.resize(np.clip(L,0,255).astype(np.uint8),(W,H),interpolation=cv2.INTER_CUBIC)); q=a0*.22; return cv2.transform(f,np.float32([[1-q*.8,0,0],[0,1-q*.7,0],[0,0,1+q*.15]]))
def frame(T):
    f=B.frame(T)
    if 42.55<T<49.6: f=eyes(f,T)
    f=LK.look(f,float(np.interp(T,*zip(*KP))),int(round(T*F)))
    if 24.0<T<26.2:   # 등불이 깜박이다 꺼진다
        o=sm(25.25,25.45,T); fl=0 if T<24.2 else (.30*(np.sin(T*41)>.2)+.18*(np.sin(T*67)>.5))*sm(24.2,25.2,T); d=max(fl*(1-o),o*.80); g=cv2.cvtColor(f,cv2.COLOR_BGR2GRAY)[...,None].repeat(3,2); m=cv2.addWeighted(f,.35,cv2.transform(g,np.diag([1.25,.95,.75]).astype(np.float32)),.65,0); f=cv2.addWeighted(f,1-d,m,d*.42,0); 
        if o>0:   # 꺼진 등
            x0,y0,m=1030,402,150; p=f[y0-m:y0+m,x0-m:x0+m]; yy,xx=np.mgrid[-m:m,-m:m].astype(np.float32); w=(np.clip(1.25-np.hypot(xx,yy)/m,0,1)*o)[...,None]; f=f.copy(); f[y0-m:y0+m,x0-m:x0+m]=(p*(1-w)+np.minimum(p,42+p*.10)*w).astype(np.uint8)
        f=cv2.convertScaleAbs(f,alpha=1-sm(25.7,26.15,T))
    if 26.2<=T<26.9: f=cv2.convertScaleAbs(f,alpha=sm(26.2,26.9,T))
    if T<1.3: f=cv2.convertScaleAbs(f,alpha=sm(.15,1.3,T))
    if T>TOTAL-1.3: f=cv2.convertScaleAbs(f,alpha=1-sm(TOTAL-1.3,TOTAL-.1,T))
    return f
def ass():
    ts=B.ts; a=['[Script Info]','ScriptType: v4.00+',f'PlayResX: {W}',f'PlayResY: {H}','WrapStyle: 0','','[V4+ Styles]','Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
     'Style: Sub,Noto Sans CJK KR,68,&H00E8F2F6,&H000000FF,&H00101010,&H96000000,0,0,0,0,100,100,1,0,1,3.8,1.8,2,90,90,62,1',
     'Style: ChS,Noto Serif CJK KR,44,&H00A8CCE0,&H000000FF,&H00141A22,&H00000000,0,0,0,0,100,100,14,0,1,2,3,5,0,0,0,1',
     'Style: Ch,Noto Serif CJK KR,92,&H00A0D8F0,&H000000FF,&H00141A22,&H00000000,1,0,0,0,100,100,16,0,1,3,4,5,0,0,0,1','','[Events]','Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text']
    for x,y,s in SUB: a.append(f'Dialogue: 0,{ts(x)},{ts(y)},Sub,,0,0,0,,{{\\fad(180,220)}}{s}')
    a.append(f'Dialogue: 1,{ts(65.0)},{ts(TOTAL)},ChS,,0,0,0,,{{\\pos(960,820)\\fad(900,700)\\blur.6}}3장'); a.append(f'Dialogue: 1,{ts(65.3)},{ts(TOTAL)},Ch,,0,0,0,,{{\\pos(960,918)\\fad(1000,700)\\blur.8}}본능의 도시')
    open(f'{R}/open.ass','w',encoding='utf-8').write('\n'.join(a)+'\n')
if __name__=='__main__':
    ass()
    if A[0]=='prep':
        for _,_,c in S: c.prep(); print(c.q,flush=True)
    elif A[0]=='still':
        for t in B.ONLY:
            f=frame(t); cv2.imwrite('/tmp/_s.png',f); subprocess.run(['ffmpeg','-loglevel','error','-y','-i','/tmp/_s.png','-vf',f'setpts=PTS+{t}/TB,ass={R}/open.ass',f'/tmp/c3_{t:.1f}.jpg'],check=True)
    else:
        X='-c:v libx264 -preset slow -b:v 6250k -maxrate 14M -bufsize 20M -profile:v high -level 4.0 -pix_fmt yuv420p -g 60 -video_track_timescale 15360'.split()
        p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-vf',f'ass={R}/open.ass','-c:v','libx264','-preset','veryfast','-crf',os.environ.get('CRF','8'),'-pix_fmt','yuv420p',f'{R}/open_v.mp4'],stdin=subprocess.PIPE)
        for n in range(int(TOTAL*F)): p.stdin.write(frame(n/F).tobytes())
        p.stdin.close(); p.wait(); print('done',flush=True)
