# 새 머리를 몸에 맞춘다. 몸의 옛 얼굴에서 눈·턱 자리를 찾아 크기와 자리를 정한다
#   python3 attach2.py <직업 머리> → out/g_hd<k>.wasm 과 옛 머리를 뺀 몸 out/g_<몸>.wasm
import sys,os; sys.path[:0]=['/home/claude/gear3d/cls/face','/home/claude/gear3d/cls/head','/home/claude/gear3d/sculpt','/home/claude/gear3d']; from pk import *; import mesh,cv2,importlib,lm
from pview import view
from scipy.spatial import cKDTree
from scipy.sparse import csr_matrix; from scipy.sparse.csgraph import connected_components
from bundle import write_bin,bin_to_wasm
OLD='/home/claude/gear3d/cls/face/old/'
def ss(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def loadold(body):
    import pk; f=OLD+f'g_{body}_2.wasm'
    if not os.path.exists(f): import shutil; shutil.copy(O+f'g_{body}.wasm',f)
    o_=pk.O; pk.O=OLD; b=B(body+'_2'); pk.O=o_; return b
purple=lambda c:(c[:,2]>c[:,1]*1.35)&(c[:,2]>c[:,0]*1.05)
blue=lambda c:(c[:,2]>c[:,0]*1.25)&(c[:,2]>45)
skin=lambda c:(c[:,0]>95)&(c[:,0]>c[:,1]*1.12)&(c[:,1]>c[:,2]*1.0)&(c[:,1]>55)
# keep(색,자리) = 머리 묶음에서 남길 옷, drop(색,자리) = 몸 묶음에서 뺄 옛 머리카락·목
C={'rog':dict(body='rog',hat='rogue.hoodshape',keep=lambda c,p:(p[:,1]<.205)&(np.hypot((p[:,0]+.002)/.044,(p[:,2]-.012)/.052)>1)&~((p[:,2]>.045)&(np.abs(p[:,0])<.042)&(p[:,1]>.168))&~((c.max(1)<46)&(p[:,1]>.185)),neck=.92,ext=.02,ring=None),
 'fit':dict(body='fit',hat=None,keep=lambda c,p:np.zeros(len(p),bool),drop=lambda c,p:(c.max(1)<62)&(p[:,1]>.075)&(p[:,2]<.035)&(np.abs(p[:,0])<.075)|skin(c)&(p[:,1]>.135)&(np.abs(p[:,0])<.05),neck=.95,ext=.075),
 'prs':dict(body='prs',hat='priest.helmshape',keep=lambda c,p:blue(c)&(p[:,1]<.24),drop=lambda c,p:skin(c)&(c[:,0]>c[:,2]*1.5)&(p[:,1]>.15)&(np.abs(p[:,0])<.045)&(p[:,2]>-.005),neck=.88,ext=.05)}
def fcol(b,F):
    H,W=b.T.shape[:2]; S=[]
    for w in ((1/3,1/3,1/3),(.6,.2,.2),(.2,.6,.2),(.2,.2,.6)): q=(b.UV[F]*np.array(w)[None,:,None]).sum(1); S.append(b.T[np.clip((q[:,1]*H).astype(int),0,H-1),np.clip((q[:,0]*W).astype(int),0,W-1)].astype(float))
    return np.mean(S,0)
def place(b,c):
    a,n=b.r[3]; h=b.F[a//3:(a+n)//3]; P=b.P[np.unique(h)]; y1=P[:,1].max(); w=.14; cy=y1-.11; f=view(b,0,cy,w,900,0)[1]; f[(f==120).all(2)]=150; l=lm.find(f); X=(l[:,0]-450)/450*w; Y=cy-(l[:,1]-450)/450*w; ex=(X[33]+X[263])/2; ey=(Y[33]+Y[263])/2; q=P[(np.abs(P[:,0]-X[1])<.012)&(np.abs(P[:,1]-Y[1])<.014)]; r=dict(ex=ex,ey=ey,ew=X[263]-X[33],ch=ey-Y[152],nz=q[:,2].max()); print('몸의 얼굴',{k:round(float(v),4) for k,v in r.items()}); return r
def seen(P,F,S=800):
    # 어느 방향에서도 보이지 않는 속 겹을 뺀다
    from lib import raster; vis=np.zeros(len(F),bool); c0=(P.min(0)+P.max(0))/2; r=np.linalg.norm(P-c0,axis=1).max()*1.02; Q=P-c0; dirs=[(y,p) for p in (0,.75,-.6) for y in np.arange(0,6.28,.785)]+[(0,1.5)]
    for y,p in dirs:
        ca,sa,cb,sb=np.cos(y),np.sin(y),np.cos(p),np.sin(p); R=np.array([[1,0,0],[0,cb,-sb],[0,sb,cb]])@np.array([[ca,0,sa],[0,1,0],[-sa,0,ca]]); X=Q@R.T; p2=np.stack([X[:,0]/r*S/2+S/2,S/2-X[:,1]/r*S/2],1); i,_,_=raster(p2,X[:,2],F,S,S); vis[np.unique(i[i>=0])]=True
    _,inv=np.unique(np.round(P/.001).astype(np.int64),axis=0,return_inverse=True); f=inv.ravel()[F]; v=np.zeros(f.max()+1,bool); v[f[vis].ravel()]=True; k=vis|v[f].all(1); print('안 보이는 면',int((~k).sum()),'/',len(F)); return k
def go(k):
    c=C[k]; b=loadold(c['body']); q0={**place(b,c),**c.get('at',{})}; z=np.load(f'/tmp/hd_{k}.npz'); P,N,UV,F,T,L=[z[q] for q in ('P','N','UV','F','T','L')]; P=P.astype(float).copy(); N=N.astype(float).copy()
    ey=(L[33,1]+L[263,1])/2; ex=(L[33,0]+L[263,0])/2; s1=q0['ch']/(ey-L[152,1]); s2=q0['ew']/(L[263,0]-L[33,0]); s=c.get('s') or (s1*.65+s2*.35); dz=c.get('dz',.9); print(k,'크기',round(s1,4),round(s2,4),'→',round(s,4))
    _,inv=np.unique(np.round(P/.001).astype(np.int64),axis=0,return_inverse=True); inv=inv.ravel(); f=inv[F]; I=np.r_[f[:,0],f[:,1]]; J=np.r_[f[:,1],f[:,2]]; nc,lab=connected_components(csr_matrix((np.ones(len(I)),(I,J)),(inv.max()+1,)*2),False); cnt=np.bincount(lab[f[:,0]]); kp=cnt[lab[f[:,0]]]>len(F)*.012; print('조각',nc,'뺀 면',int((~kp).sum())); F=F[kp]
    F=F[seen(P,F)]
    # 목 끝: 잘린 면(아래를 보는 뚜껑)을 찾아 평면을 맞춘다
    fn=N[F].mean(1); fc=P[F].mean(1); zm=np.median(P[P[:,1]<P[:,1].min()+.3,2]); cap=(fn[:,1]<-.5)&(((fc[:,1]<L[152,1]-.10)&(fc[:,1]<P[:,1].min()+.40))|((fc[:,2]<zm-.05)&(fc[:,1]<L[152,1]+.12))); A=fc[cap]; co=np.linalg.lstsq(np.c_[A[:,2],np.ones(len(A))],A[:,1],rcond=None)[0] if len(A)>8 else (0,P[:,1].min()); t=P[:,1]-(P[:,2]*co[0]+co[1]); capf=cap&(np.abs(t[F]).max(1)<.06); F=F[~capf]; nk=P[(t<.06)&(t>-.02)]; zc=(nk[:,2].min()+nk[:,2].max())/2; xc=(nk[:,0].min()+nk[:,0].max())/2
    u=(1-ss(t,.0,.24))*(P[:,1]<L[152,1]+.02+.6*ss(-(P[:,2]-zc),.0,.12)); print('목 기울기',np.round(co,3),'뚜껑',len(A)); kx=1-(1-c['neck'])*u; P[:,0]=xc+(P[:,0]-xc)*kx; P[:,2]=zc+(P[:,2]-zc)*kx; pl=P[:,2]*co[0]+co[1]; P[:,1]-=u**2*(c['ext']/s+np.maximum(pl-(nk[:,1].min()),0)*c.get('lev',1.))
    nzz=P[(np.abs(P[:,0]-L[1,0])<.05)&(np.abs(P[:,1]-L[1,1])<.05),2].max(); Q=np.stack([(P[:,0]-ex)*s+q0['ex'],(P[:,1]-ey)*s+q0['ey'],(P[:,2]-nzz)*s*dz+q0['nz']],1); N[:,2]/=dz; N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    if c.get('ring'):
        HS=importlib.import_module(c['hat']); t_=np.arctan2((Q[:,0]-HS.C[0])/HS.RX,(Q[:,2]-HS.C[-1])/HS.RZ); r_=np.hypot((Q[:,0]-HS.C[0])/HS.RX,(Q[:,2]-HS.C[-1])/HS.RZ); a_=ss(Q[:,1],HS.y0(t_)-.075,HS.y0(t_)-.002); k_=np.where(r_>c['ring'],1+(c['ring']/np.maximum(r_,1e-6)-1)*a_,1); Q[:,0]=HS.C[0]+(Q[:,0]-HS.C[0])*k_; Q[:,2]=HS.C[-1]+(Q[:,2]-HS.C[-1])*k_
    from scipy.ndimage import distance_transform_edt; cov=np.zeros(T.shape[:2],np.uint8); H_=T.shape[0]; [cv2.fillConvexPoly(cov,q_,1,cv2.LINE_8,4) for q_ in np.round(UV[F]*H_*16).astype(np.int32)]; cov=cv2.erode(cov,np.ones((3,3),np.uint8)); ii=distance_transform_edt(cov==0,return_distances=False,return_indices=True); T=T[ii[0],ii[1]]
    p,n,v,ix=mesh.simp('hd'+k,Q.astype(np.float32),N.astype(np.float32),UV.astype(np.float32),F.astype(np.uint32),c.get('tris',13000)); print('면',len(ix),'점',len(p),'범위',p.min(0).round(3),p.max(0).round(3))
    a0,n0=b.r[3]; h=np.unique(b.F[a0//3:(a0+n0)//3]); J=np.frombuffer(b.it['J'],np.uint8).reshape(-1,4)[h]; W=np.frombuffer(b.it['W'],np.uint8).reshape(-1,4)[h]; D=np.zeros((len(h),32)); [np.add.at(D,(np.arange(len(h)),J[:,j]),W[:,j]/255.) for j in range(4)]
    d,i=cKDTree(b.P[h]).query(p,k=8); w=1/(d+.004); w/=w.sum(1,keepdims=True); E=(D[i]*w[...,None]).sum(1); hy=ss(p[:,1],q0['ey']-q0['ch']*.9,q0['ey']-q0['ch']*.4)[:,None]; one=np.zeros(32); one[5]=1; E=E*(1-hy)+one*hy; o=np.argsort(-E,1)[:,:4]; e=np.take_along_axis(E,o,1); e[e<.02]=0; e/=e.sum(1,keepdims=True); e8=np.round(e*255).astype(int); e8[:,0]+=255-e8.sum(1); o=np.where(e8>0,o,o[:,:1])
    hn=len(ix)
    if c.get('hat'): HS=importlib.import_module(c['hat']); hd=HS.hidden(p[ix].mean(1)) if c.get('hc') else np.all([HS.hidden(p[ix[:,j]]) for j in range(3)],0); ix=np.concatenate([ix[~hd],ix[hd]]); hn=int((~hd).sum()); print('모자 아래 면',int(hd.sum()))
    T1=cv2.resize(T,(1024,1024),interpolation=cv2.INTER_AREA); ok,wb=cv2.imencode('.webp',T1[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,92]); q=np.abs(p).max(); pos=np.zeros((len(p),4),'<i2'); pos[:,:3]=np.round(p/q*32767); nor=np.zeros((len(p),4),'i1'); nor[:,:3]=np.round(np.clip(n/np.linalg.norm(n,axis=1,keepdims=True),-1,1)*127)
    it={'pos':pos.tobytes(),'nor':nor.tobytes(),'uv':np.round(np.clip(v,0,1)*65535).astype('<u2').tobytes(),'idx':ix.astype('<u2').tobytes(),'J':o.astype('u1').tobytes(),'W':e8.astype('u1').tobytes(),'webp':wb.tobytes(),'man':json.dumps({'n':len(p),'q':float(q),'ranges':[[0,len(ix)*3]],'hatn':hn*3}).encode()}; write_bin(O+'t.bin',it); bin_to_wasm(O+'t.bin',O+f'g_hd{k}.wasm'); os.remove(O+'t.bin')
    # 몸: 옛 머리를 뺀다
    a=a0; F3=b.F[a//3:(a+n0)//3]; cloth=c['keep'](fcol(b,F3),b.P[F3].mean(1)); _,inv=np.unique(np.round(b.P/.0008).astype(int),axis=0,return_inverse=True); inv=inv.ravel(); f=inv[F3]
    for _ in range(4):
        s_=np.zeros(inv.max()+1); m=s_.copy(); [np.add.at(s_,f[:,j],cloth) for j in range(3)]; [np.add.at(m,f[:,j],1) for j in range(3)]; r=(s_/np.maximum(m,1))[f].mean(1); cloth=np.where(r>.62,True,np.where(r<.38,False,cloth))
    G0=b.F[:a//3].copy(); dn=0
    if c.get('drop'): dr=c['drop'](fcol(b,G0),b.P[G0].mean(1)); dn=int(dr.sum()); G0[dr]=0
    I=np.concatenate([G0,F3[cloth]]); u,ix=np.unique(I,return_inverse=True); ix=ix.reshape(-1,3); print('남긴 옷',int(cloth.sum()),'/',len(F3),'몸에서 뺀 면',dn,'점',len(b.P),'→',len(u))
    for kk,w_ in (('pos',8),('nor',4),('uv',4),('J',4),('W',4)): b.it[kk]=np.frombuffer(b.it[kk],np.uint8).reshape(-1,w_)[u].tobytes()
    b.it['idx']=ix.astype('<u2').tobytes(); b.M['n']=len(u); b.M['ranges'][3]=[a,int(cloth.sum())*3]; b.M.pop('hatn',None); b.it['man']=json.dumps(b.M).encode(); wr(b,O+f"g_{c['body']}.wasm"); print('머리',os.path.getsize(O+f'g_hd{k}.wasm')//1024,'K')
if __name__=='__main__': [go(k) for k in sys.argv[1:]]
