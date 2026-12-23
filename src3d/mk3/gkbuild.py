import sys
from gearkit import *; from export import *
import export
only=sys.argv[1:] ; tot=0
def packk(m):   # 단위가 큰 조각(약 1~4)이라 그늘 거리를 늘린다
    o=lib.ao
    class W:
        pass
    P,N,M_,E,G=m.done(); q=float(np.abs(P).max())*1.001
    f=export.lib.ao; 
    def ao2(T,nt,p,n,np_,R,mx,gy,out): return f(T,nt,p,n,np_,R,1.1,gy,out)
    export.lib=type('L',(),{'ao':staticmethod(ao2)})
    try: return pack(m,gy=-99.,q=q,rays=32,sub=.9)
    finally: export.lib=lib
lib=export.lib
for s in ST:
    for t in 'NRELMS':
        if only and s not in only and s+t not in only: continue
        it={}; man={}
        for k in PC:
            m=ST[s](k,t)
            if m.P: it[k],it[k+'i'],man[k]=packk(m)
        z=save('gk'+s+t,it,man); tot+=z; print(s,t,z//1024,'K',{k:man[k]['n'] for k in man},flush=True)
print('total',tot//1024)
