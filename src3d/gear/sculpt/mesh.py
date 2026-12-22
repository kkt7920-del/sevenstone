# 높이 지도 → 앞뒤 대칭 입체 → 게임 묶음 (g_<이름>.wasm)
import sys,os,json,subprocess,numpy as np,cv2
sys.path.insert(0,'/home/claude/deploy3'); from bundle import write_bin,bin_to_wasm
from relief import TW,TH,S0,X0,Y1
O='/home/claude/gear3d/out/'
def surf(H,alpha,step=3):
    H=cv2.GaussianBlur(H.astype(np.float32),(0,0),1.3); d=cv2.GaussianBlur(alpha,(0,0),.8)-.5; gx=cv2.Sobel(cv2.GaussianBlur(H,(0,0),1.6),cv2.CV_32F,1,0,ksize=3)*S0/8; gy=cv2.Sobel(cv2.GaussianBlur(H,(0,0),1.6),cv2.CV_32F,0,1,ksize=3)*S0/8
    ys=np.arange(1,TH-1,step); xs=np.arange(1,TW-1,step); nx,ny=len(xs),len(ys); XX,YY=np.meshgrid(xs,ys); D=d[YY,XX]; 
    base=np.stack([XX.ravel(),YY.ravel()],1).astype(np.float32); V=[base]; cut={}; cnt=[len(base)]; Dv=D.ravel(); T=[]
    def ed(a,b):
        k=(min(a,b),max(a,b)); 
        if k not in cut: u=Dv[k[0]]/(Dv[k[0]]-Dv[k[1]]); cut[k]=cnt[0]; extra.append(base[k[0]]*(1-u)+base[k[1]]*u); cnt[0]+=1
        return cut[k]
    extra=[]; idx=np.arange(nx*ny).reshape(ny,nx); a,b,c,e=idx[:-1,:-1].ravel(),idx[:-1,1:].ravel(),idx[1:,1:].ravel(),idx[1:,:-1].ravel(); tri=np.concatenate([np.stack([a,e,b],1),np.stack([b,e,c],1)]); s=(Dv[tri]>0).sum(1); T=[tri[s==3]]; ex=[]
    for t in tri[(s==1)|(s==2)]:
        k=[Dv[i]>0 for i in t]
        if sum(k)==1: i=k.index(True); p,q_,r=t[i],t[(i+1)%3],t[(i+2)%3]; ex.append((p,ed(p,q_),ed(p,r)))
        else: i=k.index(False); p,q_,r=t[i],t[(i+1)%3],t[(i+2)%3]; m1,m2=ed(p,q_),ed(p,r); ex+=[(m1,q_,r),(m1,r,m2)]
    T=np.concatenate(T+[np.array(ex)]); V=np.concatenate([base,np.array(extra,np.float32)]); nb=len(base); u,inv=np.unique(T,return_inverse=True); I=inv.reshape(-1,3).astype(np.uint32); V=V[u]; edge=u>=nb
    sm=lambda M:np.concatenate([cv2.remap(M,V[i:i+20000,0:1].astype(np.float32),V[i:i+20000,1:2].astype(np.float32),cv2.INTER_LINEAR)[:,0] for i in range(0,len(V),20000)]); z=sm(H); z[edge]=0; P=np.stack([(V[:,0]+.5)/S0+X0,Y1-(V[:,1]+.5)/S0,z],1).astype(np.float32); N=np.stack([-sm(gx),sm(gy),np.ones(len(V))],1); N/=np.linalg.norm(N,axis=1)[:,None]; N=N.astype(np.float32)
    return P,N,V,I
def simp(name,P,N,V,I,tris):
    f=f'/tmp/_{name}.sm'; open(f,'wb').write(np.array([len(P),I.size],'<u4').tobytes()+P.tobytes()+N.tobytes()+I.tobytes()); subprocess.run(['node','/home/claude/gear3d/sculpt/simp.mjs',f,str(tris),'.02'],capture_output=True,check=True); R=np.frombuffer(open(f+'.o','rb').read(),'<u4').reshape(-1,3); os.remove(f); os.remove(f+'.o')
    u,inv=np.unique(R,return_inverse=True); return P[u],N[u],V[u],inv.reshape(-1,3)
def build(name,H,tex,alpha,tris=4300,step=3,q=88):
    P,N,V,R=simp(name,*surf(H,alpha,step),tris); n=len(P); m=np.array([1,1,-1],np.float32); P2=np.concatenate([P,P*m]); N2=np.concatenate([N,N*m]); UV=np.concatenate([V,V])+.5; J=np.concatenate([R,R[:,::-1]+n]); k=np.abs(P2).max(); pos=np.zeros((2*n,4),'<i2'); pos[:,:3]=np.round(P2/k*32767); nor=np.zeros((2*n,4),'i1'); nor[:,:3]=np.round(N2*127); uv=np.round(UV/[TW,TH]*65535).astype('<u2'); assert 2*n<65535
    ok,w=cv2.imencode('.webp',tex[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,q]); it={'pos':pos.tobytes(),'nor':nor.tobytes(),'uv':uv.tobytes(),'idx':J.astype('<u2').tobytes(),'webp':w.tobytes(),'man':json.dumps({'n':2*n,'q':float(k),'ranges':[[0,int(J.size)]]}).encode()}; write_bin(O+'t.bin',it); bin_to_wasm(O+'t.bin',O+f'g_{name}.wasm'); os.remove(O+'t.bin'); print(name,2*n,'점',J.shape[0],'면',os.path.getsize(O+f'g_{name}.wasm')//1024,'K')
