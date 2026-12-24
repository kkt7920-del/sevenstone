import sys
from town import *; from export import *; import export
lib0=export.lib
def packt(m,R=1.1,sub=.9):
    export.lib=type('L',(),{'ao':staticmethod(lambda T,nt,p,n,np_,r,mx,gy,out:lib0.ao(T,nt,p,n,np_,r,R,gy,out))})
    try: return pack(m,gy=-99.,q=float(np.abs(m.done()[0]).max())*1.001,rays=28,sub=sub)
    finally: export.lib=lib0
if __name__=='__main__':
    tot=0
    for s in (sys.argv[1] if len(sys.argv)>1 else 'HACTGN'):
        it={};man={}
        for lv in range(3):
            for k in PC:
                m=TW[s](k,lv)
                if m.P: K=k+str(lv); it[K],it[K+'i'],man[K]=packt(m)
        z=save('tg'+s,it,man); tot+=z; print(s,z//1024,'K',{k:man[k]['n'] for k in man},flush=True)
    print(tot//1024)
