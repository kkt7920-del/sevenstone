# 겉옷 속 바지가 달릴 때 뚫고 나오지 않게 다리 축 쪽으로 가늘게: slimleg.py mag
import sys; sys.path[:0]=['/home/claude/gear3d/cls/face']; from pk import *
def go(k,rule,k0,y0,y1):
    b=B(k); F=b.F; H,W=b.T.shape[:2]; q=b.UV[F].mean(1); c=b.T[np.clip((q[:,1]*H).astype(int),0,H-1),np.clip((q[:,0]*W).astype(int),0,W-1)].astype(float); m=rule(c,b.P[F].mean(1)); v=np.unique(F[m]); P=b.P.copy(); p=P[v]
    _,inv=np.unique(np.round(b.P/.0004).astype(int),axis=0,return_inverse=True); inv=inv.ravel(); s=np.zeros(inv.max()+1,bool); s[inv[v]]=1; o=np.zeros(inv.max()+1,bool); o[inv[np.unique(F[~m])]]=1; v=np.where(s[inv]&~o[inv])[0]; p=P[v]
    L=p[:,0]>0; A=np.array([[.0529,-.1192,.0132],[-.0564,-.1192,.0132]]); K=np.array([[.0646,-.2793,-.0064],[-.0681,-.2793,-.0064]]); N=np.array([[.0842,-.4237,-.0415],[-.0798,-.4237,-.0454]]); i=np.where(L,0,1); up=p[:,1]>-.2793; a=np.where(up[:,None],A[i],K[i]); e=np.where(up[:,None],K[i],N[i]); d=e-a; u=np.clip(((p-a)*d).sum(1)/(d*d).sum(1),-.6,1.); ax=a+d*u[:,None]
    t=np.clip((p[:,1]-y1)/(y0-y1),0,1); f=1-(1-k0)*t; P[v]=ax+(p-ax)*f[:,None]; b.it['pos']=np.concatenate([np.round(P/b.M['q']*32767).astype('<i2'),np.zeros((len(P),1),'<i2')],1).tobytes(); wr(b,O+f'g_{k}.wasm'); print(k,len(v),'점')
if __name__=='__main__':
    for k in sys.argv[1:]:
        if k=='mag': go('mag',lambda c,p:(c[:,1]>c[:,0]*1.25)&(c[:,2]>c[:,0]*1.15)&(p[:,1]<-.07),.66,-.29,-.335)
        if k=='elm': go('elm',lambda c,p:(c.max(1)<112)&(c[:,0]>c[:,2]*1.3)&(p[:,1]<-.055),.68,-.205,-.255)
        if k=='tam': go('tam',lambda c,p:(c.max(1)<52)&(p[:,1]<-.10)&(np.hypot(np.abs(p[:,0])-.06,p[:,2]+.0)<.062),.72,-.205,-.25)
