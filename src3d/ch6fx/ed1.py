import subprocess,numpy as np
W,H=1344,768
def rd(v): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'vid/{v}.mp4','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout,np.uint8).reshape(-1,H,W,3)
A,B=rd('v1a'),rd('v1b'); S=np.concatenate([A[:112],B[3:106]]); n0=112
# 시간 지도: 제사는 잠깐 머물고, 날아갈 때는 빠르게, 골목에서 느려진다
sp=np.ones(len(S)); 
for i in range(len(S)):
    if i<20: sp[i]=.95
    elif i<44: sp[i]=1.0+(i-20)/24*.7
    elif i<96: sp[i]=1.35
    elif i<n0: sp[i]=1.35+(i-96)/(n0-96)*1.6
    elif i<n0+14: sp[i]=2.6-(i-n0)/14*1.1
    elif i<n0+76: sp[i]=1.45
    else: sp[i]=max(1.0,1.45-(i-n0-76)/20*.45)
T=np.concatenate([[0],np.cumsum(1/sp)]); N=int(T[-1]); out=[]
p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','24','-i','-','-c:v','libx264','-crf','14','-pix_fmt','yuv420p','vid/s1_v.mp4'],stdin=subprocess.PIPE); xs=[]
for f in range(N):
    a,b=np.interp([f,f+1],T,np.arange(len(T))); xs.append(a); b=max(b,a+.6); k=np.arange(int(a),min(len(S),int(np.ceil(b)))); w=np.array([min(b,j+1)-max(a,j) for j in k]); w=np.clip(w,0,None); w/=w.sum()
    im=S[min(len(S)-1,int(round((a+b)/2-.5)))].astype(np.float32)/255
    # 빛: 날아오를 때 점점 환해졌다가, 바닷가를 지나며 어두워진다
    g=np.interp(a,[0,26,48,74,92,n0,n0+22,n0+44,n0+103],[1,1.0,1.22,1.72,1.75,1.5,1.12,1.0,1.18]); 
    im=1-(1-np.clip(im,0,1))**g if g>=1 else im*g
    sat=np.interp(a,[n0+4,n0+50],[1.0,.8]) if a>n0+4 else 1.04; l=im@np.array([.299,.587,.114],np.float32); im=l[...,None]+(im-l[...,None])*sat
    p.stdin.write((im.clip(0,1)*255).astype(np.uint8).tobytes())
p.stdin.close(); p.wait(); print(N,N/24, 'join',np.interp(n0,xs,np.arange(N))/24)
