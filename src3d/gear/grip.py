import sys,json,numpy as np,cv2
sys.path.insert(0,'/home/claude/deploy3'); from bundle import read_wasm
O='/home/claude/deploy2/anim/gear/'
def load(body,clipf,clip='idle',f=0):
    b=read_wasm(f'{O}g_{body}.wasm'); m=json.loads(b['man']); c=read_wasm(f'{O}g_{clipf}.wasm'); C=json.loads(c['man'])['clip'][clip]
    P=np.frombuffer(b['pos'],'<i2').reshape(-1,4)[:,:3]/32767*m['q']; n=len(P); J=np.frombuffer(b['J'],np.uint8).reshape(n,-1); W=np.frombuffer(b['W'],np.uint8).reshape(n,-1)/255
    A=lambda k,nb:(np.frombuffer(c[f'{clip}.{k}'],'<i2')*C['s']).reshape(-1,nb,3,4)[f]
    S=A('skin',C['bones']); w=W/np.maximum(W.sum(1,keepdims=True),1e-6); H=np.c_[P,np.ones(n)]
    V=np.einsum('nk,nkij,nj->ni',w,S[J],H); return m,V,J,W,A,S
def view(body,clipf,side='R',clip='idle',f=0):
    m,V,J,W,A,S=load(body,clipf,clip,f); wr=A(f'{side}_Wrist',1)[0]; g=np.array(m['grip'][side]).reshape(3,4); G=np.r_[wr,[[0,0,0,1]]]@np.r_[g,[[0,0,0,1]]]
    best=None
    for b in range(S.shape[0]):
        s=(np.where(J==b,W,0).sum(1))>.6
        if s.sum()<150: continue
        d=np.linalg.norm(V[s].mean(0)-G[:3,3]);
        if best is None or d<best[0]: best=(d,b,s)
    d,b,s=best; Q=(np.c_[V[s],np.ones(s.sum())]@np.linalg.inv(G).T)[:,:3]; w0=(np.linalg.inv(G)@np.r_[wr[:,3],1])[:3]
    return Q,w0,b
if __name__=='__main__':
    T=[]
    for a in sys.argv[1:]:
        x=a.split(':'); 
        try: Q,w0,b=view(*x)
        except Exception as e: print(a,'건너뜀',repr(e)[:80]); continue
        im=np.full((260,540,3),255,np.uint8)
        for ox,(i,j) in ((130,(0,2)),(400,(0,1))):
            for q in Q: 
                cl=(180,120,60) if abs(q[1])<.02 or j==1 else (225,215,205); cv2.circle(im,(int(ox+q[i]*1700),int(130-q[j]*1700)),1,cl,-1)
            if j==2: cv2.circle(im,(ox,130),int(.0115*1700),(0,0,255),2)
            else: cv2.rectangle(im,(ox-19,0),(ox+19,259),(0,0,255),1)
            cv2.circle(im,(int(ox+w0[i]*1700),int(130-w0[j]*1700)),5,(0,160,0),-1)
        cv2.putText(im,a,(5,18),0,.5,(0,0,0),1); T.append(im); print(a,b,'x',Q[:,0].min().round(3),Q[:,0].max().round(3),'z',Q[:,2].min().round(3),Q[:,2].max().round(3),'wrist',w0.round(3))
    while len(T)%3: T.append(np.full_like(T[0],255))
    cv2.imwrite('/tmp/grip.jpg',np.vstack([np.hstack(T[i:i+3]) for i in range(0,len(T),3)]))
