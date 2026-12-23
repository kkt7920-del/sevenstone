# 펴진 손을 떼고 매지션의 쥔 주먹을 심는다 (메카닉·아이언봇). 드루이드 발밑의 조각도 지운다
from xfer import *; import cv2
def arr(k): g=G(C+f'x_{k}.glb'); return g,g.at('POSITION').astype(float),g.at('NORMAL').astype(float),g.at('TEXCOORD_0').astype(float),g.at('JOINTS_0').astype(int),g.at('WEIGHTS_0').astype(float),g.acc(g.pr['indices']).reshape(-1,3).astype(int),np.asarray(g.tex()).copy()
def dist_w(P,J,W,s): w=TJ[s+'_Wrist']; e=TJ[s+'_Elbow']; f=(w-e)/np.linalg.norm(w-e); wi=(W*np.isin(J,[TN.index(s+'_Wrist'),TN.index(s+'_Elbow')])).sum(1); return np.where(wi>.5,(P-w)@f,-9)
def big(occ,n):   # occ=True 인 곳을 피해 n×n 빈자리를 찾는다
    f=(~occ).astype(np.uint8); d=cv2.erode(f,np.ones((n,n),np.uint8),anchor=(0,0),borderValue=0); y,x=np.where(d>0); return (x[0],y[0]) if len(x) else None
def graft(k,cut,look,sc=1.):
    A=arr('elm'); g,P,N,UV,J,W,F,T=arr(k); H=T.shape[0]
    for s in 'RL': d=dist_w(P,J,W,s); F=F[~(d[F]>cut).any(1)]
    fp=[]
    for s in 'RL': d=dist_w(A[1],A[4],A[5],s); fp.append(A[6][(d[A[6]]>cut-.022).all(1)])
    fp=np.concatenate(fp); n=len(fp); print(k,'심는 면',n)
    occ=np.zeros((H,H),np.uint8)
    for t in F: cv2.fillConvexPoly(occ,np.round(UV[t]*H).astype(np.int32),1)
    occ=cv2.dilate(occ,np.ones((5,5),np.uint8))
    for c in range(18,6,-1):
        m=occ[:H//c*c,:H//c*c].reshape(H//c,c,H//c,c).max((1,3)); fy,fx=np.where(m==0)
        if len(fy)>=(n+1)//2: break
    print('칸',c,'빈칸',len(fy),'필요',(n+1)//2); TA=A[7].astype(np.float32)
    q=np.arange(n); cx=fx[np.minimum(q//2,len(fx)-1)]*c; cy=fy[np.minimum(q//2,len(fy)-1)]*c; u0=np.array([[1.,1.],[c-2.5,1.],[1.,c-2.5]]); u1=np.array([[c-1.,c-1.],[2.5,c-1.],[c-1.,2.5]]); lo=np.where((q%2==0)[:,None,None],u0,u1); nuv=lo+np.stack([cx,cy],1)[:,None]
    yy,xx=np.mgrid[0:c,0:c]+.5
    for i in range(n):
        a,b,e=lo[i]; D=(b[0]-a[0])*(e[1]-a[1])-(e[0]-a[0])*(b[1]-a[1]); u=((xx-a[0])*(e[1]-a[1])-(e[0]-a[0])*(yy-a[1]))/D; v=((b[0]-a[0])*(yy-a[1])-(xx-a[0])*(b[1]-a[1]))/D; m=(xx+yy<c) if i%2==0 else (xx+yy>=c); u=np.clip(u,0,1); v=np.clip(v,0,1); s_=np.maximum(u+v,1); u/=s_; v/=s_
        p=A[3][fp[i]]*TA.shape[0]; X=p[0,0]*(1-u-v)+p[1,0]*u+p[2,0]*v; Y=p[0,1]*(1-u-v)+p[1,1]*u+p[2,1]*v; col=TA[np.clip(Y.astype(int),0,TA.shape[0]-1),np.clip(X.astype(int),0,TA.shape[0]-1)]; col=look(col); T[cy[i]:cy[i]+c,cx[i]:cx[i]+c][m]=np.clip(col[m],0,255)
    ii=fp.ravel(); nP=A[1][ii].copy(); wn=np.array([TJ['R_Wrist'] if x<0 else TJ['L_Wrist'] for x in nP[:,0]]); fw=np.array([(TJ[q+'_Wrist']-TJ[q+'_Elbow'])/np.linalg.norm(TJ[q+'_Wrist']-TJ[q+'_Elbow']) for q in ['R' if x<0 else 'L' for x in nP[:,0]]]); q_=(nP-wn)*sc; al=(q_*fw).sum(1); rad=q_-al[:,None]*fw; nP=wn+al[:,None]*fw+rad*np.interp(al,[cut-.012,cut+.012],[.74,1.])[:,None]; b0=len(P)
    P=np.concatenate([P,nP]); N=np.concatenate([N,A[2][ii]]); UV=np.concatenate([UV,nuv.reshape(-1,2)/H]); J=np.concatenate([J,A[4][ii]]); W=np.concatenate([W,A[5][ii]]); F=np.concatenate([F,np.arange(3*n).reshape(-1,3)+b0])
    save(k,g,P,N,J,W,F,UV,T)
def save(k,g,P,N,J,W,F,UV,T):
    b=io.BytesIO(); Image.fromarray(T).save(b,'PNG',compress_level=4); g.tex(); im=g.J['images'][g.im]; im['mimeType']='image/png'; bv=g.J['bufferViews'][im['bufferView']]; bv['byteOffset']=len(g.B); bv['byteLength']=len(b.getvalue()); g.B=bytearray(g.B)+b.getvalue(); write(C+f'x_{k}.glb',g,P,N,J,W,F,UV)
RR=.034
def lum(c): return c@np.array([.3,.59,.11])
def leather(c): l=lum(c)[...,None]/200.; return np.array([126,72,44])*np.clip(l,.25,1.15)**1.5
def metal(c): l=lum(c)[...,None]; t=np.clip((l-88)/70,0,1); return np.array([52,55,62])*(1-t)+np.array([224,217,205])*t*np.clip(l/205,.7,1.04)
if __name__=='__main__' and sys.argv[1:]==['war']: graft('war',-.002,lambda c:leather(c)*.62,1.12); sys.exit()
if __name__=='__main__':
    for k in ('mec','ibo','dru'): xfer(OPT[k][0],C+f'x_{k}.glb',OPT[k][1])
    graft('mec',.002,leather,1.16); graft('ibo',-.004,metal,1.16)
    g,P,N,UV,J,W,F,T=arr('dru'); key=np.unique(np.round(P*30000).astype(int),axis=0,return_inverse=True)[1].ravel(); from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components as cc
    f=key[F]; nk=key.max()+1; c=cc(coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),(nk,nk)),False)[1]; low=np.array([P[F[c[f[:,0]]==i]].min((0,1))[1] if False else 0 for i in range(1)]); cf=c[f[:,0]]; sz=np.bincount(cf); ymn=np.full(len(sz),9.); np.minimum.at(ymn,cf,P[F][:,:,1].min(1)); kill=(sz<600)&(ymn<-.44); print('조각',sz[kill],ymn[kill].round(3)); F=F[~kill[cf]]; lowv=P[:,1]<-.503; P[lowv,1]=-.503; save('dru',g,P,N,J,W,F,UV,T)
