# 동작 미리보기: python3 cv.py mag atk:0,4,8,12,18,28 ... [무기]
import sys; sys.path.insert(0,'/home/claude/gear3d/cls/face'); from pview import *
import subprocess,os,ctypes
SRC='''
#include <math.h>
void rs(int n,const float*p,const int*f,int m,int W,int H,int*idx,float*zb,float*bc){ for(int t=0;t<m;t++){ const float*a=p+3*f[3*t],*b=p+3*f[3*t+1],*c=p+3*f[3*t+2]; float d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]); if(fabsf(d)<1e-9) continue; int x0=fmaxf(0,floorf(fminf(a[0],fminf(b[0],c[0])))),x1=fminf(W-1,ceilf(fmaxf(a[0],fmaxf(b[0],c[0])))),y0=fmaxf(0,floorf(fminf(a[1],fminf(b[1],c[1])))),y1=fminf(H-1,ceilf(fmaxf(a[1],fmaxf(b[1],c[1])))); for(int y=y0;y<=y1;y++) for(int x=x0;x<=x1;x++){ float X=x+.5f-a[0],Y=y+.5f-a[1]; float u=(X*(c[1]-a[1])-(c[0]-a[0])*Y)/d,v=((b[0]-a[0])*Y-X*(b[1]-a[1]))/d,w=1-u-v; if(u<-1e-5||v<-1e-5||w<-1e-5) continue; float z=w*a[2]+u*b[2]+v*c[2]; int i=y*W+x; if(z>zb[i]){ zb[i]=z; idx[i]=t; bc[3*i]=w; bc[3*i+1]=u; bc[3*i+2]=v; } } } }
'''
so='/tmp/rs.so'
if not os.path.exists(so): open('/tmp/rs.c','w').write(SRC); subprocess.run(['gcc','-O3','-march=native','-shared','-fPIC','-o',so,'/tmp/rs.c','-lm'],check=True)
LB=ctypes.CDLL(so)
def fast(P2,F,W,H):
    p=P2.astype(np.float32).copy(); f=F.astype(np.int32).copy(); idx=np.full(W*H,-1,np.int32); zb=np.full(W*H,-1e9,np.float32); bc=np.zeros(W*H*3,np.float32); v=lambda a:a.ctypes.data_as(ctypes.c_void_p); LB.rs(len(p),v(p),v(f),len(f),W,H,v(idx),v(zb),v(bc)); return idx.reshape(H,W),bc.reshape(H,W,3),zb.reshape(H,W)
class Clip:
    def __init__(s,k):
        s.nm,s.it=rd(O+f'g_{k}.wasm'); s.C=json.loads(s.it['man'])['clip']
    def f(s,c,q,i): n=s.C[c]['n']; a=np.frombuffer(s.it[f'{c}.{q}'],np.int16).reshape(n,-1,3,4); return a[min(int(i),n-1)]*s.C[c]['s']
class Obj:
    def __init__(s,k): b=B(k); s.P,s.N,s.UV,s.F,s.T=b.P,b.N,b.UV,b.F,b.T; s.b=b
def skin(b,M):
    J=np.frombuffer(b.it['J'],np.uint8).reshape(-1,4); W=np.frombuffer(b.it['W'],np.uint8).reshape(-1,4)/255.; W=W/W.sum(1,keepdims=True); A=np.einsum('ij,ijkl->ikl',W,M[J]); return np.einsum('ikl,il->ik',A[:,:,:3],b.P)+A[:,:,3],np.einsum('ikl,il->ik',A[:,:,:3],b.N)
def shot(parts,cx,cy,w,S,yaw,pitch=.52,H=None):
    H=H or S; ca,sa=np.cos(yaw),np.sin(yaw); R=np.array([[ca,0,sa],[0,1,0],[-sa,0,ca]]); cp,sp=np.cos(pitch),np.sin(pitch); R2=np.array([[1,0,0],[0,cp,-sp],[0,sp,cp]]); I=np.full((H,S,3),(138,122,102),np.uint8); Z=np.full((H,S),-1e8)
    for P,N,UV,F,T in parts:
        Q=P@R.T@R2.T; Nr=N@R.T; p=np.stack([(Q[:,0]-cx)/w*S/2+S/2,(cy-Q[:,1])/w*S/2+H/2,Q[:,2]],1); idx,bc,z=fast(p,F,S,H); m=(idx>=0)&(z>Z); Z[m]=z[m]; f=F[idx[m]]; q=bc[m][...,None]; uv=(UV[f]*q).sum(1); n=(Nr[f]*q).sum(1); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; h,wd=T.shape[:2]; I[m]=shade(n,T[np.clip((uv[:,1]*h).astype(int),0,h-1),np.clip((uv[:,0]*wd).astype(int),0,wd-1)].astype(float))
    return I
def item(o,M,sc=1.): return (np.einsum('kl,il->ik',M[:,:3],o.P*sc)+M[:,3],o.N@M[:,:3].T,o.UV,o.F,o.T)
def mul(a,b): return np.c_[a[:,:3]@b[:,:3],a[:,:3]@b[:,3]+a[:,3]]
if __name__=='__main__':
    k=sys.argv[1]; b=B(k if os.path.exists(O+f'g_{k}.wasm') else 'bd'+k); HD=B('hd'+k) if os.path.exists(O+f'g_hd{k}.wasm') else None; C=Clip('wk'+k); G={s:np.array(b.M['grip'][s]).reshape(3,4) for s in 'RL'}; wp=os.environ.get('W',''); of=os.environ.get('L',''); sc=float(os.environ.get('WK','1')); W=Obj(wp) if wp else None; Lf=Obj(of) if of else None; S=int(os.environ.get('S','260')); yaw=float(os.environ.get('Y','-.785')); rows=[]
    for a in sys.argv[2:]:
        nm,fr=a.split(':'); r=[]
        for i in fr.split(','):
            P,N=skin(b,C.f(nm,'skin',i)); parts=[(P,N,b.UV,b.F,b.T)]
            if HD: Ph,Nh=skin(HD,C.f(nm,'skin',i)); hf=HD.F[:HD.M['hatn']//3] if b.r[3][1] else HD.F; parts.append((Ph,Nh,HD.UV,hf,HD.T))
            if W: parts.append(item(W,mul(C.f(nm,'R_Wrist',i)[0],G['R']),sc))
            if Lf: parts.append(item(Lf,mul(C.f(nm,'L_Wrist',i)[0],G['L']),sc))
            im=Image.fromarray(shot(parts,0,.06,.72,S,yaw)); ImageDraw.Draw(im).text((4,4),f'{nm} {i}',(255,255,0)); r.append(im)
        rows.append(r)
    n=max(map(len,rows)); O_=Image.new('RGB',(n*S,len(rows)*S),(60,60,60)); [O_.paste(im,(i*S,j*S)) for j,r in enumerate(rows) for i,im in enumerate(r)]; O_.save('/tmp/cv.jpg',quality=88)
