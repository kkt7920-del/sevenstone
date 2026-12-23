# 모자·머리띠 앞에 다는 등급 문장 5종 → out/g_hc<R|E|L|M|S>.wasm (가운데 = 원점)
import sys, staffs as st
from staffs import *
CC=.60
def N_():
    o=Relief(); P=both([(0,CC+.090,1),(.044,CC+.045),(.040,CC-.030),(0,CC-.095,1)]); slab(o,P,.016,.016,IRN,z=.010,pw=1.4); slab(o,both([(0,CC+.060,1),(.026,CC+.028),(.024,CC-.020),(0,CC-.062,1)]),.008,.008,lambda X,Y:steel(X,Y,(.62,.60,.55),7),z=.024,pw=1.3); gem(o,0,CC,.0150,.0200,.036,(.85,.60,.40),(.45,.20,.10),1.,IRN,.004); return o.finish()
def R_():
    o=Relief()
    for s in (1,-1):
        for i in range(5): feather(o,.020*s,CC+.03-.016*i,-s*(.75+.20*i),.190-.022*i,.0210,.001+.0011*i,i,tint=0)
    P=both([(0,CC+.085,1),(.036,CC+.030),(.030,CC-.040),(0,CC-.090,1)]); slab(o,P,.014,.014,SV,z=.010,pw=1.4); gem(o,0,CC,.0240,.0320,.026,(.60,.86,1.),(.08,.30,.85),1.,SV,.006); return o.finish()
def E_():
    o=Relief(); MT=lambda X,Y:steel(X,Y,(.56,.48,.66),9)
    for i,(x,y,a,l,w) in enumerate([(-.014,CC,2.45,.135,.0190),(.014,CC,.69,.135,.0190),(-.010,CC,2.02,.165,.0210),(.010,CC,1.12,.165,.0210)]): cryst(o,x,y,a,l,w,.002+.001*(i%3),i)
    cryst(o,0,CC-.02,1.5708,.225,.0330,.008,11); P=both([(0,CC+.030,1),(.046,CC+.006),(.026,CC-.040),(0,CC-.075,1)]); slab(o,P,.014,.016,MT,z=.012,pw=1.4); gem(o,0,CC-.012,.0180,.0230,.030,(.95,.70,1.),(.45,.08,.80),1.,MT,.005); return o.finish()
def L_():
    o=Relief()
    for i in range(12):
        a=i*np.pi/6+.26; l=.125 if i%2 else .092; ca,sa=np.cos(a),np.sin(a); horn(o,[(ca*.046,CC+sa*.046),(ca*(l*.8)-sa*.010,CC+sa*(l*.8)+ca*.010),(ca*l+sa*.005,CC+sa*l-ca*.005)],.0140,.0010,.002+.001*(i%2),G2 if i%2 else G)
    orb(o,0,CC,.0480,.014,AMB,FIRE,G2); return o.finish()
def M_():
    o=Relief(); BT=lambda X,Y:np.clip(mixc(BN(X,Y),steel(X,Y,(.62,.56,.55),19),smooth(.04,.12,np.abs(X))),0,1)
    for s in (1,-1):
        for P,r in (([(.020,CC+.02),(.085,CC+.030),(.125,CC+.085),(.110,CC+.160)],.0190),([(.018,CC-.02),(.070,CC-.030),(.110,CC-.010),(.135,CC+.030)],.0140),([(.010,CC-.03),(.040,CC-.070),(.046,CC-.110)],.0120)): horn(o,[(x*s,y) for x,y in P],r,.0008,.004,BT,rib=8)
    eye(o,0,CC,.0420,.024,ang=1.5708,lid=.0130); return o.finish()
def S_():
    o=Relief()
    for s in (1,-1):
        for i in range(6): feather(o,.018*s,CC+.035-.0145*i,-s*(.62+.19*i),.215-.022*i,.0200,.001+.0011*i,i,tint=.7)
    crystal(o,both([(0,CC+.105,1),(.026,CC+.035),(.028,CC-.010),(0,CC-.085,1)]),.022); return o.finish()
if __name__=='__main__':
    st.CY=CC
    for k in sys.argv[1:] or 'NRELMS': o=globals()[k+'_'](); o.look(f'/tmp/hc_{k}.jpg'); pack(k,o,'hc')
