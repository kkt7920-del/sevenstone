# 갑옷·투구에 붙는 장식 (전설 황금 용 · 신화 심연의 눈 · 세트 수호천사): 부조로 새긴 조각을 뼈에 고정한다
from others import *
import json,struct,os,subprocess,mesh
from bundle import write_bin,bin_to_wasm
O='/home/claude/gear3d/out/'
DO=(-.180,.862); FO=(.050,.705); CH=(0,.488); HS=(-.295,.130); BR=(.165,.230); GA=(-.160,-.055); SH=(.160,-.055)   # 어깨 돔·어깨 날개·가슴·투구 옆·이마·팔등·정강이의 자리
def dome(o,c,rx,ry,hgt,mat,sc=None,rim=G2,rw=.011):
    P=circ(*c,rx,160,ry); r,m,d,X,Y=o.poly(P); e=np.hypot((X-c[0])/rx,(Y-c[1])/ry); z=np.sqrt(np.clip(1-e*e,0,1))*hgt; c0=mat(X,Y); 
    if sc: s,iv=scales(X-c[0],Y-c[1],sc,up=-1); z=z+.0032*s; c0=np.clip(c0*(1-.40*(1-s))[...,None]*(.9+.2*iv)[...,None],0,1)
    k=smooth(rw+.0012,rw,d); z=z+.006*np.sin(np.pi*np.clip(d/rw,0,1))*(d<rw); o.put(r,m,z+.0004,mixc(c0,rim(X,Y),k)); return r,m,d,X,Y,z
def lames(o,c,rx,ry,mat,rim,n=3,step=.034,hgt=.030):
    """어깨 아래로 겹쳐 내려오는 쇠비늘 띠"""
    for i in range(n,0,-1):
        k=1-.07*i; y=c[1]-step*i; P=[(c[0]-rx*k,y+.02,1),(c[0]-rx*k*1.02,y-ry*.42),(c[0]-rx*.5*k,y-ry*.86),(c[0],y-ry*1.0,0),(c[0]+rx*.5*k,y-ry*.86),(c[0]+rx*k*1.02,y-ry*.42),(c[0]+rx*k,y+.02,1)]; r,m,d,X,Y=o.poly(P); u=np.clip((X-c[0])/(rx*k),-1,1); z=np.sqrt(np.clip(1-u*u*.85,0,1))*hgt*(1-.14*i)+.0040*np.sin(np.pi*np.clip(d/.009,0,1))*(d<.009); o.put(r,m,z,mixc(mat(X,Y),rim(X,Y),smooth(.0085,.0070,d)))
def L_():
    o=Relief(); x,y=DO; lames(o,DO,.108,.075,lambda X,Y:np.clip(ST(X,Y)*.80,0,1),G2); dome(o,(x,y+.030),.128,.108,.062,G,.0165)
    for s in (1,-1): horn(o,[(x+.045*s,y+.070),(x+.085*s,y+.120),(x+.082*s,y+.175)],.0190,.0010,.030,G,rib=8); horn(o,[(x+.030*s,y+.032),(x+.052*s,y+.052),(x+.085*s,y+.050)],.0095,.0010,.056,G2)
    horn(o,[(x,y+.075),(x,y+.135),(x+.002,y+.205)],.0230,.0010,.040,G,rib=9); gem(o,x,y+.030,.0260,.0300,.056,AMB,FIRE,1.,G2,.0065)
    x,y=FO; flame(o,[(x-.01,y,1),(x+.10,y-.02),(x+.165,y+.04),(x+.175,y+.10),(x+.262,y+.190,1),(x+.15,y+.165),(x+.08,y+.11),(x,y+.06,1)],.004,1,(x,y)); flame(o,[(x-.01,y+.02,1),(x+.07,y+.04),(x+.115,y+.11),(x+.105,y+.18),(x+.165,y+.300,1),(x+.055,y+.225),(x+.02,y+.15),(x-.02,y+.08,1)],.006,2,(x,y)); flame(o,[(x-.02,y+.04,1),(x+.025,y+.10),(x+.045,y+.18),(x+.022,y+.25),(x+.050,y+.385,1),(x-.020,y+.285),(x-.030,y+.17),(x-.030,y+.08,1)],.008,3,(x,y))
    horn(o,[(x,y+.02),(x+.10,y-.002),(x+.195,y+.030),(x+.250,y+.105)],.0230,.0010,.012,G,rib=11)
    x,y=CH
    for s in (1,-1):
        flame(o,[(x+.03*s,y+.02,1),(x+.10*s,y+.015),(x+.150*s,y+.055),(x+.215*s,y+.130,1),(x+.13*s,y+.105),(x+.05*s,y+.085,1)],.004,4,(0,y)); horn(o,[(x+.02*s,y+.010),(x+.085*s,y-.020),(x+.160*s,y+.000),(x+.205*s,y+.070)],.0200,.0010,.014,G,rib=10); horn(o,[(x+.02*s,y-.030),(x+.070*s,y-.070),(x+.125*s,y-.070),(x+.155*s,y-.030)],.0140,.0010,.012,G,rib=7)
    r,m,d,X,Y,h=puff(o,[(0,y+.095,1),(.040,y+.070),(.058,y+.020),(.045,y-.040),(.018,y-.092),(0,y-.130,1),(-.018,y-.092),(-.045,y-.040),(-.058,y+.020),(-.040,y+.070)],.036,.034,G,z=.004); scaly(o,r,m,d,X,Y,h,np.clip(d/.01,0,1)); gem(o,0,y+.010,.0285,.0350,.036,AMB,FIRE,1.,G2,.0065)
    x,y=HS; flame(o,[(x,y+.02,1),(x+.07,y+.03),(x+.10,y+.09),(x+.17,y+.150,1),(x+.075,y+.135),(x+.01,y+.09,1)],.003,5,(x,y)); horn(o,[(x+.005,y+.03),(x+.080,y+.020),(x+.150,y+.050),(x+.190,y+.110),(x+.180,y+.180)],.0260,.0010,.012,G,rib=11); horn(o,[(x+.005,y+.005),(x+.060,y-.012),(x+.110,y-.002)],.0150,.0010,.010,G,rib=6)
    x,y=BR; slab(o,[(x,y+.115,1),(x+.022,y+.030),(x+.055,y+.010,1),(x+.030,y-.030),(x,y-.075,1),(x-.030,y-.030),(x-.055,y+.010,1),(x-.022,y+.030)],.020,.016,G2,z=.004,pw=1.6); gem(o,x,y-.004,.0170,.0220,.020,AMB,FIRE,1.,G2,.005)
    for (x,y),k in ((GA,0),(SH,1)):
        for s in (1,-1): horn(o,[(x+.04*s,y+.05),(x+.090*s,y+.070),(x+.118*s,y+.120)],.0170,.0010,.010,G,rib=6); horn(o,[(x+.04*s,y+.00),(x+.082*s,y+.012),(x+.105*s,y+.052)],.0130,.0010,.010,G,rib=5)
        r,m,d,X,Y,h=puff(o,[(x,y+.140,1),(x+.042,y+.085),(x+.058,y+.020),(x+.044,y-.060),(x,y-.140,1),(x-.044,y-.060),(x-.058,y+.020),(x-.042,y+.085)],.034,.036,G,z=.003); scaly(o,r,m,d,X,Y,h,np.clip(d/.01,0,1)); gem(o,x,y+.052,.0170,.0210,.032,AMB,FIRE,1.,G2,.005); horn(o,[(x,y+.012),(x,y-.045),(x,y-.105)],.0120,.0020,.028,G2,rib=6)
    return o.finish()
def M_():
    o=Relief(); x,y=DO; TP=lambda X,Y:mixc(BN(X,Y),steel(X,Y,(.62,.56,.55),19),smooth(.105,.200,np.hypot(X-x,Y-y-.03)))
    lames(o,DO,.108,.075,BK,ED); 
    for i,(a,l) in enumerate(((-1.05,.175),(-.52,.205),(0,.225),(.52,.205),(1.05,.175))): c,s=math.sin(a),math.cos(a); horn(o,[(x+.06*c,y+.03+.06*s),(x+(.5*l+.02)*c+.012*s*np.sign(a),y+.03+(.5*l+.02)*s),(x+l*c,y+.03+l*s)],.0250,.0010,.022,TP,rib=9)
    r,m,d,X,Y,z=dome(o,(x,y+.030),.128,.108,.060,BK,.0185,ED); g=smooth(.35,.8,cracks(X,Y,46,91,.026)*smooth(.012,.018,d)); o.put(r,m&(g>.15),z-.002*g+.0008,core(X,Y,92),g,force=False); eye(o,x,y+.028,.0480,.060,lid=.015)
    x,y=FO; T2=lambda X,Y:mixc(BN(X,Y),steel(X,Y,(.62,.56,.55),19),smooth(.13,.30,np.hypot(X-x,Y-y)))
    dblade(o,[(x-.02,y+.02,1),(x+.09,y+.02),(x+.150,y+.005),(x+.225,y+.050,1),(x+.165,y+.085),(x+.215,y+.170,1),(x+.125,y+.150),(x+.125,y+.265,1),(x+.050,y+.180),(x-.02,y+.12,1)],41); abyss(o,[(x+.01,y+.050,1),(x+.085,y+.055),(x+.160,y+.062,1),(x+.115,y+.090),(x+.135,y+.150,1),(x+.080,y+.120),(x+.015,y+.095,1)],.0165)
    horn(o,[(x-.01,y+.06),(x+.012,y+.16),(x-.012,y+.27),(x+.045,y+.395)],.0260,.0010,.012,T2,rib=13); horn(o,[(x+.02,y+.02),(x+.120,y-.022),(x+.205,y+.002),(x+.275,y+.090)],.0230,.0010,.014,T2,rib=11)
    x,y=CH; T3=lambda X,Y:mixc(BN(X,Y),steel(X,Y,(.62,.56,.55),19),smooth(.10,.21,np.abs(X)))
    abyss(o,circ(0,y-.005,.066,100,.090),.020)
    for s in (1,-1):
        for i in range(4): yy=y+.062-.042*i; horn(o,[(x+.165*s*(1-.10*i),yy+.050-.004*i),(x+.125*s*(1-.08*i),yy-.006),(x+.060*s,yy-.012),(x+.012*s,yy+.012)],.0165-.0012*i,.0012,.030-.002*i,BN,rib=8)
        horn(o,[(x+.10*s,y+.075),(x+.155*s,y+.078),(x+.215*s,y+.125)],.0200,.0010,.016,T3,rib=8)
    horn(o,[(0,y+.135),(0,y+.050),(0,y-.040),(0,y-.140)],.0130,.0040,.034,BN,rib=13); eye(o,0,y+.085,.0270,.055,lid=.010)
    x,y=HS; horn(o,[(x+.005,y+.035),(x+.085,y+.015),(x+.165,y+.040),(x+.205,y+.115),(x+.160,y+.190)],.0330,.0010,.012,lambda X,Y:mixc(BN(X,Y),steel(X,Y,(.62,.56,.55),19),smooth(y+.06,y+.17,Y)),rib=14); horn(o,[(x+.005,y+.005),(x+.070,y-.022),(x+.130,y-.012)],.0170,.0010,.010,BN,rib=7)
    x,y=BR; 
    for s in (1,-1): horn(o,[(x+.012*s,y+.020),(x+.050*s,y+.045),(x+.060*s,y+.105)],.0140,.0010,.012,BN,rib=6)
    horn(o,[(x,y+.03),(x,y+.115)],.0150,.0010,.012,BN,rib=6); eye(o,x,y-.005,.0340,.026,lid=.012)
    for (x,y),k in ((GA,0),(SH,1)):
        for s in (1,-1): horn(o,[(x+.04*s,y+.06),(x+.100*s,y+.066),(x+.130*s,y+.130)],.0185,.0010,.010,BN,rib=7); horn(o,[(x+.04*s,y-.01),(x+.088*s,y-.006),(x+.116*s,y+.046)],.0145,.0010,.010,BN,rib=6)
        dblade(o,[(x,y+.145,1),(x+.040,y+.080),(x+.062,y+.020,1),(x+.046,y-.050),(x,y-.145,1),(x-.046,y-.050),(x-.062,y+.020,1),(x-.040,y+.080)],43+k,z=.014); abyss(o,[(x,y+.085,1),(x+.022,y+.030),(x+.020,y-.020),(x,y-.090,1),(x-.020,y-.020),(x-.022,y+.030)],.032)
    return o.finish()
def S_():
    o=Relief(); x,y=DO; WH=lambda X,Y:steel(X,Y,(.74,.76,.77),7,.10); lames(o,DO,.108,.075,WH,GD)
    dome(o,(x,y+.030),.128,.108,.060,WH,None,GD)
    for s in (1,-1):
        for i in range(4): feather(o,x+.020*s,y+.050-.010*i,-s*(.55+.36*i),.112-.010*i,.0135,.052-.002*i,i+3,tint=.45)
    slab(o,[(x,y+.150,1),(x+.018,y+.075),(x+.044,y+.030,1),(x+.018,y-.015),(x,y-.070,1),(x-.018,y-.015),(x-.044,y+.030,1),(x-.018,y+.075)],.014,.010,GD,z=.056,pw=1.6); gem(o,x,y+.030,.0205,.0270,.066,TL,TE,1.,GD,.005)
    x,y=FO
    for i in range(8): feather(o,x+.004*i,y+.075-.008*i,-(.02+.205*i),.330-.022*i,.0205,.0005+.0012*i,i)
    for i in range(6): feather(o,x+.004*i,y+.068-.008*i,-(.12+.25*i),.210-.014*i,.0170,.0100+.001*i,i+9,tint=.15)
    for i in range(5): feather(o,x+.004*i,y+.060-.008*i,-(.22+.29*i),.120-.006*i,.0140,.0170+.001*i,i+17,tint=0)
    horn(o,[(x-.02,y+.090),(x+.020,y+.075),(x+.060,y+.030),(x+.085,y-.020)],.0170,.0020,.0190,GD,rib=9,pw=1.)
    x,y=CH
    for s in (1,-1):
        for i in range(6): feather(o,(.020+.006*i)*s,y+.020-.006*i,-s*(.72+.20*i),.215-.016*i,.0155,.002+.0012*i,i)
        for i in range(4): feather(o,(.018+.006*i)*s,y+.016-.006*i,-s*(.85+.26*i),.125-.010*i,.0130,.010+.001*i,i+9,tint=.1)
    slab(o,both([(0,y+.120,1),(.016,y+.050),(.062,y+.018,1),(.016,y-.016),(0,y-.135,1)]),.018,.011,GD,z=.018,pw=1.6); gem(o,0,y+.016,.0250,.0320,.030,TL,TE,1.,GD,.006)
    x,y=HS
    for i in range(6): feather(o,x+.004*i,y+.040-.006*i,-(.30+.21*i),.215-.018*i,.0170,.0005+.0012*i,i)
    for i in range(4): feather(o,x+.004*i,y+.036-.006*i,-(.45+.27*i),.125-.010*i,.0140,.0090+.001*i,i+9,tint=.1)
    gem(o,x+.006,y+.024,.0150,.0180,.016,TL,TE,1.,GD,.005)
    x,y=BR; r,m,d,X,Y=o.poly(circ(x,y,.118,200),[circ(x,y,.104,200)]); o.put(r,m,.0070*np.sqrt(np.clip(1-(1-np.clip(d/.007,0,1))**2,0,1)),np.clip(GD(X,Y)*1.15,0,1)); slab(o,[(x,y+.078,1),(x+.012,y+.022),(x+.036,y,1),(x+.012,y-.020),(x,y-.050,1),(x-.012,y-.020),(x-.036,y,1),(x-.012,y+.022)],.014,.009,GD,z=.004,pw=1.6); gem(o,x,y+.002,.0120,.0165,.014,TL,TE,1.,GD,.0035)
    for (x,y),k in ((GA,0),(SH,1)):
        for s in (1,-1):
            for i in range(4): feather(o,x+.018*s,y+.040-.018*i,-s*(.42+.28*i),.112-.010*i,.0130,.004+.001*i,i+5,tint=.5)
        slab(o,[(x,y+.145,1),(x+.034,y+.070),(x+.050,y+.015,1),(x+.034,y-.055),(x,y-.145,1),(x-.034,y-.055),(x-.050,y+.015,1),(x-.034,y+.070)],.022,.018,WH,z=.012,edge=GD,ew=.0065,pw=1.4); crystal(o,[(x,y+.070,1),(x+.019,y+.020),(x,y-.075,1),(x-.019,y+.020)],.034)
    return o.finish()
# 자리: (잘라 낼 네모 또는 조건, 그림 속 원점, 몸 속 자리, u, v, 크기, 두께 배율, 뼈, 묶음, 좌우)
def nz(v): v=np.array(v,float); return v/np.linalg.norm(v)
def frame(n,up): n=nz(n); u=nz(np.cross(up,n)); return u,np.cross(n,u),n
def pieces(k):
    fl=math.radians(24); hl=math.radians(30)
    L=[('dome',lambda x,y:(x<.005)&(y>.66),DO,(.126,.090,-.012),*frame((.80,.60,.04),(0,1,0)),.64,1.15,{'Collar':.45,'Shoulder':.55},0,1),
       ('flare',lambda x,y:(x>=.005)&(y>.655),FO,(.108,.112,-.018),np.array([math.cos(fl),0,-math.sin(fl)]),np.array([0,1.,0]),np.array([math.sin(fl),0,math.cos(fl)]),.62,1.2,{'Collar':.6,'Shoulder':.4},0,1),
       ('chest',lambda x,y:(y>.352)&(y<.655),CH,(-.002,.045,.103),*frame((0,.05,1),(0,1,0)),.58,1.1,{'Spine3':1},0,0),
       ('back',lambda x,y:(y>.352)&(y<.655),CH,(-.002,.055,-.084),*frame((0,.12,-1),(0,1,0)),.60,.9,{'Spine3':1},0,0),
       ('hip',lambda x,y:(x>=0)&(y<.095),SH,(.112,-.160,.012),*frame((1,.10,.30),(0,1,0)),.46,1.1,{'Hip':1},0,1),
       ('gaunt',lambda x,y:(x<0)&(y<.095),GA,(.196,-.066,-.004),*frame((.90,.40,.10),(-.38,.89,-.2)),.46,1.2,{'Elbow':1},1,1),
       ('shin',lambda x,y:(x>=0)&(y<.095),SH,(.072,-.322,.040),*frame((.18,.10,1),(0,1,0)),.50,1.2,{'Knee':1},2,1)]
    L.append(('hside',lambda x,y:(x<0)&(y>=.095)&(y<.352),HS,(.088,.262,-.012),np.array([math.cos(hl),0,-math.sin(hl)]),np.array([0,1.,0]),np.array([math.sin(hl),0,math.cos(hl)]),.86 if k!='S' else .92,1.1,{'Head':1},3,1))
    L.append(('brow',lambda x,y:(x>=0)&(y>=.095)&(y<.352),BR,(-.002,.330,.132),*frame((0,.55,1),(0,1,0)),.62,1.2,{'Head':1},3,0))
    if k=='S': L.append(('halo',lambda x,y:(x>=0)&(y>=.095)&(y<.352),BR,(-.002,.462,-.020),*frame((0,1,.12),(0,0,-1)),.80,1.3,{'Head':1},3,0))
    return L
TRI={'dome':1000,'flare':800,'chest':900,'back':800,'hip':320,'gaunt':450,'shin':450,'hside':500,'brow':260,'halo':260}
def build(k):
    o=globals()[k+'_'](); o.look(f'/tmp/ar_{k}.jpg'); H=cv2.resize(o.H,(TW,TH),interpolation=cv2.INTER_AREA); P,N,V,I=mesh.surf(H,o.alpha); bn=json.load(open(O+'bind_war.json'))['o']; Z=[[],[],[],[]]; AP=[];AN=[];AV=[];AJ=[];AW=[]; n0=0; ct=P[I].mean(1)
    nc,lab,st,cen=cv2.connectedComponentsWithStats((o.alpha>.5).astype(np.uint8)); cl=np.array([np.bincount(lab[lab.shape[0]*0+np.clip(V[t][:,1].astype(int),0,TH-1),np.clip(V[t][:,0].astype(int),0,TW-1)]).argmax() for t in I]) if False else None; vx=np.clip(np.round(V[I].mean(1)).astype(int),0,[TW-1,TH-1]); cl=lab[vx[:,1],vx[:,0]]; big=st[:,4]>400; ct=np.stack([cen[cl][:,0]/S0+X0,Y1-cen[cl][:,1]/S0],1); I=I[big[cl]&(cl>0)]; ct=ct[big[cl]&(cl>0)]; print('조각',int(big[1:].sum()))
    for nm,sel,og,pos,u,v,n,sc,dz,bones,zone,both_ in pieces(k):
        ok_=sel(ct[:,0],ct[:,1])
        if nm in('brow','halo') and k=='S': q_=P[I].mean(1); rr=np.hypot(q_[:,0]-BR[0],q_[:,1]-BR[1]); ok_&=(rr<.095) if nm=='brow' else (rr>=.095)
        t=I[ok_]; g,inv=np.unique(t,return_inverse=True); p,nn,vv,ix=mesh.simp('or'+k+nm,P[g],N[g],V[g],inv.reshape(-1,3).astype(np.uint32),TRI[nm]); back=1. if nm in('flare','hside','halo') else .12
        q=(p-np.array([og[0],og[1],0]))*sc; q[:,2]*=dz; M=np.stack([u,v,n]); nq=nn*np.array([1,1,1/dz]); nq/=np.linalg.norm(nq,axis=1)[:,None]; A=np.concatenate([q,q*np.array([1,1,-back])]); B=np.concatenate([nq,nq*np.array([1,1,-1])]); A=A@M+np.array(pos); B=B@M; T=np.concatenate([ix,ix[:,::-1]+len(p)])
        for sd in ((1,-1) if both_ else (0,)):
            a,b=A.copy(),B.copy()
            if sd==-1 and nm=='flare': a=(a-np.array(pos))*.72+np.array(pos)   # 오른쪽 어깨에는 칼을 메므로 조금 작게
            if sd==-1: a[:,0]=-.004-a[:,0]; b[:,0]*=-1
            AP.append(a);AN.append(b);AV.append(np.concatenate([vv,vv]));j=np.zeros((len(a),4),'u1');w=np.zeros((len(a),4),'u1')
            for i,(bb,ww) in enumerate(bones.items()): j[:,i]=bn.index(('' if sd==0 or bb=='Head' else 'L_' if sd==1 else 'R_')+bb); w[:,i]=round(ww*255)
            w[:,0]+=(255-w.sum(1)).astype('u1'); AJ.append(j);AW.append(w); Z[zone].append((T if sd!=-1 else T[:,::-1])+n0); n0+=len(a)
    P2=np.concatenate(AP); kq=np.abs(P2).max(); n=len(P2); pos=np.zeros((n,4),'<i2'); pos[:,:3]=np.round(P2/kq*32767); nor=np.zeros((n,4),'i1'); nor[:,:3]=np.round(np.concatenate(AN)*127); uv=np.round((np.concatenate(AV)+.5)/[TW,TH]*65535).astype('<u2'); rg=[];s=0;ix=[]
    for z in Z: a=np.concatenate(z).ravel(); rg.append([s,int(a.size)]); s+=a.size; ix.append(a)
    ok,w=cv2.imencode('.webp',cv2.resize(o.tex,(512,1024),interpolation=cv2.INTER_AREA)[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,90]); it={'pos':pos.tobytes(),'nor':nor.tobytes(),'uv':uv.tobytes(),'idx':np.concatenate(ix).astype('<u2').tobytes(),'J':np.concatenate(AJ).tobytes(),'W':np.concatenate(AW).tobytes(),'webp':w.tobytes(),'man':json.dumps({'n':n,'q':float(kq),'ranges':rg}).encode()}; write_bin(O+'t.bin',it); bin_to_wasm(O+'t.bin',O+f'g_or{k}.wasm'); os.remove(O+'t.bin'); print('or'+k,n,'점',s//3,'면',os.path.getsize(O+f'g_or{k}.wasm')//1024,'K')
if __name__=='__main__':
    import sys
    for k in sys.argv[1:]: build(k)
