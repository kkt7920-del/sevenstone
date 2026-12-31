# 궁극의 모습(반은 어둠, 반은 금속): 연금술사 몸과 머리에서 만든다 → out/g_alcu.wasm, g_hdalcu.wasm
# 오른쪽(x<0) = 살아 움직이는 어둠과 보랏빛 균열, 왼쪽(x>0) = 갈라진 강철판과 금빛 이음매. 손끝에는 긴 발톱
import sys; sys.path[:0]=['/home/claude/gear3d/cls/face','/home/claude/gear3d/cls/head','/home/claude/gear3d']; from pk import *; import cv2; from lib import raster; from twist import IX,JP
from scipy.spatial import cKDTree
rs=np.random.RandomState(7); G=rs.rand(64,64,64).astype(np.float32)
def vn(p):
    i=np.floor(p).astype(int); f=p-i; f=f*f*(3-2*f); o=0
    for a in (0,1):
        for b in (0,1):
            for c in (0,1): o=o+G[(i[:,0]+a)%64,(i[:,1]+b)%64,(i[:,2]+c)%64]*np.abs(1-a-f[:,0])*np.abs(1-b-f[:,1])*np.abs(1-c-f[:,2])
    return o
def fbm(p,n=4): s=0;w=.5; 
def fbm(p,n=4):
    s=0; w=.5
    for k in range(n): s=s+w*vn(p*2**k+k*7.3); w*=.5
    return s/(1-.5**n)
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
mix=lambda a,b,t:a*(1-t[:,None])+np.asarray(b,float)*t[:,None]
SEED=None
def paint(P,N,old,head=False):
    # 가운데 금: 들쭉날쭉한 번개꼴
    e=P[:,0]+.034*(fbm(P*[0,14,6]+3,3)-.5)*2+.006*np.sign(np.sin(P[:,1]*90+6*vn(P*20)));
    lum=(old@np.array([.3,.59,.11]))/255.
    # --- 금속: 옷 주름과 무늬가 그대로 살아 있는 강철. 큰 판의 이음매는 가늘게
    global SEED
    if SEED is None: SEED=rs.uniform([-.3,-.55,-.2],[.3,.35,.2],(620,3))
    t=cKDTree(SEED); d,i=t.query(P*[1,.72,1]+.010*np.stack([vn(P*30+k*9)-.5 for k in range(3)],1),k=2); edge=(d[:,1]-d[:,0])+(9 if head else 0); seam=1-ss(edge,.0010,.0022); bev=ss(edge,.0020,.0032)*(1-ss(edge,.0045,.0080)); tone=(i[:,0]*2654435761%1000)/1000.
    sc=vn(P*np.array([1100,50,1100])); sp=vn(P*np.array([60,1100,60])); r1=N[:,1]*2.6+N[:,2]*1.7+tone*2+1.2*vn(P*9); chrome=.5+.5*np.sin(r1*2.2); l2=np.clip(lum*1.5,0,1.25)
    m=52+84*chrome**1.6+62*(l2-.35)+16*(sc-.5)+12*(sp-.5)+22*(tone-.5); m=np.clip(m,16,238); met=np.stack([m*.93,m*.985,m*1.07],1); met=mix(met,[222,230,242],bev*.55); met=mix(met,[14,13,17],seam*.95); rust=ss(fbm(P*34,4),.60,.72)*.45; met=mix(met,[78,60,46],rust); gold=ss(fbm(P*16+5,3),.60,.64)*bev; met=mix(met,[214,156,66],gold*.8)
    # --- 어둠: 거의 검은 살결 위로 드문드문 보랏빛 균열
    q=P*17; r=1-np.abs(fbm(q+fbm(P*9,3)[:,None]*2.4,4)-.5)*2; th=fbm(P*8+2,2); v=ss(r,.965,.995)*ss(th,.38,.56); v2=ss(r,.90,.985)*ss(th,.34,.56); s=fbm(P*70,3); dk=np.stack([9+20*s+30*lum**1.3,7+13*s+20*lum**1.3,13+27*s+40*lum**1.3],1); dk=mix(dk,[58,16,112],v2*.60); dk=mix(dk,[172,92,255],v)
    w=ss(e,-.004,.004); o=mix(dk,met,w); g=np.exp(-(e/.0028)**2); o=mix(o,[190,110,255],np.clip(g*1.1,0,1)); return np.clip(o,0,255)
def tex(o,S,head=False):
    H=W=S; F=o.F; idx,bc,_=raster(o.UV*[W,H],np.zeros(len(o.P)),F,W,H,both=True); m=idx>=0; f=F[idx[m]]; b=bc[m][...,None]; P=(o.P[f]*b).sum(1); N=(o.N[f]*b).sum(1); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    old=cv2.resize(o.T,(S,S),interpolation=cv2.INTER_AREA).astype(float); c=paint(P,N,old[m],head); T=np.zeros((S,S,3)); T[m]=c; from scipy.ndimage import distance_transform_edt; ii=distance_transform_edt(~m,return_distances=False,return_indices=True); return T[ii[0],ii[1]],m,P
def claws(o):
    # 주먹 앞에서 뻗어 나오는 휜 발톱 넷씩: (자리, 방향)을 손뼈에 붙인다
    V=[];Fa=[];J=[];C=[]
    for s in 'RL':
        w=np.array(JP[s+'_Wrist']); e=np.array(JP[s+'_Elbow']); f=(w-e)/np.linalg.norm(w-e); b=IX[s+'_Wrist']; Jm=np.frombuffer(o.it['J'],np.uint8).reshape(-1,4); Wm=np.frombuffer(o.it['W'],np.uint8).reshape(-1,4); hp=o.P[np.where(Jm==b,Wm,0).sum(1)>200]; c=hp.mean(0); fr=np.array([0,0,1.]); fr-=f*(fr@f); fr/=np.linalg.norm(fr); ot=np.cross(f,fr); L=((hp-c)@f).max(); wd=np.abs((hp-c)@fr).max()
        for j in range(4):
            q=(j-1.5)/1.5; base=c+f*L*.55+fr*q*wd*.62+ot*(.004 if s=='R' else -.004); ln=.078*(1-.12*abs(q)); d0=f+fr*q*.16; d0/=np.linalg.norm(d0); cur=-ot*(1 if s=='R' else -1)*.35; n0=len(V); R=6; K=7
            for k in range(K):
                t=k/(K-1); ctr=base+d0*ln*t+cur*ln*t*t*.9; rad=.0085*(1-t)**.75+.0004; a1=fr; a2=np.cross(d0,fr)
                for r in range(R): an=2*np.pi*r/R; V.append(ctr+a1*np.cos(an)*rad*.62+a2*np.sin(an)*rad*1.25); C.append(t); J.append(b)
            for k in range(K-1):
                for r in range(R): a=n0+k*R+r; b_=n0+k*R+(r+1)%R; Fa+=[[a,b_,a+R],[b_,b_+R,a+R]]
    return np.array(V),np.array(Fa),np.array(J),np.array(C)
def save(o,k,P,N,UV,F,J,W,T,rng):
    q=np.abs(P).max(); pos=np.zeros((len(P),4),'<i2'); pos[:,:3]=np.round(P/q*32767); nor=np.zeros((len(P),4),'i1'); nor[:,:3]=np.round(N*127); ok,wb=cv2.imencode('.webp',np.clip(T,0,255).astype(np.uint8)[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,88]); o.it.update(pos=pos.tobytes(),nor=nor.tobytes(),uv=np.round(np.clip(UV,0,1)*65535).astype('<u2').tobytes(),idx=F.astype('<u2').tobytes(),J=J.astype('u1').tobytes(),W=W.astype('u1').tobytes(),webp=wb.tobytes()); o.M.update(n=len(P),q=float(q),ranges=rng); o.it['man']=json.dumps(o.M).encode(); wr(o,O+f'g_{k}.wasm'); print(k,len(P),len(F),rng)
def go():
    b=B('alc'); S=1024; T,m,_=tex(b,S); Jb=np.frombuffer(b.it['J'],np.uint8).reshape(-1,4); Wb=np.frombuffer(b.it['W'],np.uint8).reshape(-1,4)
    arm=np.where(np.isin(Jb,[IX[s+q] for s in 'RL' for q in ('_Shoulder','_Elbow','_Collar')]),Wb,0).sum(1)/255.; P=b.P+b.N*(.004+.006*arm)[:,None]      # 살짝 부풀린다
    V,Fc,Jc,C=claws(b); Nc=np.zeros_like(V); fn=np.cross(V[Fc[:,1]]-V[Fc[:,0]],V[Fc[:,2]]-V[Fc[:,0]]); [np.add.at(Nc,Fc[:,j],fn) for j in range(3)]; Nc/=np.linalg.norm(Nc,axis=1,keepdims=True)+1e-9
    ctr=np.array([V[i//42*42:i//42*42+42].mean(0) for i in range(len(V))]); 
    if ((Nc*(V-ctr)).sum(1).mean()<0): Fc=Fc[:,::-1]; Nc=-Nc
    # 그림에서 비어 있는 자리에 발톱 색 두 칸
    occ=cv2.dilate(m.astype(np.uint8),np.ones((5,5),np.uint8)); f=cv2.erode((1-occ).astype(np.uint8),np.ones((26,26),np.uint8),anchor=(0,0),borderValue=0); y,x=np.where(f>0); print('빈칸',len(x)); x0,y0=x[0],y[0]
    for i in range(26): t=i/25; T[y0+i,x0:x0+13]=np.array([28,16,44])*(1-t)+np.array([190,110,255])*t; T[y0+i,x0+13:x0+26]=np.array([92,96,106])*(1-t)+np.array([236,240,248])*t
    left=V[:,0]>0; UVc=np.stack([(x0+np.where(left,19.5,6.5))/S,(y0+1.5+C*22)/S],1)
    n0=len(P); P2=np.r_[P,V]; N2=np.r_[b.N,Nc]; UV=np.r_[b.UV,UVc]; J=np.r_[Jb,np.stack([Jc]*4,1)]; W=np.r_[Wb,np.tile([255,0,0,0],(len(V),1))]; Fs=[b.F[a//3:(a+n)//3] for a,n in b.M['ranges']]; Fs[0]=np.r_[Fs[0],Fc+n0]; rng=[];p=0
    for f_ in Fs: rng.append([p,len(f_)*3]); p+=len(f_)*3
    save(b,'alcu',P2,N2/ (np.linalg.norm(N2,axis=1,keepdims=True)+1e-9),UV,np.concatenate(Fs),J,W,T,rng)
    h=B('hdalc'); T,m,Pm=tex(h,1024,True)
    # 얼굴: 이목구비의 명암은 남기고, 두 눈은 빛나게
    old=cv2.resize(h.T,(1024,1024),interpolation=cv2.INTER_AREA).astype(np.float32); L=old@np.array([.3,.59,.11],np.float32); bl=cv2.GaussianBlur(L,(0,0),24); T=T*np.clip(L/np.maximum(bl,8),.25,1.5)[...,None]**1.2
    from bdvx import eyes
    save(h,'hdalcu',h.P,h.N,h.UV,h.F,np.frombuffer(h.it['J'],np.uint8).reshape(-1,4),np.frombuffer(h.it['W'],np.uint8).reshape(-1,4),eyes(h,T,Pm,m),h.M['ranges'])
if __name__=='__main__': go()
