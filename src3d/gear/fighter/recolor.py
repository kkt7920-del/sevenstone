# 격투가 3D 몸의 어두운 색 그림을 기준 그림(priest_front.png)과 짝지어 밝기 곡선을 구해 되돌린다 → cls/fighter1.glb
import json,struct,io,numpy as np,cv2
from PIL import Image
R='/home/claude/gear3d/cls/'; b=open(R+'fighter0.glb','rb').read(); n=struct.unpack('<I',b[12:16])[0]; g=json.loads(b[20:20+n]); B=bytearray(b[20+n+8:])
def acc(i):
    a=g['accessors'][i]; v=g['bufferViews'][a['bufferView']]; t={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']]; c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); return np.frombuffer(bytes(B[o:o+a['count']*c*np.dtype(t).itemsize]),t).reshape(-1,c)
p=g['meshes'][0]['primitives'][0]; P=acc(p['attributes']['POSITION']); N=acc(p['attributes']['NORMAL']); U=acc(p['attributes']['TEXCOORD_0']); I=acc(p['indices']).reshape(-1,3)
im=g['images'][g['textures'][0]['source']]; v=g['bufferViews'][im['bufferView']]; T=np.array(Image.open(io.BytesIO(bytes(B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]))).convert('RGB')).astype(np.float32)
Q=np.array(Image.open(R+'fighter_ref.png')).astype(np.float32); al=Q[...,3]>200; ys,xs=np.where(al); print('자세',P.min(0),P.max(0))
c=P[I].mean(1); nn=N[I].mean(1); uu=U[I].mean(1); up=1; fr=2
S=(ys.max()-ys.min())/(P[:,1].max()-P[:,1].min()); X=(xs.min()+xs.max())/2+(c[:,0]-(P[:,0].min()+P[:,0].max())/2)*S; Y=ys.max()-(c[:,1]-P[:,1].min())*S; k=(nn[:,2]>.75)&(X>5)&(X<Q.shape[1]-5)&(Y>5)&(Y<Q.shape[0]-5)
# 앞에서 가장 가까운 면만
key=(Y.astype(int)//6)*400+(X.astype(int)//6); best={}
for i in np.where(k)[0]:
    if key[i] not in best or c[i,2]>c[best[key[i]],2]: best[key[i]]=i
i=np.array(list(best.values())); QB=cv2.GaussianBlur(Q[...,:3],(0,0),3); TB=cv2.GaussianBlur(T,(0,0),2); a=al[Y[i].astype(int),X[i].astype(int)]; i=i[a]; t=TB[np.clip((uu[i,1]*2048).astype(int),0,2047),np.clip((uu[i,0]*2048).astype(int),0,2047)]; q=QB[Y[i].astype(int),X[i].astype(int)]; print('짝',len(i),'상관',[round(float(np.corrcoef(t[:,z],q[:,z])[0,1]),3) for z in range(3)])
out=np.zeros_like(T)
for z in range(3):
    pr=np.linspace(1,99,40); a_=np.percentile(t[:,z],pr); b_=np.percentile(q[:,z],pr); a_,ix=np.unique(np.round(a_,1),return_index=True); b_=np.maximum.accumulate(b_[ix]); xs_=np.r_[0,a_,a_[-1]*1.25+1,256]; e=b_[-1]; ys_=np.r_[0,b_,min(255,e*1.12),255]; ys_=np.maximum.accumulate(ys_); print(z,[(int(u),int(w)) for u,w in zip(xs_[::6],ys_[::6])]); r=np.random.default_rng(z).random(T.shape[:2])-.5; out[...,z]=np.interp(T[...,z]+r*.9,xs_,ys_)
# 얼굴: 기준 그림을 앞에서 그대로 비춰 입힌다 (눈·눈썹·입이 또렷해진다)
MP=np.zeros((2048,2048,2),np.float32); MW=np.zeros((2048,2048),np.float32); hd=(c[:,1]>.345)&(nn[:,2]>.12)&(c[:,2]>.0); uvp=U*2048-.5; vx=(xs.min()+xs.max())/2+(P[:,0]-(P[:,0].min()+P[:,0].max())/2)*S; vy=ys.max()-(P[:,1]-P[:,1].min())*S
# 앞에서 보이는 면만 (깊이 그림)
Dp=np.full((1184,1184),-9.,np.float32)
def ras(t,f):
    q=t; x0,y0=np.floor(q.min(0)).astype(int)-1; x1,y1=np.ceil(q.max(0)).astype(int)+2; X_,Y_=np.meshgrid(np.arange(x0,x1),np.arange(y0,y1)); a_,b_=q[1]-q[0],q[2]-q[0]; D=a_[0]*b_[1]-b_[0]*a_[1]
    if abs(D)<1e-9: return
    dx,dy=X_-q[0][0],Y_-q[0][1]; b=(dx*b_[1]-b_[0]*dy)/D; c_=(a_[0]*dy-dx*a_[1])/D; k=(1-b-c_>-.08)&(b>-.08)&(c_>-.08); f(X_[k],Y_[k],1-b[k]-c_[k],b[k],c_[k])
hf=np.where((c[:,1]>.30)&(nn[:,2]>0))[0]
for i in hf:
    t=I[i]
    def f(x,y,a,b,e): z=a*P[t[0],2]+b*P[t[1],2]+e*P[t[2],2]; ok=(x>=0)&(x<1184)&(y>=0)&(y<1184); x,y,z=x[ok],y[ok],z[ok]; Dp[y,x]=np.maximum(Dp[y,x],z)
    ras(np.stack([vx[t],vy[t]],1),f)
for i in np.where(hd)[0]:
    t=I[i]
    def f(x,y,a,b,e):
        ok=(x>=0)&(x<2048)&(y>=0)&(y<2048); x,y,a,b,e=x[ok],y[ok],a[ok],b[ok],e[ok]; px=a*vx[t[0]]+b*vx[t[1]]+e*vx[t[2]]; py=a*vy[t[0]]+b*vy[t[1]]+e*vy[t[2]]; z=a*P[t[0],2]+b*P[t[1],2]+e*P[t[2],2]; n_=a*N[t[0],2]+b*N[t[1],2]+e*N[t[2],2]; vis=Dp[np.clip(py.round().astype(int),0,1183),np.clip(px.round().astype(int),0,1183)]<z+.006; w=np.clip((n_-.18)/.35,0,1)*vis; MP[y,x,0]=px; MP[y,x,1]=py; MW[y,x]=w
    ras(uvp[t],f)
sh=[0,0]; TQ=cv2.remap(out.astype(np.float32),*np.meshgrid(np.arange(2048,dtype=np.float32),np.arange(2048,dtype=np.float32)),cv2.INTER_LINEAR)
# 맞춤 위치를 조금씩 옮겨 보며 가장 비슷한 곳을 찾는다
best=(1e9,0,0); m_=MW>.6; gQ=cv2.GaussianBlur(Q[...,:3].mean(2),(0,0),1.5); gT=cv2.GaussianBlur(out.mean(2),(0,0),1.5)[m_]
for dy in range(-10,11):
    for dx in range(-8,9): v_=cv2.remap(gQ,MP[...,0]+dx,MP[...,1]+dy,cv2.INTER_LINEAR)[m_]; e=-np.corrcoef(v_,gT)[0,1]; best=min(best,(e,dx,dy))
print('얼굴 맞춤',best,int(m_.sum()))
qa=Q[...,3]/255; F=cv2.remap(Q[...,:3],MP[...,0]+best[1],MP[...,1]+best[2],cv2.INTER_CUBIC); w=cv2.GaussianBlur(MW,(0,0),2.5)*(MW>0)*(cv2.remap(cv2.erode(qa,np.ones((9,9))),MP[...,0]+best[1],MP[...,1]+best[2],cv2.INTER_LINEAR)>.95)
out=out*(1-w[...,None])+F*w[...,None]
out=cv2.bilateralFilter(np.clip(out,0,255).astype(np.uint8),5,14,2); o=io.BytesIO(); Image.fromarray(out).save(o,'JPEG',quality=96); o=o.getvalue(); Image.fromarray(out).resize((900,900)).save('/tmp/ftx/tex0.jpg')
while len(B)%4: B+=b'\0'
g['bufferViews'].append({'buffer':0,'byteOffset':len(B),'byteLength':len(o)}); im['bufferView']=len(g['bufferViews'])-1; im['mimeType']='image/jpeg'; B+=o
while len(B)%4: B+=b'\0'
g['buffers'][0]['byteLength']=len(B); J=json.dumps(g).encode(); J+=b' '*(-len(J)%4); open(R+'fighter1.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(J)+len(B))+struct.pack('<II',len(J),0x4E4F534A)+J+struct.pack('<II',len(B),0x004E4942)+bytes(B))
