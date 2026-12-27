# 예전 입 모양 영상을 새 목소리의 음절 때에 맞춰 다시 늘이고 줄인다 (같은 말, 소리의 모양을 맞대어 짝짓기)
import sys; sys.path.insert(0,'/home/claude/ch4o/fx'); from fix import *
LIP='/home/claude/evenstone/src3d/ch4outro/lip/'; SR=16000; HOP=160
def au(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
def feat(x):
    x=np.append(x,np.zeros(600,np.float32)); n=(len(x)-400)//HOP; S=np.abs(np.fft.rfft(np.stack([x[i*HOP:i*HOP+400]*np.hanning(400) for i in range(n)]),512))**2
    m=lambda f:2595*np.log10(1+f/700); e=700*(10**(np.linspace(m(120),m(6500),28)/2595)-1); f=np.arange(257)*SR/512
    B=np.stack([np.clip(np.minimum((f-a)/(b-a),(c-f)/(c-b)),0,None) for a,b,c in zip(e,e[1:],e[2:])]); L=np.log(S@B.T+1e-3*S.max()*1e-1); E=L.mean(1,keepdims=True); L=L-E
    v=E[:,0]>np.percentile(E,95)-3.2; L=L-L[v].mean(0); L/=L[v].std(0)+1e-6; en=(E-E.min())/(np.percentile(E,97)-E.min()); return np.concatenate([L*np.clip(en,0,1)*.35,en*3],1)
def dtw(a,b):
    A,B=feat(a),feat(b); C=np.sqrt(((A[:,None]-B[None])**2).sum(2)); n,m=C.shape; D=np.full((n+1,m+1),1e9); D[0,0]=0; T=np.zeros((n,m),int)
    for i in range(n):
        for j in range(m):
            o=(D[i,j],D[i,j+1]+.15,D[i+1,j]+.15); k=int(np.argmin(o)); T[i,j]=k; D[i+1,j+1]=o[k]+C[i,j]
    i,j=n-1,m-1; P=[]
    while i>=0 and j>=0: P.append((i,j)); k=T[i,j]; i,j=(i-1,j-1) if k==0 else (i-1,j) if k==1 else (i,j-1)
    P=np.array(P[::-1]); t=np.arange(n); return np.array([P[P[:,0]==i,1].mean() for i in t])*HOP/SR   # 새 소리의 때 → 옛 소리의 때
dis=cv2.DISOpticalFlow_create(1)
def mid(a,b,u):
    if u<.04: return a
    if u>.96: return b
    g=lambda f:cv2.cvtColor(f,cv2.COLOR_BGR2GRAY); h,w=a.shape[:2]; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); p=dis.calc(g(a),g(b),None); q=dis.calc(g(b),g(a),None)
    f=lambda z:z.astype(np.float32); A=cv2.remap(a,f(xx-p[...,0]*u),f(yy-p[...,1]*u),1,borderMode=1); B=cv2.remap(b,f(xx-q[...,0]*(1-u)),f(yy-q[...,1]*(1-u)),1,borderMode=1); return cv2.addWeighted(A,1-u,B,u,0)
def go(src,lip,new,out,lead=.4,N=97):
    old=au(LIP+lip+'.mp3'); a=np.concatenate([np.zeros(int(lead*SR),np.float32),au(R+'/vo/'+new+'.mp3')]); M=dtw(a,old); t=np.arange(len(M))*HOP/SR
    k=np.arange(N)/24; m=np.interp(k,t,M); e=t[-1]; m=np.where(k>e,M[-1]+(k-e),m); m=np.convolve(np.pad(m,2,'edge'),np.ones(5)/5,'valid'); m[0]=0
    d=np.clip(np.diff(m),.25/24,2.6/24); m=np.concatenate([[m[0]],m[0]+np.cumsum(d)]); F=rd(f'{R}/vid/{src}.mp4'); m=np.clip(m,0,(len(F)-1.01)/24)
    print(out,'새→옛',[(round(x,2),round(float(np.interp(x,k,m)),2)) for x in np.arange(0,min(4,N/24),.2)])
    O=[]
    for x in m: i=int(x*24); O.append(mid(F[i],F[i+1],x*24-i))
    wr(f'{R}/vid/{out}.mp4',O); return O
if __name__=='__main__':
    A=go('r5','L8','n8b','N8r')
    z=[]
    for O,(x0,y0,x1,y1),al in ((A,(.44,.50,.62,.74),1.6),):
        h,w=O[0].shape[:2]; k=range(6,86,2); L=[cv2.convertScaleAbs(cv2.resize(O[i][int(y0*h):int(y1*h),int(x0*w):int(x1*w)],(180,140)),alpha=al) for i in k]
        for i,l in zip(k,L): cv2.putText(l,f'{i/24-.4:.2f}',(3,14),0,.45,(0,255,255),1)
        z+=[np.hstack(L[i:i+10]) for i in range(0,40,10)]
    cv2.imwrite('/tmp/m.jpg',np.vstack(z))
