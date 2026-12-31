# 사람 손 뼈대(generic-hand, MIT)로 여성의 주먹을 쥐게 하고 팔을 잇는다 → mesh.json
import json,struct,numpy as np,trimesh,sys
from scipy.spatial.transform import Rotation as Ro
b=open('hand.glb','rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=b[28+n:]
def acc(i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]; t={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']]; s=v.get('byteStride',0); d=np.dtype(t).itemsize*c
    if s and s!=d: return np.stack([np.frombuffer(B,t,c,o+k*s) for k in range(a['count'])])
    return np.frombuffer(B,t,a['count']*c,o).reshape(-1,c)
p=j['meshes'][0]['primitives'][0]; P=acc(p['attributes']['POSITION']).astype(float); Jn=acc(p['attributes']['JOINTS_0']).astype(int); W=acc(p['attributes']['WEIGHTS_0']).astype(float); W/=W.sum(1,keepdims=True); F=acc(p['indices']).reshape(-1,3).astype(int)
nd=j['nodes']; O=np.array([nd[i]['translation'] for i in range(25)]); R=[Ro.from_quat(nd[i]['rotation']) for i in range(25)]
par=[-1,0,1,2,3,0,5,6,7,8,0,10,11,12,13,0,15,16,17,18,0,20,21,22,23]
for a in (6,7,8,11,12,13,16,17,18,21,22,23,2,3):   # 쥔 손가락이 서로 닿도록 살집을 준다
    k=.12 if a>4 else .04; wt=(W*(Jn==a)).sum(1)[:,None]; x=O[a+1]-O[a]; u=np.clip(((P-O[a])@x)/(x@x),0,1)[:,None]; P=P+wt*k*(P-(O[a]+u*x))
G={}
def bend(i,x=0,y=0,z=0): G[i]=R[i]*Ro.from_euler('yzx',[y,z,x],degrees=True)*R[i].inv()
A=json.loads(sys.argv[1]) if len(sys.argv)>1 else {}
mcp,pip,dip=A.get('f',[-84,-107,-80])
for k,(m,dm,sp) in enumerate(zip((6,11,16,21),(2,0,-1,-3),A.get('sp',[5,1,-5,-11]))): bend(m,mcp+dm,0,sp*.5); bend(m+1,pip-(0,0,1,5)[k]); bend(m+2,dip-(0,0,2,8)[k])
th=A.get('t',[[-18,30,20],[-28,0,14],[-50,0,0]]); bend(1,*th[0]); bend(2,*th[1]); bend(3,*th[2])
def fk():
    M=[None]*25
    for i in range(25):
        T=np.eye(4); r=G[i].as_matrix() if i in G else np.eye(3); T[:3,:3]=r; T[:3,3]=O[i]-r@O[i]; M[i]=T if par[i]<0 else M[par[i]]@T
    return np.array(M)
M=fk(); at=lambda M,i:M[i][:3,:3]@O[i]+M[i][:3,3]
# 엄지: 검지·중지 가운데 마디를 바깥에서 감싸도록 맞춘다
from scipy.optimize import minimize
mid=lambda a,b_,w=.5:at(M,a)*(1-w)+at(M,b_)*w
i1,i2=mid(7,8,.45),mid(12,13,.55); up=nrm=None
nout=np.cross(at(M,8)-at(M,7),at(M,12)-at(M,7)); nout/=np.linalg.norm(nout); nout*=np.sign(nout@(at(M,7)-O[6])) if abs(nout[0])<.3 else -np.sign(nout[0]); print('바깥',nout,'검지',at(M,7),at(M,8),at(M,9))
off=A.get('off',.0165); TT=[(3,i1+nout*off+np.array(A.get('o1',[0,0,-.004]))),(4,i2+nout*off)]
x0=np.array(th,float).ravel()
def setT(x):
    for q,i in enumerate((1,2,3)): bend(i,*x[q*3:q*3+3])
def cost(x):
    setT(x); m=fk(); return sum(((at(m,i)-t)**2).sum() for i,t in TT)*1e5+((x[[1,2]]/60)**2).sum()*.5+((x[[4,5]]/16)**2).sum()*.5+((x[[7,8]]/8)**2).sum()*.5+np.clip(-x[6]-75,0,99)**2*.01+np.clip(x[[3,6]]+8,0,99).sum()*.05
rs=minimize(cost,x0,method='Powell',options=dict(maxiter=60,maxfev=9000)); setT(rs.x); M=fk(); print('엄지',np.round(rs.x),round(rs.fun,2),[round(np.linalg.norm(at(M,i)-t)*1000,1) for i,t in TT])
# 이중 사원수 섞기 (굽힌 마디가 꺼지지 않게)
q=Ro.from_matrix(M[:,:3,:3]).as_quat(); 
for i in range(1,25):
    if q[i]@q[par[i]]<0: q[i]=-q[i]
t=M[:,:3,3]; qm=lambda a,b_: np.concatenate([a[...,3:]*b_[...,:3]+b_[...,3:]*a[...,:3]+np.cross(a[...,:3],b_[...,:3]),a[...,3:]*b_[...,3:]-(a[...,:3]*b_[...,:3]).sum(-1,keepdims=True)],-1)
d=.5*qm(np.concatenate([t,np.zeros((25,1))],1),q)
Q=(q[Jn]*W[...,None]).sum(1); D=(d[Jn]*W[...,None]).sum(1); l=np.linalg.norm(Q,axis=1,keepdims=True); Q/=l; D/=l; cj=Q*np.array([-1,-1,-1,1]); tr=2*qm(D,cj)[:,:3]; V=Ro.from_quat(Q).apply(P)+tr
# 겹친 점 합치고 매끈하게 나눈다
ms=trimesh.Trimesh(P,F,process=False); u,inv=np.unique(np.round(P,6),axis=0,return_inverse=True); inv=inv.ravel(); V2=np.zeros((len(u),3)); c=np.bincount(inv); [np.add.at(V2[:,k],inv,V[:,k]) for k in range(3)]; V2/=c[:,None]; F2=inv[F]; F2=F2[(F2[:,0]!=F2[:,1])&(F2[:,1]!=F2[:,2])&(F2[:,0]!=F2[:,2])]
ms=trimesh.Trimesh(V2,F2,process=False)
ms=ms.subdivide_loop(3); V=ms.vertices.copy(); F=ms.faces.copy(); print(len(V),ms.bounds)
from scipy.spatial import cKDTree
nz=lambda v:v/np.linalg.norm(v,axis=1,keepdims=True)
N0=trimesh.Trimesh(V,F,process=False).vertex_normals; add=np.zeros(len(V))
for a,g in zip((5,10,15,20),(1,1.1,.95,.8)):
    p0,p1=at(M,a),at(M,a+1); x=p1-p0; u=np.clip(((V-p0)@x)/(x@x),0,1); q=V-(p0+u[:,None]*x); lat=np.abs(q[:,2]); dor=np.clip((N0[:,0]-.15)/.5,0,1)
    add+=.00055*g*np.exp(-(lat/.0034)**2)*dor*np.clip(u*2.2-.25,0,1)*np.clip((q[:,0])/.004,0,1)
    k=V-(p1+np.array([.007,-.006,0])); add+=.0036*g*np.exp(-(k[:,2]/.0062)**2-(k[:,0]**2+k[:,1]**2)/.0085**2)*np.clip(N0[:,0]*.7-N0[:,1]*.7+.2,0,1)
V=V+N0*add[:,None]
# 팔: 손목 단면에서 이어지는 가늘고 긴 여성의 아래팔
top=V[:,1].max(); cut=top-.012; rim=V[np.abs(V[:,1]-cut)<.0015]; c0=rim.mean(0); an=np.arctan2(rim[:,2]-c0[2],rim[:,0]-c0[0]); r0=np.hypot(rim[:,2]-c0[2],rim[:,0]-c0[0]); K=96; ph=np.arange(K)*2*np.pi/K
o=np.argsort(an); R0=np.interp(ph,np.r_[an[o]-2*np.pi,an[o],an[o]+2*np.pi][:],np.r_[r0[o],r0[o],r0[o]],period=None) if 0 else np.interp((ph+np.pi)%(2*np.pi)-np.pi,an[o],r0[o],period=2*np.pi)
R0=np.convolve(np.r_[R0[-6:],R0,R0[:6]],np.ones(7)/7,'same')[6:-6]; YS=np.linspace(0,.235,150); AV=[]
el=np.sqrt(1/((np.cos(ph)/.0255)**2+(np.sin(ph)/.0295)**2)); sm=lambda x,a,b_:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b_-a),0,1))
for y in YS:
    k=sm(y,0,.10); g=1+.30*sm(y,.02,.13)-.10*sm(y,.15,.235); r=(R0*(1-k)+el*.92*k)*(1-.05*sm(y,0,.03)*(1-sm(y,.03,.08)))*g
    r=r*(1+.035*np.cos(2*(ph-.6))*sm(y,.03,.12)); fl=sm(y,.060,.078)*(1-sm(y,.135,.146)); r=r*(1+.020*fl*(np.abs(np.cos(5*ph+y*9))-.45)); AV.append(np.stack([c0[0]+r*np.cos(ph)-.02*0,np.full(K,cut+y),c0[2]+r*np.sin(ph)],1))
AV=np.concatenate(AV); n=len(YS); I=np.arange((n-1)*K).reshape(n-1,K); J_=np.roll(I,-1,1); AF=np.concatenate([np.stack([I,I+K,J_],-1).reshape(-1,3),np.stack([J_,I+K,J_+K],-1).reshape(-1,3)])
keep=(V[F][:,:,1].min(1)<cut+.004); F=F[keep]
# 가는 금테 두 줄 + 손목의 넓은 강철 띠
def band(y,h,o,sh=2.2):
    i=int(np.argmin(abs(YS-y))); base=AV[i*K:(i+1)*K]; c=base.mean(0); q=np.linspace(-1,1,13); L=[]
    for t in q: e=(1-abs(t)**sh)**(1/sh); d=base-c; l=np.linalg.norm(d,axis=1,keepdims=True); L.append(c+d/l*(l-.0006+o*e)+np.array([0,t*h,0]))
    m=len(q); I=np.arange((m-1)*K).reshape(m-1,K); J=np.roll(I,-1,1); return np.concatenate(L),np.concatenate([np.stack([I,I+K,J],-1).reshape(-1,3),np.stack([J,I+K,J+K],-1).reshape(-1,3)])
PT=[(V,F,0),(AV,AF,0)]+[(*band(*q),k) for q,k in (((.000,.0017,.0030),1),((.0135,.0115,.0021,6),0),((.027,.0017,.0030),1),((.0325,.0010,.0016),1),((.058,.0010,.0014),1),((.150,.0014,.0020),1),((.156,.0010,.0014),1))]
VV=[];FF=[];C=[];nn=0
for v,f,k in PT: VV.append(v);FF.append(f+nn);C+=[k]*len(v);nn+=len(v)
V=np.concatenate(VV);F=np.concatenate(FF);C=np.array(C); m2=trimesh.Trimesh(V,F,process=False); N=m2.vertex_normals; print('팔 법선', [(N[a:b]*(V[a:b]-V[a:b].mean(0))).sum(1).mean()>0 for a,b in ((0,len(PT[0][0])),(len(PT[0][0]),len(PT[0][0])+len(AV)))])
sub=np.random.default_rng(1).choice(len(V),30000); T=cKDTree(V[sub]); ao=np.ones(len(V))
for d in (.0035,.008,.016): e,_=T.query(V+N*d); ao*=np.clip(e/(d*.88),.28,1)
json.dump({'v':np.round(V,6).ravel().tolist(),'f':F.ravel().tolist(),'c':C.tolist(),'c0':c0.tolist(),'ao':np.round(ao,3).tolist()},open('/dev/shm/hand/mesh.json','w'))
