# 7번(기도하는 밤): 문가의 회색 망토를 지우고 빈 밤 풍경으로. 문이 있는 벽을 따라 카메라 움직임을 재고, 빈 문 그림을 얹는다.
import sys; sys.path.insert(0,'/home/claude/ch4o/fx'); from fix import *
F=rd(R+'/vid/7.mp4'); N=len(F); h,w=F[0].shape[:2]; G=[cv2.cvtColor(f,cv2.COLOR_BGR2GRAY) for f in F]
EQ=cv2.createCLAHE(3,(8,8)); E=[EQ.apply(g) for g in G]
def track():   # 첫 장 → 각 장: 배율(가로·세로)과 이동, 작은 기울기. 벽·문틀의 조각들을 앞 장의 답 위에서 다시 찾아 맞춘다
    X=[(x,y) for y in range(40,400,32) for x in range(905,1062,26)]+[(x,y) for y in range(405,446,20) for x in range(905,1035,26)]+[(1050,130),(1050,163),(890,208),(906,162),(1066,396)]
    T=cv2.GaussianBlur(E[0],(0,0),1).astype(np.float32); r=17; X=[p for p in X if T[p[1]-r:p[1]+r+1,p[0]-r:p[0]+r+1].std()>9]; P=np.zeros(5); PS=[P]; Q=[]   # sx-1, sy-1, tx, ty, 기울기
    mk=lambda P:np.float32([[1+P[0],P[4],P[2]],[-P[4],1+P[1],P[3]]])
    for i in range(1,N):
        P=PS[-1]+(PS[-1]-PS[-2])*.9 if i>4 else PS[-1].copy()
        for it in range(3):
            W=cv2.warpAffine(cv2.GaussianBlur(E[i],(0,0),1),mk(P),(w,h),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderValue=0).astype(np.float32); V=cv2.warpAffine(np.full((h,w),255,np.uint8),mk(P),(w,h),flags=cv2.INTER_NEAREST|cv2.WARP_INVERSE_MAP); a=[];b=[];wt=[]; q=9 if it==0 else 5
            for x,y in X:
                y0=y-r-q
                if y0<0 or V[y0:y+r+q+1,x-r-q:x+r+q+1].min()<255: continue
                c=cv2.matchTemplate(W[y0:y+r+q+1,x-r-q:x+r+q+1],T[y-r:y+r+1,x-r:x+r+1],cv2.TM_CCOEFF_NORMED); _,v,_,(u,k)=cv2.minMaxLoc(c)
                if v<.6 or not(0<u<2*q and 0<k<2*q): continue
                dx=u-q+(c[k,u-1]-c[k,u+1])/(2*(c[k,u-1]-2*c[k,u]+c[k,u+1])-1e-9); dy=k-q+(c[k-1,u]-c[k+1,u])/(2*(c[k-1,u]-2*c[k,u]+c[k+1,u])-1e-9)
                hx=abs(c[k,u-1]+c[k,u+1]-2*c[k,u]); hy=abs(c[k-1,u]+c[k+1,u]-2*c[k,u]); a.append((x,y)); b.append((x+dx,y+dy)); wt.append((min(1,hx*40)*v,min(1,hy*40)*v))
            a=np.array(a,float); b=np.array(b); wt=np.array(wt); B=(mk(P)@np.c_[b,np.ones(len(b))].T).T; x,y=a.T; z=0*x; o=z+1
            J=np.concatenate([np.stack([x,z,o,z,y],1),np.stack([z,y,z,o,-x],1)]); d=np.concatenate([B[:,0]-x,B[:,1]-y]); w0=np.concatenate([wt[:,0],wt[:,1]]); w1=w0.copy()
            for _ in range(8): s1=np.sqrt(w1)[:,None]; P=np.linalg.lstsq(np.r_[J*s1,np.diag([0,0,0,0,300.])],np.r_[d*s1[:,0],0*P],rcond=None)[0]; e=np.abs(J@P-d); w1=w0/(1+(e/.8)**2)
        PS.append(P); Q.append((len(a),np.median(e)))
        if i%25==0: print(i,P.round(3).tolist(),Q[-1],flush=True)
    M=np.array(PS); k=np.hanning(11)[1:-1]; k/=k.sum(); M=np.stack([np.convolve(np.concatenate([2*q[0]-q[4:0:-1],q,2*q[-1]-q[-2:-6:-1]]),k,'valid') for q in M.T],1)
    return np.array([np.vstack([mk(p),[0,0,1]]) for p in M])
if __name__=='__main__': np.save('/tmp/door_M.npy',track())
