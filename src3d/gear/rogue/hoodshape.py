# 도적 두건 모양 (몸 좌표: x 왼쪽, y 위, z 앞). t = 앞에서 돌아간 각. 앞은 크게 트이고 꼭대기는 뒤로 살짝 솟는다. 아래는 목도리 안으로 들어간다
import numpy as np
C=(-.004,.009); RX,RZ=.0765,.0830; YB,YT=.150,.357; BROW=.3170; TOP0=.268
S_=lambda a,p,q:(lambda x:x*x*(3-2*x))(np.clip((a-p)/(q-p),0,1))
def edge(t):
    a=np.abs(t); y=BROW-.010*(a/.6)**1.7*(a<.6)-.010*(a>=.6); return y+(YB-y)*S_(a,.56,1.04)
def pt(t,y):
    y=np.broadcast_to(np.asarray(y,float),np.shape(t)).astype(float); a=np.abs(t); q=np.clip((y-TOP0)/(YT-TOP0),0,1); k=np.clip(1-q**2.05,0,1)**.56; lo=np.clip((.238-y)/.075,0,1); k=k*(1-.21*lo**1.15)
    fold=.018*np.sin(a*7+y*52)*np.clip((a-.8)/.6,0,1)*(1-q)+.012*np.sin(a*11-y*80+1.3)*np.clip((a-.9)/.6,0,1)*(1-q)        # 천이 접힌 물결
    seam=.050*np.exp(-(np.minimum(a,np.pi-a)/.11)**2)*np.clip((y-.270)/.03,0,1); rim=.045*np.exp(-((y-edge(t))/.010)**2)*(a<1.1)
    x=C[0]+RX*np.sin(t)*k*(1+fold*1.0+rim*.5); z=C[1]+RZ*np.cos(t)*k*(1+fold+seam+rim)-.020*q**1.6; return np.stack([x,y+.004*np.exp(-((x-C[0])/.008)**2)*np.clip((q-.4)/.4,0,1),z],-1)
def hidden(p):
    t=np.arctan2((p[:,0]-C[0])/RX,(p[:,2]-C[1])/RZ); q=pt(t,p[:,1]); r=np.hypot(p[:,0]-C[0],p[:,2]-C[1])/np.maximum(np.hypot(q[:,0]-C[0],q[:,2]-C[1]),1e-6); return ((p[:,1]>edge(t)-.004)&(r>.90)&(p[:,1]>.205))|((p[:,1]>edge(t)-.012)&(r>1.02)&(p[:,1]>.205))
