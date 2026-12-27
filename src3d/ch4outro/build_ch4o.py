# 4장 보스 처치 후 "황옥이 담은 진실"   사용: build_ch4o.py prep | still t,.. | video      (환경: CLEAN=1, F0, F1, OUT)
import sys; A=sys.argv[1:]; sys.argv=['x']+(['still',A[1]] if A and A[0]=='still' else [])
sys.path[:0]=['/home/claude/intro','/home/claude/ch2v']; import build3 as B, cv2, numpy as np, subprocess, os
R='/home/claude/ch4o'; W,H,F=1920,1080,30; TOTAL=192.6
class C(B.Clip):
    def __init__(s,n,a,L,out,mi=True):
        super().__init__(f'{R}/vid/{n}.mp4',a,L,out,mi); s.q=f'{R}/tmp/{n}_{a:.2f}_{out:.2f}.mp4'
src=open('/home/claude/ch1/build_ch1.py').read(); src=src[src.index('class Dive:'):src.index("if MODE=='open':")]
for a,b in(("s.g=C('gemrev',4.2,1.28,3.8)","s.g=cv2.imread(R+'/fx/topaz_scene.png')"),('g=s.g.get(0,min(t,3.7))','g=s.g.copy()'),('[148,242,87]','[74,200,255]'),('[56,107,25]','[14,78,118]'),('[120,215,150]','[90,200,245]'),('[150,205,165]','[140,215,245]'),('[.42,.10,.55]','[.60,.22,.04]'),('(s.yy-549)/330','(s.yy-546)/337')): assert src.count(a)==1,a; src=src.replace(a,b)
exec(src)
S=[(0,.1,Dive()),(3.1,.5,C('1',0,7.2,8.0)),(10.5,.6,C('2n',.1,7.8,7.9)),(17.8,.6,C('3',0,3.3,3.3)),(20.7,.3,C('L3J',0,4.0,4.0)),(24.4,.2,C('N3',0,3.8,3.8)),(27.6,.6,C('2',2.7,5.2,5.2)),(32.2,.6,C('4',0,7.9,12.3)),(43.9,.6,C('5',0,9.3,11.7)),(55.0,.6,C('6',0,6.5,8.0)),(62.4,.7,C('7w',0,9.3,11.9)),
   (73.6,.7,C('8a',0,7.4,10.7)),(84.0,.2,C('N8',0,4.0,4.0)),(87.8,.2,C('8b',0,2.9,3.6)),(91.2,.2,C('8gk',0,1.6,3.1)),(94.1,.2,C('8a',7.4,1.95,3.2)),(97.1,.2,C('8gk',1.6,1.95,4.1)),(101.0,.3,C('8c',0,5.4,9.3)),(110.0,.2,C('8b',2.9,2.0,3.2)),(113.0,.2,C('8c',5.4,4.65,9.7)),
   (121.9,.8,C('9',0,9.3,11.1)),(132.3,.7,C('10',0,7.2,9.6)),(141.4,.5,C('11',0,1.7,3.6)),(144.7,.2,C('L11J',0,9.0,9.0)),(153.5,.2,C('N11',0,6.0,6.0)),(159.2,.2,C('11',1.6,4.9,8.4)),(167.2,.4,C('L12M',0,6.0,6.0)),(173.0,.2,C('N12',0,4.0,4.0)),(176.8,.4,C('g8',5.8,3.3,4.6)),(180.4,1.0,C('14',0,9.3,12.3))]
V=[('orna',0,4.55,5.0),('orna',5.42,8.92,12.2),('jo3',0,3.16,21.1),('n3',0,2.55,24.8),('orna',8.92,12.75,28.4),('orna',13.48,16.1,33.4),('cr4',0,3.34,36.5),('orna',16.72,20.7,40.1),('orna',21.33,25.2,45.4),('orna',25.8,29.6,50.9),('orna',30.22,34.0,56.6),('orna',34.62,43.75,63.8),
   ('n8a',0,2.75,75.2),('bel',0,4.95,79.0),('n8b',0,2.05,84.4),('bel',5.4,11.3,87.3),('bel',11.75,14.75,94.0),('bel',15.25,19.0,97.4),('bel',19.36,27.15,101.9),('bel',27.42,33.4,110.4),('orna',44.28,46.6,116.9),('bel',33.55,36.3,119.3),
   ('orna',47.03,55.15,123.6),('orna',55.68,59.4,134.2),('orna',59.95,64.2,139.0),('jo11',0,8.2,145.1),('n11',0,3.85,153.92),('orna',64.75,71.15,160.6),('mi12',0,5.2,167.6),('n12',0,2.55,173.4),('orna',71.64,74.35,177.4),('orna',74.88,82.1,182.4)]
SUB=[(4.9,9.7,'그 편지를 쓴 사람은, 병든 딸을 둔 대장장이였다.'),(12.1,15.6,'아벨은 정말로, 도우러 온 사람이었다.'),(21.0,24.3,'요압:  당신이… 내 딸을 살렸소.'),(24.7,27.7,'아벨:  내가 아니오. 엘께서 하신 일이오.'),(28.3,32.6,'그가 엘께 기도하면, 앓던 이들이 일어났다.'),
     (33.3,36.2,'아벨은 계속해서 사람들을 고쳤다.'),(36.4,39.9,'사람들:  아벨에게 가면, 죽은 사람도 일어난다더라.'),(40.0,44.2,'소문은 점점 커졌고, 사람들의 기대도 커져 갔다.'),(45.3,49.6,'소문을 듣고, 죽은 아이를 안은 아버지가 찾아왔다.'),(50.8,54.9,'그날, 한순간에… 아벨의 능력이 사라졌다.'),
     (56.5,60.7,'기대하던 눈들이, 하나둘 그를 등지기 시작했다.'),(63.7,65.8,'그는 엘에게 기도하였다.'),(66.0,69.7,'모든 것이 엘의 뜻이라고, 그는 생각했다.'),(69.85,73.3,'그는 마음을 굳건하게 지키려고 애를 썼다.'),
     (75.1,78.1,'아벨:  엘이여… 저를 버리셨습니까.'),(78.9,83.9,'회색 망토의 사내:  버리셨다면, 그대의 기도에 누가 나를 보냈겠는가.'),(84.3,86.9,'아벨:  난… 그저 사람이오.'),(87.2,90.4,'회색 망토의 사내:  그래서 엘은, 그대를 택하였다.'),(90.5,93.5,'스스로를 높이지 않는 사람이니까.'),
     (93.9,97.1,'오늘 그 아이의 일은, 그대 탓이 아니다.'),(97.3,101.4,'하지만… 내일 찾아올 아이는, 어찌하겠는가.'),(101.8,103.95,'이것이 엘의 응답이다.'),(104.1,109.9,'이 돌을 쥐면, 엘이 행한 능력이 그대의 손에서 다시 일어날 것이다.'),
     (110.3,112.1,'강요하지 않겠다.'),(112.2,116.6,'엘의 뜻을 받을지, 거절할지는… 그대가 정하라.'),(116.8,119.1,'그는, 그 말을 믿고 싶었다.'),(119.25,122.3,'회색 망토의 사내:  이제 그대가 곧, 빛이 될 것이다.'),
     (123.5,126.6,'돌을 받아들이자, 능력이 돌아왔다.'),(126.75,129.0,'앓던 이들이 다시 일어났다.'),(129.15,132.0,'이번에는, 엘께 기도하지 않았다.'),(134.1,138.2,"그는 더 이상, '내가 아니오'라고 말하지 않았다."),(138.9,143.6,'딸을 살려 준 아벨을 기억하던 요압이, 그의 앞을 막아섰다.'),
     (145.0,149.3,'요압:  아벨, 정신 차리시오! 당신은 이런 사람이 아니오!'),(149.5,153.4,'당신의 입으로 말했잖소, 엘이 하신 일이라고!'),(153.8,158.3,'아벨:  맞소… 엘이 나에게 능력을 주셔서 행한 일이지…'),(160.5,162.0,'그 말은 맞았다.'),(162.2,167.2,"그러나 그의 귀에는, '엘'보다 '나에게'가 더 크게 들렸다."),
     (167.5,172.9,'미갈:  아저씨, 그때는… 아저씨가 한 일이 아니라고 했잖아요.'),(173.3,176.4,'아벨:  엘의 능력으로, 내가 너를 살렸다.'),(177.3,180.4,'그는 정말로, 그렇게 믿고 있었다.'),(182.3,185.6,'그를 신으로 만든 것은, 돌이 아니었다.'),(185.8,190.1,'끝없는 칭송과, 그것을 믿어 버린 마음이었다.')]
B.S=S; B.TOTAL=TOTAL; sm=B.sm
import look as LK
if os.environ.get('CLEAN'): LK.G=[g*0 for g in LK.G]
KP=[(0,0),(1.7,0),(3.1,.35),(43.9,.35),(44.5,.3),(73.6,.3),(74.3,.15),(121.9,.15),(122.7,.3),(132.3,.3),(133,.15),(180.4,.15),(181.4,.2),(TOTAL,.2)]
def frame(T):
    f=B.frame(T); f=LK.look(f,float(np.interp(T,*zip(*KP))),int(round(T*F)))
    if 121.0<T<123.4: a=np.exp(-((T-122.2)/.55)**2)*.45; f=cv2.addWeighted(f,1-a,np.full_like(f,(120,205,250)),a,0)   # 돌의 빛이 번지며 광장으로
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
        while len(L)%4: L.append(L[0]*0)
        cv2.imwrite('/tmp/c4o.jpg',np.vstack([np.hstack(L[i:i+4]) for i in range(0,len(L),4)]),[1,90])
    else:
        p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-vf',(f'setpts=PTS+{int(os.environ["F0"])/F}/TB,' if 'F0' in os.environ else '')+f'ass={R}/truth.ass'+(',setpts=PTS-STARTPTS' if 'F0' in os.environ else '')]+'-c:v libsvtav1 -preset 5 -crf 36 -g 90 -svtav1-params tune=0:enable-overlays=1:scd=1 -pix_fmt yuv420p -video_track_timescale 15360'.split()+[f'{R}/'+os.environ.get('OUT','av.mp4')],stdin=subprocess.PIPE)
        for n in range(int(os.environ.get('F0',0)),int(os.environ.get('F1',round(TOTAL*F)))): p.stdin.write(frame(n/F).tobytes())
        p.stdin.close(); p.wait(); print('done',flush=True)
