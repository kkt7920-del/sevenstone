# 얼굴이 보이는 성기사 투구 모양 (몸 좌표: x 왼쪽, y 위, z 앞). t = 앞에서 돌아간 각
import numpy as np
C=(.004,.0055); RX,RZ=.0662,.0672; YB,YT=.186,.343; BROW=.2775; TOP0=.288
def edge(t):
    """둘레 각마다 투구 아래 끝의 높이: 이마 → 볼 가리개 → 목 가리개"""
    a=np.abs(t); s=lambda p,q:(lambda x:x*x*(3-2*x))(np.clip((a-p)/(q-p),0,1)); y=BROW-.004*np.cos(np.clip(a/.6,0,1)*np.pi/2)-.0035*np.exp(-(a/.085)**2); y=y+(.203-y)*s(.80,1.02); y=y+(.213-.203)*s(1.35,1.75); return y+(.216-.213)*s(1.9,3.1)
def pt(t,y):
    y=np.broadcast_to(np.asarray(y,float),np.shape(t)).astype(float); a=np.abs(t); q=np.clip((y-TOP0)/(YT-TOP0),0,1); k=np.sqrt(np.clip(1-q**2.15,0,1)); lo=np.clip((.262-y)/.07,0,1); side=np.exp(-((a-1.15)/.55)**2); back=np.clip((a-1.7)/1.4,0,1)
    k=k*(1-.17*side*lo**1.1+.10*back*np.clip((.236-y)/.024,0,1)**1.6); comb=1+(.055*np.exp(-(a/.085)**2)+.055*np.exp(-((np.pi-a)/.085)**2))*np.clip((y-(BROW+.030))/.02,0,1)
    x=C[0]+RX*np.sin(t)*k; z=C[1]+RZ*np.cos(t)*k*comb; return np.stack([x,y+.0065*np.exp(-(x-C[0])**2/(.006**2))*np.clip((q-.45)/.35,0,1),z],-1)
def hidden(p):   # 투구가 덮는 곳에서 껍데기 밖으로 비어져 나오는 머리카락만 숨긴다 (안에 든 얼굴 살갗은 남겨 틈이 없다)
    t=np.arctan2((p[:,0]-C[0])/RX,(p[:,2]-C[1])/RZ); q=pt(t,p[:,1]); r=np.hypot(p[:,0]-C[0],p[:,2]-C[1])/np.maximum(np.hypot(q[:,0]-C[0],q[:,2]-C[1]),1e-6); return ((p[:,1]>edge(t)-.004)&(r>.875))|(p[:,1]>YT-.022)|((p[:,1]>edge(t)-.012)&(r>1.02))
