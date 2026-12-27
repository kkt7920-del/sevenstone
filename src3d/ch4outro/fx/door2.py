# 빈 문 그림을 만들고(밤하늘·언덕·들·문턱 바닥) 첫 장 기준으로 얹은 뒤, 카메라 움직임대로 되돌린다
import sys; sys.path.insert(0,'/home/claude/ch4o/fx'); from fix import *
F=rd(R+'/vid/7.mp4'); N=len(F); h,w=F[0].shape[:2]; M=np.load('/tmp/door_M.npy').astype(np.float64); rng=np.random.default_rng(4)
st=lambda i:cv2.warpAffine(F[i],M[i][:2],(w,h),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP)
A=np.median(np.stack([st(i) for i in range(0,50,6)]),0).astype(np.float32); X0=1060; X1=1296; W=X1-X0; H=470; U=120   # U: 첫 장 위쪽으로 더 그려 두는 높이
sm=lambda a,b,t:(lambda u:u*u*(3-2*u))(np.clip((t-a)/(b-a),0,1))
def wob(amp,sc): q=cv2.GaussianBlur(rng.normal(0,1,(1,W+200)).astype(np.float32),(0,0),sc)[0,100:-100]; return q/np.abs(q).max()*amp
yy,xx=np.mgrid[-U:H,0:W].astype(np.float32); I=lambda t,L:np.stack([np.interp(t,[a for a,_ in L],[c[k] for _,c in L]) for k in range(3)],-1).astype(np.float32)
sky=I(yy,[(-110,(31,21,13)),(-40,(33,22,14)),(0,(35,23,14)),(20,(36,24,15)),(40,(41,30,18)),(60,(45,34,20)),(90,(47,36,22))]); sky*=(1-.12*np.clip((xx-60)/160,0,1))[...,None]
hill=I(yy,[(75,(35,27,20)),(100,(31,26,21)),(150,(27,25,22)),(200,(30,30,26)),(235,(33,33,28)),(260,(31,31,26))]); low=I(yy,[(240,(14,17,17)),(300,(12,15,16)),(396,(13,15,16))])
L1=78+wob(2.2,38)+wob(.8,7)+np.linspace(-1,2,W); L2=163+wob(5,45)+wob(1.3,6)+np.linspace(0,-9,W); L3=249+wob(4,22)+wob(2.2,3.5)
P=sky.copy(); a=sm(-1.6,1.6,yy-L1[None])[...,None]; P=P*(1-a)+hill*a; a=(sm(-2,2,yy-L2[None])*(1-sm(20,60,yy-L2[None]))*.09)[...,None]; P*=1-a; a=sm(-2,2.5,yy-L3[None])[...,None]; P=P*(1-a)+low*a
n=cv2.GaussianBlur(rng.normal(0,1,(H+U,W)).astype(np.float32),(0,0),9); n/=n.std(); n2=cv2.GaussianBlur(rng.normal(0,1,(H+U,W)).astype(np.float32),(0,0),2.2); n2/=n2.std(); g=sm(70,100,yy); P*=(1+.035*n*g+.04*n2*sm(90,130,yy))[...,None]
for x,y,s in((1112,31,.5),(1156,18,.8),(1187,52,.45),(1140,58,.35),(1100,-32,.6),(1171,-54,.5),(1132,-78,.45)): P+=(np.exp(-((xx+X0-x)**2+(yy-y)**2)/1.1)*70*s)[...,None]*np.float32([1,.95,.85])
s0=np.concatenate([np.repeat(A[:1,X0:X1],U,0),A[:H,X0:X1]]); P+=(np.exp(-((xx+X0-1220)**2+(yy-5)**2)/1.3)*110)[...,None]*np.float32([1,.95,.85]); OUT=P.copy()
# 문턱 안 바닥: 왼쪽 바닥을 문틀에서 거울처럼 펼치고, 겹쳐 보이는 금은 옆으로 풀어 준다
xm=1073; fl=np.stack([A[:H,np.clip(2*xm-x,0,w-1)] for x in range(X0,X1)],1); fl=np.concatenate([np.repeat(fl[:1],U,0),fl]); fb=cv2.GaussianBlur(fl,(0,0),sigmaX=16,sigmaY=.8); a=((1-sm(1092,1112,xx+X0))*(1-sm(416,424,yy)))[...,None]; fl=fl*(1-a)+fb*a; a=sm(1070,1076,xx+X0)[...,None]; fl=s0*(1-a)+fl*a; fl*=(1-.25*np.clip((xx+X0-xm)/130,0,1))[...,None]
d=np.median(A[262:296,1278:1288],(0,1)); jb=s0.copy(); a=(sm(228,242,yy)*(1-sm(1293,1296,xx+X0)))[...,None]; jb=jb*(1-a)+d*a   # 오른쪽 문틀
def plate(i):   # 먼 풍경은 다가갈수록 조금 내려간다
    dy=17*(i/225)**1.15; o=cv2.warpAffine(OUT,np.float32([[1,0,0],[0,1,dy]]),(W,H+U),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); lo=low*.0+low*(1+.04*n2)[...,None]; a=sm(330,360,yy)[...,None]; o=o*(1-a)+lo*a
    a=sm(1267,1269.3,xx+X0)[...,None]; o=o*(1-a)+jb*a; a=sm(394,397.5,yy)[...,None]; return o*(1-a)+fl*a
# 덮을 자리
pg=np.array([(1074.5,-U-9),(1268.5,-U-9),(1268.5,70),(1296,84),(1296,470),(1240,470),(1180,466),(1130,460),(1084,447),(1064,434),(1066,397),(1074.5,396)],np.float32)-np.float32([X0,-U])
m=np.zeros(((H+U)*4,W*4),np.uint8); cv2.fillPoly(m,[np.int32(pg*4)],255); m=cv2.resize(m,(W,H+U),interpolation=cv2.INTER_AREA).astype(np.float32)/255; soft=np.clip(cv2.GaussianBlur(m,(0,0),3)/.9,0,1); jl=sm(1073.2,1075.4,xx+X0); K=np.where(yy<397,np.where(yy<72,m*jl,np.maximum(soft,m)*jl),np.maximum(soft,m)); K*=1-sm(1291,1295.5,xx+X0); K*=1-sm(462,470,yy)
# 앞쪽 돌단(카메라에 가까워 따로 움직인다)의 왼쪽 위 모서리를 따라간다
cx,cy=1209,308; T=cv2.cvtColor(A.astype(np.uint8),cv2.COLOR_BGR2GRAY)[cy-6:cy+70,cx-3:cx+50]; C=[]
for i in range(N):
    g=cv2.cvtColor(st(i),cv2.COLOR_BGR2GRAY); u=C[-1] if C else (cx,cy); x0,y0=int(u[0])-3-6,int(u[1])-6-6
    if x0+53+12>w or (M[i]@[u[0]+50,u[1],1])[0]>w-3: break
    r=cv2.matchTemplate(g[y0:y0+76+12,x0:x0+53+12],T,cv2.TM_CCOEFF_NORMED); _,v,_,p=cv2.minMaxLoc(r); C.append((x0+3+p[0],y0+6+p[1]))
n0=len(C); C=np.array(C,float); t=np.arange(n0); px=np.polyfit(t,C[:,0],3); py=np.polyfit(t,C[:,1],2); ln=np.polyfit(t[-40:],C[-40:,0],1); CC=lambda i:(np.polyval(px,i) if i<n0-10 else np.polyval(px,n0-10)+ln[0]*(i-n0+10),np.polyval(py,min(i,n0))); print('돌단',n0,[tuple(np.round(CC(i),1)) for i in (0,40,80,n0-1)],'오차',np.abs(C[:,0]-np.polyval(px,t)).max().round(1),np.abs(C[:,1]-np.polyval(py,t)).max().round(1))
def one(i):
    k=1+(i/225)*.03; x,y=CC(i); b=np.array([(0,0),(54,4.3),(53,-11),(140,-14),(140,300),(-2,300)],float)*k+(x-X0,y+U); o=np.zeros(((H+U)*4,W*4),np.uint8); cv2.fillPoly(o,[np.int32(b*4)],255); o=cv2.GaussianBlur(cv2.resize(o,(W,H+U),interpolation=cv2.INTER_AREA).astype(np.float32)/255,(0,0),.7)
    k2=K*(1-o); Q=M[i]@np.float64([[1,0,X0],[0,1,-U],[0,0,1]]); f=F[i].astype(np.float32)
    p=cv2.warpAffine(plate(i),Q[:2],(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); a=cv2.warpAffine(k2,Q[:2],(w,h),flags=cv2.INTER_LINEAR,borderValue=0)[...,None]
    p+=cv2.GaussianBlur(rng.normal(0,1.6,(h,w)).astype(np.float32),(0,0),.8)[...,None]; return np.clip(f*(1-a)+p*a,0,255).astype(np.uint8)
if __name__=='__main__':
    if 'all' in sys.argv: wr(R+'/vid/7n.mp4',[one(i) for i in range(N)])
    else:
        L=[]
        for i in (0,60,110,150,190,225): L.append(cv2.resize(cv2.convertScaleAbs(one(i)[0:600,844:1344],alpha=2.2,beta=6),(640,768)))
        cv2.imwrite('/tmp/d3.jpg',np.vstack([np.hstack(L[:3]),np.hstack(L[3:])]))
