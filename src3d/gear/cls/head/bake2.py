# 따로 만든 머리에 원본 사진을 자동으로 맞춰 입힌다 (특징점 478개 + 둘레선)
import sys; sys.path.insert(0,'/home/claude/gear3d/cls/face'); from lib import *; import cv2, lm
from pview import view
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
from scipy.sparse import csr_matrix
D='/home/claude/gear3d/cls/head/'; S=1000
def ss(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def rm(a,x,y): return np.concatenate([cv2.remap(a,x[i:i+20000,None].astype(np.float32),y[i:i+20000,None].astype(np.float32),cv2.INTER_LINEAR)[:,0] for i in range(0,len(x),20000)])
def PITCH(k,V,N,UV,F,T):
    # 눈-코끝-턱 사이 비율로 각도를 고른다 (사진은 정면)
    im=Image.open(D+k+'_src.webp').convert('RGBA'); g=Image.new('RGBA',im.size,(150,150,150,255)); g.alpha_composite(im); a=lm.find(np.asarray(g.convert('RGB'))); rt=lambda l:(lambda e,n,c:(n-e)/(c-e))((l[33,1]+l[263,1])/2,l[1,1],l[152,1]); want=rt(a); best=[]
    for d in range(-8,33,4):
        t=np.radians(d); R=np.array([[1,0,0],[0,np.cos(t),-np.sin(t)],[0,np.sin(t),np.cos(t)]]); P=V@R.T; c=(P.min(0)+P.max(0))/2; o=type('X',(),{})(); o.P=(P-c)/np.abs(P[:,:2]-c[:2]).max()/1.05; o.N=N@R.T; o.UV,o.F,o.T=UV,F,T.astype(np.uint8); f=view(o,0,0,1,420)[1]; f[(f==120).all(2)]=150; l=lm.find(f)
        if l is not None: best.append((d,rt(l)))
    d=np.array([b[0] for b in best],float); r=np.array([b[1] for b in best]); co=np.polyfit(d,r,1); x=np.clip((want-co[1])/co[0],d.min(),d.max()); x=x*np.clip((abs(x)-3)/6,0,1); print('비율',round(want,3),r.round(2).tolist()); return float(np.radians(x))
BALD={'inq'}
def run(k,dbg=True):
    g=G(D+k+'0.glb'); V=g.at('POSITION').astype(float); N=g.at('NORMAL').astype(float); UV=g.at('TEXCOORD_0').astype(float); F=g.acc(g.pr['indices']).reshape(-1,3).astype(np.int64); T=np.asarray(g.tex()).astype(np.float32); H,W=T.shape[:2]
    # 고개가 들리거나 숙여 있으면 사진과 가장 비슷해지는 각도로 바로 세운다
    pt=PITCH(k,V,N,UV,F,T) if PITCH else 0.; ca,sa=np.cos(pt),np.sin(pt); Rx=np.array([[1,0,0],[0,ca,-sa],[0,sa,ca]]); V=V@Rx.T; N=N@Rx.T; print('세움',round(np.degrees(pt),1))
    lo,hi=V.min(0),V.max(0); c=(lo+hi)/2; r=max(hi[0]-lo[0],hi[1]-lo[1])/2*1.05; V=(V-c)/r   # 화면 = [-1,1]
    p=np.stack([V[:,0]*S/2+S/2,S/2-V[:,1]*S/2],1); idx0,_,zb=raster(p,V[:,2],F,S,S); mm=(idx0>=0).astype(np.uint8)
    o=type('X',(),{})(); o.P,o.N,o.UV,o.F,o.T=V,N,UV,F,T.astype(np.uint8); flat=view(o,0,0,1,S)[1]
    im=Image.open(D+k+'_src.webp').convert('RGBA'); A=np.asarray(im).astype(np.float32); al=(A[...,3]>200).astype(np.uint8)
    n_,lab,st,_=cv2.connectedComponentsWithStats(al); al=(lab==1+st[1:,4].argmax()).astype(np.uint8); ys=np.where(al.sum(1)>12)[0]; xs=np.where(al.sum(0)>12)[0]; my=np.where(mm.sum(1)>12)[0]; mx=np.where(mm.sum(0)>12)[0]
    h=(ys[-1]-ys[0])/(my[-1]-my[0]); cx=(xs[0]+xs[-1])/2; Mx=(mx[0]+mx[-1])/2   # 사진 = h*(칸-기준)+기준
    M=np.array([[h,0,cx-h*Mx],[0,h,ys[0]-h*my[0]]],np.float32); wp=lambda a,b:cv2.warpAffine(a,M,(S,S),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderValue=b)
    bg=A[...,:3]*(A[...,3:]/255)+150*(1-A[...,3:]/255); ph=np.clip(wp(bg,(150,150,150)),0,255); pm=(wp(al.astype(np.float32),0)>.5).astype(np.uint8)
    # 특징점은 살짝 조명 넣은 그림보다 색 그림에서 잘 잡힌다. 둘 다 못 찾으면 멈춘다
    f2=flat.copy(); f2[mm==0]=150; a3=lm.find(f2); ap=lm.find(ph); assert a3 is not None and ap is not None,(k,'특징점 없음')
    a3,ap=a3[:478],ap[:478]; print(k,'특징점 차이',np.abs(a3-ap).mean(0).round(1),'최대',np.abs(a3-ap).max(0).round(1))
    # 둘레: 같은 높이에서 좌우 끝
    fy0,fy1=a3[:,1].min(),a3[:,1].max(); top=a3[10]; E=[]
    for y in range(int(my[0])+30,int(my[-1])-20,45):
        q=np.where(mm[y])[0]; u=np.where(pm[y])[0]
        if len(q)<9 or len(u)<9: continue
        for s_ in (0,-1): 
            if abs(q[s_]-u[s_])<60: E.append((q[s_],y,u[s_],y))
    E+=[(Mx,my[0],Mx,my[0]),(Mx,my[-1],Mx,my[-1])]
    ctr=np.concatenate([np.concatenate([a3,ap],1),np.array(E,float)]); rb=RBFInterpolator(ctr[:,:2],ctr[:,2:],smoothing=60,kernel='thin_plate_spline',neighbors=None)
    idx,bc,_=raster(UV*[W,H],np.zeros(len(V)),F,W,H,both=True); m=idx>=0; f=F[idx[m]]; b=bc[m][...,None]; xy=(p[f]*b).sum(1); z=(V[f][...,2]*b[...,0]).sum(1); n=(N[f]*b).sum(1); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
    gx,gy=np.meshgrid(np.arange(0,S+1,20.),np.arange(0,S+1,20.)); fld=rb(np.stack([gx.ravel(),gy.ravel()],1)).reshape(gx.shape+(2,)).astype(np.float32); q=np.stack([rm(fld[...,i],xy[:,0]/20,xy[:,1]/20) for i in (0,1)],1)
    sx=h*q[:,0]+M[0,2]; sy=h*q[:,1]+M[1,2]; R=A[...,:3]; dt=cv2.distanceTransform(al,cv2.DIST_L2,5); K=3; ii=cv2.inpaint(R.astype(np.uint8),(al==0).astype(np.uint8),3,cv2.INPAINT_TELEA) if False else R; Rk=cv2.resize(ii,None,fx=K,fy=K,interpolation=cv2.INTER_LANCZOS4); col=np.clip(rm(Rk,(sx+.5)*K-.5,(sy+.5)*K-.5),0,255)
    xi=np.clip(xy[:,0].astype(int),0,S-1); yi=np.clip(xy[:,1].astype(int),0,S-1); vis=z>zb[yi,xi]-.04
    nm=my[-1]; w=ss(n[:,2],.12,.42)*vis*ss(rm(dt,sx,sy),4,20)*ss(xy[:,1],nm-18,nm-70); old=T[m]
    # 밝기의 큰 흐름만 고르게: 얼굴 살 부분에서
    ov=cv2.fillConvexPoly(np.zeros((S,S),np.uint8),cv2.convexHull(a3.astype(np.int32)),1); face=ov[yi,xi]>0; Yc=col.mean(1); sk=(w>.9)&face; med=np.median(Yc[sk&(Yc>np.percentile(Yc[sk],40))]); skn=np.zeros((S,S),np.float32); 
    hsk=(ph[...,0]>ph[...,2]*1.12)&(ph.mean(2)>med*.45)&(ov>0); L=cv2.GaussianBlur(ph.mean(2).astype(np.float32)*hsk,(0,0),42)/np.maximum(cv2.GaussianBlur(hsk.astype(np.float32),(0,0),42),.02); ww=cv2.GaussianBlur(hsk.astype(np.float32),(0,0),14); fl=1+((med/np.maximum(L,40))**.45-1)*ww; fl=np.clip(fl,.8,1.22).astype(np.float32); col=col*rm(fl,q[:,0],q[:,1])[:,None]*.93
    # 새로 칠하지 않은 곳은 '원래 색 → 사진 색' 관계를 배워 색감을 맞춘다
    rs=np.random.RandomState(1); good=np.where((w>.85)&vis)[0]; good=rs.choice(good,min(9000,len(good)),False); so=cv2.GaussianBlur(T,(0,0),2)[m]; dl=col[good]-old[good]; Gd=np.linspace(0,255,18); gr=np.stack(np.meshgrid(Gd,Gd,Gd,indexing='ij'),-1).reshape(-1,3); lut=np.zeros_like(gr)
    for i in range(0,len(gr),500): d2=((gr[i:i+500,None]-so[good][None])**2).sum(-1); wk=np.exp(-(d2-d2.min(1,keepdims=True))/(2*26**2)); lut[i:i+500]=(wk[...,None]*dl[None]).sum(1)/wk.sum(1)[:,None]
    from scipy.ndimage import map_coordinates; lut=lut.reshape(18,18,18,3); new=np.clip(old+np.stack([map_coordinates(lut[...,j],(so/15.).T,order=1) for j in range(3)],1)*.9,0,255)
    new_raw=new.copy(); lum=lambda c:c@np.array([.3,.59,.11]); so_=so; skq=(so_[:,0]>so_[:,2]*1.25)&(so_[:,0]>85)&(lum(new)>med*.45); fc=col[sk&(Yc>np.percentile(Yc[sk],35))]; mu=np.median(fc,0); lm_=lum(new); cap=lum(mu)*.98; tgt=np.minimum(lm_,cap*.72+lm_*.28); nn=new*.35+(mu/lum(mu))[None]*lm_[:,None]*.65; nn=nn*(tgt/np.maximum(lum(nn),1))[:,None]; new=np.where(skq[:,None],nn,new)
    y3_=(V[f][...,1]*b[...,0]).sum(1); hq=(w>.9)&(~face)&(y3_>1-a3[10,1]*2/S-.02); osk=np.median(old[sk],0); ohr=np.median(old[hq],0) if hq.sum()>500 else osk*0; dsk=((so-osk)**2).sum(1); dhr=((so-ohr)**2).sum(1); near_hair=(dhr<dsk)&(y3_>1-a3[152,1]*2/S); new=np.where((skq&near_hair)[:,None],np.clip(old+(new_raw-old),0,255),new)
    if k in BALD: hc=np.median(col[good][(~face[good])&(xy[good,1]<a3[10,1])],0); y3=(V[f][...,1]*b[...,0]).sum(1); z3=z; bk=ss(-n[:,2],-.05,.25)*ss(y3,1-a3[152,1]*2/S+.02,1-a3[152,1]*2/S+.14)*(so[:,0]>so[:,2]*1.10); new=new*(1-bk[:,None])+hc[None]*(lum(old)/np.maximum(np.median(lum(old)[bk>.5]) if (bk>.5).any() else 1,1)).clip(.6,1.3)[:,None]*bk[:,None]*.9; print('뒤통수',int((bk>.5).sum()))
    if k not in ('fit','rog'):   # 뒷머리 색을 앞머리 색에 맞춘다
        y3=(V[f][...,1]*b[...,0]).sum(1); ch3=1-a3[152,1]*2/S; hf=(w>.9)&(~face[:])&(y3>1-a3[10,1]*2/S-.02)&(col[:,0]<=255); sk2=lambda c_:(np.abs(c_/np.maximum(lum(c_)[:,None],1)-(mu/lum(mu))[None]).sum(1)<.16)&(lum(c_)>med*.6)
        hb=(w<.1)&(n[:,2]<.15)&(y3>ch3+.12)&~sk2(new); sa=lambda c_:(c_.max(1)-c_.min(1))/np.maximum(c_.max(1),1); hf,hb=(hf&(sa(col)>.5)&(col[:,0]>col[:,2]*1.8),hb&(sa(new)>.35)) if k=='mec' else (hf,hb); r_=np.median(col[hf],0)/np.maximum(np.median(new[hb],0),1); r_=np.clip(r_,.7,1.45); print('뒷머리 비율',r_.round(2)); wb=(np.where(sa(new)>.35,1,0)[:] if k=='mec' else 1)*(ss(-n[:,2],-.35,.2)*ss(y3,ch3+.02,ch3+.16)*(1-w))[:,None]*(~sk2(new)) if False else 0; wb=((np.where(sa(new)>.35,1,0) if k=='mec' else 1)*ss(-n[:,2],-.35,.2)*ss(y3,ch3+.02,ch3+.16)*(1-w)*(~sk2(new)))[:,None]; new=new*(1+(r_[None]-1)*wb)
    if k=='fit': y3=(V[f][...,1]*b[...,0]).sum(1); sat=(new.max(1)-new.min(1))/np.maximum(new.max(1),1); e_=1-a3[10,1]*2/S; g_=(w<.5)&(sat<.22)&(y3<e_+.06-.25*np.maximum(-z,0)*0)&(z<.12); new=np.where((g_&(lum(new)>45)&(lum(new)<178))[:,None],np.array([30.,28.,27.]),new); print('흰 얼룩',int(g_.sum()))
    T2=T.copy(); T2[m]=new*(1-w[:,None])+np.clip(col,0,255)*w[:,None]
    big=cv2.medianBlur(np.clip(T2,0,255).astype(np.uint8),21).astype(np.float32); d=(T2[...,0]-T2[...,1])-(big[...,0]-big[...,1]); red=np.zeros((H,W),np.float32); red[m]=(1-w); s=ss(d,8,22)*red*(big.min(2)>70); s=cv2.GaussianBlur(s.astype(np.float32),(0,0),1.5)[...,None]; T2=T2*(1-s)+big*s
    # 형태도 사진 비율로
    fv=np.stack([rm(fld[...,i],p[:,0]/20,p[:,1]/20) for i in (0,1)],1); dd=(fv-p)*(2/S); dd[:,1]*=-1; zf=V[:,2].max(); keep=ss(V[:,2],zf*-.28,zf*.24); ny=1-nm*2/S; ty=1-my[0]*2/S; keep*=ss(V[:,1],ny+.03,ny+.22)*(1-ss(V[:,1],ty-.20,ty-.02)); V2=V.copy(); V2[:,:2]+=dd*keep[:,None]; print('옮김',np.abs(dd*keep[:,None]).max(0).round(3))
    key=np.round(V/.001).astype(np.int64); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel(); nv=inv.max()+1; X=np.zeros((nv,3)); X[inv]=V2; f2_=inv[F]; fn=np.cross(X[f2_[:,1]]-X[f2_[:,0]],X[f2_[:,2]]-X[f2_[:,0]]); Mn=np.zeros((nv,3)); [np.add.at(Mn,f2_[:,j],fn) for j in range(3)]; Mn/=np.linalg.norm(Mn,axis=1,keepdims=True)+1e-12
    I=np.concatenate([f2_[:,0],f2_[:,1],f2_[:,2]]); J=np.concatenate([f2_[:,1],f2_[:,2],f2_[:,0]]); Ad=csr_matrix((np.ones(2*len(I)),(np.r_[I,J],np.r_[J,I])),(nv,nv)); Ad.data[:]=1; dg=np.asarray(Ad.sum(1)).ravel()[:,None]; s0=Mn.copy(); s1=Mn
    for _ in range(10): s1=.4*s1+.6*(Ad@s1)/np.maximum(dg,1); s1/=np.linalg.norm(s1,axis=1,keepdims=True)+1e-12
    kf=(ss(X[:,2],zf*.1,zf*.45)*.75)[:,None]; Mn=s0*(1-kf)+s1*kf; Mn/=np.linalg.norm(Mn,axis=1,keepdims=True)+1e-12; N2=Mn[inv]; flip=(N2*N).sum(1)<-.2; N2[flip]=N[flip]
    lf=np.stack([rm(fld[...,i],a3[:,0]/20,a3[:,1]/20) for i in (0,1)],1); L3=np.stack([lf[:,0]*2/S-1,1-lf[:,1]*2/S],1)   # 옮긴 뒤의 특징점 자리
    return dict(P=V2,N=N2,UV=UV,F=F,T=np.clip(T2,0,255).astype(np.uint8),L=L3,T0=T.astype(np.uint8),P0=V,N0=N,ph=ph.astype(np.uint8))
if __name__=='__main__':
    for k in sys.argv[1:]:
        r=run(k); np.savez('/tmp/hd_'+k+'.npz',**{q:r[q] for q in ('P','N','UV','F','T','L')}); o=type('X',(),{})(); o.P,o.N,o.UV,o.F,o.T=r['P0'],r['N0'],r['UV'],r['F'],r['T0']; s=560; row=[cv2.resize(r['ph'],(s,s),interpolation=cv2.INTER_AREA),view(o,0,0,1,s)[0]]; o.P,o.N,o.T=r['P'],r['N'],r['T']; row+=[view(o,0,0,1,s,y)[0] for y in (0,-.6,.6,3.14)]; Image.fromarray(np.concatenate(row,1)).save(f'/tmp/bk_{k}.jpg',quality=91)
