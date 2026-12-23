# 드루이드 곰: 웃는 입을 지우고 이빨을 드러낸 사나운 얼굴로 다시 칠한다 → g_dru
import sys; sys.path[:0]=['/home/claude/gear3d/cls/face']; from pk import *; import cv2
from scipy.spatial import cKDTree
b=B('bddru'); q=np.load('/tmp/tx/bddru.npz'); M=q['M'].astype(np.float32); Z=q['Z']; T=b.T.astype(np.float32); ok=Z<255; X,Y,W=M[...,0]+.003,M[...,1],M[...,2]
sm=lambda a,b_,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b_-a),0,1)); r=np.random.default_rng(3); n=cv2.GaussianBlur(r.random(T.shape[:2]).astype(np.float32),(0,0),1.2); n=(n-n.min())/(n.max()-n.min())
hd=ok&(Y>.17)&(W>.02); lum=T@np.float32([.3,.59,.11])/255
# 전체 털: 조금 더 어둡고 거칠게
cr=(T[...,0]>120)&(T[...,1]>95)&(W>.10)&(Y>.17)&(Y<.31)&(np.abs(X)<.05); cr=cv2.dilate(cr.astype(np.uint8),np.ones((5,5),np.uint8))>0
nose=(lum<.13)&(np.abs(X)<.024)&(Y>.236)&(Y<.272)&(W>.17)
mz=cr&~nose; k=(.62+.45*n)*(.75+.35*sm(.20,.29,Y)); T[mz]=(np.float32([118,88,60])*k[...,None])[mz]
# 입: 위 입술 선 u(x), 아래 입술 선 d(x)
ax=np.abs(X); u=.2365+.10*ax-.0*ax; u=np.where(ax<.010,.2335,u); wd=.040; d=.2365+.10*wd-(.034)*np.sqrt(np.clip(1-(ax/wd)**2,0,1)); inm=hd&(ax<wd)&(Y<u)&(Y>d)&(W>.085)
T[inm]=(np.float32([70,14,14])*(.45+.7*sm(.0,.012,np.minimum(u-Y,Y-d)))[...,None]*(.8+.4*n)[...,None])[inm]
lip=hd&(ax<wd+.001)&(W>.085)&((np.abs(Y-u)<.0022)|(np.abs(Y-d)<.0024))&(Y>.195); T[lip]=np.float32([22,14,13])
tg=inm&(ax<.016)&(Y<d+.013); T[tg]=(np.float32([150,60,58])*(.7+.4*n)[...,None])[tg]
def tooth(cx,w,l,up):
    for s in (1,-1):
        a=np.abs(X-s*cx); 
        if up: m=inm&(a<w*np.clip(1-(u-Y)/l,0,1))
        else: m=inm&(a<w*np.clip(1-(Y-d)/l,0,1))
        T[m]=(np.float32([232,220,190])*(.80+.25*n)[...,None])[m]
tooth(.020,.0062,.0235,1); tooth(.0305,.0040,.0105,1); tooth(.0085,.0036,.0085,1); tooth(.0025,.0030,.0075,1); tooth(.0170,.0056,.0190,0); tooth(.0075,.0032,.0075,0); tooth(.0265,.0036,.0085,0)
# 콧등 주름과 치켜뜬 눈썹
for i in range(4): c=.268+.0085*i+.35*ax+.0012*np.sin(X*420+i*2); g=np.exp(-((Y-c)/.0019)**2)*np.exp(-(ax/.020)**2)*hd*(W>.13)*(.35+.35*n); T*=(1-g)[...,None]
g=np.exp(-((Y-(.3040+.40*(ax-.018)))/.0062)**2)*sm(.010,.018,ax)*(1-sm(.042,.062,ax))*hd*(W>.08)*(.62+.2*n); T*=(1-g)[...,None]
g=np.exp(-((Y-(.2965+.30*(ax-.030)))/.0105)**2)*np.exp(-((ax-.032)/.017)**2)*hd*(W>.10)*.72; T*=(1-g)[...,None]
eye=hd&False; e2=hd&(np.hypot(ax-.030,Y-.2965)<.0058)&(Y<.3000+.30*(ax-.030))&(W>.10); e3=hd&(np.hypot((ax-.030)*1.9,Y-.2965)<.0040)&(W>.10); T[eye]*=.35; T[e2]=(np.float32([255,150,24])*(1.-.35*sm(.0015,.0058,np.hypot(ax-.030,Y-.2965)))[...,None])[e2]; T[e3]=np.float32([30,8,4])
settex(b,np.clip(T,0,255),92)
# 입 안쪽을 조금 파고, 앞발톱·머리 비율은 그대로
P=b.P.copy(); x=np.abs(P[:,0]+.003); y=P[:,1]; dd=.2405-(.034)*np.sqrt(np.clip(1-(x/.040)**2,0,1)); k=np.clip(np.minimum(.2375-y,y-dd)/.010,0,1)*(x<.036)*(P[:,2]>.10); P[:,2]-=.014*k
b.it['pos']=np.concatenate([np.round(P/b.M['q']*32767).astype('<i2'),np.zeros((len(P),1),'<i2')],1).tobytes(); b.it['man']=json.dumps(b.M).encode(); wr(b,O+'g_dru.wasm')
# 발: 반대쪽 다리에 잘못 묶인 점을 제 다리로 (발바닥 조각이 늘어나지 않게)
b=B('dru'); J=np.frombuffer(b.it['J'],np.uint8).reshape(-1,4).copy(); P=b.P; s=0
for a,o,m in ((14,18,(P[:,0]<-.004)&(P[:,1]<-.30)),(18,14,(P[:,0]>.004)&(P[:,1]<-.30))): k=m[:,None]&(J>=a)&(J<a+4); s+=int(k.any(1).sum()); J[k]=J[k]-a+o
W_=np.frombuffer(b.it['W'],np.uint8).reshape(-1,4).copy()
# 발바닥 높이의 점은 가장 가까운 발 살과 똑같이 움직인다
low=np.where(P[:,1]<-.470)[0]; ref=np.where((P[:,1]>-.485)&(P[:,1]<-.44))[0]; d,i=cKDTree(P[ref]*[1,.4,1]).query(P[low]*[1,.4,1]); same=np.sign(P[ref][i][:,0])==np.sign(P[low][:,0]); J[low[same]]=J[ref[i[same]]]; W_[low[same]]=W_[ref[i[same]]]
b.it['J']=J.tobytes(); b.it['W']=W_.tobytes(); wr(b,O+'g_dru.wasm'); print('고친 점',s,len(low))
# 오른발은 모양이 부서져 있어, 성한 왼발을 뒤집어 붙인다 (이음매는 정강이 끈 아래에 숨는다)
b=B('dru'); P=b.P; cut=-.424; n0=len(P); zi=np.concatenate([np.full(n//3,z) for z,(a,n) in enumerate(b.r)]); C=P[b.F].mean(1); lf=(C[:,0]>0)&(C[:,1]<cut); rf=(C[:,0]<=0)&(C[:,1]<cut)
ring=lambda s:(lambda q:(q.min(0)+q.max(0))/2)(P[(np.sign(P[:,0])==s)&(np.abs(P[:,1]-cut)<.012)]); cl,cr=ring(1),ring(-1); mir=lambda q:np.stack([cr[0]-(q[:,0]-cl[0]),q[:,1],q[:,2]-cl[2]+cr[2]],1)
u,ix=np.unique(b.F[lf],return_inverse=True); ix=ix.reshape(-1,3)[:,::-1]+n0; Pn=np.concatenate([P,mir(P[u])]); q=float(np.abs(Pn).max())
A=lambda k,w,t=np.uint8:np.frombuffer(b.it[k],t).reshape(-1,w)
Nn=A('nor',4,np.int8)[u].copy(); Nn[:,0]*=-1; Jn=A('J',4)[u].copy(); k=(Jn>=14)&(Jn<18); Jn[k]+=4; b.it['nor']=np.concatenate([A('nor',4,np.int8),Nn]).tobytes(); b.it['J']=np.concatenate([A('J',4),Jn]).tobytes()
for kk in ('uv','W'): b.it[kk]=np.concatenate([A(kk,4),A(kk,4)[u]]).tobytes()
b.it['pos']=np.concatenate([np.round(Pn/q*32767).astype('<i2'),np.zeros((len(Pn),1),'<i2')],1).tobytes(); out=[];r=[];p=0; zl=zi[lf]
for z in range(4): F=np.concatenate([b.F[(zi==z)&~rf],ix[zl==z]]); out.append(F); r.append([p,len(F)*3]); p+=len(F)*3
b.it['idx']=np.concatenate(out).astype('<u2').tobytes(); b.M.update(n=len(Pn),q=q,ranges=r); b.it['man']=json.dumps(b.M).encode(); wr(b,O+'g_dru.wasm'); print('발',int(lf.sum()),int(rf.sum()),cl.round(3),cr.round(3),len(Pn))
