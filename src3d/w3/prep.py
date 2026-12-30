# 3D 원본(glb) → 가벼운 조각: 방향을 몸에 맞추고 면을 줄인다 → out/<이름>.json(b64) 
import trimesh,numpy as np,struct,subprocess,io,base64,json,sys,os
from PIL import Image
S='/home/claude/w3src/'
SIMP=S+'simp.mjs'
def spots(a):
    # 밝은 쇠판 위의 작은 검은 얼룩을 둘레 색으로 메운다
    from scipy import ndimage as nd
    l=a.max(2); k=max(5,a.shape[0]//64)|1; c=nd.grey_closing(l,(k,k)); m0=(c-l>.24)&(l<.30); core=nd.binary_erosion(m0,iterations=max(1,a.shape[0]//400)); m=nd.binary_dilation(core,iterations=max(1,a.shape[0]//400)+3); 
    w=(~m).astype(np.float32); s=k/2.5; o=np.stack([nd.gaussian_filter(a[...,i]*w,s) for i in range(3)],2)/(nd.gaussian_filter(w,s)[...,None]+1e-4); f=nd.gaussian_filter(m.astype(np.float32),.8)[...,None]; return np.clip(a*(1-f)+o*f,0,1)
def seen(V,F,nd=90,G=420,mn=.14):
    # 겉에서 보이는 면만 남긴다 (안쪽 껍데기는 버린다)
    r=np.random.default_rng(1); T=V[F]; w=r.dirichlet([1,1,1],14).astype(np.float32); w[:3]=np.eye(3)*.9+.0333; P=np.einsum('sk,fkc->fsc',w,T); fn=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-12
    ar=np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1)/2; k=np.arange(nd)+.5; y=1-2*k/nd; a=np.pi*(1+5**.5)*k; D=np.stack([np.cos(a)*np.sqrt(1-y*y),y,np.sin(a)*np.sqrt(1-y*y)],1)
    big=np.repeat(np.arange(len(F)),np.clip((ar*G*G*2.5).astype(int),1,4000)); b=r.dirichlet([1,1,1],len(big)).astype(np.float32); Q=np.einsum('nk,nkc->nc',b,T[big]); hit=np.zeros(len(F)); tot=np.zeros(len(F))
    for d in D:
        u=np.cross(d,[0,1,0] if abs(d[1])<.9 else [1,0,0]); u/=np.linalg.norm(u); v=np.cross(d,u); g=lambda X:(((X@u)+.9)/1.8*G).astype(int)*G*2+(((X@v)+.9)/1.8*G).astype(int)
        z=np.full(G*G*2+G*2,-9.); np.maximum.at(z,g(Q),Q@d); f=fn@d>.12; X=P[f]; q=((X@d)>z[g(X)]-.012).mean(1)>.25; hit[f]+=q; tot[f]+=1
    return hit/np.maximum(tot,1)>mn
def prep(n,tris,rot=0,cut=None,tex=512,err=.012,mn=.14,tone=.60,sat=1.0,cap=0):
    m=trimesh.load(S+n+'.glb',force='mesh'); V=np.array(m.vertices,np.float32); N=np.array(m.vertex_normals,np.float32); U=np.array(m.visual.uv,np.float32); U[:,1]=1-U[:,1]; F=np.array(m.faces,np.uint32)
    if rot: V=np.stack([V[:,2],V[:,1],-V[:,0]],1) if rot==90 else np.stack([-V[:,2],V[:,1],V[:,0]],1); N=np.stack([N[:,2],N[:,1],-N[:,0]],1) if rot==90 else np.stack([-N[:,2],N[:,1],N[:,0]],1)
    k=seen(V,F,mn=mn); print(n,'겉면',k.sum(),'/',len(F)); F=F[k]
    if cap: T=V[F]; fn=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-12; F=F[~((fn[:,1]>.55)&(T[:,:,1].mean(1)>cap))]
    if cut: k=cut(V[F].mean(1)); F=F[k]
    used=np.unique(F); mp=np.zeros(len(V),np.uint32); mp[used]=np.arange(len(used)); F=mp[F]; V=V[used];N=N[used];U=U[used]
    # 같은 자리 노말을 합쳐 이음매가 매끈하게
    key=np.round(V*4000).astype(np.int64); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel(); acc=np.zeros((inv.max()+1,3)); np.add.at(acc,inv,N); 
    sm=acc[inv]; sm/=np.linalg.norm(sm,axis=1,keepdims=True)+1e-9; d=(sm*N).sum(1); N=np.where((d>.7)[:,None],sm,N).astype(np.float32)
    f='/dev/shm/w3/_s.bin'; open(f,'wb').write(struct.pack('<II',len(V),F.size)+V.tobytes()+N.tobytes()+F.astype('<u4').tobytes()+U.astype('<f4').tobytes()); print(subprocess.run(['node',SIMP,f,str(tris),str(err)],capture_output=True,text=True).stdout.strip()); I=np.frombuffer(open(f+'.o','rb').read(),'<u4').reshape(-1,3)
    used=np.unique(I); mp=np.zeros(len(V),np.uint32); mp[used]=np.arange(len(used)); I=mp[I].astype('<u2'); V=V[used];N=N[used];U=U[used]; print(n,len(V),'점',len(I),'면',V.min(0).round(3),V.max(0).round(3))
    t=m.visual.material.baseColorTexture.convert('RGB').resize((tex,tex),Image.LANCZOS); a=np.asarray(t).astype(np.float32)/255; lum=a.max(2); hi=np.percentile(lum[lum>.03],97); a=np.clip((a/hi*tone),0,1)**.90; gr=a@np.array([.3,.59,.11],np.float32); a=gr[...,None]+(a-gr[...,None])*sat; a=spots(a); t=Image.fromarray((a*255).astype('uint8')); b=io.BytesIO(); t.save(b,'WEBP',quality=88)
    q=float(np.abs(V).max()); P=np.zeros((len(V),4),'<i2'); P[:,:3]=np.round(V/q*32767); Q=np.zeros((len(V),4),'i1'); Q[:,:3]=np.round(N*127); uv=np.clip(np.round(U*[1,1]*65535),0,65535).astype('<u2')
    e=lambda x:base64.b64encode(x).decode(); json.dump({'n':len(V),'q':q,'pos':e(P.tobytes()),'nor':e(Q.tobytes()),'uv':e(uv.tobytes()),'idx':e(I.tobytes()),'tex':'data:image/webp;base64,'+e(b.getvalue())},open(S+'out/'+n+'.json','w')); print(os.path.getsize(S+'out/'+n+'.json')//1024,'KB', a.mean((0,1)).round(2))
if __name__=='__main__':
    prep('helm',3000,tex=512,tone=.46,sat=.35); prep('body',7000,tex=1024); prep('gaunt',2200,cap=.2,tex=512,cut=lambda c:c[:,1]>-.16); prep('boot',2600,tex=512,rot=90)
