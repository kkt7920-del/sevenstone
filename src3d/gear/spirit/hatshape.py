# 군용 베레모 모양 (몸 좌표: x 왼쪽, y 위, z 앞). 왼쪽 앞은 휘장 자리라 빳빳이 서고, 오른쪽은 귀 쪽으로 늘어진다
import numpy as np
C=np.array([-.006,0.,.029]); RX,RZ=.0695,.0850; Y0=.300; BH=.0190
def y0(t): return Y0+.0125*np.cos(t)-.004*np.sin(t)*-1
def ring(t,k=1.): return np.stack([C[0]+RX*k*np.sin(t),C[2]+RZ*k*np.cos(t)],-1)
def side(t): return np.clip(np.cos(t+1.80),0,1)          # 오른쪽 뒤 = 1
def band(t,h):  xz=ring(t,1.+.012*np.sin(np.pi*h)); return np.stack([xz[...,0],y0(t)+BH*h,xz[...,1]],-1)
def rim(t):
    s=side(t); f=np.exp(-((t-.62)/.55)**2); k=1.120+.52*s**1.25-.03*f; xz=ring(t,k); y=y0(t)+BH+.0230+.0230*f-.0560*s**1.35
    return np.stack([xz[...,0],y,xz[...,1]],-1)
def under(t,q):   # 띠 위 → 가장자리 아래쪽 (부풀며)
    a,b=band(t,1.),rim(t); m=a+(b-a)*np.asarray(q)[...,None]; m[...,1]+=-.006*np.sin(np.pi*q)*(1-side(t))+.010*np.sin(np.pi*q)*side(t); return m
def top(t,u):     # 가장자리(1) → 가운데(0)
    r=rim(t); T=np.array([C[0]+.012,Y0+.0800,C[2]+.004]); e=np.asarray(u,float); s=side(t); xz=T[[0,2]]+(r[...,[0,2]]-T[[0,2]])*e[...,None]
    bul=(1-e**2.6); y=r[...,1]+(T[1]-r[...,1])*bul-.010*np.sin(np.pi*e)*s*1.; fold=.0032*np.sin(5*t+1.1+4*e)*np.sin(np.pi*e)**1.5*(.4+.9*s)      # 천이 접힌 물결
    lip=.0035*np.sin(np.pi*np.clip((1-e)*6,0,1)); return np.stack([xz[...,0],y+fold+lip,xz[...,1]],-1)
def hidden(p): t=np.arctan2((p[:,0]-C[0])/RX,(p[:,2]-C[2])/RZ); return p[:,1]>y0(t)+.0035
