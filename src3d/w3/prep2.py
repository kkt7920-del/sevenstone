# 3D 원본(glb/이름.glb) → out/이름.bin : 겉면만 남기고 줄인 뒤, 약속한 색의 밝기를 고르게 맞춘다
import sys; sys.path.insert(0,'/home/claude/w3src'); from prep import seen,spots,SIMP,S
from tint import masks
import trimesh,numpy as np,struct,subprocess,io,json,os
from PIL import Image,ImageDraw
CFG={} # 이름: {tris,tex,rot,cut,cap,mn,paint}
H=dict(tris=2600,tex=512); B=dict(tris=5600,tex=1024); G=dict(tris=1300,tex=512,cut=1,cap=.2); F=dict(tris=1900,tex=512,rot=90)
for k in 'armet norman kettle corin hood nasal furhat great wing skull horn crown plume king halo dark wrap'.split(): CFG[k]=dict(H)
for k in 'plate brig gamb scale lamel fur surco knight beast dragon rune lord demon range strap'.split(): CFG[k]=dict(B)
for k in 'plate leat fur scale rune lam demon beast'.split(): CFG['g_'+k]=dict(G)
for k in 'fold ride plate fur scale rune cuff demon'.split(): CFG['f_'+k]=dict(F)
CFG.update(sallet=dict(H),haul=dict(B,tris=6200),g_haul=dict(G,y=-.13),f_haul=dict(F))
for k,o in dict(g_leat=dict(cap=-.05,cn=.45),g_scale=dict(cap=.05,cn=.45),g_fur=dict(tris=1600,err=.06),f_fur=dict(tris=2200,err=.06),crown=dict(err=.05),skull=dict(err=.05),king=dict(err=.05,tris=3000),plume=dict(tris=3400,err=.03),lord=dict(err=.05),furhat=dict(err=.05)).items(): CFG[k].update(o)
PAINT={'f_fold':lambda c,n:c[:,1]>.30,'skull':lambda c,n:(c[:,2]>.02)&(c[:,1]>.02)&(np.abs(c[:,0])<.20),'beast':lambda c,n:(np.abs(c[:,0])<.26)&(c[:,1]>-.30)&(c[:,1]<.22)&(n[:,2]>.2),'knight':lambda c,n:(np.abs(c[:,0])<.21)&(c[:,1]>-.12)&(c[:,1]<.36)&(n[:,2]>.25)}
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def cls(a):   # 원본 그림에서 금 · 벽돌색 천 · 갈색 가죽을 가려낸다
    mx=a.max(-1); mn=a.min(-1); d=mx-mn; s=d/np.maximum(mx,.02); h=(a[...,1]-a[...,2])/np.maximum(d,1e-4)*60; y=(a*[.3,.55,.15]).sum(-1); w=(a[...,0]>=a[...,1]-.004)&(a[...,1]>=a[...,2]-np.where(s>.42,.45*d,.01))&(y>.012)
    st=ss(.27,.42,s)*w; g=st*ss(18,24,h)*ss(.15,.22,y); r=st*(1-ss(8,12.5,h))*ss(.50,.62,s); return g,r,np.clip(st-g-r,0,1)
CAN=np.array([[1,1,1],[1.26,1.0,.48],[2.25,.50,.36],[1.353,.896,.677]],np.float32)   # 바탕 · 금 · 천 · 끈 (밝기 1)
def run(n):
    c=CFG[n]; m=trimesh.load(S+'glb/'+n+'.glb',force='mesh'); V=np.array(m.vertices,np.float32); N=np.array(m.vertex_normals,np.float32); U=np.array(m.visual.uv,np.float32); U[:,1]=1-U[:,1]; I=np.array(m.faces,np.uint32)
    if c.get('rot'): V=np.stack([V[:,2],V[:,1],-V[:,0]],1); N=np.stack([N[:,2],N[:,1],-N[:,0]],1)
    k=seen(V,I,mn=c.get('mn',.12)); a0=len(I); I=I[k]
    if c.get('cap'): T=V[I]; fn=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-12; I=I[~((fn[:,1]>c.get('cn',.55))&(T[:,:,1].mean(1)>c['cap']))]
    if c.get('cut'): I=I[V[I].mean(1)[:,1]>c.get('y',-.10)]
    def pk(F):
        global V_,N_,U_
        used=np.unique(F); mp=np.zeros(len(V),np.uint32); mp[used]=np.arange(len(used)); return mp[F],V[used],N[used],U[used]
    I,V,N,U=pk(I); key=np.round(V*4000).astype(np.int64); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel(); acc=np.zeros((inv.max()+1,3)); np.add.at(acc,inv,N); sm=acc[inv]; sm/=np.linalg.norm(sm,axis=1,keepdims=True)+1e-9; N=np.where(((sm*N).sum(1)>.7)[:,None],sm,N).astype(np.float32)
    im=m.visual.material.baseColorTexture.convert('RGB'); a=np.asarray(im).astype(np.float32)/255; Z=a.shape[0]
    if n in('sallet','haul','g_haul','f_haul'): a=np.clip(a*(3.2 if n=='haul' else 2.2),0,1)
    # 밝기 맞춤: 쓰인 자리만 잰다
    M=Image.new('L',(Z,Z)); d=ImageDraw.Draw(M); P_=Image.new('L',(Z,Z)); dp=ImageDraw.Draw(P_); T=V[I]; ce=T.mean(1); fn=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-12; pn=PAINT[n](ce,fn) if n in PAINT else None
    for j,t in enumerate(U[I]*Z):
        q=[tuple(x) for x in t]; d.polygon(q,fill=255)
        if pn is not None and pn[j]: dp.polygon(q,fill=255,outline=255)
    use=np.asarray(M)>0; g,r,b=cls(a)
    if n in('furhat','fur'): b=np.clip(b+g*(a.max(-1)<.75),0,1); g=g*(a.max(-1)>=.75)
    y=(a*[.3,.55,.15]).sum(-1); mm=np.clip(1-g-r-b,0,1); med=lambda w,q=60:float(np.percentile(y[use&(w>.7)],q)) if (use&(w>.7)).sum()>400 else None
    if n in('lord','plume'):   # 그림에 찍힌 검은 녹 얼룩을 둘레의 쇠 색으로 메운다
        from scipy import ndimage as nd
        dark=(y<.55*np.percentile(y[use&(mm>.7)],60))&(r<.4)&use; kk=61 if n=='lord' else 41; cl=nd.grey_closing(np.where(r>.4,0,y),(kk,kk)); lb_,nn=nd.label(dark&(cl-y>.06)); 
        m=nd.binary_dilation(nd.binary_opening(lb_>0,iterations=2),iterations=4); W_=((~m)&(mm>.6)&use).astype(np.float32); sg=9 if n=='lord' else 7; f1=np.stack([nd.gaussian_filter(a[...,i]*W_,sg) for i in range(3)],2)/(nd.gaussian_filter(W_,sg)[...,None]+1e-3); ff=nd.gaussian_filter(m.astype(np.float32),1.2)[...,None]; a=np.clip(a*(1-ff)+f1*ff,0,1); g,r,b=cls(a); y=(a*[.3,.55,.15]).sum(-1); mm=np.clip(1-g-r-b,0,1)
    lm,lg,lr,lb=med(mm,88 if n=='strap' else 60),med(g),med(r),med(b); t4=[mm*(.36/lm if lm else 1),g*(.52/lg if lg else 1),r*(.24/lr if lr else 1),b*(.20/lb if lb else 1)]
    if pn is not None: w=(np.asarray(P_)>0)*1.; t4[2]=t4[2]+t4[0]*w*.68; t4[0]=t4[0]*(1-w)
    a=np.clip(sum((t*y)[...,None]*c for t,c in zip(t4,CAN)),0,1)
    fb='/dev/shm/w3/_%s.bin'%n; open(fb,'wb').write(struct.pack('<II',len(V),I.size)+V.astype('<f4').tobytes()+N.astype('<f4').tobytes()+I.astype('<u4').tobytes()+U.astype('<f4').tobytes()); o=subprocess.run(['node',SIMP,fb,str(c['tris']),str(c.get('err',.02))],capture_output=True,text=True).stdout.strip()
    I,V,N,U=pk(np.frombuffer(open(fb+'.o','rb').read(),'<u4').reshape(-1,3)); os.remove(fb); os.remove(fb+'.o')
    t=Image.fromarray((a*255).astype('uint8')); t=t.resize((c['tex'],)*2,Image.LANCZOS) if c['tex']!=Z else t; bf=io.BytesIO(); t.save(bf,'WEBP',quality=84,method=6)
    q=float(np.abs(V).max()); P=np.zeros((len(V),4),'<i2'); P[:,:3]=np.round(V/q*32767); Q=np.zeros((len(V),4),'i1'); Q[:,:3]=np.round(N*127); uv=np.clip(np.round(U*65535),0,65535).astype('<u2'); I=I.astype('<u2')
    D=[P.tobytes(),Q.tobytes(),uv.tobytes(),I.tobytes(),bf.getvalue()]; h=json.dumps({'n':len(V),'q':round(q,5),'l':[len(x) for x in D]}).encode(); h+=b' '*(-len(h)%4); D=[x+b'\0'*(-len(x)%4) for x in D]; out=struct.pack('<I',len(h))+h+b''.join(D); open(S+'out/'+n+'.bin','wb').write(out)
    print(n,'겉면 %d/%d'%(k.sum(),a0),o,len(V),'점',len(out)//1024,'KB','밝기',[x and round(x,2) for x in (lm,lg,lr,lb)],V.min(0).round(2),V.max(0).round(2),flush=True)
if __name__=='__main__':
    for n in sys.argv[1:] or [k for k in CFG if os.path.exists(S+'glb/'+k+'.glb') and not os.path.exists(S+'out/'+k+'.bin')]: run(n)
