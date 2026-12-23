# 매지션 지팡이 6종 → out/g_mg<N|R|E|L|M|S>.wasm.  위 = 머리. 쥐는 곳 = (0, CY)
from spears import *
import spears as sp
WD=lambda X,Y:np.clip(col(.36,.215,.115)*(.55+.6*fbm(*X.shape,16,4,16,6)+.45*fbm(*X.shape,5,2,30,7))[...,None],0,1)
def orb(o,x,y,r,z,c1,c2,mat): gem(o,x,y,r,r*1.02,z,c1,c2,1.,mat,.006)
RGB=1
def N_():
    o=Relief(); shaft(o,WD,y1=.80,r=.0128,bands=(.545,.565),bmat=IRN,wrapc=(.30,.18,.10)); butt(o,IRN,.045,.0165)
    horn(o,[(0,.72),(-.012,.80),(-.050,.86),(-.056,.93),(-.012,.985),(.040,.965),(.050,.915),(.022,.885)],.0165,.0075,.008,WD); horn(o,[(.004,.72),(.030,.785),(.052,.835),(.046,.870)],.0120,.0050,.006,WD); horn(o,[(-.045,.90),(-.078,.945),(-.082,.985)],.0075,.0020,.004,WD)
    crystal(o,both([(0,.965,1),(.017,.935),(.019,.905),(0,.855,1)]),.022); return o.finish()
def R_():
    o=Relief(); en=lambda X,Y:np.clip(dark(X,Y,(.09,.19,.42),31)*(1+.3*fbm(*X.shape,60,3,1,4))[...,None],0,1)
    shaft(o,en,y1=.80,bands=(.215,.235,.540,.560,.655),bmat=SV,wrapc=(.12,.15,.24)); butt(o,SV,.066,.018); SOCK(o,SV,.690,.810,.021)
    horn(o,[(0,.800),(-.050,.822),(-.082,.880),(-.076,.950),(-.030,1.005)],.0165,.0012,.010,SV,rib=5); horn(o,[(0,.800),(.050,.822),(.082,.880),(.076,.950),(.030,1.005)],.0165,.0012,.010,SV,rib=5)
    for s in (1,-1): horn(o,[(.012*s,.770),(.044*s,.768),(.062*s,.795)],.0085,.0010,.010,SV)
    t0=o.C.copy(); crystal(o,both([(0,.985,1),(.020,.930),(.024,.890),(0,.822,1)]),.026); ch=np.abs(o.C-t0).max(2)>1e-4; q=o.C[ch]; g=q.max(1); q=np.stack([q.min(1)*1.2+.12*g,g*.62,g],1); o.C[ch]=np.clip(q if RGB else q[:,::-1],0,1); gem(o,0,.752,.0120,.0150,.026,(.60,.86,1.),(.08,.30,.85),1.,SV,.0045); return o.finish()
def E_():
    o=Relief(); DK=lambda X,Y:dark(X,Y,(.17,.13,.235),31); MT=lambda X,Y:steel(X,Y,(.56,.48,.66),9)
    shaft(o,DK,y1=.80,bands=(.215,.235,.540,.560),bmat=MT,wrapc=(.16,.11,.23)); butt(o,MT,.066,.019)
    for i,(x,y,a,l,w) in enumerate([(-.014,.835,2.45,.115,.0170),(.014,.835,.69,.115,.0170),(-.014,.850,2.05,.150,.0195),(.014,.850,1.09,.150,.0195),(-.012,.815,2.85,.080,.0130),(.012,.815,.29,.080,.0130)]): cryst(o,x,y,a,l,w,.002+.001*(i%3),i)
    cryst(o,0,.840,1.5708,.235,.0390,.008,11); SOCK(o,MT,.690,.850,.0235)
    [horn(o,[(.010*s,.735),(.048*s,.775),(.060*s,.850),(.036*s,.915)],.0125,.0010,.016,MT,rib=6) for s in (1,-1)]; gem(o,0,.785,.0150,.0190,.027,(.95,.70,1.),(.45,.08,.80),1.,MT,.005); return o.finish()
def L_():
    o=Relief(); RD=lambda X,Y:np.clip(dark(X,Y,(.30,.045,.03),31)*(1+.3*fbm(*X.shape,50,3,1,4))[...,None],0,1)
    shaft(o,RD,y1=.80,bands=(.205,.225,.530,.550,.640),bmat=G2,wrapc=(.42,.12,.05)); butt(o,G2,.075,.021)
    for i in range(12):
        a=i*np.pi/6+.26; l=.110 if i%2 else .080; ca,sa=np.cos(a),np.sin(a); horn(o,[(ca*.046,.905+sa*.046),(ca*(l*.8)-sa*.008,.905+sa*(l*.8)+ca*.008),(ca*l+sa*.004,.905+sa*l-ca*.004)],.0120,.0008,.002+.001*(i%2),G2 if i%2 else G)
    for s in (1,-1): horn(o,[(.012*s,.720),(.055*s,.725),(.092*s,.765),(.100*s,.825)],.0140,.0010,.011,G2,rib=8)
    orb(o,0,.905,.0440,.016,AMB,FIRE,G2); SOCK(o,G2,.690,.850,.0225); gem(o,0,.770,.0125,.0170,.028,AMB,FIRE,1.,G2,.005); return o.finish()
def M_():
    o=Relief(); BT=lambda X,Y:np.clip(mixc(BN(X,Y),steel(X,Y,(.62,.56,.55),19),smooth(.04,.12,np.abs(X))),0,1)
    shaft(o,BK,y1=.80,bands=(.205,.225,.530,.550),bmat=ED,wrapc=(.20,.06,.06)); butt(o,ED,.050,.019); horn(o,[(0,YB+.05),(.004,YB+.02),(0,YB-.010)],.0120,.0010,.008,BT)
    for s in (1,-1):
        for P,r in (([(.010,.780),(.070,.810),(.096,.890),(.072,.985),(.022,1.050)],.0215),([(.012,.810),(.052,.850),(.060,.920),(.040,.985)],.0150),([(.012,.750),(.062,.738),(.108,.780),(.122,.850)],.0150),([(.012,.715),(.048,.690),(.084,.705)],.0110)): horn(o,[(x*s,y) for x,y in P],r,.0008,.004,BT,rib=9)
    SOCK(o,ED,.690,.840,.0240); eye(o,0,.885,.0330,.026,ang=1.5708,lid=.0110); return o.finish()
def S_():
    o=Relief(); WH=lambda X,Y:steel(X,Y,(.80,.82,.82),7,.08)
    shaft(o,WH,y1=.80,bands=(.205,.222,.239,.530,.550,.640),bmat=GD,wrapc=(.62,.55,.40)); butt(o,GD,.075,.021)
    for s in (1,-1):
        for i in range(7): feather(o,.014*s,.850-.0125*i,-s*(.42+.17*i),.200-.018*i,.0195,.001+.0011*i,i,tint=.75)
        for i in range(4): feather(o,.014*s,.835-.0140*i,-s*(.60+.20*i),.105-.012*i,.0145,.011+.001*i,i+9,tint=.15)
    crystal(o,both([(0,1.045,1),(.022,.965),(.028,.915),(.016,.860),(0,.835,1)]),.026); [horn(o,[(.008*s,.790),(.036*s,.830),(.040*s,.890),(.024*s,.930)],.0100,.0010,.019,GD) for s in (1,-1)]; SOCK(o,GD,.690,.840,.0225); gem(o,0,.775,.0140,.0180,.027,TL,TE,1.,GD,.005); return o.finish()
def pack(k,o,pre):
    f0=mesh.simp
    def sh(name,P,N,V,I,t): P,N,V,R=f0(name,P,N,V,I,t); P=P.copy(); P[:,1]-=CY; return P,N,V,R
    mesh.simp=sh; mesh.build(pre+k,cv2.resize(o.H,(TW,TH),interpolation=cv2.INTER_AREA),o.tex,o.alpha,4000); mesh.simp=f0
    im=np.dstack([cv2.imread(f'/tmp/{pre}_{k}.jpg'),(np.clip(o.alpha,0,1)*255).astype(np.uint8)]); cv2.imwrite(O+f'th/{pre}{k}_rel.png',cv2.resize(im,(512,1024),interpolation=cv2.INTER_AREA))
if __name__=='__main__':
    import sys
    for k in sys.argv[1:] or 'NRELMS': o=globals()[k+'_'](); o.look(f'/tmp/mg_{k}.jpg'); pack(k,o,'mg')
