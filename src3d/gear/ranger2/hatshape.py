# 카우보이 모자 모양 (몸 좌표: x 왼쪽, y 위, z 앞). 챙은 양옆이 말려 올라가고 앞뒤로 숙는다. 크라운은 앞이 좁고 가운데가 눌린다
import math,numpy as np
C=np.array([-.002,0.,-.008]); RX,RZ=.086,.098; Y0=.314; H=.104
def brim(t): c=np.cos(t); return .060+.004*c*c-.010*np.clip(c,0,1)**2          # 챙 너비
def y0(t): return Y0+.014*np.cos(t)                                 # 챙 뿌리 높이 (앞이 낮음)
def base(t,k=1.): s,c=np.sin(t),np.cos(t); return np.stack([RX*k*s,RZ*k*c],-1)
def brim_pt(t,q):
    """q: 0 뿌리 → 1 챙 끝"""
    s2=np.sin(t)**2; b=base(t); w=brim(t)*(q-.20*s2*q**2.2); d=np.stack([np.sin(t),np.cos(t)],-1); xz=b+d*np.asarray(w)[...,None]
    y=y0(t)+s2**1.3*.046*q**2.1-(1-s2)*.008*q**1.6-.004*q*(1-q)*4*s2
    return np.stack([xz[...,0]+C[0],y,xz[...,1]+C[2]],-1)
def crown_pt(t,hh):
    """옆면 hh 0..1"""
    s,c=np.sin(t),np.cos(t); fr=np.clip(c,0,1); at=np.abs((t+np.pi)%(2*np.pi)-np.pi); sm=np.clip((hh-.28)/.6,0,1); sm=sm*sm*(3-2*sm)
    k=1-.11*hh-.05*hh**4; x=RX*k*s*(1-.20*sm*fr); z=RZ*k*c*(1-.02*sm)
    dent=1-.15*sm*np.exp(-((at-.78)/.30)**2)                       # 앞 양옆을 손가락으로 집은 자국
    y=y0(t)*(1-hh)+(Y0+H*(1+.10*c))*hh
    return np.stack([x*dent+C[0],y,z*dent+C[2]],-1)
def top_pt(t,k):
    """윗면 k 1..0: 둘레는 둥글게 솟고 가운데 앞뒤로 길게 눌린 골"""
    p=crown_pt(t,1.); x=(p[...,0]-C[0])*k; z=(p[...,2]-C[2])*k; u=x/(RX*.80); w=z/(RZ*.84)
    y=p[...,1]+.012*np.sin(np.pi*min(1.,(1-k)*2.6)*.5)-.036*np.exp(-(u/.36)**2)*(1-np.clip(np.abs(w),0,1)**5)*np.clip((1-k)*5,0,1)-.004*(1-k)
    return np.stack([x+C[0],y,z+C[2]],-1)
def hidden(p):
    """모자를 쓰면 가려져야 할 머리카락 점"""
    dx,dz=p[:,0]-C[0],p[:,2]-C[2]; t=np.arctan2(dx/RX,dz/RZ); r=np.hypot(dx,dz); b=np.hypot(RX*np.sin(t),RZ*np.cos(t)); q=np.clip((r-b)/brim(t),0,1); lim=np.where(r<b,y0(t)-.002,brim_pt(t,q)[:,1]-.004); return p[:,1]>lim
