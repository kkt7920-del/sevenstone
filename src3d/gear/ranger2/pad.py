# 레인저 원래 그림: 조각 사이 빈틈을 옆 색으로 번지게 해 이음매의 검은 점을 없앤다
import sys,json,io,os,numpy as np,cv2
from PIL import Image
sys.path.insert(0,'/home/claude/deploy3'); from bundle import read_wasm,write_bin,bin_to_wasm
O='/home/claude/gear3d/out/'
def pad(T,ok):
    out=T.astype(np.float32); f=ok.astype(np.float32); src=out*f[...,None]; res=out.copy(); done=ok.copy()
    for s in (1.2,2.5,5,10): g=cv2.GaussianBlur(f,(0,0),s); b=cv2.GaussianBlur(src,(0,0),s)/np.maximum(g,1e-5)[...,None]; k=(~done)&(g>.02); res[k]=b[k]; done|=k
    return np.clip(res,0,255).astype(np.uint8)
if __name__=='__main__':
    d=dict(read_wasm(O+'g_rng.wasm')); T=np.array(Image.open(io.BytesIO(d['webp'])).convert('RGB')); Z=np.load('/tmp/rnx/uvm.npz')['Z']; im=pad(T,cv2.erode((Z<255).astype(np.uint8),np.ones((3,3),np.uint8))>0)
    # 그림이 어긋난 조각(이음매를 가로지른 삼각형)은 한 가지 색으로 붙인다
    m=json.loads(d['man']); P=np.frombuffer(d['pos'],'<i2').reshape(-1,4); U=np.frombuffer(d['uv'],'<u2').reshape(-1,2); I=np.frombuffer(d['idx'],'<u2').reshape(-1,3).copy(); p=P[:,:3]/32767*m['q']; u=U/65535; L=lambda a,b:np.linalg.norm(a-b,axis=1)
    ln=np.max([L(u[I[:,i]],u[I[:,j]])/np.maximum(L(p[I[:,i]],p[I[:,j]]),1e-4) for i,j in((0,1),(1,2),(2,0))],0); e=lambda a,b,c:np.abs((b-a)[:,0]*(c-a)[:,1]-(b-a)[:,1]*(c-a)[:,0]); ua=e(u[I[:,0]],u[I[:,1]],u[I[:,2]]); pa=np.linalg.norm(np.cross(p[I[:,1]]-p[I[:,0]],p[I[:,2]]-p[I[:,0]]),axis=1); rt=ua/np.maximum(pa,1e-9); md=np.median(rt[pa>1e-6]); bad=(rt>=md*4)|(ln>=np.sqrt(md)*3.2); g=np.bincount(I[~bad].ravel(),minlength=len(P)); n=len(P); src=[];uu=[]
    for t in np.where(bad)[0]: b=I[t][np.argmax(g[I[t]])]; src+=list(I[t]); uu+=[U[b]]*3; I[t]=[n+len(src)-3,n+len(src)-2,n+len(src)-1]
    src=np.array(src); 
    for k,ty,c in (('pos','<i2',4),('nor','i1',4),('J','u1',4),('W','u1',4)): a=np.frombuffer(d[k],ty).reshape(-1,c); d[k]=np.concatenate([a,a[src]]).tobytes()
    d['uv']=np.concatenate([U,np.array(uu,'<u2')]).tobytes(); d['idx']=I.astype('<u2').tobytes(); m['n']=n+len(src); d['man']=json.dumps(m).encode(); print('고친 조각',int(bad.sum()))
    r,w=cv2.imencode('.webp',im[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,90]); d['webp']=w.tobytes(); write_bin(O+'t.bin',{k:(v if isinstance(v,bytes) else bytes(v)) for k,v in d.items()}); bin_to_wasm(O+'t.bin',O+'g_rng.wasm'); os.remove(O+'t.bin'); print(os.path.getsize(O+'g_rng.wasm')//1024,'K')
