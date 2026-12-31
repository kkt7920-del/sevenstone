import numpy as np,cv2,sys; sys.path[:0]=['/home/claude/gear3d/cls/face','/home/claude/gear3d/cls/head']; from pview import view; import lm
def eyes(h,T,Pm,m):   # 얼굴 특징점으로 눈 자리를 찾아 빛나는 눈을 그린다
    w=.09; cy=.2; f=view(h,0,cy,w,900,0)[1]; f[(f==120).all(2)]=150; l=lm.find(f); X=(l[:,0]-450)/450*w; Y=cy-(l[:,1]-450)/450*w; D=np.full(m.shape,9.,np.float32)
    for a,b,u,d in ((33,133,159,145),(263,362,386,374)):
        cx,cy_=(X[a]+X[b])/2,(Y[u]+Y[d])/2; rx=abs(X[a]-X[b])*.52; ry=max(abs(Y[u]-Y[d])*.62,.0018); q=np.hypot((Pm[:,0]-cx)/rx,(Pm[:,1]-cy_)/ry); q[Pm[:,2]<.03]=9; D[m]=np.minimum(D[m],q)
    k=np.clip((1.25-D)/.35,0,1)[...,None]; g=np.exp(-np.maximum(D-1,0)**2/1.2)[...,None]*(D<9)[...,None]*.55; T=T*(1-g)+np.array([120,50,210])*g; return T*(1-k)+np.array([214,160,255])*k
