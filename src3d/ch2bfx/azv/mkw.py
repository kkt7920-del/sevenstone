import subprocess,numpy as np,cv2
R='/home/claude/ch2b'
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',R+'/vid/7L.mp4','-an','-vf','minterpolate=fps=96:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1','-c:v','libx264','-crf','8','-preset','ultrafast','-pix_fmt','yuv420p','/tmp/7i.mp4'],check=True)
m=np.load(R+'/azv/map.npy'); c=cv2.VideoCapture('/tmp/7i.mp4'); w,h=int(c.get(3)),int(c.get(4)); n=int(c.get(7)); print(n,w,h)
p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{w}x{h}','-r','30','-i','-','-c:v','libx264','-crf','8','-preset','veryfast','-pix_fmt','yuv420p',R+'/vid/7W.mp4'],stdin=subprocess.PIPE)
i=-1; f=None
for k in range(306):
    j=min(n-2,int(round(np.interp(k/30,m[:,0],m[:,1])*96)))
    while i<j:
        ok,g=c.read(); i+=1
        if ok: f=g
    p.stdin.write(f.tobytes())
p.stdin.close(); p.wait(); print('ok')
