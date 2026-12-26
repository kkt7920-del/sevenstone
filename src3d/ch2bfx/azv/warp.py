import subprocess,numpy as np
from scipy.fft import dct
from scipy.ndimage import gaussian_filter1d
SR=16000
rd=lambda p:np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',p,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
# 1) 새 목소리를 마디마다 놓는다
N=[(0,.80),(1.07,3.16),(3.58,4.09),(4.41,5.90),(6.43,6.92),(7.41,8.45)]; T=[1.25,2.33,5.06,5.84,7.80,8.68]; TP=1.08; DUR=10.15
buf=np.zeros(int(DUR*44100)+1,np.float32)
for (a,b),t in zip(N,T):
    q=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-ss',str(a),'-t',str(b-a),'-i','az2.mp3','-af',f'atempo={TP}','-ac','1','-ar','44100','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy(); k=int(.02*44100); q[:k]*=np.linspace(0,1,k); k=int(.05*44100); q[-k:]*=np.linspace(1,0,k); i=int(t*44100); q=q[:len(buf)-i]; buf[i:i+len(q)]+=q
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar','44100','-ac','1','-i','-','-b:a','224k','az2_fit.mp3'],input=buf.tobytes(),check=True)
# 2) 옛 소리(지금 입 모양)와 새 소리의 음절을 맞춘다
mel=lambda f:2595*np.log10(1+f/700); M=np.linspace(mel(80),mel(7600),28); F=700*(10**(M/2595)-1); fr=np.fft.rfftfreq(512,1/SR)
fb=np.array([np.clip(np.minimum((fr-F[i])/(F[i+1]-F[i]),(F[i+2]-fr)/(F[i+2]-F[i+1])),0,None) for i in range(26)]); H=160
def feat(x):
    x=np.pad(x/np.abs(x).max(),(256,512)); W=np.stack([x[i:i+512]*np.hanning(512) for i in range(0,len(x)-512,H)]); S=np.abs(np.fft.rfft(W))**2; L=np.log(S@fb.T+1e-5); C=dct(L,norm='ortho',axis=1); return C[:,0],C[:,1:13]
def dtw(a,b):   # a 새, b 옛
    D=np.sqrt(((a[:,None]-b[None])**2).sum(2)); n,m=D.shape; G=np.full((n+1,m+1),1e9); G[0,0]=0; P=np.zeros((n+1,m+1),int)
    for i in range(1,n+1):
        for j in range(1,m+1): c=(G[i-1,j-1],G[i-1,j]+.6*D.mean()*.4,G[i,j-1]+.6*D.mean()*.4); k=int(np.argmin(c)); G[i,j]=c[k]+D[i-1,j-1]; P[i,j]=k
    i,j=n,m; path=[]
    while i>0 and j>0: path.append((i-1,j-1)); k=P[i,j]; i-=k!=2; j-=k!=1
    return path[::-1]
O=[(1.46,2.11),(2.54,4.02),(5.11,5.49),(5.89,7.08),(7.87,8.23),(8.72,9.46)]
new,old=rd('az2_fit.mp3'),rd('../vo/lip_az.mp3'); kx,ky=[0.],[0.]
for (a,b),t,(u,v) in zip(N,T,O):
    L=(b-a)/TP; q=new[int(t*SR):int((t+L)*SR)]; r=old[int(u*SR):int(v*SR)]; (e1,m1),(e2,m2)=feat(q),feat(r)
    z=lambda e,m:np.c_[(e-e.mean())/e.std()*1.6,(m-m.mean(0))/m.std(0)*.55]; p=dtw(z(e1,m1),z(e2,m2)); i=np.array([x for x,_ in p]); j=np.array([y for _,y in p],float)
    I=np.arange(i.max()+1); J=np.array([j[i==k].mean() for k in I]); lin=np.linspace(0,j.max(),len(I)); J=gaussian_filter1d(.8*J+.2*lin,5,mode='nearest'); s=np.linspace(0,1,len(I)); J=J+(0-J[0])*(1-s)+(j.max()-J[-1])*s; J=np.maximum.accumulate(J)
    kx+=list(t+I[::3]*H/SR); ky+=list(u+J[::3]*H/SR)
kx.append(DUR); ky.append(10.0); kx,ky=np.array(kx),np.array(ky); o=np.r_[True,np.diff(kx)>1e-4]; kx,ky=kx[o],np.maximum.accumulate(ky[o])
np.save('map.npy',np.c_[kx,ky]); sp=np.diff(ky)/np.diff(kx); print('빠르기',sp.min().round(2),np.percentile(sp,[10,50,90]).round(2),sp.max().round(2))
# 확인: 소리 세기 포개짐
def env(x): return np.array([np.sqrt((x[i:i+480]**2).mean()) for i in range(0,len(x)-480,160)])
en,eo=env(new),env(old); t=np.arange(len(en))*.01; w=np.interp(np.interp(t,kx,ky),np.arange(len(eo))*.01,eo); print('맞춘 뒤 상관',np.corrcoef(en,w)[0,1].round(3),'맞추기 전',np.corrcoef(en[:len(eo)],eo[:len(en)])[0,1].round(3))
