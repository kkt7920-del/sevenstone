import subprocess,numpy as np
from PIL import Image,ImageDraw,ImageFont
W,H,FPS=1280,720,24
# (그림, 시작, 끝, 확대 시작, 확대 끝, 가로 중심, 세로 중심)
C=[('a1_2',0,5,1.0,1.10,.5,.45),('h2',5,10.1,1.0,1.08,.45,.5),('a2b',10.1,11.9,1.0,1.04,.5,.4),('h3u',11.9,18,1.10,1.0,.5,.55),('h3b',18,22.9,1.0,1.10,.6,.35),('a3d',22.9,24.4,1.0,1.06,.6,.5),
('a4',24.4,28.2,1.0,1.10,.5,.4),('h5a',28.2,29.7,1.0,1.12,.45,.4),('a5b',29.7,32.5,1.16,1.0,.5,.5),('h5c',32.5,37,1.0,1.07,.5,.7),('h6a',37,40,1.0,1.06,.5,.4),('h6b',40,41.2,1.9,2.0,.47,1.0),('h6b',41.2,44.3,1.0,1.10,.64,.35),
('a7',44.3,49,1.0,1.05,.55,.4),('a8ar',49,52.4,1.12,1.0,.5,.6),('a8br',52.4,59.3,1.0,1.08,.5,.45),('a9as',59.3,62.2,1.0,1.06,.45,.4),('a9b',62.2,66,1.0,1.08,.5,.5),('a9d',66,68.4,1.0,1.05,.5,.4),('a9f',68.4,77,1.14,1.0,.5,.5)]
V=[('boyA',1.8,'아이','누나, 무서워요…'),('bel',5.6,'회색 망토의 사내','네가… 저 아이의 빛이 되어 주면, 되지 않느냐.'),('m1',10.6,'메샤르','…제가요?'),('n1',12.5,'','꺼지지 않는 불. 그것이 사람들에게, 평화를 가져다줄 것이라 생각했다.'),('n2r',18.3,'','하지만 빛을 가진 뒤로, 메샤르는 한숨도 잠들지 못했다.'),('man',24.7,'사내','돌을 내놔! 안 그러면, 이 아이는 없어!'),('m2',28.5,'메샤르','그 손… 놔!'),('n3',33.4,'','빛이 걷힌 자리에는, 아무도 남지 않았다.'),('m3r',41.1,'메샤르','나한테는… 빛이, 없었어.'),('m4',46.3,'메샤르','…왜, 나를 비추세요?'),('boyB',52.9,'아이','누나가… 빛나요.'),('m5',55.5,'메샤르','내 빛이 아니야. 엘께서, 비춰 주신 거야.'),('boy3',59.9,'아이','엄마, 보여요!'),('m6',66.8,'메샤르','…고맙습니다.'),('n4',69.4,'','자신에게 빛이 없다고 고백한 그 순간, 엘은 그들을, 빛이 되게 하셨다.')]
D=lambda f: float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
S=[(t,t+D(f'vt/{n}.mp3')+.35,(w+':  ' if w else '')+x) for n,t,w,x in V]; T=77
F=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',30,index=1); im={c[0]:Image.open(f'img/{c[0]}.webp').convert('RGB') for c in C}
def shot(c,t):
    n,a,b,z0,z1,cx,cy=c; u=(t-a)/(b-a); u=max(0,min(1,u)); z=(z0+(z1-z0)*u)*1.02; I=im[n]; iw,ih=I.size; w=min(iw,ih*16/9)/z; h=w*9/16; x=min(max(0,iw*cx-w/2),iw-w); y=min(max(0,ih*cy-h/2),ih-h)
    return np.asarray(I.resize((W,H),Image.BICUBIC,box=(x,y,x+w,y+h))).astype(np.float32)
au=['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-ss','6','-i','vo/mus.mp3']
for n,*_ in V: au+=['-i',f'vt/{n}.mp3']
fc="[1:a]volume='if(lt(t,28.4),0.42,if(lt(t,31.5),0.42*(31.5-t)/3.1,if(lt(t,39),0,if(lt(t,42),0.34*(t-39)/3,if(lt(t,62),0.34,0.44)))))':eval=frame,afade=t=out:st=74:d=3[m];"+''.join(f"[{i+2}:a]adelay={int(v[1]*1000)}|{int(v[1]*1000)},volume={1.5 if not v[2] else 1.35}[v{i}];" for i,v in enumerate(V))+'[m]'+''.join(f'[v{i}]' for i in range(len(V)))+f'amix=inputs={len(V)+1}:normalize=0:duration=longest,alimiter=limit=.95,atrim=0:{T}[o]'
p=subprocess.Popen(au+['-filter_complex',fc,'-map','0:v','-map','[o]','-t',str(T),'-c:v','libx264','-crf','19','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart','/home/claude/ch6o/p.mp4'],stdin=subprocess.PIPE)
for k in range(T*FPS):
    t=k/FPS; i=next(i for i,c in enumerate(C) if t<c[2]); f=shot(C[i],t); d=.35
    if i and C[i][1]>0 and t-C[i][1]<d and C[i][0] not in('h5a','a5b'): u=(t-C[i][1])/d; f=f*u+shot(C[i-1],C[i-1][2])*(1-u)
    if C[i][0]=='a5b' and t-29.7<.3: f=f+(255-f)*(1-(t-29.7)/.3)
    if t<.8: f*=t/.8
    if t>75.5: f*=max(0,(77-t)/1.5)
    I=Image.fromarray(f.clip(0,255).astype(np.uint8)); s=next((s for s in S if s[0]<=t<s[1]),None); dr=ImageDraw.Draw(I)
    if s: w=dr.textlength(s[2],font=F); dr.text(((W-w)/2,H-74),s[2],font=F,fill='white',stroke_width=3,stroke_fill=(0,0,0))
    p.stdin.write(I.tobytes())
p.stdin.close(); p.wait()
