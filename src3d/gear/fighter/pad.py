# 격투가 원래 그림: 조각 사이 빈틈을 옆 색으로 번지게 해 이음매의 검은 점을 없앤다
import sys,json,io,os,numpy as np,cv2; sys.path.insert(0,'/home/claude/gear3d')
from PIL import Image
sys.path.insert(0,'/home/claude/deploy3'); from bundle import read_wasm,write_bin,bin_to_wasm
O='/home/claude/gear3d/out/'
def pad(T,ok):
    out=T.astype(np.float32); f=ok.astype(np.float32); src=out*f[...,None]; res=out.copy(); done=ok.copy()
    for s in (1.2,2.5,5,10): g=cv2.GaussianBlur(f,(0,0),s); b=cv2.GaussianBlur(src,(0,0),s)/np.maximum(g,1e-5)[...,None]; k=(~done)&(g>.02); res[k]=b[k]; done|=k
    return np.clip(res,0,255).astype(np.uint8)
if __name__=='__main__':
    d=dict(read_wasm(O+'g_fit.wasm')); T=np.array(Image.open(io.BytesIO(d['webp'])).convert('RGB')); im=T.copy()
    # 원본 겉면과 색을 견주어 그림 좌표가 어긋난 면을 찾고, 가장 가까운 원본 면의 그림 좌표로 바로잡는다
    from scipy.spatial import cKDTree
    m=json.loads(d['man']); P=np.frombuffer(d['pos'],'<i2').reshape(-1,4); U=np.frombuffer(d['uv'],'<u2').reshape(-1,2); I=np.frombuffer(d['idx'],'<u2').reshape(-1,3).copy(); p=P[:,:3]/32767*m['q']; u=U/65535
    R=np.load('/tmp/ftx/ref.npz'); rp,ru,ri=R['p'].astype(float),R['u'].astype(float),R['i']; S=T.shape[0]; G=cv2.GaussianBlur(T,(0,0),2.2).astype(float); smp=lambda q:G[np.clip((q[:,1]*S).astype(int),0,S-1),np.clip((q[:,0]*S).astype(int),0,S-1)]
    fn=np.cross(rp[ri[:,1]]-rp[ri[:,0]],rp[ri[:,2]]-rp[ri[:,0]]); fa=np.linalg.norm(fn,axis=1); ok=fa>1e-12; ri=ri[ok]; fn=fn[ok]/fa[ok][:,None]; Bc=np.array([(1/3,1/3,1/3),(.7,.15,.15),(.15,.7,.15),(.15,.15,.7)]); RP=np.concatenate([(rp[ri]*b[:,None]).sum(1) for b in Bc]); RF=np.tile(np.arange(len(ri)),4); tr=cKDTree(RP)
    sn=np.cross(p[I[:,1]]-p[I[:,0]],p[I[:,2]]-p[I[:,0]]); sa=np.linalg.norm(sn,axis=1); sn/=np.maximum(sa,1e-12)[:,None]
    # 원본 점에서 벗어난 점(가시)이 있는지
    dv,_=cKDTree(rp).query(p); print('원본에서 가장 먼 점',round(float(dv.max()),4))
    near=np.zeros((4,len(I)),int); diff=np.zeros((4,len(I)))
    for bi,b in enumerate(Bc):
        c=(p[I]*b[:,None]).sum(1); KN=150; _,K=tr.query(c,k=KN); F=RF[K]
        def bary(f,c):
            t=ri[f]; A0,A1,A2=rp[t[...,0]],rp[t[...,1]],rp[t[...,2]]; v0,v1,v2=A1-A0,A2-A0,c-A0; e=lambda u,v:(u*v).sum(-1); d00,d01,d11,d20,d21=e(v0,v0),e(v0,v1),e(v1,v1),e(v2,v0),e(v2,v1); de=np.maximum(d00*d11-d01*d01,1e-18); x=np.clip((d11*d20-d01*d21)/de,0,1); y=np.clip((d00*d21-d01*d20)/de,0,1); w=np.maximum(x+y,1); x=x/w; y=y/w; return x,y,np.linalg.norm(A0+v0*x[...,None]+v1*y[...,None]-c,axis=-1)
        _,_,D_=bary(F,c[:,None,:]); dt=np.einsum('nkj,nj->nk',fn[F],sn); sc=D_+(dt<.35)*.03+(1-dt)*.0008; f=F[np.arange(len(I)),sc.argmin(1)]; near[bi]=f; t=ri[f]; x,y,_=bary(f,c)
        ur=ru[t[:,0]]*(1-x-y)[:,None]+ru[t[:,1]]*x[:,None]+ru[t[:,2]]*y[:,None]; diff[bi]=np.abs(smp(ur)-smp((u[I]*b[:,None]).sum(1))).max(1)
    bad=(diff.max(0)>34)|(np.sort(diff,0)[-2]>24); n=len(P); src=[];uu=[]
    for t in np.where(bad)[0]:
        # 가운데와 가장 가까운 원본 면의 그림 좌표를 그대로 늘려 세 점에 준다
        f=near[0][t]; q=ri[f]; a,b,c=rp[q]; e=np.stack([b-a,c-a]); G2=e@e.T; inv=np.linalg.pinv(G2); 
        for i in I[t]: xy=inv@(e@(p[i]-a)); xy=np.clip(xy,-6,7); uu.append(ru[q[0]]*(1-xy.sum())+ru[q[1]]*xy[0]+ru[q[2]]*xy[1])
        # 너무 멀리 번지면 가운데 쪽으로 모은다
        w=np.array(uu[-3:]); m0=ru[q].mean(0); r0=np.abs(w-m0).max(); lim=.010; 
        if r0>lim: uu[-3:]=list(m0+(w-m0)*lim/r0)
        src+=list(I[t]); I[t]=[n+len(src)-3,n+len(src)-2,n+len(src)-1]
    src=np.array(src); uu=np.round(np.clip(np.array(uu),0,1)*65535)
    for k,ty,c in (('pos','<i2',4),('nor','i1',4),('J','u1',4),('W','u1',4)): a=np.frombuffer(d[k],ty).reshape(-1,c); d[k]=np.concatenate([a,a[src]]).tobytes()
    d['uv']=np.concatenate([U,uu.astype('<u2')]).tobytes(); d['idx']=I.astype('<u2').tobytes(); m['n']=n+len(src); d['man']=json.dumps(m).encode(); print('고친 면',int(bad.sum()),'/',len(I),'점',m['n'])
    # 무릎: 바지와 장화가 똑같이 휘도록 엉덩이·무릎 뼈의 몫을 높이만으로 나눈다
    ps=np.frombuffer(d['pos'],'<i2').reshape(-1,4).copy(); pp=ps[:,:3]/32767*m['q']; JJ=np.frombuffer(d['J'],'u1').reshape(-1,4).copy(); WW=np.frombuffer(d['W'],'u1').reshape(-1,4).copy(); on=json.load(open(O+'bind_war.json'))['o']; nb=len(on); A=np.zeros((len(pp),nb)); np.add.at(A,(np.repeat(np.arange(len(pp)),4),JJ.ravel()),WW.ravel()/255.)
    for sd,n in((1,'L'),(-1,'R')):
        h,k=on.index(n+'_Hip'),on.index(n+'_Knee'); sel=(A[:,h]+A[:,k]>.55)&(pp[:,1]<-.19)&(pp[:,1]>-.43); t=A[sel,h]+A[sel,k]; u=np.clip((-.232-pp[sel,1])/.092,0,1); u=u*u*(3-2*u); A[sel,h]=t*(1-u); A[sel,k]=t*u; print('무릎',n,int(sel.sum()))
    o4=np.argsort(-A,1)[:,:4]; w4=np.take_along_axis(A,o4,1); w4/=w4.sum(1,keepdims=True); w4=np.floor(w4*255); w4[:,0]+=255-w4.sum(1); d['J']=o4.astype('u1').tobytes(); d['W']=w4.astype('u1').tobytes()
    import fighter.hoodshape as HS; I=np.frombuffer(d['idx'],'<u2').reshape(-1,3).copy(); a0,n0=m['ranges'][3]; F=I.reshape(-1)[a0:a0+n0].reshape(-1,3); h=HS.hidden(pp[F].mean(1)); I.reshape(-1)[a0:a0+n0]=np.concatenate([F[~h],F[h]]).ravel(); d['idx']=I.astype('<u2').tobytes(); m['hatn']=int((~h).sum()*3); d['man']=json.dumps(m).encode(); print('두건 아래 가리는 면',int(h.sum()),'/',len(F))
    r,w=cv2.imencode('.webp',im[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,90]); d['webp']=w.tobytes(); write_bin(O+'t.bin',{k:(v if isinstance(v,bytes) else bytes(v)) for k,v in d.items()}); bin_to_wasm(O+'t.bin',O+'g_fit.wasm'); os.remove(O+'t.bin'); print(os.path.getsize(O+'g_fit.wasm')//1024,'K')
