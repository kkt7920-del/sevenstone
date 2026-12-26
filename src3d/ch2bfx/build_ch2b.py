# 2장 보스 처치 후 "땅의 호박이 담은 진실"   사용: build_ch2b.py prep | still t,.. | video
import sys; A=sys.argv[1:]; sys.argv=['x']+(['still',A[1]] if A[0]=='still' else [])
sys.path[:0]=['/home/claude/intro','/home/claude/ch2v']; import build3 as B, cv2, numpy as np, subprocess, os
R='/home/claude/ch2b'; W,H,F=1920,1080,30; TOTAL=110.0
class C(B.Clip):
    def __init__(s,n,a,L,out,mi=True):
        p=f'{R}/vid/{n}.mp4' if '/' not in n else n; super().__init__(p,a,L,out,mi); s.q=f'{R}/tmp/{os.path.basename(os.path.dirname(os.path.dirname(p)))}_{os.path.basename(p)[:-4]}_{a:.2f}_{out:.2f}.mp4'
src=open('/home/claude/ch1/build_ch1.py').read(); src=src[src.index('class Dive:'):src.index("if MODE=='open':")]
for a,b in(("s.g=C('gemrev',4.2,1.28,3.8)","s.g=cv2.imread(R+'/amber_full.png')"),('g=s.g.get(0,min(t,3.7))','g=s.g.copy()'),('[148,242,87]','[77,168,255]'),('[56,107,25]','[15,56,117]'),('[120,215,150]','[90,170,235]'),('[150,205,165]','[140,190,225]'),('[.42,.10,.55]','[.60,.26,.04]'),('(s.yy-549)/330','(s.yy-539)/342')): assert src.count(a)==1,a; src=src.replace(a,b)
exec(src)
O='/home/claude/ch2v/vid/'
class Hand:   # 손바닥에 붉은 방울이 떨어지는 장면 (이미 30칸/초라 그대로 읽는다)
    def __init__(s): s.q=f'{R}/vid/hands2.mp4'; s.v=None; s.i=-1
    def prep(s): pass
    def get(s,u,t):
        k=min(129,max(0,int(round(t*F))))
        if s.v is None or k<s.i: s.v=cv2.VideoCapture(s.q); s.i=-1
        while s.i<k: s.g=s.v.read()[1]; s.i+=1
        return s.g.copy()
S=[(0,.1,Dive()),(3.1,.5,C(O+'4.mp4',2.2,4.3,4.7)),(7.3,.3,C(O+'5.mp4',2.5,3.9,4.2)),(11.0,.6,C(O+'6.mp4',2.4,3.38,3.9)),(14.1,.7,C('3',0,10.05,11.9)),(25.3,.5,C('4',0,7.95,9.4)),(34.3,.4,C(O+'7k.mp4',4.4,7.8,9.9)),
   (43.7,.8,C('6v',0,7.15,6.7)),(50.0,.12,C('7W',0,10.14,10.14,False)),(59.7,.4,C('8',0,9.35,11.7)),(70.9,.5,C('9',0,7.95,9.4)),(75.65,.07,C('9L',0,4.9,4.9)),(80.0,.15,C('7',0,1.9,2.6)),(81.5,.9,C('10',0,6.0,6.6)),(87.6,.25,Hand()),(91.1,.7,C('11',0,6.5,11.6)),(101.9,.8,C('11bs',0,5.1,8.2))]
V=[('orna',0,3.2,3.7),('orna',3.85,6.6,7.6),('orna',7.15,9.2,11.5),('grey',0,5.4,16.4),('az1',0,1.05,23.2),('grey',6.05,12.5,27.0),('wh',0,1.3,35.6),('wh',1.33,5.2,38.4),
   ('az2',1.2,4.32,51.2),('az2',5.0,7.28,55.0),('az2',7.76,9.72,57.76),('orna',9.75,12.7,61.4),('orna',13.15,18.6,64.7),('orna',19.1,23.1,71.6),('ya',0,3.65,76.0),('orna',23.75,26.35,88.0),('orna',26.85,30.0,92.0),('orna',30.5,36.05,95.7),('orna',36.55,39.75,103.6)]
SUB=[(3.7,6.95,'비가 오지 않는, 무더운 날이 계속되었다.'),(7.6,10.4,'샘의 물은, 끝내 마르고 말았지.'),(11.5,13.7,'그는, 엘에게 기도했다.'),(16.3,19.2,'회색 망토의 사내:  이 샘에 물이 가득해질 수 있다면,'),(19.25,22.3,'너는… 무엇까지 할 수 있지?'),(23.1,24.8,'아자르:  무엇이든.'),
     (26.9,28.75,'회색 망토의 사내:  이 돌을 받아라.'),(28.8,33.8,'땅이 원하는 대로 한다면, 이 샘은 다시 채워질 것이다.'),(51.2,54.5,'아자르:  드디어… 땅의 신이 응답하셨어!'),(54.95,57.4,'엘은, 진정한 신이 아니야.'),(57.7,59.95,'엘은… 없었어!'),
     (61.4,64.5,'그때부터 아자르는 미치기 시작했다.'),(64.7,66.5,'기근은 더 깊어졌고,'),(66.6,70.4,'마을의 아이들이, 하나둘 제물로 바쳐졌지.'),(71.6,75.6,'그리고 끝내, 자신의 딸까지 제단에 바치려 했지.'),(75.9,79.7,'야엘:  아버지… 비는, 온 적이 없어요.'),
     (88.0,90.9,'비는… 한 번도 내리지 않았다.'),(92.0,95.3,'원하는 것을 이루면, 만족할 줄 알았겠지.'),(95.7,97.0,'그러나 그것은,'),(97.05,101.5,'더 깊고 갈급한 마음의 기근만을, 남기게 되었지.'),(103.6,107.2,'진짜 비는, 피를 멈춘 날에 왔다.')]
WH=[(35.6,37.8,'피가 필요해…'),(38.4,41.0,'순수한 영혼의…'),(41.0,43.4,'피가 필요해…')]
B.S=S; B.TOTAL=TOTAL; sm=B.sm
import look as LK
KP=[(0,0),(1.7,0),(3.1,1),(14.1,1),(14.8,.65),(34.3,.65),(34.7,.5),(43.7,.5),(44.5,.3),(50,.3),(50.12,1),(52.5,1),(55,.7),(59.7,.7),(60.1,1),(70.9,.85),(75.65,.85),(75.72,.45),(80,.45),(80.15,1),(87.6,1),(87.75,.72),(91.1,.72),(91.8,1),(TOTAL,1)]
JV=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f'{R}/vo/az1.mp3','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
JE=np.array([np.sqrt((JV[int(max(0,k/30-.02)*16000):int((k/30+.05)*16000)+1]**2).mean()) if k/30<len(JV)/16000 else 0 for k in range(60)]); JE=np.clip(JE/JE.max()*1.25,0,1)**.7; JE=np.convolve(np.pad(JE,1),[.25,.5,.25],'valid')
def jaw(f,T):   # "무엇이든.": 옆모습의 턱을 소리만큼 벌린다
    A=9.*float(np.interp((T-23.17)*30,np.arange(60),JE,0,0)); x0,y0,w,h=500,470,140,140
    if A<.2: return f
    y,x=np.mgrid[0:h,0:w].astype(np.float32); d=np.hypot((x-(585-x0))/52,(y-(548-y0))/58); m=np.clip((1-d)/.55,0,1); m=m*m*(3-2*m)*np.clip((y-(509-y0))/9,0,1)
    f=f.copy(); f[y0:y0+h,x0:x0+w]=cv2.remap(f[y0:y0+h,x0:x0+w],x+m*A*.25,y-m*A,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT_101); return f
import drops as DR
DP=[(86.52,742,735,6.2),(87.02,1140,752,5.8),(87.40,768,748,6.4)]   # 먼 장면: 두 손 위로 먼저 떨어지는 몇 방울
def first(f,T):
    for t,x,y,w in DP:
        d=(t-T)*F
        if 0<d<=20: q=y-d*36; f=DR.streak(f,x+1,q-34,x,q,w,.97)
        elif -40<d<=0:
            Z=np.zeros((H,W),np.float32); e=-d; DR.dome(Z,x,y,w*1.0,1.3,.4,ht=.8)
            for b in range(6):
                a=b*1.05+x; r=min(1,e/6)*w*(3+b%3); 
                if e<7: DR.dome(Z,x+r*np.cos(a),y+r*.6*np.sin(a)-w*9*(e/7)*(1-e/7),1.5)
            f=DR.blood(f,Z)
    return f
def frame(T): return LK.look(frame0(T),float(np.interp(T,*zip(*KP))),int(round(T*F)))
def frame0(T):
    f=B.frame(T)
    if 23.1<=T<24.6: f=jaw(f,T)
    if 25.3<=T<34.3: u=sm(27,34,T); z=1+.10*u; f=cv2.warpAffine(f,np.float32([[z,0,1130*(1-z)],[0,z,620*(1-z)]]),(W,H),flags=cv2.INTER_CUBIC)
    if 85.8<=T<87.6: f=first(f,T)
    if 87.6<=T<91.8: u=(T-87.6)/4.2; z=1+.07*u; f=cv2.warpAffine(f,np.float32([[z,0,W/2*(1-z)],[0,z,H/2*(1-z)]]),(W,H),flags=cv2.INTER_CUBIC)
    if T>=105.6: u=sm(105.6,109.8,T); z=1+.75*u; px,py=W/2*(1-u)+307*u,H/2*(1-u)+760*u; qx,qy=min(z*px,W/2*(1-u)+530*u),H/2*(1-u)+600*u; f=cv2.warpAffine(f,np.float32([[z,0,qx-z*px],[0,z,qy-z*py]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    if 81.5<=T<84: k=1-sm(81.5,82.1,T); f=cv2.add(f,np.full_like(f,int(46*np.exp(-(T-81.7)**2/.03)+0*k)))
    return f
def ass():
    ts=B.ts; a=open('/home/claude/ch2v/open.ass',encoding='utf-8').read().split('[Events]')[0].splitlines()+['[Events]','Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text']
    for x,y,s in SUB: a.append(f'Dialogue: 0,{ts(x)},{ts(y)},Sub,,0,0,0,,{{\\fad(180,220)}}{s}')
    for x,y,s in WH: a.append(f'Dialogue: 0,{ts(x)},{ts(y)},Wh,,0,0,0,,{{\\fad(260,420)\\blur1.8}}{s}')
    open(f'{R}/truth.ass','w',encoding='utf-8').write('\n'.join(a)+'\n')
if __name__=='__main__':
    ass(); os.makedirs(R+'/tmp',exist_ok=True)
    if A[0]=='prep':
        for _,_,c in S[1:]: c.prep(); print(c.q,flush=True)
    elif A[0]=='still':
        L=[]
        for T in [float(x) for x in A[1].split(',')]: L.append(cv2.resize(frame(T),(640,360),interpolation=cv2.INTER_AREA)); cv2.putText(L[-1],f'{T:.1f}',(8,24),0,.7,(0,255,255),2)
        while len(L)%4: L.append(L[0]*0)
        cv2.imwrite('/tmp/cbs.jpg',np.vstack([np.hstack(L[i:i+4]) for i in range(0,len(L),4)]),[1,88])
    else:
        p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-vf',f'ass={R}/truth.ass,fade=t=out:st={TOTAL-1.3:.2f}:d=1.3','-c:v','libx264','-preset','medium','-crf','17','-profile:v','high','-level','4.0','-g','60','-pix_fmt','yuv420p',f'{R}/truth_v.mp4'],stdin=subprocess.PIPE)
        for n in range(int(round(TOTAL*F))): p.stdin.write(frame(n/F).tobytes())
        p.stdin.close(); p.wait(); print('done')
