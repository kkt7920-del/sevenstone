# 4장 시작 영상 "신이 된 사람"   사용: build_ch4.py prep | still t,t,.. | video
import sys; A=sys.argv[1:]; sys.argv=['x']+(['still',A[1]] if A[0]=='still' else [])
sys.path[:0]=['/home/claude/intro','/home/claude/ch2v']; import build3 as B, cv2, numpy as np, subprocess, os
R='/home/claude/ch4v'; W,H,F=1920,1080,30; TOTAL=75.6
class C(B.Clip):
    def __init__(s,n,a,L,out,mi=True):
        super().__init__(f'{R}/'+('vid2' if n in '89' else 'vid')+f'/{n}.mp4',a,L,out,mi); s.q=f'{R}/tmp/{n}_{a:.2f}_{out:.2f}.mp4'
S=[(0,.1,C('1h',1.75,2.75,3.2)),(3.0,.2,C('1',2.64,2.2,2.8)),(5.6,.2,C('1s',1.0,2.8,3.1)),(8.0,.6,C('2n',0,7.4,9.0)),(16.3,.7,C('3',0,7.95,8.8)),(24.4,.7,C('4',0,7.95,8.7)),(32.3,.8,C('5',0,7.9,9.3)),(40.9,.7,C('6n',0,7.2,8.0)),(48.2,.7,C('7n',0,7.9,8.0)),(55.6,.6,C('8n',0,9.35,9.6)),(64.5,.7,C('9n',0,9.3,11.2))]
V=[('orna',0,3.62,1.6),('orna',4.17,5.9,9.1),('orna',6.08,9.85,11.05),('orna',10.33,14.85,18.0),('orna',15.58,19.75,26.0),('orna',20.2,24.42,34.3),('orna',24.95,28.95,42.4),('orna',29.43,32.7,49.8),('orna',33.2,33.78,57.1),('orna',33.88,35.95,58.5),('orna',36.5,39.25,66.2)]
SUB=[(1.5,5.4,'라칸으로 인해, 서로 빼앗고 빼앗기던 도시.'),(9.0,10.95,'그 가운데서 아벨은,'),(11.0,15.2,'곡식 창고를 열어 사람들에게 나누어 주던 사람이었다.'),(17.9,22.9,'그는 엘을 섬기며, 다른 이들에게 모범이 되는 사람이었다.'),(25.9,30.6,'그러던 어느 날, 먼 곳에서 도움을 청하는 편지가 왔다.'),(34.2,38.9,'편지를 읽은 그는, 그 길로 조용히 도시를 떠났다.'),
     (42.3,46.8,'석 달이 지나도록, 그에게서는 아무 소식도 없었다.'),(49.7,53.5,'그런데 어느 날, 뜻밖의 소문이 들려왔다.'),(57.0,61.0,'그가… 신이 되어 있다는 소식이었다.'),(66.1,69.3,'그 소문의 진실은, 무엇일까.')]
B.S=S; B.TOTAL=TOTAL; sm=B.sm
import look as LK
CLEAN=os.environ.get('CLEAN')
if CLEAN: LK.G=[g*0 for g in LK.G]   # 입자 없이: 입자는 게임 화면에서 덧입힌다
KP=[(0,.4),(8,.4),(8.6,.25),(24.4,.25),(25,.35),(40.9,.35),(41.5,.3),(55.6,.3),(56.2,.2),(64.5,.2),(65.2,.4),(TOTAL,.4)]
def frame(T):
    f=B.frame(T)
    f=LK.look(f,float(np.interp(T,*zip(*KP))),int(round(T*F)))
    if T<1.3: f=cv2.convertScaleAbs(f,alpha=sm(.15,1.3,T))
    if T>TOTAL-1.3: f=cv2.convertScaleAbs(f,alpha=1-sm(TOTAL-1.3,TOTAL-.1,T))
    return f
def ass():
    ts=B.ts; a=['[Script Info]','ScriptType: v4.00+',f'PlayResX: {W}',f'PlayResY: {H}','WrapStyle: 0','','[V4+ Styles]','Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
     'Style: Sub,Noto Sans CJK KR,68,&H00E8F2F6,&H000000FF,&H00101010,&H96000000,0,0,0,0,100,100,1,0,1,3.8,1.8,2,90,90,62,1',
     'Style: ChS,Noto Serif CJK KR,44,&H00A8CCE0,&H000000FF,&H00141A22,&H00000000,0,0,0,0,100,100,14,0,1,2,3,5,0,0,0,1',
     'Style: Ch,Noto Serif CJK KR,92,&H00A0D8F0,&H000000FF,&H00141A22,&H00000000,1,0,0,0,100,100,16,0,1,3,4,5,0,0,0,1','','[Events]','Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text']
    for x,y,s in SUB: a.append(f'Dialogue: 0,{ts(x)},{ts(y)},Sub,,0,0,0,,{{\\fad(180,220)}}{s}')
    a.append(f'Dialogue: 1,{ts(70.0)},{ts(TOTAL)},ChS,,0,0,0,,{{\\pos(960,820)\\fad(900,700)\\blur.6}}4장'); a.append(f'Dialogue: 1,{ts(70.3)},{ts(TOTAL)},Ch,,0,0,0,,{{\\pos(960,918)\\fad(1000,700)\\blur.8}}빛의 우상')
    open(f'{R}/open.ass','w',encoding='utf-8').write('\n'.join(a)+'\n')
if __name__=='__main__':
    ass()
    if A[0]=='prep':
        for _,_,c in S: c.prep(); print(c.q,flush=True)
    elif A[0]=='still':
        for t in B.ONLY:
            f=frame(t); cv2.imwrite('/tmp/_s.png',f); subprocess.run(['ffmpeg','-loglevel','error','-y','-i','/tmp/_s.png','-vf',f'setpts=PTS+{t}/TB,ass={R}/open.ass',f'/tmp/c4_{t:.1f}.jpg'],check=True)
    else:
        p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-vf',f'ass={R}/open.ass','-c:v','libsvtav1','-preset','5','-crf','36','-g','90','-svtav1-params','tune=0:enable-overlays=1:scd=1','-pix_fmt','yuv420p','-video_track_timescale','15360',os.environ.get('OUT',f'{R}/open_av.mp4')],stdin=subprocess.PIPE)
        for n in range(int(os.environ.get('F0',0)),int(os.environ.get('F1',round(TOTAL*F)))): p.stdin.write(frame(n/F).tobytes())
        p.stdin.close(); p.wait(); print('done',flush=True)
