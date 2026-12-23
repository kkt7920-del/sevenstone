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
 'fit':dict(body='fit',hat=None,keep=lambda c,p:np.zeros(len(p),bool),drop=lambda c,p:(c.max(1)<62)&(p[:,1]>.075)&(p[:,2]<.035)&(np.abs(p[:,0])<.075)|skin(c)&(p[:,1]>.135)&(np.abs(p[:,0])<.05),neck=.95,ext=.075,bk=.6),
 'prs':dict(body='prs',hat='priest.helmshape',keep=lambda c,p:blue(c)&(p[:,1]<.24),drop=lambda c,p:skin(c)&(c[:,0]>c[:,2]*1.5)&(p[:,1]>.15)&(np.abs(p[:,0])<.045)&(p[:,2]>-.005),neck=.88,ext=.05)}
sk2=lambda c:(c[:,0]>85)&(c[:,0]>c[:,1]*1.2)&(c[:,1]>c[:,2]*1.0)&(c[:,1]>45)
red=lambda c:(c[:,0]>c[:,1]*1.9)&(c[:,1]<95)&(c[:,2]>c[:,1]*.7)
org=lambda c:(c[:,0]>75)&(c[:,0]>c[:,2]*1.75)&(c[:,1]>c[:,2]*1.15)
ax=lambda p:np.abs(p[:,0])
# 새 실사풍 몸: src = 새 몸 묶음, gone(색,자리) = 뺄 옛 머리
C.update({'war':dict(src='bdwar',body='war',hat=None,gone=lambda c,p:(p[:,1]>.197)|(sk2(c)&(p[:,1]>.125)&(ax(p)<.047))|((c.max(1)<62)&(p[:,1]>.183)),neck=.86,ext=.05),
 'lan':dict(src='bdlan',body='lan',hat=None,gone=lambda c,p:((p[:,1]>.158)&~(red(c)&(p[:,1]<.172)))&~(org(c)&(p[:,2]<.0)&(p[:,1]<.20))|(org(c)&(p[:,1]>.085)&~((p[:,2]<.0)&(p[:,1]<.20)))|(sk2(c)&~red(c)&(p[:,1]>.120)&(ax(p)<.05)&(p[:,2]>.0)),neck=.92,ext=.05),
 'arc':dict(src='bdarc',body='arc',hat=None,gone=lambda c,p:(p[:,1]>.178)&~(org(c)&(p[:,0]<-.036)&(p[:,1]<.205)&(p[:,2]>-.01))|(sk2(c)&~(org(c)&(p[:,0]<-.03))&(p[:,1]>.128)&(ax(p)<.05)),neck=.92,ext=.06),
 'inq':dict(src='bdinq',body='iqb',hat=None,gone=lambda c,p:(p[:,1]>.204)|(sk2(c)&(p[:,1]>.12)&(ax(p)<.047))|((p[:,1]>.196)&(p[:,2]<.0)&(c.max(1)>70))|((p[:,1]>.176)&(c[:,0]>c[:,1]*1.22)&(c[:,0]>38)),neck=.86,ext=.06),
 'rng':dict(src='bdrng',body='rng',hat=None,gone=lambda c,p:(p[:,1]>.205)|((p[:,1]>.180)&(c.max(1)<60))|(sk2(c)&~red(c)&(c[:,0]>c[:,2]*1.7)&(p[:,1]>.12)&(ax(p)<.05)),neck=.86,ext=.05)})
teal=lambda c:(c[:,1]>c[:,0]*1.35)&(c[:,2]>c[:,0]*1.2)
cream=lambda c:(c.min(1)>105)&(c[:,0]>c[:,2]*1.05)&(c[:,0]<c[:,2]*1.75)
hr2=lambda c:(c[:,0]>60)&(c[:,0]>c[:,2]*1.8)&(c[:,1]>c[:,2]*1.12)&(c[:,1]<c[:,0]*.86)
rr=lambda p:np.hypot(p[:,0]+.003,p[:,2]-.0)
gry=lambda c:(np.abs(c[:,0]-c[:,2])<34)&(c.min(1)>48)&(c[:,1]<c[:,0]*1.2)&(c[:,2]>c[:,0]*.98)
hatk=lambda c,p:((rr(p)>.076)&(p[:,1]>.169)&~(gry(c)&(rr(p)<.092)))|((p[:,1]>.240+.12*np.clip(p[:,2],-.1,.1))&~(sk2(c)&(p[:,2]>.02)&(p[:,1]<.252))&~(gry(c)&(p[:,2]>.0)))|((p[:,1]>.212)&(p[:,2]<.03)&~gry(c)&~sk2(c))|(teal(c)&(p[:,1]>.178)&~((rr(p)<.056)&(p[:,1]<.205)))
C.update({'mag':dict(src='bdmag',body='mag',new=1,hat=None,keep3=hatk,
   gone=lambda c,p:~(teal(c)&(p[:,1]<.183))&(p[:,1]>.165)|(gry(c)&(p[:,1]>.148)&(rr(p)>.03))|(sk2(c)&(p[:,1]>.135)&(ax(p)<.045)),neck=.88,ext=.05,hide=lambda T:(T[...,1]>.232+.27*T[...,2]).all(1)),
 'tam':dict(src='bdtam',body='tam',new=1,hat=None,dy=-.017,gone=lambda c,p:(p[:,1]>.150)&~(hr2(c)&(ax(p)>.030)&(p[:,1]<.205)&(p[:,2]<.05))|(sk2(c)&~(hr2(c)&(ax(p)>.036))&(p[:,1]>.126)&(ax(p)<.05)),neck=.95,ext=.05,skin=1,braid=(lambda c,p:(c[:,0]>c[:,2]*2.7)&(c[:,0]>95)&(ax(p)>.026)&(p[:,1]>.05),[.125,.165,.20],[1,.84,.66])),
 'elm':dict(src='bdelm',body='elm',new=1,hat=None,dy=-.012,gone=lambda c,p:((p[:,1]>.196)&~(hr2(c)&(p[:,0]>.016)&(p[:,1]<.206)&(p[:,2]<.035)))|(sk2(c)&~(hr2(c)&(p[:,0]>.022)&(c[:,2]<95))&(p[:,1]>.112)&(ax(p)<.055)&(p[:,2]>-.05))|(hr2(c)&(p[:,1]>.17)&(p[:,0]<.012)),neck=.95,ext=.05,skin=1,braid=(lambda c,p:hr2(c)&(p[:,0]>.018)&(p[:,1]>-.05),[.14,.17,.20],[1,.9,.78]),bd=.72),
 'mec':dict(src='bdmec',body='mec',new=1,hat=None,gone=lambda c,p:(p[:,1]>.1725)|(sk2(c)&(p[:,1]>.148)&(ax(p)<.05)),neck=.74,ext=.05)})
def fcol(b,F):
    H,W=b.T.shape[:2]; S=[]
    for w in ((1/3,1/3,1/3),(.6,.2,.2),(.2,.6,.2),(.2,.2,.6)): q=(b.UV[F]*np.array(w)[None,:,None]).sum(1); S.append(b.T[np.clip((q[:,1]*H).astype(int),0,H-1),np.clip((q[:,0]*W).astype(int),0,W-1)].astype(float))
    return np.mean(S,0)
def fcol2(T,UV,F): H,W=T.shape[:2]; q=UV[F].mean(1); return T[np.clip((q[:,1]*H).astype(int),0,H-1),np.clip((q[:,0]*W).astype(int),0,W-1)].astype(float)
def place(b,c):
    a,n=b.r[3]; h=b.F[a//3:(a+n)//3]; P=b.P[np.unique(h)]; y1=P[:,1].max(); w=.14; cy=y1-.11; f=view(b,0,cy,w,900,0)[1]; f[(f==120).all(2)]=150; l=lm.find(f); X=(l[:,0]-450)/450*w; Y=cy-(l[:,1]-450)/450*w; ex=(X[33]+X[263])/2; ey=(Y[33]+Y[263])/2; q=P[(np.abs(P[:,0]-X[1])<.012)&(np.abs(P[:,1]-Y[1])<.014)]; r=dict(ex=ex,ey=ey,ew=X[263]-X[33],ch=ey-Y[152],nz=q[:,2].max()); print('몸의 얼굴',{k:round(float(v),4) for k,v in r.items()}); return r
def place2(b):
    y1=b.P[:,1].max(); w=.15; cy=y1-.13; f=view(b,0,cy,w,900,0)[1]; f[(f==120).all(2)]=150; l=lm.find(f); X=(l[:,0]-450)/450*w; Y=cy-(l[:,1]-450)/450*w; ey=(Y[33]+Y[263])/2; q=b.P[(np.abs(b.P[:,0]-X[1])<.012)&(np.abs(b.P[:,1]-Y[1])<.014)]; r=dict(ex=(X[33]+X[263])/2,ey=ey,ew=X[263]-X[33],ch=ey-Y[152],nz=q[:,2].max()); print('몸의 얼굴',{k:round(float(v),4) for k,v in r.items()}); return r
def seen(P,F,S=800):
    # 어느 방향에서도 보이지 않는 속 겹을 뺀다
    from lib import raster; vis=np.zeros(len(F),bool); c0=(P.min(0)+P.max(0))/2; r=np.linalg.norm(P-c0,axis=1).max()*1.02; Q=P-c0; dirs=[(y,p) for p in (0,.75,-.6) for y in np.arange(0,6.28,.785)]+[(0,1.5)]
    for y,p in dirs:
        ca,sa,cb,sb=np.cos(y),np.sin(y),np.cos(p),np.sin(p); R=np.array([[1,0,0],[0,cb,-sb],[0,sb,cb]])@np.array([[ca,0,sa],[0,1,0],[-sa,0,ca]]); X=Q@R.T; p2=np.stack([X[:,0]/r*S/2+S/2,S/2-X[:,1]/r*S/2],1); i,_,_=raster(p2,X[:,2],F,S,S); vis[np.unique(i[i>=0])]=True
    _,inv=np.unique(np.round(P/.001).astype(np.int64),axis=0,return_inverse=True); f=inv.ravel()[F]; v=np.zeros(f.max()+1,bool); v[f[vis].ravel()]=True; k=vis|v[f].all(1); print('안 보이는 면',int((~k).sum()),'/',len(F)); return k
def go(k):
    c=C[k]
    if c.get('src'): b=B(c['src']); b.M['grip']=b.M['grip'] if c.get('new') else loadold(c['body']).M['grip']; b.M.pop('cull',None); q0={**place2(b),**c.get('at',{})}
    else: b=loadold(c['body']); q0={**place(b,c),**c.get('at',{})}
    z=np.load(f'/tmp/hd_{k}.npz'); P,N,UV,F,T,L=[z[q] for q in ('P','N','UV','F','T','L')]; P=P.astype(float).copy(); N=N.astype(float).copy()
    ey=(L[33,1]+L[263,1])/2; ex=(L[33,0]+L[263,0])/2; s1=q0['ch']/(ey-L[152,1]); s2=q0['ew']/(L[263,0]-L[33,0]); s=c.get('s') or (s1*.65+s2*.35); dz=c.get('dz',.9); print(k,'크기',round(s1,4),round(s2,4),'→',round(s,4))
    _,inv=np.unique(np.round(P/.001).astype(np.int64),axis=0,return_inverse=True); inv=inv.ravel(); f=inv[F]; I=np.r_[f[:,0],f[:,1]]; J=np.r_[f[:,1],f[:,2]]; nc,lab=connected_components(csr_matrix((np.ones(len(I)),(I,J)),(inv.max()+1,)*2),False); cnt=np.bincount(lab[f[:,0]]); kp=cnt[lab[f[:,0]]]>len(F)*.012; print('조각',nc,'뺀 면',int((~kp).sum())); F=F[kp]
    F=F[seen(P,F)]
    # 목 끝: 잘린 면(아래를 보는 뚜껑)을 찾아 평면을 맞춘다
    fn=N[F].mean(1); fc=P[F].mean(1); zm=np.median(P[P[:,1]<P[:,1].min()+.3,2]); cap=(fn[:,1]<-.5)&(((fc[:,1]<L[152,1]-.10)&(fc[:,1]<P[:,1].min()+.40))|((c.get('bk',0)>0)&(fc[:,2]<zm-.05)&(fc[:,1]<L[152,1]+.12))); A=fc[cap]; co=np.linalg.lstsq(np.c_[A[:,2],np.ones(len(A))],A[:,1],rcond=None)[0] if len(A)>8 else (0,P[:,1].min()); t=P[:,1]-(P[:,2]*co[0]+co[1]); capf=cap&(np.abs(t[F]).max(1)<.06); F=F[~capf]; nk=P[(t<.06)&(t>-.02)]; zc=(nk[:,2].min()+nk[:,2].max())/2; xc=(nk[:,0].min()+nk[:,0].max())/2
    u=(1-ss(t,.0,.24))*(P[:,1]<L[152,1]+.02+c.get('bk',0.)*ss(-(P[:,2]-zc),.0,.12)); print('목 기울기',np.round(co,3),'뚜껑',len(A)); kx=1-(1-c['neck'])*u; P[:,0]=xc+(P[:,0]-xc)*kx; P[:,2]=zc+(P[:,2]-zc)*kx; pl=P[:,2]*co[0]+co[1]; P[:,1]-=u**2*(c['ext']/s+np.maximum(pl-(nk[:,1].min()),0)*c.get('lev',1.))
    nzz=P[(np.abs(P[:,0]-L[1,0])<.05)&(np.abs(P[:,1]-L[1,1])<.05),2].max(); Q=np.stack([(P[:,0]-ex)*s+q0['ex'],(P[:,1]-ey)*s+q0['ey']+c.get('dy',0),(P[:,2]-nzz)*s*dz+q0['nz']],1); N[:,2]/=dz; N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    if c.get('ring'):
        HS=importlib.import_module(c['hat']); t_=np.arctan2((Q[:,0]-HS.C[0])/HS.RX,(Q[:,2]-HS.C[-1])/HS.RZ); r_=np.hypot((Q[:,0]-HS.C[0])/HS.RX,(Q[:,2]-HS.C[-1])/HS.RZ); a_=ss(Q[:,1],HS.y0(t_)-.075,HS.y0(t_)-.002); k_=np.where(r_>c['ring'],1+(c['ring']/np.maximum(r_,1e-6)-1)*a_,1); Q[:,0]=HS.C[0]+(Q[:,0]-HS.C[0])*k_; Q[:,2]=HS.C[-1]+(Q[:,2]-HS.C[-1])*k_
    from scipy.ndimage import distance_transform_edt; cov=np.zeros(T.shape[:2],np.uint8); H_=T.shape[0]; [cv2.fillConvexPoly(cov,q_,1,cv2.LINE_8,4) for q_ in np.round(UV[F]*H_*16).astype(np.int32)]; cov=cv2.erode(cov,np.ones((3,3),np.uint8)); ii=distance_transform_edt(cov==0,return_distances=False,return_indices=True); T=T[ii[0],ii[1]]
    p,n,v,ix=mesh.simp('hd'+k,Q.astype(np.float32),N.astype(np.float32),UV.astype(np.float32),F.astype(np.uint32),c.get('tris',13000)); print('면',len(ix),'점',len(p),'범위',p.min(0).round(3),p.max(0).round(3))
    a0,n0=b.r[3]; h=np.unique(b.F[a0//3:(a0+n0)//3]) if not c.get('src') else np.where(b.P[:,1]>.12)[0]; J=np.frombuffer(b.it['J'],np.uint8).reshape(-1,4)[h]; W=np.frombuffer(b.it['W'],np.uint8).reshape(-1,4)[h]; D=np.zeros((len(h),32)); [np.add.at(D,(np.arange(len(h)),J[:,j]),W[:,j]/255.) for j in range(4)]
    d,i=cKDTree(b.P[h]).query(p,k=8); w=1/(d+.004); w/=w.sum(1,keepdims=True); E=(D[i]*w[...,None]).sum(1); hy=ss(p[:,1],q0['ey']-q0['ch']*.9,q0['ey']-q0['ch']*.4)[:,None]; one=np.zeros(32); one[5]=1; E=E*(1-hy)+one*hy; o=np.argsort(-E,1)[:,:4]; e=np.take_along_axis(E,o,1); e[e<.02]=0; e/=e.sum(1,keepdims=True); e8=np.round(e*255).astype(int); e8[:,0]+=255-e8.sum(1); o=np.where(e8>0,o,o[:,:1])
    hn=len(ix)
    if c.get('hide'): hd=c['hide'](p[ix]); ix=np.concatenate([ix[~hd],ix[hd]]); hn=int((~hd).sum()); print('모자 아래 면',int(hd.sum()))
    if c.get('hat'): HS=importlib.import_module(c['hat']); hd=HS.hidden(p[ix].mean(1)) if c.get('hc') else np.all([HS.hidden(p[ix[:,j]]) for j in range(3)],0); ix=np.concatenate([ix[~hd],ix[hd]]); hn=int((~hd).sum()); print('모자 아래 면',int(hd.sum()))
    T1=cv2.resize(T,(1024,1024),interpolation=cv2.INTER_AREA); ok,wb=cv2.imencode('.webp',T1[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,92]); q=np.abs(p).max(); pos=np.zeros((len(p),4),'<i2'); pos[:,:3]=np.round(p/q*32767); nor=np.zeros((len(p),4),'i1'); nor[:,:3]=np.round(np.clip(n/np.linalg.norm(n,axis=1,keepdims=True),-1,1)*127)
    it={'pos':pos.tobytes(),'nor':nor.tobytes(),'uv':np.round(np.clip(v,0,1)*65535).astype('<u2').tobytes(),'idx':ix.astype('<u2').tobytes(),'J':o.astype('u1').tobytes(),'W':e8.astype('u1').tobytes(),'webp':wb.tobytes(),'man':json.dumps({'n':len(p),'q':float(q),'ranges':[[0,len(ix)*3]],'hatn':hn*3}).encode()}; write_bin(O+'t.bin',it); bin_to_wasm(O+'t.bin',O+f'g_hd{k}.wasm'); os.remove(O+'t.bin')
    # 몸: 옛 머리를 뺀다
    if c.get('src'):
        g_=c['gone'](fcol(b,b.F),b.P[b.F].mean(1))&(b.P[b.F].mean(1)[:,1]>.08)&(~c['keep3'](fcol(b,b.F),b.P[b.F].mean(1)) if c.get('keep3') else True); _,inv=np.unique(np.round(b.P/.0008).astype(int),axis=0,return_inverse=True); inv=inv.ravel(); f=inv[b.F]; hi=b.P[b.F].mean(1)[:,1]>.08
        for _ in range(3): s_=np.zeros(inv.max()+1); m=s_.copy(); [np.add.at(s_,f[:,j],g_) for j in range(3)]; [np.add.at(m,f[:,j],1) for j in range(3)]; r=(s_/np.maximum(m,1))[f].mean(1); g_=np.where(r>.64,True,np.where(r<.36,False,g_))&hi
        # 떨어져 나온 작은 조각도 뺀다
        kf=np.where(~g_)[0]; I2=f[kf]; nc,lab=connected_components(csr_matrix((np.ones(len(I2)*2),(np.r_[I2[:,0],I2[:,1]],np.r_[I2[:,1],I2[:,2]])),(inv.max()+1,)*2),False); l_=lab[I2[:,0]]; cn=np.bincount(l_); sm=(cn[l_]<60)&(b.P[b.F[kf]].mean(1)[:,1]>.10); g_[kf[sm]]=True
        out=[];rs=[];p0=0
        for i in range(4): a_,n_=b.r[i]; F_=b.F[a_//3:(a_+n_)//3]; F_=F_[~g_[a_//3:(a_+n_)//3]]; out.append(F_); rs.append([p0,len(F_)*3]); p0+=len(F_)*3
        # 머리 묶음에 남은 옷(깃·목도리)은 몸(0)으로 옮긴다: 갑옷 그림이 함께 바뀌도록
        A_=np.concatenate([out[0],out[3]]); hat=c['keep3'](fcol(b,A_),b.P[A_].mean(1)) if c.get('keep3') else np.zeros(len(A_),bool); out=[A_[~hat],out[1],out[2],A_[hat]]; rs=[];p0=0
        for F_ in out: rs.append([p0,len(F_)*3]); p0+=len(F_)*3
        I=np.concatenate(out); print('뺀 면',int(g_.sum()),'구역',rs); b.M['ranges']=rs
        if k=='lan':   # 등 뒤 긴 머리를 새 머리 밑에서 나오게 모으고 색을 맞춘다
            F_=out[0]; m0=b.P[F_].mean(1); hm=org(fcol(b,F_))&(m0[:,1]>.085)&(m0[:,2]<.01); hv=np.unique(F_[hm]); P2=b.P.copy(); y=P2[hv,1]; kx=np.interp(y,[.105,.135,.20],[.92,.72,.50]); P2[hv,0]=-.003+(P2[hv,0]+.003)*kx; P2[hv,2]=-.022+(P2[hv,2]+.022)*np.interp(y,[.105,.135,.20],[.92,.66,.40]); q_=b.M['q']; ps=np.frombuffer(b.it['pos'],np.int16).reshape(-1,4).copy(); ps[:,:3]=np.round(P2/q_*32767); b.it['pos']=ps.tobytes()
            H,W=b.T.shape[:2]; msk=np.zeros((H,W),np.uint8); [cv2.fillConvexPoly(msk,t_,1) for t_ in np.round(b.UV[F_[hm]]*[W,H]).astype(np.int32)]; msk=cv2.dilate(msk,np.ones((5,5),np.uint8)).astype(np.float32)[...,None]; tt=b.T.astype(np.float32); hh=np.median(T1[(T1[...,0]>T1[...,2]*1.9)&(T1[...,1]>T1[...,2]*1.2)&(T1[...,0]>70)],0); mh=np.median(tt[(msk[...,0]>0)],0); print('긴 머리',int(hm.sum()),mh,hh); settex(b,tt*(1-msk)+tt*(hh/mh)*msk,91)
        if c.get('braid'):   # 땋은 머리: 윗부분을 머리 밑으로 모으고 색을 새 머리에 맞춘다
            bf,yy,kk=c['braid']; F_=out[0]; hm=bf(fcol(b,F_),b.P[F_].mean(1)); hv=np.unique(F_[hm]); P2=b.P.copy(); kx=np.interp(P2[hv,1],yy,kk); P2[hv,0]*=kx; P2[hv,2]=P2[hv,2]*kx-.02*(1-kx); b.P=P2; b.it['pos']=np.concatenate([np.round(P2/b.M['q']*32767).astype('<i2'),np.zeros((len(P2),1),'<i2')],1).tobytes()
            hc=fcol2(T1,v,ix); pm_=p[ix].mean(1); g2=(pm_[:,1]>q0['ey']+.01)&(pm_[:,2]<.0); hc=np.median(hc[g2],0); H,W=b.T.shape[:2]; msk=np.zeros((H,W),np.uint8); [cv2.fillConvexPoly(msk,t_,1) for t_ in np.round(b.UV[F_[hm]]*[W,H]).astype(np.int32)]; tt=b.T.astype(np.float32); mc=np.median(tt[msk>0],0); msk=cv2.GaussianBlur(cv2.dilate(msk,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),1.2)[...,None]; lt=tt@np.float32([.35,.5,.15]); lm=np.median(lt[msk[...,0]>.5]); q_=np.clip((lt/lm-1)*.7+1,.25,1.6)[...,None]*hc*c.get('bd',.92); settex(b,tt*(1-msk)+np.clip(q_,0,255)*msk,91); print('땋은 머리',int(hm.sum()),mc.round(),hc.round())
        if c.get('skin'):   # 몸의 맨살을 새 얼굴의 목 색에 맞춘다
            lo_=p[ix].mean(1)[:,1]<q0['ey']-q0['ch']*1.05; hc=fcol2(T1,v,ix[lo_]); hc=np.median(hc[sk2(hc)],0); H,W=b.T.shape[:2]; sf=sk2(fcol(b,I))&~hr2(fcol(b,I))|(sk2(fcol(b,I))&(fcol(b,I)[:,2]>70)); msk=np.zeros((H,W),np.uint8); [cv2.fillConvexPoly(msk,t_,1) for t_ in np.round(b.UV[I[sf]]*[W,H]).astype(np.int32)]; tt=b.T.astype(np.float32); pm=msk>0; mc=np.median(tt[pm],0); msk=cv2.GaussianBlur(cv2.dilate(msk,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),1.5)[...,None]; settex(b,tt*(1-msk)+np.clip(tt*(hc/mc),0,255)*msk,91); print('살색',int(sf.sum()),mc.round(),hc.round())
        u,ix=np.unique(I,return_inverse=True); ix=ix.reshape(-1,3)
        for kk,w_ in (('pos',8),('nor',4),('uv',4),('J',4),('W',4)): b.it[kk]=np.frombuffer(b.it[kk],np.uint8).reshape(-1,w_)[u].tobytes()
        b.it['idx']=ix.astype('<u2').tobytes(); b.M['n']=len(u); b.M.pop('hatn',None); b.it['man']=json.dumps(b.M).encode(); wr(b,O+f"g_{c['body']}.wasm"); print('머리',os.path.getsize(O+f'g_hd{k}.wasm')//1024,'K'); return
    a=a0; F3=b.F[a//3:(a+n0)//3]; cloth=c['keep'](fcol(b,F3),b.P[F3].mean(1)); _,inv=np.unique(np.round(b.P/.0008).astype(int),axis=0,return_inverse=True); inv=inv.ravel(); f=inv[F3]
    for _ in range(4):
        s_=np.zeros(inv.max()+1); m=s_.copy(); [np.add.at(s_,f[:,j],cloth) for j in range(3)]; [np.add.at(m,f[:,j],1) for j in range(3)]; r=(s_/np.maximum(m,1))[f].mean(1); cloth=np.where(r>.62,True,np.where(r<.38,False,cloth))
    G0=b.F[:a//3].copy(); dn=0
    if c.get('drop'): dr=c['drop'](fcol(b,G0),b.P[G0].mean(1)); dn=int(dr.sum()); G0[dr]=0
    I=np.concatenate([G0,F3[cloth]]); u,ix=np.unique(I,return_inverse=True); ix=ix.reshape(-1,3); print('남긴 옷',int(cloth.sum()),'/',len(F3),'몸에서 뺀 면',dn,'점',len(b.P),'→',len(u))
    for kk,w_ in (('pos',8),('nor',4),('uv',4),('J',4),('W',4)): b.it[kk]=np.frombuffer(b.it[kk],np.uint8).reshape(-1,w_)[u].tobytes()
    b.it['idx']=ix.astype('<u2').tobytes(); b.M['n']=len(u); b.M['ranges'][3]=[a,int(cloth.sum())*3]; b.M.pop('hatn',None); b.it['man']=json.dumps(b.M).encode(); wr(b,O+f"g_{c['body']}.wasm"); print('머리',os.path.getsize(O+f'g_hd{k}.wasm')//1024,'K')
if __name__=='__main__': [go(k) for k in sys.argv[1:]]
