import sys,json,ctypes,numpy as np,os,struct
sys.path.insert(0,'/home/claude/deploy3'); from bundle import write_bin,bin_to_wasm
lib=ctypes.CDLL('/home/claude/mk3/ao.so'); f32=np.ctypeslib.ndpointer(np.float32,flags='C')
lib.ao.argtypes=[f32,ctypes.c_int,f32,f32,ctypes.c_int,ctypes.c_int,ctypes.c_float,ctypes.c_float,f32]
def split(P,N,M,E,G,mx=.10):   # 큰 면을 잘게: 그늘이 부드럽게 들도록
    for _ in range(5):
        L=np.linalg.norm(P-P[:,[1,2,0]],axis=2); i=L.argmax(1); b=L.max(1)>mx
        if not b.any(): break
        k=np.where(b)[0]; o=np.array([[0,1,2],[1,2,0],[2,0,1]])[i[k]]; r=np.arange(len(k))[:,None]; p=P[k][r,o]; n=N[k][r,o]; pm=(p[:,0]+p[:,1])/2; nm=n[:,0]+n[:,1]; nm/=np.linalg.norm(nm,axis=1,keepdims=True)+1e-9
        a=lambda x,m:(np.stack([x[:,0],m,x[:,2]],1),np.stack([m,x[:,1],x[:,2]],1)); pa,pb=a(p,pm); na,nb=a(n,nm); z=~b
        P=np.concatenate([P[z],pa,pb]);N=np.concatenate([N[z],na,nb]); M,E,G=[np.concatenate([q[z],q[k],q[k]]) for q in (M,E,G)]
    return P,N,M,E,G
def pack(m,gy=0.,q=1.8,occ=None,rays=48,sub=.10):
    P,N,M,E,G=split(*m.done(),mx=sub); o=np.argsort(G,kind='stable'); P,N,M,E,G=P[o],N[o],M[o],E[o],G[o]; n=len(P)*3
    ip=np.clip(np.round(P.reshape(-1,3)/q*32767),-32767,32767).astype('<i2'); inr=np.round(N.reshape(-1,3)*127).astype('i1'); mt=np.repeat(M,3).astype('u1'); ed=(np.repeat(E,3)*127).astype('i1')
    K=np.concatenate([ip.view('i1').reshape(n,6),inr,mt[:,None].view('i1'),ed[:,None]],1); u,first,inv=np.unique(K,axis=0,return_index=True,return_inverse=True); inv=inv.ravel()
    rank=np.full(len(u),1<<30); np.minimum.at(rank,inv,np.arange(n)); od=np.argsort(rank); back=np.empty_like(od); back[od]=np.arange(len(od)); idx=back[inv]; f=first[od]
    pv=P.reshape(-1,3)[f].astype(np.float32); nv=N.reshape(-1,3)[f].astype(np.float32); ao=np.zeros(len(f),np.float32); gv=np.repeat(G,3)[f]
    for g in np.unique(gv):   # 따로 움직이는 묶음끼리는 서로 그늘을 주지 않는다
        T=P[G==g].reshape(-1,3).astype(np.float32)
        if occ is not None: T=np.concatenate([T,occ.reshape(-1,3).astype(np.float32)])
        w=np.where(gv==g)[0]; o_=np.zeros(len(w),np.float32); T=np.ascontiguousarray(T.reshape(-1)); lib.ao(T,len(T)//9,np.ascontiguousarray(pv[w].reshape(-1)),np.ascontiguousarray(nv[w].reshape(-1)),len(w),rays,.32,gy,o_); ao[w]=o_
    assert len(f)<65536,len(f); V=np.zeros((len(f),12),'u1'); V[:,:6]=ip[f].view('u1').reshape(-1,6); V[:,6]=mt[f]; V[:,7]=np.clip(ao*255,0,255); V[:,8:11]=inr[f].view('u1'); V[:,11]=ed[f].view('u1')
    gs=[]; Gv=np.asarray(G)
    for g in np.unique(Gv): w=np.where(Gv==g)[0]; gs.append([int(g),int(w[0]*3),int(len(w)*3)])
    return V.tobytes(),idx.astype('<u2').tobytes(),{'n':len(f),'q':q,'g':gs}
def save(name,items,man,O='/home/claude/gear3d/out/'):
    items['man']=json.dumps(man).encode(); write_bin('/tmp/t.bin',items); bin_to_wasm('/tmp/t.bin',O+f'g_{name}.wasm'); return os.path.getsize(O+f'g_{name}.wasm')
