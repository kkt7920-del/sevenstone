import cv2,numpy as np,subprocess
D='/home/claude/ch3o/vid/'; W,H=1216,704; import os
if not os.path.exists(D+'15src.mp4'): os.rename(D+'15n.mp4',D+'15src.mp4')
X=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',D+'15src.mp4','-f','rawvideo','-pix_fmt','bgr24','-'],stdin=subprocess.DEVNULL,capture_output=True).stdout,np.uint8).reshape(-1,H,W,3); r=subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=r_frame_rate','-of','csv=p=0',D+'15src.mp4'],capture_output=True,text=True).stdout.strip(); print(len(X),r)
P=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',r,'-i','-','-i',D+'15src.mp4','-map','0:v','-map','1:a','-c:v','libx264','-preset','veryfast','-crf','10','-pix_fmt','yuv420p','-c:a','copy',D+'15n.mp4'],stdin=subprocess.PIPE)
k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61)); pad=70
for f in X:   # 뒤 창문 빛 속의 얼룩 무늬를 지우고 부드러운 빛으로 번지게 한다
    b=(f.min(2)>205).astype(np.uint8); b[250:]=0; q=cv2.copyMakeBorder(b,pad,pad,pad,pad,cv2.BORDER_REPLICATE); q=cv2.morphologyEx(q,cv2.MORPH_CLOSE,k)[pad:-pad,pad:-pad]
    dark=cv2.morphologyEx((f.max(2)<150).astype(np.uint8),cv2.MORPH_OPEN,np.ones((9,9),np.uint8)); q[dark>0]=0; m=cv2.GaussianBlur(q.astype(np.float32),(0,0),4)[...,None]; g=cv2.GaussianBlur(q.astype(np.float32),(0,0),34)[...,None]
    o=f*(1-m)+np.float32([228,244,252])*m; o=o+(255-o)*g*np.float32([.30,.40,.46]); P.stdin.write(np.clip(o,0,255).astype(np.uint8).tobytes())
P.stdin.close(); P.wait()
