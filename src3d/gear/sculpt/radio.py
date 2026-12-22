# 스피릿 무전기 → out/g_rad.wasm (왼손에 쥔다. +y 안테나)
from guns import *
def make():
    o=Relief(); A=DKM((.115,.125,.090)); B=M((.17,.18,.20),5); T=M((.55,.56,.58),7); g=(.45,1.,.35); K=4.
    P=lambda L:[(x*K,y*K) for x,y in L]
    pan(o,P([(-.024,-.048),(.024,-.048),(.026,.050),(.020,.058),(-.022,.058),(-.026,.050)]),.010,.060,A,.018,T,.007)
    pan(o,P([(-.017,.022),(.017,.022),(.017,.046),(-.017,.046)]),.060,.068,B,.006,T); glow(o,P([(-.013,.027),(.013,.027),(.013,.041),(-.013,.041)]),.067,g)
    for i in range(5): y=-.036+.010*i; cut(o,P([(-.016,y),(.016,y),(.016,y+.0045),(-.016,y+.0045)]),.050)
    tube(o,P([(.014,.056),(.014,.100),(.014,.142)]),[.018,.014,.010],B); tube(o,P([(.014,.136),(.014,.142),(.014,.148)]),[.020,.020,.014],T); tube(o,P([(-.012,.056),(-.012,.064)]),[.026,.026],T)
    return o.finish()
o=make(); o.look('/tmp/rad.jpg'); f0=mesh.simp
def sh(name,Pp,N,V,I,t): Pp,N,V,R=f0(name,Pp,N,V,I,t); q=Pp/4.*1.22; q[:,1]+=.026; return q.astype(np.float32),N,V,R
mesh.simp=sh; mesh.build('rad',cv2.resize(o.H,(TW,TH),interpolation=cv2.INTER_AREA),o.tex,o.alpha,700)
