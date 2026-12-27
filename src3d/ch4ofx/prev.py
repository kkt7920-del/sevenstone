# 앞 8초만 미리보기로 뽑기
import sys,subprocess,os
sys.argv=['x','none']; exec(open('/home/claude/ch4v/build_ch4.py').read().split("if __name__=='__main__':")[0]); ass(); O='/home/claude/4장 1번 장면 미리보기.mp4'
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1920x1080','-r','30','-i','-','-i',R+'/open.wav','-vf',f'ass={R}/open.ass','-t','8','-af','afade=t=out:st=7.3:d=0.7','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart',O],stdin=subprocess.PIPE)
for n in range(240): p.stdin.write(frame(n/30).tobytes())
p.stdin.close(); p.wait()
import cv2,numpy as np
c=cv2.VideoCapture(O); T=[]; p=None; D=[]; i=0
while 1:
    ok,f=c.read()
    if not ok: break
    s=cv2.resize(f,(480,270),interpolation=cv2.INTER_AREA)
    if p is not None: D.append(round(float(cv2.absdiff(s,p).mean()),1))
    p=s
    if i%20==0: T.append(s)
    i+=1
print(i,max(D),[(k,d) for k,d in enumerate(D) if d>12]); cv2.imwrite('/tmp/pv.jpg',np.vstack([np.hstack(T[k:k+4]) for k in (0,4,8)]))
