import cv2,numpy as np,subprocess,sys,os
sys.path.insert(0,'.'); from voice import rd,SR
W,H,F=1280,720,24; du=lambda n:len(rd(f'vo/t/{n}.mp3'))/SR
# (그림, 앞쉼, [(목소리,자막,크기)], 뒤쉼, 최소길이)
A=[('s1',.7,[('s1','사내:  엘은… 처음부터 없었던 거야.')],.5,0),('s2a',.2,[('n1','사람들은 각자 제 소견에 옳은 대로, 믿고 싶은 것을 만들어 믿었다.')],None,1.8),('s2b',0,[],None,1.7),('s2c',0,[],None,2.3),('s3',.3,[('s3','노인:  사십 년 전에도… 이렇게, 시작됐지.')],.3,0),('s4',.4,[('s4','나단:  저 탑이라면… 우릴, 지켜 줄 거야.')],.4,0),('s5u',.4,[('crowd','군중:  탑이, 우리를 지키신다!')],.5,0),('s6a',0,[],None,2.3),('s6b2',.3,[('s6','미카:  우리 엄마도… 쓰러졌어요.')],.5,0),('s7a',.3,[('nimO7','늙은 사내:  언제 또… 그 비가 쏟아질지 몰라. …한 층만 더.')],.2,0),('s7b',0,[],None,3.8)]
B=[('o1a_B',.6,[('son1','아들:  아빠, 우린 아무것도 안 했는데, 왜 아침마다 해를 주셔?')],.1,0),('o1b',.15,[('nimY1','니므:  사랑하시니까. 그래서 우리가, 고맙다고 노래하는 거야.')],.5,0),('o2a',.5,[('n2','그해 여름, 비가 그치지 않았다.')],.3,0),('o2b2',.2,[('o2','노인:  엘께서… 노하신 거야.')],.3,0),('o3a',.1,[('o3a','마을 사내:  물이 더 차면, 다 죽어! 높이 쌓아야 살아!')],.1,0),('o3b2',.1,[('grey3','회색 망토의 사내:  …엘을 기다리다, 다 잠기겠군.')],.2,0),('o3c',.1,[('o3c','여인:  니므, 아들을 살려야죠!')],.1,0),('o3d',0,[],None,2.6),('o4a2',.2,[('son4','아들:  아빠, 여기 내 이름 새겼어! 높이 쌓으면, 우리 사는 거지?')],.1,0),('o4b',0,[],None,2.3),('o5a',.4,[('n3','비가 그치지 않던 날, 탑의 벽이 무너졌다. 아들은, 그 아래에 있었다.')],None,3.0),('o5b2',0,[],None,4.0),('o6a2',.3,[('nimY6','니므:  난… 무엇 때문에, 벽돌을 쌓고 있는 거지?')],.3,0),('o6b',.3,[('grey6','회색 망토의 사내:  여기서 멈추면… 그 아이는, 무엇을 위해 죽은 거지?')],.3,0),('o7a',0,[],None,2.0),('o7b',.2,[('nimY7','니므:  언제 또… 그 비가 쏟아질지 몰라.')],.2,0),('o7c',.4,[('n4','살려고 쌓은 탑은, 어느새 엘이 되어 있었다.')],.6,0),('o8',.4,[('n5','푸른 돌이 떨어지자, 사십 년 만에 그의 손이 멈췄다.')],.6,0),('o9a',.4,[('son9','아들:  우린 아무것도 안 했는데, 왜 아침마다 해를 주셔?')],.3,0),('o9b2',.4,[('nimO1','니므:  …아무것도, 안 했는데. 먼저… 와 계셨구나.')],.4,0),('o10a2',.3,[('n6','그날 아침, 언덕에 다시 노래가 들렸다. 무엇을 바라서가 아니라, 고마워서.')],None,3.3),('o10b',0,[],None,5.2)]
def build(S,out,mus,title=None):
    # 군중 소리와 아들의 되울림
    t=0; P=[]; V=[]
    for im,a,vs,b,mn in S:
        L=a; 
        for n,_ in vs: L+=du(n)
        L=mn if b is None else max(mn,L+b); P.append((im,t,L))
        for n,s in vs: V.append((n,s,t+a))
        t+=L
    T=t+.6; N=int(T*SR); mix=np.zeros(N+SR*4,np.float32); duck=np.ones(N,np.float32)
    for n,s,a in V:
        x=rd(f'vo/t/{n}.mp3'); i=int(a*SR); mix[i:i+len(x)]+=x; duck[max(0,i-9000):min(N,i+len(x)+9000)]=.55
    k=np.ones(12000)/12000; duck=np.convolve(duck,k,'same'); m=rd(mus)[:N]; m=np.pad(m,(0,N-len(m))); g=.055/np.sqrt((m**2).mean()); f=np.ones(N); f[-int(1.5*SR):]=np.linspace(1,0,int(1.5*SR)); y=np.clip(mix[:N]+m*g*duck*f,-.98,.98); y.astype(np.float32).tofile('/dev/shm/p.raw')
    ts=lambda q:f'0:{int(q//60):02d}:{q%60:05.2f}'
    a=['[Script Info]','ScriptType: v4.00+',f'PlayResX: {W}',f'PlayResY: {H}','','[V4+ Styles]','Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding','Style: Sub,Noto Sans CJK KR,40,&H00E8F2F6,&H000000FF,&H00101010,&H60000000,0,0,0,0,100,100,1,0,1,2.6,1.2,2,60,60,40,1','Style: Ti,Noto Serif CJK KR,64,&H00A0D8F0,&H000000FF,&H00101010,&H60000000,1,0,0,0,100,100,8,0,1,3,3,8,60,60,70,1','','[Events]','Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text']
    for n,s,q in V: a.append(f'Dialogue: 0,{ts(q-.05)},{ts(q+du(n)+.15)},Sub,,0,0,0,,{{\\fad(120,150)}}{s}')
    if title: a.append(f'Dialogue: 0,{ts(P[-1][1]+.8)},{ts(T)},Ti,,0,0,0,,{{\\fad(600,300)}}{title}')
    open('/dev/shm/p.ass','w').write('\n'.join(a)+'\n')
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(F),'-i','-','-f','f32le','-ar',str(SR),'-ac','1','-i','/dev/shm/p.raw','-vf','ass=/dev/shm/p.ass,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','25','-c:a','aac','-b:a','128k','-shortest','-movflags','+faststart',out],stdin=subprocess.PIPE)
    I={im:cv2.resize(cv2.imread(f'img/{im}.webp'),(1408,804),interpolation=cv2.INTER_AREA) for im,_,_ in P}
    def fr(j,q):
        im,s,L=P[j]; u=np.clip((q-s)/(L+.4),0,1); u=u if j%2==0 else 1-u; z=1.0+.05*u; w,h=W/z/1.0,H/z; a=I[im]; cx,cy=704,402; w*=1.08; h*=1.08; M=np.float32([[W/w,0,W/2-cx*W/w],[0,H/h,H/2-cy*H/h]]); return cv2.warpAffine(a,M,(W,H),flags=cv2.INTER_LINEAR)
    for k in range(int(T*F)):
        q=k/F; j=max(i for i in range(len(P)) if P[i][1]<=q); f=fr(j,q)
        if j and q-P[j][1]<.35: a=(q-P[j][1])/.35; f=cv2.addWeighted(f,a,fr(j-1,q),1-a,0)
        if q>T-.8: f=cv2.convertScaleAbs(f,alpha=max(0,(T-q)/.8))
        p.stdin.write(f.tobytes())
    p.stdin.close(); print(out,p.wait(),round(T,1),[(im,round(s,1)) for im,s,_ in P])
if __name__=='__main__':
    a,b=rd('vo/t/s5a.mp3'),rd('vo/t/s5b.mp3'); n=max(len(a),len(b))+6000; c=np.zeros(n,np.float32)
    def add(x,sp,of,g):
        y=np.interp(np.arange(0,len(x),sp),np.arange(len(x)),x)[:n-of]; c[of:of+len(y)]+=y*g
    for x,sp,of,g in ((a,1,0,.8),(b,1.0,250,.4),(a,.97,600,.32),(a,1.03,350,.28),(b,.97,800,.22)): add(x,sp,of,g)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af','aecho=.9:.6:70:.16','vo/t/crowd.mp3'],input=np.clip(c,-.95,.95).tobytes())
    x=rd('vo/t/son1.mp3'); h=441; e=np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0,len(x)-h,h)]); q=np.where(e[30:200]<np.percentile(e,95)*.045)[0]; c0=(30+q[len(q)//4 if len(q) else 0])/100; print('아빠 끝',c0)
    # 첫 쉼 뒤부터 (아빠, 를 뺀다)
    k=30+q[0]; 
    while e[k]<np.percentile(e,95)*.045: k+=1
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af','highpass=f=180,aecho=.9:.7:170|330:.2|.1,volume=.95','vo/t/son9.mp3'],input=x[max(0,k-6)*h:].astype(np.float32).tobytes())
    build(A,'/home/claude/live/5장 시작 미리보기.mp4','vo/open.mp3','5장 · 하늘의 절망'); build(B,'/home/claude/live/5장 마무리 미리보기.mp4','vo/outro.mp3')
