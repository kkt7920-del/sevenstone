import cv2,numpy as np,subprocess
c=cv2.VideoCapture('out/cosmos.mp4'); F=[]
while 1:
    ok,f=c.read()
    if not ok: break
    F.append(f)
S=np.array([cv2.resize(f,(64,36),interpolation=cv2.INTER_AREA).astype(np.float32) for f in F]); m=S.mean((1,2))
bad=[i for i in range(40,len(F)-2) if any(m[i,k]<.80*np.median(m[max(0,i-4):i+5,k]) for k in range(3))]
print('bad',bad)
for i in bad:
    d=subprocess.run(f'./cos 1280 720 2 {i} {i+1} 1.40 .28',shell=True,capture_output=True).stdout
    open('/tmp/one.raw','wb').write(d); subprocess.run(f'python3 post2.py 1280 720 fx_{i}_%d.png i < /tmp/one.raw',shell=True); F[i]=cv2.imread(f'fx_{i}_0.png')
S=np.array([cv2.resize(f,(64,36),interpolation=cv2.INTER_AREA).astype(np.float32).mean((0,1)) for f in F]); print('max step',np.abs(np.diff(S[60:],axis=0)).max(0))
p=subprocess.Popen('ffmpeg -loglevel error -y -f rawvideo -pix_fmt bgr24 -s 1280x720 -r 30 -i - -i out/cosmos.wav -c:v libx264 -crf 15 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart'.split()+['/tmp/인트로 1-2번 우주에서 행성으로.mp4'],stdin=subprocess.PIPE)
for f in F: p.stdin.write(f.tobytes())
p.stdin.close(); p.wait()
