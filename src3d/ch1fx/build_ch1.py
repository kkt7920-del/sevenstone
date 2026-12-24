# 1장 영상 두 편: open(시작 영상), truth(비취가 담은 진실)   사용: build_ch1.py open|truth still t,t | video
import sys; MODE=sys.argv[1]; A=sys.argv[2:]; sys.argv=['x']+(['still',A[1]] if A and A[0]=='still' else [])
sys.path.insert(0,'/home/claude/intro'); import build3 as B, cv2, numpy as np, subprocess, os
B.ONLY=[float(x) for x in A[1].split(',')] if A and A[0]=='still' else None
R='/home/claude/ch1'; W,H,F=1920,1080,30
class C(B.Clip):
    def __init__(s,n,a,L,out,mi=True):
        p=f'{R}/vid/{n}.mp4' if '/' not in n else n; super().__init__(p,a,L,out,mi); s.q=f'{R}/tmp/{os.path.basename(p)[:-4]}_{a:.2f}_{out:.2f}.mp4'
os.makedirs(R+'/tmp',exist_ok=True)
if MODE=='open':
    TOTAL=95.0
    S=[(0,.1,C('o1',0,5.1,6.2)),(5.6,.6,C('o2',0,6.45,7.0)),(12.0,.6,C('o3',3.75,3.15,4.8)),(16.4,.4,C('o3',.9,2.65,3.9)),(19.9,.4,C('o3',7.1,3.0,4.2)),
       (23.6,.5,C('fire',0,4.0,3.9)),(27.0,.5,C('march',.3,3.9,4.1)),(30.6,.5,C('firerev',0,4.6,3.2)),(33.4,.35,C('o3rev',0,2.6,1.45)),(34.5,.35,C('o2rev',.3,5.6,2.6)),(36.4,.6,C('o6',0,8.0,8.4)),(44.4,.4,C('o7',0,8.0,9.0)),
       (53.0,.4,C('o8',0,5.1,4.6)),(57.2,.4,C('o9',0,9.4,10.7)),(67.4,.4,C('pend2',0,5.1,8.0)),(75.0,.4,C('o11b',0,8.0,11.6)),(86.0,.6,C('orna',0,5.1,9.0))]
    V=[('a',0,3.1,1.3),('a',3.85,8.6,6.3),('a',9.4,14.5,12.5),('a',15.1,19.12,18.6),('a',19.8,25.05,23.9),('a',25.7,29.8,31.2),
       ('grey',0,1.12,38.7),('grey',1.93,5.15,40.6),('grey',5.95,10.6,44.7),('grey',11.08,14.65,49.6),('grey',15.58,16.88,54.4),('grey',17.1,19.28,57.9),('grey',19.5,23.2,60.6),('grey',24.0,25.38,65.3),
       ('a',30.45,32.92,68.0),('a',33.28,35.6,71.1),('wh',0,1.85,77.0),('wh',2.2,5.25,79.2),('wh',5.7,6.4,82.85),('wh',6.6,7.35,83.8),('wh',7.5,8.25,84.75),('a',36.05,41.15,87.1)]
    SUB=[(1.2,5.1,'숲과 들이 넉넉하던 땅, 하울.'),(6.2,11.5,'젊은 군주는 백성을 아꼈고, 백성은 그를 사랑했다.'),(12.4,18.1,'그러나 백성을 아끼고 사랑했던 군주는, 어느 순간 변해 버렸다.'),(18.5,23.2,'사람들을 억압하고, 고통 속으로 몰아넣고 있었다.'),
         (23.8,29.9,'마을은 불타고, 젊은 사람들은 전장에서 수없이 목숨을 잃었다.'),(31.1,36.0,'백성을 사랑했던 군주가, 어떻게 이렇게 되었는가.'),
         (38.6,40.3,'회색 망토의 사내:  평화로운가.'),(40.5,44.2,'언제까지 그렇게 평화로울 수 있다고 생각하지?'),(44.6,49.45,'지금 주변에는 작은 나라들이 힘을 키워 강대국이 되고 있다.'),(49.5,53.6,'언젠가 이 마을도 그들에게 잡아먹히게 되겠지.'),(54.3,56.4,'어떻게 할 텐가.'),
         (57.8,60.45,'너에게도 그러한 힘이 있다면.'),(60.5,64.8,'이 백성을 지킬 수 있는, 강대한 힘이 있다면.'),(65.2,67.2,'…거래해 볼 텐가.'),(67.9,70.95,'군주는 백성을 지키고 싶었다.'),(71.0,74.6,'그래서, 그 손을 잡았다.'),
         (87.0,92.9,'그리고 하울의 제단 앞에는, 아직 기다리는 한 사람이 있었다.')]
    WH=[(77.0,79.0,'나라가 불탈 것이다.'),(79.2,82.7,'당신은 아무것도 아닌 자가 될 것이다.'),(82.85,83.75,'더…'),(83.8,84.7,'더…'),(84.75,85.9,'더…')]
else:
    TOTAL=50.4
    S=[(0,.1,C('gemrev',0,5.46,6.6)),(5.7,.9,C('forest',.2,4.9,4.6)),(9.9,.4,C('march',.9,3.8,3.8)),(13.3,.4,C('t3',0,7.2,8.0)),(20.9,.4,C('dead',.2,4.9,5.6)),(26.0,.5,C('t5b',0,8.0,10.8)),(35.8,1.0,C('/home/claude/gemfx/out/bloom.mp4',0,14.5,14.7))]
    V=[('b',0,4.15,1.0),('b',4.8,10.05,6.6),('b',10.65,16.55,13.6),('b',17.08,20.15,21.4),('lord',0,4.98,28.6),('b',20.7,25.55,37.2),('b',26.13,30.5,43.7)]
    SUB=[(0.9,5.6,'보석이 맑아지자, 그 안에 담긴 마음이 보였다.'),(6.5,12.4,'군주는 나라를 지키려 숲을 베고, 아들들을 전쟁터로 보냈다.'),(13.5,20.2,'지키려 할수록 그는 더 두려워했고, 그 말은 그의 손으로 이루어졌다.'),(21.3,25.0,'죽은 병사들마저, 쉬지 못하게 했다.'),
         (28.6,34.4,'군주:  나는… 아무것도 아닌 자가, 되기 싫었다.'),(37.1,42.7,'그가 끝내 지키려 한 것은, 백성이 아니라 자기 자신이었다.'),(43.6,48.8,'그러나 엘이 심은 생명은, 아직 그 안에 살아 있었다.')]
    WH=[]
B.S=S; B.TOTAL=TOTAL
def ass():
    ts=B.ts; a=['[Script Info]','ScriptType: v4.00+',f'PlayResX: {W}',f'PlayResY: {H}','WrapStyle: 0','','[V4+ Styles]','Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
     'Style: Sub,Noto Sans CJK KR,46,&H00E8F2F6,&H000000FF,&H00101010,&H96000000,0,0,0,0,100,100,1,0,1,2.6,1.5,2,160,160,70,1',
     'Style: Wh,Noto Serif CJK KR,54,&H00B4F0B8,&H000000FF,&H00081808,&H00000000,0,0,0,0,100,100,6,0,1,1.6,0,2,160,160,84,1',
     'Style: ChS,Noto Serif CJK KR,44,&H00A8CCE0,&H000000FF,&H00141A22,&H00000000,0,0,0,0,100,100,14,0,1,2,3,5,0,0,0,1',
     'Style: Ch,Noto Serif CJK KR,92,&H00A0D8F0,&H000000FF,&H00141A22,&H00000000,1,0,0,0,100,100,14,0,1,3,4,5,0,0,0,1','','[Events]','Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text']
    for x,y,s in SUB: a.append(f'Dialogue: 0,{ts(x)},{ts(y)},Sub,,0,0,0,,{{\\fad(180,220)}}{s}')
    for x,y,s in WH: a.append(f'Dialogue: 0,{ts(x)},{ts(y)},Wh,,0,0,0,,{{\\fad(260,420)\\blur1.4}}{s}')
    if MODE=='open':
        a.append(f'Dialogue: 1,{ts(89.6)},{ts(TOTAL)},ChS,,0,0,0,,{{\\pos(385,392)\\fad(900,700)\\blur.6}}1장'); a.append(f'Dialogue: 1,{ts(90.0)},{ts(TOTAL)},Ch,,0,0,0,,{{\\pos(385,486)\\fad(1100,700)\\blur.8}}하울 변경')
    open(f'{R}/{MODE}.ass','w',encoding='utf-8').write('\n'.join(a)+'\n')
if __name__=='__main__':
    ass()
    if A and A[0]=='still':
        L=[]
        for T in B.ONLY: L.append(cv2.resize(B.frame(T),(640,360),interpolation=cv2.INTER_AREA)); cv2.putText(L[-1],f'{T:.1f}',(8,24),0,.7,(0,255,255),2)
        while len(L)%4: L.append(L[0]*0)
        cv2.imwrite(f'/tmp/{MODE}s.jpg',np.vstack([np.hstack(L[i:i+4]) for i in range(0,len(L),4)]),[1,88])
    elif A and A[0]=='video':
        p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-vf',f'ass={R}/{MODE}.ass,fade=t=in:st=0:d=0.8,fade=t=out:st={TOTAL-1.2:.2f}:d=1.2','-c:v','libx264','-preset','medium','-crf','17','-profile:v','high','-level','4.0','-g','60','-pix_fmt','yuv420p',f'{R}/{MODE}_v.mp4'],stdin=subprocess.PIPE)
        for n in range(int(round(TOTAL*F))): p.stdin.write(B.frame(n/F).tobytes())
        p.stdin.close(); p.wait()
