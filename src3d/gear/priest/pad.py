# 사제 원래 그림: 조각 사이 빈틈을 옆 색으로 번지게 해 이음매의 검은 점을 없앤다
import sys,json,io,os,numpy as np,cv2; sys.path.insert(0,'/home/claude/gear3d')
from PIL import Image
sys.path.insert(0,'/home/claude/deploy3'); from bundle import read_wasm,write_bin,bin_to_wasm
O='/home/claude/gear3d/out/'
def pad(T,ok):
    out=T.astype(np.float32); f=ok.astype(np.float32); src=out*f[...,None]; res=out.copy(); done=ok.copy()
    for s in (1.2,2.5,5,10): g=cv2.GaussianBlur(f,(0,0),s); b=cv2.GaussianBlur(src,(0,0),s)/np.maximum(g,1e-5)[...,None]; k=(~done)&(g>.02); res[k]=b[k]; done|=k
    return np.clip(res,0,255).astype(np.uint8)
if __name__=='__main__':
    d=dict(read_wasm(O+'g_prs.wasm')); T=np.array(Image.open(io.BytesIO(d['webp'])).convert('RGB')); im=T.copy()
    # 원본 겉면과 색을 견주어 그림 좌표가 어긋난 면을 찾고, 가장 가까운 원본 면의 그림 좌표로 바로잡는다
    from scipy.spatial import cKDTree
    m=json.loads(d['man']); P=np.frombuffer(d['pos'],'<i2').reshape(-1,4); U=np.frombuffer(d['uv'],'<u2').reshape(-1,2); I=np.frombuffer(d['idx'],'<u2').reshape(-1,3).copy(); p=P[:,:3]/32767*m['q']; u=U/65535
    R=np.load('/tmp/prx/ref.npz'); rp,ru,ri=R['p'].astype(float),R['u'].astype(float),R['i']; S=T.shape[0]; G=cv2.GaussianBlur(T,(0,0),2.2).astype(float); smp=lambda q:G[np.clip((q[:,1]*S).astype(int),0,S-1),np.clip((q[:,0]*S).astype(int),0,S-1)]
    fn=np.cross(rp[ri[:,1]]-rp[ri[:,0]],rp[ri[:,2]]-rp[ri[:,0]]); fa=np.linalg.norm(fn,axis=1); ok=fa>1e-12; ri=ri[ok]; fn=fn[ok]/fa[ok][:,None]; Bc=np.array([(1/3,1/3,1/3),(.7,.15,.15),(.15,.7,.15),(.15,.15,.7)]); RP=np.concatenate([(rp[ri]*b[:,None]).sum(1) for b in Bc]); RF=np.tile(np.arange(len(ri)),4); tr=cKDTree(RP)
    sn=np.cross(p[I[:,1]]-p[I[:,0]],p[I[:,2]]-p[I[:,0]]); sa=np.linalg.norm(sn,axis=1); sn/=np.maximum(sa,1e-12)[:,None]
    # 원본 점에서 벗어난 점(가시)이 있는지
    dv,_=cKDTree(rp).query(p); print('원본에서 가장 먼 점',round(float(dv.max()),4))
    near=np.zeros((4,len(I)),int); diff=np.zeros((4,len(I)))
    for bi,b in enumerate(Bc):
        c=(p[I]*b[:,None]).sum(1); KN=150; _,K=tr.query(c,k=KN); F=RF[K]
        def bary(f,c):
            t=ri[f]; A0,A1,A2=rp[t[...,0]],rp[t[...,1]],rp[t[...,2]]; v0,v1,v2=A1-A0,A2-A0,c-A0; e=lambda u,v:(u*v).sum(-1); d00,d01,d11,d20,d21=e(v0,v0),e(v0,v1),e(v1,v1),e(v2,v0),e(v2,v1); de=np.maximum(d00*d11-d01*d01,1e-18); x=np.clip((d11*d20-d01*d21)/de,0,1); y=np.clip((d00*d21-d01*d20)/de,0,1); w=np.maximum(x+y,1); x=x/w; y=y/w; return x,y,np.linalg.norm(A0+v0*x[...,None]+v1*y[...,None]-c,axis=-1)
        _,_,D_=bary(F,c[:,None,:]); dt=np.einsum('nkj,nj->nk',fn[F],sn); sc=D_+(dt<.35)*.03+(1-dt)*.0008; f=F[np.arange(len(I)),sc.argmin(1)]; near[bi]=f; t=ri[f]; x,y,_=bary(f,c)
        ur=ru[t[:,0]]*(1-x-y)[:,None]+ru[t[:,1]]*x[:,None]+ru[t[:,2]]*y[:,None]; diff[bi]=np.abs(smp(ur)-smp((u[I]*b[:,None]).sum(1))).max(1)
    bad=(diff.max(0)>34)|(np.sort(diff,0)[-2]>24); n=len(P); src=[];uu=[]
    for t in np.where(bad)[0]:
        # 가운데와 가장 가까운 원본 면의 그림 좌표를 그대로 늘려 세 점에 준다
        f=near[0][t]; q=ri[f]; a,b,c=rp[q]; e=np.stack([b-a,c-a]); G2=e@e.T; inv=np.linalg.pinv(G2); 
        for i in I[t]: xy=inv@(e@(p[i]-a)); xy=np.clip(xy,-6,7); uu.append(ru[q[0]]*(1-xy.sum())+ru[q[1]]*xy[0]+ru[q[2]]*xy[1])
        # 너무 멀리 번지면 가운데 쪽으로 모은다
        w=np.array(uu[-3:]); m0=ru[q].mean(0); r0=np.abs(w-m0).max(); lim=.010; 
        if r0>lim: uu[-3:]=list(m0+(w-m0)*lim/r0)
        src+=list(I[t]); I[t]=[n+len(src)-3,n+len(src)-2,n+len(src)-1]
    src=np.array(src); uu=np.round(np.clip(np.array(uu),0,1)*65535)
    for k,ty,c in (('pos','<i2',4),('nor','i1',4),('J','u1',4),('W','u1',4)): a=np.frombuffer(d[k],ty).reshape(-1,c); d[k]=np.concatenate([a,a[src]]).tobytes()
    d['uv']=np.concatenate([U,uu.astype('<u2')]).tobytes(); d['idx']=I.astype('<u2').tobytes(); m['n']=n+len(src); d['man']=json.dumps(m).encode(); print('고친 면',int(bad.sum()),'/',len(I),'점',m['n'])
    # 치마의 겉감과 안감, 무릎의 바지와 장화가 똑같이 휘도록: 가까운 점들의 뼈 무게를 자리만 보고 고르게 나눈다
    ps=np.frombuffer(d['pos'],'<i2').reshape(-1,4).copy(); pp=ps[:,:3]/32767*m['q']; nr=np.frombuffer(d['nor'],'i1').reshape(-1,4)[:,:3]/127; JJ=np.frombuffer(d['J'],'u1').reshape(-1,4).copy(); WW=np.frombuffer(d['W'],'u1').reshape(-1,4).copy(); on=json.load(open(O+'bind_war.json'))['o']; nb=len(on)
    A=np.zeros((len(pp),nb),np.float32); [np.add.at(A,(np.arange(len(pp)),JJ[:,c]),WW[:,c]/255.) for c in range(4)]
    arm=A[:,[i for i,x in enumerate(on) if any(q in x for q in('Shoulder','Elbow','Wrist','Collar','Hand'))]].sum(1)>.3; sd=np.sign(pp[:,0]+1e-6)
    # 다리 축에서 떨어진 거리로 치마를 가려낸다
    hx=.062; yy=pp[:,1]; ld=np.hypot(np.abs(pp[:,0])-np.interp(yy,[-.30,-.05],[.066,.060]),pp[:,2]+.004); rl=np.interp(yy,[-.26,-.20,-.12,-.06],[.056,.060,.064,.050]); ro=np.hypot(pp[:,0],pp[:,2]+.004); sk=(~arm)&(yy<-.045)&(yy>-.262)&((ld>rl+.004)|(ro>.125))
    # 밖에서 보이는 점을 둘레 스무 방향의 깊이 그림으로 가려낸다 → 안 보이는 것은 안감과 치마 속 허벅지
    fc=I[(pp[I][:,:,1].max(1)<.02)&(pp[I][:,:,1].min(1)>-.40)&(~arm[I].any(1))]; vis=np.zeros(len(pp),bool); R_=420; sc=R_/.42
    for a in np.arange(0,2*np.pi,2*np.pi/20):
        ca,sa=np.cos(a),np.sin(a); X_=pp[:,0]*ca-pp[:,2]*sa; Z_=pp[:,0]*sa+pp[:,2]*ca; qx=(X_+.21)*sc; qy=(.01-pp[:,1])*sc; D_=np.full((R_,R_),-9.,np.float32)
        for t in fc:
            x,y,z=qx[t],qy[t],Z_[t]; x0,x1=int(max(0,np.floor(x.min()))),int(min(R_,np.ceil(x.max())+1)); y0,y1=int(max(0,np.floor(y.min()))),int(min(R_,np.ceil(y.max())+1))
            if x1<=x0 or y1<=y0: continue
            dt_=(x[1]-x[0])*(y[2]-y[0])-(x[2]-x[0])*(y[1]-y[0])
            if abs(dt_)<1e-9: continue
            gx,gy=np.meshgrid(np.arange(x0,x1),np.arange(y0,y1)); u_=((gx-x[0])*(y[2]-y[0])-(x[2]-x[0])*(gy-y[0]))/dt_; v_=((x[1]-x[0])*(gy-y[0])-(gx-x[0])*(y[1]-y[0]))/dt_; k_=(u_>=-.05)&(v_>=-.05)&(u_+v_<=1.05); z_=(1-u_-v_)*z[0]+u_*z[1]+v_*z[2]; s_=D_[y0:y1,x0:x1]; k_&=z_>s_; s_[k_]=z_[k_]
        xi=np.clip(qx.round().astype(int),1,R_-2); yi=np.clip(qy.round().astype(int),1,R_-2); m_=np.minimum.reduce([D_[yi+a_,xi+b_] for a_ in(-1,0,1) for b_ in(-1,0,1)]); vis|=(Z_>m_-.0025)
    reg=(~arm)&(yy<-.045)&(yy>-.262); src=sk&vis; hidn=reg&~vis; print('겉치마',int(src.sum()),'가려진 점',int(hidn.sum()))
    def smooth_(sel,src,sg,rad,side):
        t=cKDTree(pp[src]); si=np.where(src)[0]; out=A[sel].copy()
        for a,i in enumerate(np.where(sel)[0]):
            l=t.query_ball_point(pp[i],rad)
            if len(l)<4: l=t.query(pp[i],k=12)[1]
            j=si[l]; 
            if side: j=j[sd[j]==sd[i]]
            if len(j)==0: continue
            w=np.exp(-((pp[j]-pp[i])**2).sum(1)/(2*sg*sg))+1e-6; out[a]=(A[j]*w[:,None]).sum(0)/w.sum()
        return out
    n1=smooth_(src,src,.020,.050,0); rd=np.stack([pp[:,0],np.zeros(len(pp)),pp[:,2]+.004],1); rd/=np.maximum(np.linalg.norm(rd,axis=1),1e-6)[:,None]; lin=hidn&((nr*rd).sum(1)<-.10); thg=hidn&~lin
    A2=A.copy(); A2[src]=n1; A=A2; n3=smooth_(hidn,src,.022,.050,0); own=np.where(thg,np.clip((-.222-yy)/.040,0,1),0)[hidn][:,None]; A[hidn]=n3*(1-own)+A[hidn]*own
    kn=(~arm)&(~src)&(~hidn)&(yy<-.215)&(yy>-.365); n2=smooth_(kn,kn,.014,.036,1); A[kn]=n2; print('안감',int(lin.sum()),'속 허벅지',int(thg.sum()),'무릎',int(kn.sum()))
    pp[lin]-=rd[lin]*.006; ax_=np.interp(yy,[-.30,-.05],[.066,.060])*sd; dx_=pp[:,0]-ax_; dz_=pp[:,2]+.004; rr=np.maximum(np.hypot(dx_,dz_),1e-6); am=np.interp(yy,[-.262,-.235,-.10,-.055],[0,1,1,.4]); kk=np.where(thg,1-np.clip(am*.015/rr,0,.5),1); pp[:,0]=ax_+dx_*kk; pp[:,2]=-.004+dz_*kk; ch0=src|hidn|kn
    ps[:,:3]=np.clip(np.round(pp/m['q']*32767),-32767,32767); d['pos']=ps.tobytes(); ch=ch0; o4=np.argsort(-A[ch],1)[:,:4]; w4=np.take_along_axis(A[ch],o4,1); w4/=w4.sum(1,keepdims=True); w4=np.floor(w4*255); w4[:,0]+=255-w4.sum(1); JJ[ch]=o4; WW[ch]=w4; d['J']=JJ.tobytes(); d['W']=WW.tobytes()
    q_=np.load('/tmp/prx/uvm.npz'); M_=q_['M'].astype(np.float32); Zt=q_['Z']; im=im.copy(); hs=im.astype(np.float32); lg=(Zt<255)&(np.abs(M_[...,0])<.13)&(M_[...,1]<-.285)&(M_[...,1]>-.352); wav=.0022*np.sin(np.arctan2(M_[...,2],np.abs(M_[...,0])-.066)*3); ct=-.316+wav; wt=cv2.GaussianBlur(im,(0,0),1.5)[...,2].astype(int)>70; lu=hs.mean(2); wm=np.median(lu[lg&wt]); bw=lg&~wt&(M_[...,1]<-.322); bm=np.median(im[bw],0); 
    a_=np.clip((ct-M_[...,1])/.0012+.5,0,1)*lg*wt; c_=bm*np.clip(lu/wm,.55,1.25)[...,None]; dk=np.exp(-((M_[...,1]-ct+.0035)/.0016)**2)*.35; c_=c_*(1-dk[...,None]); im=np.clip(hs*(1-a_[...,None])+c_*a_[...,None],0,255)
    b_=np.clip((M_[...,1]-ct)/.0012+.5,0,1)*lg*(~wt); wm3=np.median(hs[lg&wt],0); im=np.clip(im*(1-b_[...,None])+wm3*np.clip(lu/max(1,np.median(lu[bw])),.75,1.05)[...,None]*b_[...,None],0,255).astype(np.uint8); print('장화 경계 다시 칠함',int((a_>.5).sum()),int((b_>.5).sum()))
    import helmshape as HS_; hv=np.zeros(len(pp),bool); hv[I[(m['ranges'][3][0])//3:sum(m['ranges'][3])//3]]=True   # 너무 긴 코를 다듬는다
    wn=hv*np.exp(-(np.maximum(np.abs(pp[:,0]-.004)-.010,0)/.006)**2)*np.clip((pp[:,1]-.206)/.010,0,1)*np.clip((.262-pp[:,1])/.016,0,1); zb=.0545; dz_=np.maximum(pp[:,2]-zb,0); pp[:,2]-=wn*dz_*.42; ps=np.frombuffer(d['pos'],'<i2').reshape(-1,4).copy(); ps[:,:3]=np.clip(np.round(pp/m['q']*32767),-32767,32767); d['pos']=ps.tobytes()
    I=np.frombuffer(d['idx'],'<u2').reshape(-1,3).copy(); a0,n0=m['ranges'][3]; F=I.reshape(-1)[a0:a0+n0].reshape(-1,3); h=HS_.hidden(pp[F].mean(1)); I.reshape(-1)[a0:a0+n0]=np.concatenate([F[~h],F[h]]).ravel(); d['idx']=I.astype('<u2').tobytes(); print('투구 아래 가리는 면',int(h.sum()),'/',len(F))
    m['cull']=1; m['hatn']=int((~h).sum()*3); d['man']=json.dumps(m).encode()   # 투구가 머리를 통째로 덮는다
    r,w=cv2.imencode('.webp',im[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,90]); d['webp']=w.tobytes(); write_bin(O+'t.bin',{k:(v if isinstance(v,bytes) else bytes(v)) for k,v in d.items()}); bin_to_wasm(O+'t.bin',O+'g_prs.wasm'); os.remove(O+'t.bin'); print(os.path.getsize(O+'g_prs.wasm')//1024,'K')
