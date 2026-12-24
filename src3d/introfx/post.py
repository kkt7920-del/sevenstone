import sys,numpy as np,cv2,subprocess
W,H=int(sys.argv[1]),int(sys.argv[2]); out=sys.argv[3]; mode=sys.argv[4] if len(sys.argv)>4 else 'v'
def grade(f,t):
    s=cv2.resize(f,(W//4,H//4),interpolation=cv2.INTER_AREA); b=np.minimum(np.maximum(s-1.0,0),12); g=cv2.GaussianBlur(b,(0,0),W/320)*.30+cv2.GaussianBlur(b,(0,0),W/90)*.16+cv2.GaussianBlur(b,(0,0),W/28)*.07
    st=cv2.blur(b,(W//14|1,1))*.05; f=f+cv2.resize(g+st,(W,H),interpolation=cv2.INTER_LINEAR)
    f=f+BG; x=f*.85; y=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); y=np.clip(y,0,1)**(1/2.2); return (y*255+.5).astype(np.uint8)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); r=np.hypot((xx-W/2)/W,(yy-H*.48)/H*.62); BG=(np.exp(-(r/.30)**2)[...,None]*np.array([.010,.009,.020],np.float32)+np.array([.0015,.0018,.003],np.float32)).astype(np.float32)
n=W*H*12; k=0; ff=None
if mode=='v': ff=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1280x720','-r','30','-i','-','-c:v','libx264','-crf','14','-preset','medium','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
while True:
    d=sys.stdin.buffer.read(n)
    if len(d)<n: break
    f=np.frombuffer(d,np.float32).reshape(H,W,3).copy(); f=np.nan_to_num(f,nan=0.,posinf=14.,neginf=0.)
    # 튀는 점만 누른다
    m=cv2.medianBlur(f,3); hot=(f>m*2.5+.6); f[hot]=m[hot]; im=grade(f,k); im=cv2.cvtColor(cv2.fastNlMeansDenoisingColored(cv2.cvtColor(im,cv2.COLOR_RGB2BGR),None,5,9,3,11),cv2.COLOR_BGR2RGB)
    if ff: ff.stdin.write(cv2.resize(im,(1280,720),interpolation=cv2.INTER_LANCZOS4).tobytes())
    else: cv2.imwrite(out%k,cv2.cvtColor(im,cv2.COLOR_RGB2BGR),[cv2.IMWRITE_JPEG_QUALITY,92])
    k+=1
if ff: ff.stdin.close(); ff.wait()
