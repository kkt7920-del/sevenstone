import sys,json,numpy as np
from robot3 import *; from export import *
def packb(m):   # 뼈마다 따로 그늘을 잰다 (서로 움직이므로)
    return pack(m,gy=-99.,sub=.10)
PT=dict(head='h',torso='t',arm='a',leg='l',back='b'); only=sys.argv[1] if len(sys.argv)>1 else None; tot=0
for k in PT:
    for t in 'NRELMS':
        if only and only not in ('all',k,k+t,t): continue
        it={}; man={}
        if k!='back':
            v=VEH[k](t) if k=='head' else VEH[k](t,None if k!='arm' else None); 
            tr=None
            if k in('torso','leg'):   # 무한궤도 네 장면은 따로
                fs=[]
                for ph in range(4):
                    m=Mesh(); L=dict(torso=dict(N=.62,R=.68,E=.64,L=.72,M=.74,S=.68),leg=dict(N=.72,R=.78,E=.74,L=.82,M=.86,S=.78))[k][t]; w,H,bw=(.125,.215,.24) if k=='torso' else (.165,.255,.20)
                    for s in (1,-1):
                        with m.at((s*(bw/2+w/2+.012),0,0)): tracks(m,t,ph/4,L,H,w,wh=0)
                    fs.append(m)
                m=v
                for s in (1,-1):
                    with m.at((s*(bw/2+w/2+.012),0,0)): tracks(m,t,None,L,H,w,wh=1)
                occ=fs[0].done()[0]; it['v'],it['vi'],man['v']=pack(m,occ=occ); body=m.done()[0]
                a=[pack(f,occ=body,rays=24) for f in fs]
                for i,(x,y,z) in enumerate(a): it[f'k{i}'],it[f'ki{i}'],man[f'k{i}']=x,y,z
            else: it['v'],it['vi'],man['v']=pack(v,gy=0. if k!='head' else -.5)
            if k=='arm': man['wh']=v.wh
        it['r'],it['ri'],man['r']=packb(ROB[k](t)); man['b']=bones(k,t)
        sz=save('mk'+PT[k]+t,it,man); tot+=sz; print(k,t,sz//1024,'K',{q:man[q]['n'] for q in man if q!='b' and isinstance(man[q],dict)},flush=True)
for k in 'BCGLHF':   # 무장
    for t in 'NRELMS':
        if only and only not in ('all','weap','w'+k,t): continue
        it={}; man={}; w=r_weap(k,t); it['r'],it['ri'],man['r']=packb(w); man['mk']=getattr(w,'mk',{}); sz=save('mkw'+k+t,it,man); tot+=sz; print('weap',k,t,sz//1024,'K',man['r']['n'],flush=True)
if not only or only in('clip','all'):
    c=bake(); it={}; man={'clip':{},'B':BONES}
    for k,v in c.items(): s=float(np.abs(v).max()/32767); it[k]=np.round(v/s).astype('<i2').tobytes(); man['clip'][k]={'n':len(v),'s':s}
    print('clip',save('mkc',it,man)//1024,'K')
print('total',tot//1024,'K')
