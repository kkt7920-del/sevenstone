from gearkit import *; from export import *
import json
def torso():
    m=Mesh(); patch(m,sph(1.0,-pi,pi,-1.35,1.05,(1.0,1.0,.86),(0,0,-.05)),28,14,.05,RUB); patch(m,cylp(.90,.98,-pi,pi,-.80,-1.60,(1,.95)),24,4,.05,RUB); return m
def glove():
    m=Mesh(); L=lambda y0,y1,r0,r1,k=(1,1): patch(m,cylp(r0,r1,-pi,pi,y0,y1,k),16,4,.10,RUB); L(-.02,-1.02,1.12,.95); m.ball((0,-1.17,.0),1.,RUB,14,(.55,.20,1.0)) if 0 else None
    with m.at((0,-1.20,0),(0,0,0),(1,.27,1)):
        m.box((0,0,0),(.95,1.35,1.75),RUB,.2)
        for i in range(4): m.box((.05,-.95,-.62+.42*i),(.66,.95,.36),RUB,.12); m.box((-.30,-1.45,-.62+.42*i),(.60,.75,.34),RUB,.12,r=(0,0,-.7))
        m.box((-.25,-.35,1.02),(.55,1.15,.42),RUB,.14,r=(.45,0,0))
    return m
def boot():
    m=Mesh(); patch(m,cylp(1.12,.92,-pi,pi,.02,-1.02,(1.0,1.05)),18,6,.08,RUB)
    with m.at((0,-1.13,.62),(0,0,0),(1,.25,1)): m.prism([(0,0),(0,0),(0,0)],.1,RUB) if 0 else None; m.box((0,.10,-.35),(1.55,1.1,2.2),RUB,.3); m.box((0,-.05,1.25),(1.65,.80,1.7),RUB,.35,tx=.8,tz=.7); m.box((0,-.52,.42),(1.75,.22,3.5),FRAME,.08)
    return m
lib0=lib
def packk(m):
    import export
    export.lib=type('L',(),{'ao':staticmethod(lambda T,nt,p,n,np_,R,mx,gy,out:lib0.ao(T,nt,p,n,np_,R,1.1,gy,out))})
    try: return pack(m,gy=-99.,q=float(np.abs(m.done()[0]).max())*1.001,rays=32,sub=.9)
    finally: export.lib=lib0
it={};man={}
for k,f in (('to',torso),('gl',glove),('bo',boot)): it[k],it[k+'i'],man[k]=packk(f())
print(save('gkbase',it,man),man)
