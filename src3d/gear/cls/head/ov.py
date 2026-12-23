# 옷+장식 온몸: ov.py 몸:머리:옷:장식 ...
from hv3 import *
class TX: pass
def wear(b,k):
    n,it=rd(O+f'g_{k}.wasm'); w=B.__new__(B); w.__dict__.update(b.__dict__); w.T=np.asarray(Image.open(io.BytesIO(it['webp'])).convert('RGB')); return w
R=[];S=460;w=float(os.environ.get('W','.42')); cy=float(os.environ.get('CY','-.1'))
for a in sys.argv[1:]:
    bk,hk,ws,on=(a.split(':')+['']*3)[:4]; b=B(bk); hd=B(hk) if hk else None; x=wear(b,ws) if ws else b; ps=[(x,np.concatenate([rg(b,i) for i in range(4)]))]
    hh=(not on and False) or b.r[3][1]>0
    if on: o=B(on); ps.append((o,np.concatenate([rg(o,i) for i in range(4)]))); hh=hh or o.r[3][1]>0
    (hd and ps.append((hd,rg(hd,0,hd.M['hatn']) if hh else hd.F))); R.append(np.concatenate([comp(ps,0,cy,w,S,y)[:,70:-70] for y in (0,.6,3.14)],1))
n=int(os.environ.get('NC','2')); R+= [np.zeros_like(R[0])]*(-len(R)%n); Image.fromarray(np.concatenate([np.concatenate(R[i:i+n],1) for i in range(0,len(R),n)])).save('/tmp/ov.jpg',quality=90)
