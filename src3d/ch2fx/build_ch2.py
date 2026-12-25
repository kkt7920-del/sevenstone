# 2장 시작 영상 "땅의 심장"   사용: build_ch2.py prep | still t,t,.. | video
import sys; A=sys.argv[1:]; sys.argv=['x']+(['still',A[1]] if A[0]=='still' else [])
sys.path[:0]=['/home/claude/intro','/home/claude/ch2v']; import build3 as B, cv2, numpy as np, subprocess, os
R='/home/claude/ch2v'; W,H,F=1920,1080,30; TOTAL=70.6
class C(B.Clip):
    def __init__(s,n,a,L,out,mi=True):
        p=f'{R}/vid/{n}.mp4' if '/' not in n else n; super().__init__(p,a,L,out,mi); s.q=f'{R}/tmp/{os.path.basename(p)[:-4]}_{a:.2f}_{out:.2f}.mp4'
S=[(0,.1,C('/home/claude/ch1/vid/o1.mp4',0,5.1,6.1)),(5.4,.6,C('2',0,6.5,7.0)),(11.3,1.1,C('3',0,7.95,9.1)),(19.8,.6,C('4',0,6.5,6.8)),(26.3,.3,C('5',.05,6.45,6.8)),
   (32.4,.7,C('6',0,5.78,7.3)),(39.0,.7,C('7k',0,12.2,13.0)),(51.6,.35,C('8',0,7.95,8.9)),(59.8,.7,C('9',0,7.95,10.8))]
V=[('a',0,2.2,1.5),('a',2.7,8.3,6.0),('a',8.8,14.2,12.9),('a',14.75,19.5,20.5),('a',19.8,22.85,27.7),('a',23.35,25.45,33.5),('a',25.9,28.6,36.4),('wh2',0,1.40,43.1),('wh2',1.88,3.2,48.3),('a',29.1,33.3,53.2),('a',33.75,37.14,61.4)]
SUB=[(1.4,3.9,'하울에 다시 새벽이 왔다.'),(6.0,9.25,'바르톨이 빼앗으려 했던 땅, 아인샘.'),(9.45,11.7,'마르지 않는 샘의 마을.'),(12.9,18.4,'족장 아자르는, 목마른 이에게 가장 먼저 물을 건네는 사람이었다.'),
     (20.5,25.5,'어느 날, 풍요로웠던 오아시스에 극심한 기근이 찾아왔고,'),(27.7,30.9,'사흘 만에, 샘은 바닥을 드러냈다.'),(33.5,35.8,'그는 엘께 비를 구했다.'),(36.4,39.2,'그러나 하늘은, 대답하지 않았다.'),
     (53.2,57.5,'살리려던 마음은, 사람을 값으로 치르기 시작했다.'),(61.4,65.0,'그 마른 땅으로, 한 사람이 걸어 들어온다.')]
WH=[(43.1,46.2,'피가 필요해…'),(48.3,51.2,'피가 필요해…')]
B.S=S; B.TOTAL=TOTAL
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); sm=B.sm
CX,CY,CR=.496*W,.515*H,.158*W   # 지도의 파란 원(마지막 칸)
import look as LK
KP=[(0,1),(39.0,1),(39.7,.5),(51.6,.5),(51.95,.85),(59.8,.85),(60.5,1),(TOTAL,1)]
def frame(T): return LK.look(frame0(T),float(np.interp(T,*zip(*KP))),int(round(T*F)))
def frame0(T):
    t0,x,c=S[2]
    if t0<=T<t0+x:   # 파란 원 안으로 들어가면 샘이 열린다
        u=(T-t0)/x; e=u*u*(3-2*u); a=S[1][2].get(1,T-S[1][0]); b=c.get(0,T-t0); k=float(np.exp(2.05*u*u*(.55+.45*u)))
        ox,oy=CX+(W/2-CX)*e,CY+(H/2-CY)*e; a=cv2.warpAffine(a,np.float32([[k,0,ox-CX*k],[0,k,oy-CY*k]]),(W,H),flags=cv2.INTER_CUBIC)
        r=np.hypot(xx-ox,(yy-oy)*1.02); rad=CR*k*.93; m=np.clip((rad-r)/(rad*.16),0,1); m=(m*m*(3-2*m)*sm(.12,.62,u))[...,None]; m=np.maximum(m,sm(.86,1,u))
        z=1.10-.10*e; b2=cv2.warpAffine(b,np.float32([[z,0,W/2*(1-z)],[0,z,H/2*(1-z)]]),(W,H),flags=cv2.INTER_CUBIC) if z>1.0005 else b
        return (a*(1-m)+b2*m).astype(np.uint8)
    return B.frame(T)
def ass():
    ts=B.ts; a=['[Script Info]','ScriptType: v4.00+',f'PlayResX: {W}',f'PlayResY: {H}','WrapStyle: 0','','[V4+ Styles]','Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
     'Style: Sub,Noto Sans CJK KR,68,&H00E8F2F6,&H000000FF,&H00101010,&H96000000,0,0,0,0,100,100,1,0,1,3.8,1.8,2,90,90,62,1',
     'Style: Wh,Noto Serif CJK KR,92,&H00B4E2FF,&H000000FF,&H00040A14,&H60000000,1,0,0,0,100,100,8,0,1,4.2,2,2,160,160,84,1',
     'Style: ChS,Noto Serif CJK KR,44,&H00A8CCE0,&H000000FF,&H00141A22,&H00000000,0,0,0,0,100,100,14,0,1,2,3,5,0,0,0,1',
     'Style: Ch,Noto Serif CJK KR,92,&H00A0D8F0,&H000000FF,&H00141A22,&H00000000,1,0,0,0,100,100,16,0,1,3,4,5,0,0,0,1','','[Events]','Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text']
    for x,y,s in SUB: a.append(f'Dialogue: 0,{ts(x)},{ts(y)},Sub,,0,0,0,,{{\\fad(180,220)}}{s}')
    for x,y,s in WH: a.append(f'Dialogue: 0,{ts(x)},{ts(y)},Wh,,0,0,0,,{{\\fad(260,520)\\blur1.8}}{s}')
    a.append(f'Dialogue: 1,{ts(65.1)},{ts(TOTAL)},ChS,,0,0,0,,{{\\pos(960,170)\\fad(900,700)\\blur.6}}2장'); a.append(f'Dialogue: 1,{ts(65.4)},{ts(TOTAL)},Ch,,0,0,0,,{{\\pos(960,268)\\fad(1000,700)\\blur.8}}땅의 심장')
    open(f'{R}/open.ass','w',encoding='utf-8').write('\n'.join(a)+'\n')
if __name__=='__main__':
    ass()
    if A[0]=='prep':
        for _,_,c in S: c.prep(); print(c.q,flush=True)
    elif A[0]=='still':
        L=[]
        for T in [float(x) for x in A[1].split(',')]: L.append(cv2.resize(frame(T),(640,360),interpolation=cv2.INTER_AREA)); cv2.putText(L[-1],f'{T:.1f}',(8,24),0,.7,(0,255,255),2)
        while len(L)%4: L.append(L[0]*0)
        cv2.imwrite('/tmp/c2s.jpg',np.vstack([np.hstack(L[i:i+4]) for i in range(0,len(L),4)]),[1,88])
    else:
        p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-vf',f'ass={R}/open.ass,fade=t=in:st=0:d=0.8,fade=t=out:st={TOTAL-1.3:.2f}:d=1.3','-c:v','libx264','-preset','medium','-crf','17','-profile:v','high','-level','4.0','-g','60','-pix_fmt','yuv420p',f'{R}/open_v.mp4'],stdin=subprocess.PIPE)
        for n in range(int(round(TOTAL*F))): p.stdin.write(frame(n/F).tobytes())
        p.stdin.close(); p.wait(); print('done')
