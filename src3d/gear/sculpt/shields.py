# 견습기사 방패 6종: 일반 강철 · 희귀 푸른 날개 · 에픽 자수정 · 전설 황금 용 · 신화 심연의 눈 · 세트 수호천사 → out/g_sh<N|R|E|L|M|S>.wasm
from others import *
import json,os,mesh
from bundle import write_bin,bin_to_wasm
O='/home/claude/gear3d/out/'
def kite(k=1.,dy=0.): return both([(0,.45+(.835-.45)*k+dy),(.125*k,.45+(.812-.45)*k+dy),(.222*k,.45+(.735-.45)*k+dy),(.238*k,.45+(.60-.45)*k+dy),(.203*k,.45+(.37-.45)*k+dy),(.113*k,.45+(.135-.45)*k+dy),(0,.45+(-.03-.45)*k+dy,1)])
def wood(o):   # 뒷면에 쓸 나무결 (그림 아래쪽 빈자리)
    r,m,d,X,Y=o.poly(np.array([(-.31,-.075),(.31,-.075),(.31,-.200),(-.31,-.200)])); w=np.floor((X+.31)/.052); f=np.abs(np.mod((X+.31)/.052,1)-.5)*2; n=fbm(*X.shape,40,4,14,8)-.5; g=fbm(*X.shape,6,3,30,9)-.5; c=col(.34,.225,.13)*(1+n*.6+g*.7+.16*np.sin(w*7.3))[...,None]*(1-.55*smooth(.86,1,f))[...,None]; o.put(r,m,.02-.004*smooth(.86,1,f),np.clip(c,0,1))
def plate(o,face,rim,rw=.026,rh=.020,riv=None):
    """바탕 판과 둥근 테두리"""
    r,m,d,X,Y=o.poly(kite()); k=smooth(rw+.001,rw-.001,d); z=.020+rh*np.sqrt(np.clip(1-(np.clip(d/rw,0,1)*2-1)**2,0,1))*k; o.put(r,m,z,mixc(face(X,Y),rim(X,Y),k)); 
    if riv:
        P=spline(kite(.945)); L=np.r_[0,np.cumsum(np.hypot(*np.diff(np.vstack([P,P[:1]]),axis=0).T))]
        for i in range(riv): j=np.searchsorted(L,L[-1]*(i+.5)/riv)%len(P); r2,m2,d2,X2,Y2=o.poly(circ(P[j][0],P[j][1],.0085,40)); e=np.clip(1-np.hypot(X2-P[j][0],Y2-P[j][1])/.0085,0,1); o.put(r2,m2,.038+.0085*np.sqrt(np.clip(1-(1-e)**2,0,1)),rim(X2,Y2))
    return r,m,d,X,Y
def band(o,P,hole,z,h,mat):
    r,m,d,X,Y=o.poly(P,[hole]); w=d.max() if d.size else 1; o.put(r,m,z+h*np.sqrt(np.clip(1-(np.clip(d/max(w,1e-4),0,1)-1)**2,0,1)),mat(X,Y))
def rvt(o,x,y,R,z,mat):
    r,m,d,X,Y=o.poly(circ(x,y,R,60)); e=np.hypot(X-x,Y-y)/R; o.put(r,m,z+R*.8*np.sqrt(np.clip(1-e*e,0,1)),mat(X,Y))
def N_():
    o=Relief(); wood(o); fc=lambda X,Y:np.clip(steel(X,Y,(.50,.515,.53),21,.2)*(1-.18*fbm(*X.shape,34,3,1,5))[...,None],0,1); plate(o,fc,lambda X,Y:steel(X,Y,(.62,.61,.58),33),.027,.018,26)
    for k in (.80,.60,.40): band(o,kite(k),kite(k-.055),.022,.010,lambda X,Y:steel(X,Y,(.60,.60,.60),int(k*50)))
    slab(o,both([(0,.80,1),(.014,.74),(.014,.12),(0,.04,1)]),.012,.010,lambda X,Y:steel(X,Y,(.62,.62,.61),12),z=.026); rvt(o,0,.50,.062,.024,lambda X,Y:steel(X,Y,(.66,.65,.62),8)); band(o,circ(0,.50,.082),circ(0,.50,.064),.022,.012,lambda X,Y:steel(X,Y,(.52,.50,.47),9)); return o.finish()
def R_():
    o=Relief(); wood(o); en=lambda X,Y:np.clip(dark(X,Y,(.10,.21,.46),31)*(1+.35*fbm(*X.shape,60,3,1,4))[...,None],0,1); plate(o,en,SV,.024,.018,22); band(o,kite(.86),kite(.825),.021,.008,GD)
    for s in (1,-1):
        for i in range(6): feather(o,(.030+.006*i)*s,.520-.012*i,-s*(.55+.215*i),.190-.013*i,.0170,.022+.0011*i,i+3,tint=0)
        for i in range(4): feather(o,(.026+.006*i)*s,.505-.012*i,-s*(.72+.26*i),.105-.008*i,.0140,.031+.001*i,i+12,tint=0)
    slab(o,both([(0,.775,1),(.020,.62),(.034,.53),(.018,.42),(.013,.20),(0,.06,1)]),.020,.014,SV,z=.034,pw=1.5,edge=GD,ew=.004); gem(o,0,.520,.034,.042,.052,(.55,.85,1.),(.05,.30,.85),1.,GD,.007); return o.finish()
def E_():
    o=Relief(); wood(o); plate(o,lambda X,Y:dark(X,Y,(.17,.13,.22),31),lambda X,Y:steel(X,Y,(.50,.44,.58),7),.026,.020,20); PU=lambda X,Y:np.clip(steel(X,Y,(.52,.33,.74),17,.1),0,1); band(o,kite(.84),kite(.80),.021,.008,lambda X,Y:steel(X,Y,(.56,.48,.66),9))
    import random; rr=random.Random(5)
    for ring_,n,l0,w0,z0 in ((0,11,.235,.036,.022),(1,8,.150,.036,.036),(2,6,.085,.032,.050)):
        for i in range(n):
            a=2*math.pi*(i+.5*ring_)/n+rr.uniform(-.12,.12); l=l0*rr.uniform(.82,1.05)*(1.18 if math.sin(a)<-.6 and ring_==0 else .84 if math.sin(a)>.5 and ring_==0 else 1); u=np.array([math.cos(a),math.sin(a)]); v=np.array([-u[1],u[0]]); c=np.array([0,.50]); w=w0*.5; P=[c+u*l*.12-v*w*.5,c+u*l*.62-v*w,c+u*l,c+u*l*.62+v*w,c+u*l*.12+v*w*.5]; r,m,d,X,Y=o.poly(np.array(P)); s=((X-c[0])*v[0]+(Y-c[1])*v[1]); f=np.clip(d/(w*.9),0,1); q=.55+.75*(s>0)*.6+.25*fbm(*X.shape,30,2,1,i+7); o.put(r,m,z0+.030*f,np.clip(col(.50,.27,.78)*q[...,None]+col(.42,.36,.46)*(smooth(.72,1.,((X-c[0])*u[0]+(Y-c[1])*u[1])/l))[...,None],0,1),.35)
    gem(o,0,.50,.036,.044,.074,(.95,.70,1.),(.45,.08,.80),1.,lambda X,Y:steel(X,Y,(.62,.54,.70),9),.007); return o.finish()
def L_():
    o=Relief(); wood(o)
    for s in (1,-1):
        horn(o,[(.150*s,.755),(.235*s,.820),(.262*s,.925),(.215*s,1.020)],.0330,.0010,.012,G,rib=11); horn(o,[(.225*s,.560),(.285*s,.585),(.318*s,.655)],.0220,.0010,.010,G,rib=6); horn(o,[(.190*s,.330),(.245*s,.340),(.280*s,.395)],.0190,.0010,.010,G,rib=5)
    horn(o,[(0,.80),(0,.90),(0,1.0)],.0300,.0010,.016,G,rib=7)
    r,m,d,X,Y=plate(o,G,G2,.027,.024); scaly(o,r,m&(d>.029),d,X,Y,np.full_like(X,.021),np.ones_like(X),.024)
    for s in (1,-1):
        flame(o,[(.040*s,.36,1),(.120*s,.38),(.172*s,.47),(.196*s,.665,1),(.120*s,.585),(.050*s,.60),(.035*s,.48,1)],.026,3,(0,.4)); flame(o,[(.030*s,.33,1),(.095*s,.28),(.140*s,.335),(.182*s,.450,1),(.110*s,.415),(.045*s,.42,1)],.030,6,(0,.3)); horn(o,[(.030*s,.600),(.085*s,.655),(.150*s,.665),(.190*s,.725)],.0170,.0010,.036,G2,rib=8)
    slab(o,both([(0,.80,1),(.024,.68),(.046,.62),(.030,.44),(.018,.20),(0,.06,1)]),.026,.020,G2,z=.032,pw=1.5); gem(o,0,.525,.048,.062,.050,AMB,FIRE,1.,G2,.009); return o.finish()
def M_():
    o=Relief(); wood(o); TP=lambda X,Y:mixc(BN(X,Y),steel(X,Y,(.62,.56,.55),19),smooth(.26,.36,np.hypot(X,(Y-.50)*.80)))
    for s in (1,-1):
        horn(o,[(.120*s,.775),(.190*s,.860),(.175*s,.965),(.245*s,1.060)],.0300,.0010,.012,TP,rib=12); horn(o,[(.215*s,.660),(.275*s,.700),(.318*s,.800)],.0240,.0010,.010,TP,rib=7); horn(o,[(.215*s,.470),(.275*s,.465),(.320*s,.530)],.0220,.0010,.010,TP,rib=6); horn(o,[(.165*s,.270),(.225*s,.245),(.275*s,.290)],.0190,.0010,.010,TP,rib=6)
    r,m,d,X,Y=plate(o,BK,ED,.022,.018); scaly(o,r,m&(d>.024),d,X,Y,np.full_like(X,.021),np.ones_like(X),.023,base=BK)
    g=smooth(.30,.8,cracks(X,Y,52,91,.03)*smooth(.03,.045,d)); o.put(r,m&(g>.12),.0235,core(X,Y,92),g)
    abyss(o,both([(0,.36,1),(.040,.27),(.028,.16),(0,.05,1)]),.026)
    for s in (1,-1):
        for i in range(3): horn(o,[(.175*s,.52-.085*i+.13),(.150*s,.475-.085*i+.10),(.118*s,.49-.05*i+.03)],.0150-.001*i,.0012,.032,BN,rib=6)
    eye(o,0,.530,.118,.046,lid=.028); return o.finish()
def S_():
    o=Relief(); wood(o); WH=lambda X,Y:steel(X,Y,(.74,.76,.77),7,.10)
    for s in (1,-1):
        for i in range(7): feather(o,(.120+.010*i)*s,.700-.045*i,-s*(.42+.17*i),.260-.022*i,.0210,.003+.0011*i,i,tint=.7)
    slab(o,both([(0,1.02,1),(.022,.90),(.052,.82),(0,.76,1)]),.020,.014,GD,z=.012,pw=1.5); plate(o,WH,GD,.024,.020)
    for s in (1,-1):
        for i in range(8): feather(o,(.030+.004*i)*s,.555-.030*i,-s*(.42+.16*i),.215-.014*i,.0185,.022+.0010*i,i+3,tint=.35)
        for i in range(5): feather(o,(.026+.004*i)*s,.535-.028*i,-s*(.62+.22*i),.115-.008*i,.0150,.032+.001*i,i+15,tint=0)
    slab(o,both([(0,.79,1),(.022,.64),(.052,.54),(.024,.40),(.016,.20),(0,.05,1)]),.024,.016,GD,z=.036,pw=1.5); crystal(o,both([(0,.665,1),(.036,.535),(0,.300,1)]),.056); return o.finish()
def pack(k,o,s=.52,tris=2600):
    H=cv2.resize(o.H,(TW,TH),interpolation=cv2.INTER_AREA); P,N,V,I=mesh.surf(H,o.alpha); ct=P[I].mean(1); I=I[ct[:,1]>-.055]; u,inv=np.unique(I,return_inverse=True); P,N,V,R=mesh.simp('sh'+k,P[u],N[u],V[u],inv.reshape(-1,3).astype(np.uint32),tris)
    n=len(P); cv=lambda x:.075*(1-(x/.26)**2); sl=-.075*2*P[:,0]/.26**2; F=P.copy(); F[:,2]+=cv(P[:,0]); Nf=N.copy(); Nf[:,0]-=sl*N[:,2]; Bk=P.copy(); Bk[:,2]=cv(P[:,0])-.010*(P[:,2]>.002); Nb=np.stack([sl,np.zeros(n),-np.ones(n)],1)
    UV=(V+.5)/[TW,TH]; px_=(P[:,0]/.33*.29-X0)*S0/TW; py_=(Y1-(-.085-.105*np.clip((1.05-P[:,1])/1.15,0,1)))*S0/TH; UB=np.stack([px_,py_],1)
    A=np.concatenate([F,Bk]); B=np.concatenate([Nf,Nb]); B/=np.linalg.norm(B,axis=1)[:,None]; UV=np.concatenate([UV,UB]); J=np.concatenate([R,R[:,::-1]+n])
    # 왼손 쥐는 틀 좌표로: 위 = 엄지 쪽(+Y), 앞면 = 손등 쪽(-Z), 팔뚝은 방패 가운데 뒤로 지난다
    A=np.stack([-A[:,0]*s-.055,(A[:,1]-.47)*s,-A[:,2]*s-.012],1); B=np.stack([-B[:,0],B[:,1],-B[:,2]],1); q=np.abs(A).max(); m=len(A); pos=np.zeros((m,4),'<i2'); pos[:,:3]=np.round(A/q*32767); nor=np.zeros((m,4),'i1'); nor[:,:3]=np.round(B*127); uv=np.round(np.clip(UV,0,1)*65535).astype('<u2')
    ok,w=cv2.imencode('.webp',cv2.resize(o.tex,(512,1024),interpolation=cv2.INTER_AREA)[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,90]); write_bin(O+'t.bin',{'pos':pos.tobytes(),'nor':nor.tobytes(),'uv':uv.tobytes(),'idx':J.astype('<u2').tobytes(),'webp':w.tobytes(),'man':json.dumps({'n':m,'q':float(q),'ranges':[[0,int(J.size)]]}).encode()}); bin_to_wasm(O+'t.bin',O+f'g_sh{k}.wasm'); os.remove(O+'t.bin'); print('sh'+k,m,'점',len(J),'면',os.path.getsize(O+f'g_sh{k}.wasm')//1024,'K')
    a=cv2.resize(np.dstack([cv2.imread(f'/tmp/sh_{k}.jpg'),(np.clip(o.alpha,0,1)*255).astype(np.uint8)]),(512,1024),interpolation=cv2.INTER_AREA); a[900:]=0; cv2.imwrite(O+f'th/sh{k}_rel.png',a)
if __name__=='__main__':
    import sys
    for k in sys.argv[1:] or 'NRELMS': o=globals()[k+'_'](); o.look(f'/tmp/sh_{k}.jpg'); pack(k,o)
