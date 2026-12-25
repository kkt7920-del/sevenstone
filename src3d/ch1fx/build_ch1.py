# 1장 영상 두 편: open(시작 영상), truth(비취가 담은 진실)   사용: build_ch1.py open|truth still t,t | video
import sys; MODE=sys.argv[1]; A=sys.argv[2:]; sys.argv=['x']+(['still',A[1]] if A and A[0]=='still' else [])
sys.path.insert(0,'/home/claude/intro'); import build3 as B, cv2, numpy as np, subprocess, os
B.ONLY=[float(x) for x in A[1].split(',')] if A and A[0]=='still' else None
R='/home/claude/ch1'; W,H,F=1920,1080,30
class C(B.Clip):
    def __init__(s,n,a,L,out,mi=True):
        p=f'{R}/vid/{n}.mp4' if '/' not in n else n; super().__init__(p,a,L,out,mi); s.q=f'{R}/tmp/{os.path.basename(p)[:-4]}_{a:.2f}_{out:.2f}.mp4'
os.makedirs(R+'/tmp',exist_ok=True)
class Dive:   # 보석 속으로 빨려 들어간다: 소용돌이치며 다가가다 안쪽의 왕좌의 방이 열린다. 마지막 칸은 왕좌의 방 첫 칸과 같다
    D=3.7
    def __init__(s): s.g=C('gemrev',4.2,1.28,3.8); s.r=None; s.yy,s.xx=np.mgrid[0:H,0:W].astype(np.float32); s.dx=s.xx-960; s.dy=s.yy-540; s.rr=np.hypot(s.dx,s.dy); s.vig=np.clip((536-s.rr)/90,0,1)[...,None]; s.gm=np.clip((1-np.hypot((s.xx-959)/392,(s.yy-549)/330))/.03,0,1).astype(np.float32); s.th=np.arctan2(-s.dy,s.dx)/6.2831853+.5; s.n1=np.random.default_rng(4).random((64,46),np.float32); s.n2=np.random.default_rng(5).random((64,110),np.float32)
    def st(s,t,rg):   # 보석으로 흘러드는 빛 가닥(게임 화면과 같은 모양)
        r=s.rr/1080+1e-4; y=np.log(r)*1.35; ws=s.th+y*.1592; o=0
        for n,w,a,v,p,k in((s.n1,46,1.6,1.5,5,1.),(s.n2,110,2.2,2.3,7,.6)): o=o+k*cv2.remap(np.pad(n,((0,0),(1,2)),'wrap'),(np.mod(ws*w,w)+1).astype(np.float32),np.mod(y*a+t*v+40,62).astype(np.float32),cv2.INTER_LINEAR)**p
        return o*np.exp(-np.abs(r-rg*1.5)*2.6)*np.clip((r-rg*.7)/(rg*.7),0,1),(np.exp(-np.maximum(r-rg,0)*9)*.75+np.exp(-np.maximum(r-rg,0)*2.6)*.16)
    def get(s,u,t):
        u=min(1.,t/s.D); sm=lambda a,b,x:(lambda q:q*q*(3-2*q))(min(1,max(0,(x-a)/(b-a)))); g=s.g.get(0,min(t,3.7))
        if s.r is None: s.r=cv2.VideoCapture(S[1][2].q) if os.path.exists(S[1][2].q) else (S[1][2].prep(),cv2.VideoCapture(S[1][2].q))[1]; s.r=s.r.read()[1]
        z=np.exp(-1.2+1.15*t+.09*t*t); tw=2.3*sm(.02,.58,u)*(1-sm(.62,.95,u)); E=np.exp(-(s.rr/(300+500*u))**2)
        def ro(a): c,n=np.cos(a),np.sin(a); return (s.dx*c-s.dy*n).astype(np.float32),(s.dx*n+s.dy*c).astype(np.float32)
        X,Y=ro(tw*E); X2,Y2=ro(tw*.38*(1-sm(.5,.84,u))*E)
        def warp(im,k,X=X,Y=Y): return cv2.remap(im,X/np.float32(k)+np.float32(960),Y/np.float32(k)+np.float32(540),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
        def warpG(im,k): return cv2.remap(im,X/np.float32(k)+np.float32(960),Y/np.float32(k)+np.float32(540),cv2.INTER_AREA if k<1 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=(0,0,0))
        z=float(z)
        if z<1.05: g=(g*s.vig).astype(np.uint8)   # 작게 보일 때 그림 테두리가 드러나지 않게
        b=.045*sm(.0,.7,u)*(1-sm(.72,.95,u)); G=np.zeros((H,W,3),np.float32); R=G.copy(); kr=.42+.58*sm(.30,1,u); N=9 if b>.001 else 1
        for i in range(N): q=1+b*i; G+=warpG(g,z*q); R+=warp(s.r,kr*(1+b*.5*i),X2,Y2)
        G/=N; R/=N
        if u<.5: S0,Hh=s.st(2.7*2.4+t*2.4,z*392/1080); f=1-sm(.25,.5,u); G+=(S0[...,None]*np.array([148,242,87],np.float32)*.55+Hh[...,None]*np.array([56,107,25],np.float32))*f*(1-warpG(s.gm,z*(1+b*(N-1)/2)))[...,None]
        e=1-sm(.55,1,u); R=R*(1-e*np.array([.42,.10,.55],np.float32)); rad=95+1500*sm(.22,.95,u)**2.1; m=np.clip((rad-s.rr*(1+.06*np.sin(np.arctan2(s.dy,s.dx)*8)*e))/(rad*.42),0,1); m=(m*m*(3-2*m)*sm(.16,.5,u))[...,None]
        o=G*(1-m)+R*m; rim=np.exp(-((s.rr-rad*.86)/(rad*.09+8))**2)[...,None]*sm(.2,.5,u)*(1-sm(.8,1,u)); o=o+rim*np.array([120,215,150],np.float32)*.30; fl=sm(.60,.74,u)*(1-sm(.74,.97,u)); o=o+np.exp(-(s.rr/900)**2)[...,None]*fl*np.array([150,205,165],np.float32)*.22
        return np.clip(o,0,255).astype(np.uint8)
if MODE=='open':
    TOTAL=44.4
    S=[(0,.1,C('o1',0,5.1,6.2)),(5.6,.6,C('o2',0,6.45,7.0)),(12.0,.6,C('o3',3.75,3.15,4.8)),(16.4,.4,C('o3',.9,2.65,3.9)),(19.9,.4,C('o3',7.1,3.0,4.2)),
       (23.6,.5,C('fire',0,4.0,3.9)),(27.0,.5,C('march',.3,3.9,4.1)),(30.6,.5,C('firerev',0,4.6,3.2)),(33.4,.35,C('o3rev',0,2.6,1.45)),(34.5,.35,C('o2rev',.3,5.6,2.6)),(36.6,.6,C('orna',0,5.1,9.0))]
    V=[('a',0,3.1,1.3),('a',3.85,8.6,6.3),('a',9.4,14.5,12.5),('a',15.1,19.12,18.6),('a',19.8,25.05,23.9),('a',25.7,29.8,31.2)]
    SUB=[(1.2,5.1,'숲과 들이 넉넉하던 땅, 하울.'),(6.2,11.5,'젊은 군주는 백성을 아꼈고, 백성은 그를 사랑했다.'),(12.4,18.1,'그러나 백성을 아끼고 사랑했던 군주는, 어느 순간 변해 버렸다.'),(18.5,23.2,'사람들을 억압하고, 고통 속으로 몰아넣고 있었다.'),
         (23.8,29.9,'마을은 불타고, 젊은 사람들은 전장에서 수없이 목숨을 잃었다.'),(31.1,36.2,'백성을 사랑했던 군주가, 어떻게 이렇게 되었는가.')]
    WH=[]
else:   # 비취가 담은 진실: 보석을 주우면 빨려 들어가 회색 망토와의 거래부터 본다
    TOTAL=92.4
    S=[(0,.1,Dive()),(3.1,.55,C('o6',0,8.0,8.4)),(11.1,.4,C('o7',0,8.0,9.0)),(19.7,.4,C('o8',0,5.1,4.6)),(23.9,.4,C('o9',0,9.4,10.7)),(34.1,.4,C('pend2',0,5.1,8.0)),(41.7,.4,C('o11b',0,8.0,11.6)),
       (52.7,.9,C('forest',.2,4.9,4.6)),(56.9,.4,C('march',.9,3.8,3.8)),(60.3,.4,C('t3',0,7.2,8.0)),(67.9,.4,C('dead',.2,4.9,5.6)),(73.0,.5,C('t5b',0,8.0,10.8)),(82.8,1.0,C('/home/claude/gemfx/out/bloom.mp4',0,3.0,9.8))]
    V=[('grey',0,1.12,5.4),('grey',1.93,5.15,7.3),('grey',5.95,10.6,11.4),('grey',11.08,14.65,16.3),('grey',15.58,16.88,21.1),('grey',17.1,19.28,24.6),('grey',19.5,23.2,27.3),('grey',24.0,25.38,32.0),
       ('a',30.45,32.92,34.7),('a',33.28,35.6,37.8),('wh',0,1.85,43.7),('wh',2.2,5.25,45.9),('wh',5.7,6.4,49.55),('wh',6.6,7.35,50.5),('wh',7.5,8.25,51.45),
       ('b',4.8,10.05,53.6),('b',10.65,16.55,60.6),('b',17.08,20.15,68.4),('lord',0,4.38,75.8),('b',20.7,25.55,84.3)]
    SUB=[(5.3,7.0,'회색 망토의 사내:  평화로운가.'),(7.2,10.9,'언제까지 그렇게 평화로울 수 있다고 생각하지?'),(11.3,16.15,'지금 주변에는 작은 나라들이 힘을 키워 강대국이 되고 있다.'),(16.2,20.3,'언젠가 이 마을도 그들에게 잡아먹히게 되겠지.'),(21.0,23.1,'어떻게 할 텐가.'),
         (24.5,27.15,'너에게도 그러한 힘이 있다면.'),(27.2,31.5,'이 백성을 지킬 수 있는, 강대한 힘이 있다면.'),(31.9,33.9,'…거래해 볼 텐가.'),(34.6,37.65,'군주는 백성을 지키고 싶었다.'),(37.7,41.3,'그래서, 그 손을 잡았다.'),
         (53.5,59.4,'군주는 나라를 지키려 숲을 베고, 아들들을 전쟁터로 보냈다.'),(60.5,67.2,'지키려 할수록 그는 더 두려워했고, 그 말은 그의 손으로 이루어졌다.'),(68.3,72.0,'죽은 병사들마저, 쉬지 못하게 했다.'),
         (75.8,81.2,'바르톨:  나는… 아무것도 아닌 자가… 되기 싫었다.'),(84.2,90.0,'그가 끝내 지키려 한 것은, 백성이 아니라 자기 자신이었다.')]
    WH=[(43.7,45.7,'나라가 불탈 것이다.'),(45.9,49.4,'당신은 아무것도 아닌 자가 될 것이다.'),(49.55,50.45,'더…'),(50.5,51.4,'더…'),(51.45,52.6,'더…')]
B.S=S; B.TOTAL=TOTAL
def ass():
    ts=B.ts; a=['[Script Info]','ScriptType: v4.00+',f'PlayResX: {W}',f'PlayResY: {H}','WrapStyle: 0','','[V4+ Styles]','Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
     'Style: Sub,Noto Sans CJK KR,68,&H00E8F2F6,&H000000FF,&H00101010,&H96000000,0,0,0,0,100,100,1,0,1,3.8,1.8,2,90,90,62,1',
     'Style: Wh,Noto Serif CJK KR,78,&H00B4F0B8,&H000000FF,&H00081808,&H00000000,0,0,0,0,100,100,6,0,1,1.6,0,2,160,160,84,1',
     'Style: ChS,Noto Serif CJK KR,44,&H00A8CCE0,&H000000FF,&H00141A22,&H00000000,0,0,0,0,100,100,14,0,1,2,3,5,0,0,0,1',
     'Style: Ch,Noto Serif CJK KR,84,&H00A0D8F0,&H000000FF,&H00141A22,&H00000000,1,0,0,0,100,100,14,0,1,3,4,5,0,0,0,1','','[Events]','Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text']
    for x,y,s in SUB: a.append(f'Dialogue: 0,{ts(x)},{ts(y)},Sub,,0,0,0,,{{\\fad(180,220)}}{s}')
    for x,y,s in WH: a.append(f'Dialogue: 0,{ts(x)},{ts(y)},Wh,,0,0,0,,{{\\fad(260,420)\\blur1.4}}{s}')
    if MODE=='open':
        a.append(f'Dialogue: 1,{ts(38.0)},{ts(TOTAL)},ChS,,0,0,0,,{{\\pos(345,396)\\fad(900,700)\\blur.6}}1장'); a.append(f'Dialogue: 1,{ts(38.4)},{ts(TOTAL)},Ch,,0,0,0,,{{\\pos(345,486)\\fad(1100,700)\\blur.8}}무너진 맹세')
    open(f'{R}/{MODE}.ass','w',encoding='utf-8').write('\n'.join(a)+'\n')
if __name__=='__main__':
    ass()
    if A and A[0]=='still':
        L=[]
        for T in B.ONLY: L.append(cv2.resize(B.frame(T),(640,360),interpolation=cv2.INTER_AREA)); cv2.putText(L[-1],f'{T:.1f}',(8,24),0,.7,(0,255,255),2)
        while len(L)%4: L.append(L[0]*0)
        cv2.imwrite(f'/tmp/{MODE}s.jpg',np.vstack([np.hstack(L[i:i+4]) for i in range(0,len(L),4)]),[1,88])
    elif A and A[0]=='video':
        p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-vf',f'ass={R}/{MODE}.ass,{'fade=t=in:st=0:d=0.8,' if MODE=="open" else ''}fade=t=out:st={TOTAL-1.2:.2f}:d=1.2','-c:v','libx264','-preset','medium','-crf','17','-profile:v','high','-level','4.0','-g','60','-pix_fmt','yuv420p',f'{R}/{MODE}_v.mp4'],stdin=subprocess.PIPE)
        for n in range(int(round(TOTAL*F))): p.stdin.write(B.frame(n/F).tobytes())
        p.stdin.close(); p.wait()
