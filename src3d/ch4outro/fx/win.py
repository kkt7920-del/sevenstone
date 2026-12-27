# 7번: 창밖 길 위의 검은 사람 그림자를 지운다 (등불 줄은 남긴다). 밝은 길 위의 가늘고 어두운 것만 양옆의 길빛으로 메운다
import sys; sys.path.insert(0,'/home/claude/ch4o/fx'); from fix import *
F=rd(R+'/vid/7n.mp4'); N=len(F); h,w=F[0].shape[:2]; M=np.load('/tmp/door_M.npy'); rng=np.random.default_rng(2)
rg=np.zeros((h,w),np.float32); rg[99:142,694:812]=1; rg[99:142,812:830]=np.linspace(1,0,18); rg[142:146]=rg[141:142]*np.float32([1,1,.8,.4])[:,None]; sl=np.zeros((h,w),np.uint8); sl[60:141,600:812]=1; rg[99:106]*=np.linspace(0,1,7)[:,None]
def lamp2():   # 가운데 등불(그림자들 사이)을 따라가, 그 왼쪽으로 어디까지 지울지 정한다
    x,y=749.,111.; Q=[]
    for f in F:
        L=cv2.GaussianBlur(f.max(2).astype(np.float32),(0,0),1); a,b=int(x)-7,int(y)-7; q=np.clip(L[b:b+15,a:a+15]-120,0,None); yy,xx=np.mgrid[b:b+15,a:a+15]
        if q.sum()>30: x,y=(q*xx).sum()/q.sum(),(q*yy).sum()/q.sum()
        Q.append((x,y))
    return np.array(Q)
LB=lamp2()
def one(i):
    f=F[i].astype(np.float32); s=1+i/225*.2; k=int(27*s)|1; L=f.max(2)
    # 등불은 잠시 빼 두고
    lamp=cv2.GaussianBlur(cv2.dilate((L>135).astype(np.float32),np.ones((5,5),np.uint8)),(0,0),1.0); b=np.where((cv2.dilate((L>105).astype(np.uint8),np.ones((3,3),np.uint8))>0)[...,None],0,f); q=b.copy()
    cl=np.stack([cv2.erode(cv2.dilate(b[...,c],np.ones((1,k),np.uint8)),np.ones((1,k),np.uint8)) for c in range(3)],-1); cl=cv2.GaussianBlur(cl,(0,0),sigmaX=2.2,sigmaY=1.6)
    d=np.clip((cl.max(2)-cv2.GaussianBlur(L,(0,0),.7)-3)/7,0,1); d=cv2.GaussianBlur(cv2.dilate(d,np.ones((3,3),np.uint8)),(0,0),.9); r=cv2.warpAffine(rg,M[i][:2],(w,h)); r*=np.clip((np.arange(w)-(LB[i][0]-26*s))/3,0,1).astype(np.float32)[None]; o=((cv2.GaussianBlur(np.minimum(cv2.dilate(L,np.ones((3,3),np.uint8)),90),(0,0),4)<46)&(cv2.warpAffine(sl,M[i][:2],(w,h),flags=0)>0)).astype(np.uint8); e=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n)); o=cv2.morphologyEx(o,cv2.MORPH_OPEN,e(15)); o=cv2.GaussianBlur(cv2.dilate(o,e(9)).astype(np.float32),(0,0),2)   # 앞사람 머리카락은 지킨다
    a=(d*r*(1-lamp)*(1-np.clip(o*1.3,0,1)))[...,None]
    return np.clip(f*(1-a)+cl*.97*a,0,255).astype(np.uint8)
if __name__=='__main__':
    print(LB[::25].round(0).tolist())
    if 'all' in sys.argv: wr(R+'/vid/7w.mp4',[one(i) for i in range(N)])
    else: cv2.imwrite('/tmp/w1.jpg',np.vstack([np.hstack([cv2.resize(cv2.convertScaleAbs(one(i)[20:240,660:900],alpha=2.3,beta=6),(480,440),interpolation=cv2.INTER_CUBIC) for i in r]) for r in ((0,35,60,80),(95,110,132,140),(148,155,162,170),(178,190,205,225))]))
