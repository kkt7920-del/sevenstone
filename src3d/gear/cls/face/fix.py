import sys; from lib import *; from look import S; import cv2
from scipy.interpolate import RBFInterpolator
from scipy.sparse import csr_matrix
META=json.load(open('meta.json'))
P={ # 3D 굴곡의 자리 → 원본 그림의 자리 (700칸 눈금)
'tamer':([(170,290,185,290),(245,297,275,290),(308,305,338,308),(415,300,490,300),(487,297,555,290),(565,290,640,280),(350,300,415,300),(362,445,415,440),(300,460,348,455),(425,460,485,455),(362,488,418,483),(262,553,310,545),(360,563,418,560),(465,552,527,545),(360,608,418,607),(380,30,430,30),(170,620,212,620),(560,620,612,620),(100,420,138,420),(620,420,688,420),(360,690,418,690)],
 [(290,60),(420,15),(520,60),(575,200),(608,420),(556,615),(450,690),(360,705),(270,690),(175,610),(115,460),(95,335),(190,262),(255,165)]),
'elem':([(135,330,135,310),(213,338,215,308),(285,345,290,318),(415,342,415,312),(487,338,482,305),(565,328,570,300),(345,345,350,315),(345,425,350,440),(285,440,285,465),(405,440,415,465),(345,457,350,488),(230,540,235,538),(345,553,352,548),(464,537,475,532),(345,603,352,600),(230,262,230,225),(480,262,490,225),(375,60,370,50),(165,620,165,620),(525,620,530,620),(75,420,100,420),(620,420,610,420),(350,690,350,690)],
 [(300,110),(380,50),(480,100),(540,160),(580,260),(612,380),(596,480),(530,610),(440,690),(350,710),(260,690),(165,610),(90,480),(85,425),(155,315),(230,195)]),
'mage':([(140,262,165,212),(205,272,238,222),(280,278,300,228),(365,275,415,225),(455,268,490,215),(535,262,560,210),(325,275,355,230),(328,430,365,370),(272,445,305,392),(393,445,435,390),(330,468,365,412),(236,522,268,490),(340,524,368,487),(450,520,475,487),(340,572,368,530),(190,208,200,165),(288,240,312,192),(362,240,405,192),(455,206,515,158),(340,690,365,665),(90,400,115,350),(600,400,600,350),(160,580,160,540),(560,570,560,540)],
 [(300,25),(350,65),(395,125),(460,205),(530,290),(590,400),(556,560),(450,660),(340,692),(240,660),(160,580),(95,410),(115,325),(195,195),(235,115)]),
'mech':([(155,350,170,350),(235,352,262,355),(318,372,335,375),(437,368,470,365),(525,350,540,352),(618,332,635,330),(378,350,400,350),(385,510,400,500),(310,540,335,535),(465,543,470,530),(390,568,400,560),(250,605,265,600),(390,622,400,620),(525,600,530,597),(390,650,400,645),(100,420,112,420),(685,420,685,420),(145,640,150,640),(640,640,650,640),(400,790,400,790),(220,300,250,312),(545,300,540,310)],
 [(100,320),(200,300),(320,290),(355,235),(385,195),(425,240),(470,288),(600,296),(680,300),(688,400),(665,560),(630,650),(560,745),(400,800),(240,755),(150,650),(112,500)])}
def rm(a,x,y): return np.concatenate([cv2.remap(a,x[i:i+20000,None].astype(np.float32),y[i:i+20000,None].astype(np.float32),cv2.INTER_LINEAR)[:,0] for i in range(0,len(x),20000)])
LIFT={'tamer':.72,'elem':.80,'mage':.62,'mech':.92}; SAT={'tamer':1.12,'elem':1.25,'mage':1.05,'mech':1.0}
def run(k,nk,out,normal=.85,erode=16):
    pts,poly=P[k]; M=META[nk]; g=G(f'../{nk}.glb'); V=g.at('POSITION').astype(float); N0=g.at('NORMAL'); UV=g.at('TEXCOORD_0').astype(float); F=g.acc(g.pr['indices']).reshape(-1,3).astype(np.int64); T=np.asarray(g.tex()).astype(np.float32); H,W=T.shape[:2]
    p=np.stack([(V[:,0]-M['cx'])/M['w']*S/2+S/2,(M['cy']-V[:,1])/M['w']*S/2+S/2],1)
    Z=V[:,2]; HH=900; c=p[F]; near=((c[...,0].max(1)>0)&(c[...,0].min(1)<S)&(c[...,1].max(1)>0)&(c[...,1].min(1)<HH)); Fk=F[near]
    _,_,zb=raster(p,Z,Fk,S,HH)
    mk=np.zeros((HH,S),np.uint8); cv2.fillPoly(mk,[np.array(poly,np.int32)],255); wt=np.clip(cv2.distanceTransform(mk,cv2.DIST_L2,5)/erode,0,1); wt=wt*wt*(3-2*wt)
    # UV 공간에서 굽기
    q=np.array([wt[min(max(int(y),0),HH-1),min(max(int(x),0),S-1)] for x,y in p]); sel=(q[Fk]>0).any(1)|False; e1=V[Fk[:,1]]-V[Fk[:,0]]; e2=V[Fk[:,2]]-V[Fk[:,0]]; n=np.cross(e1,e2); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12; sel&=n[:,2]>-.75
    Fs=Fk[sel]; idx,bc,_=raster(UV*[W,H],np.zeros(len(V)),Fs,W,H,both=True); m=idx>=0; f=Fs[idx[m]]; b=bc[m]; xy=(p[f]*b[...,None]).sum(1); z=(Z[f]*b).sum(1); nz=(n[sel][idx[m]])[:,2]
    xi=np.clip(xy[:,0].astype(int),0,S-1); yi=np.clip(xy[:,1].astype(int),0,HH-1); vis=z>zb[yi,xi]-M['w']*np.where(nz>.08,.06,.3)
    w=rm(wt.astype(np.float32),xy[:,0],xy[:,1])*vis*np.clip((nz+.75)/.3,0,1)
    a=np.array(pts,float); rb=RBFInterpolator(a[:,:2],a[:,2:],smoothing=60,kernel='thin_plate_spline'); uvq=rb(xy)
    im=Image.open(f'../{k}_front.webp').convert('RGBA'); bg=Image.new('RGBA',im.size,(200,150,120,255)); bg.alpha_composite(im); R=np.asarray(bg.convert('RGB')).astype(np.float32); K=4; R=cv2.resize(R,None,fx=K,fy=K,interpolation=cv2.INTER_LANCZOS4); R=np.clip(R+.45*(R-cv2.GaussianBlur(R,(0,0),3)),0,255)
    sx=(M['ix']-M['iw']+uvq[:,0]*2*M['iw']/S)*K; sy=(M['iy']-M['iw']+uvq[:,1]*2*M['iw']/S)*K; col=rm(R,sx,sy)
    # 피부 밝기를 목·귀와 맞춘다: 경계 띠의 평균색 비율
    old=T[m]; ring=(w>.05)&(w<.6)&(old.min(1)>70)&(col.min(1)>70); gain=np.median(old[ring],0)/np.median(col[ring],0); gain=np.clip(gain,.7,1.3); print(k,'texels',int((w>0).sum()),'gain',gain.round(2)); col=np.clip(col*gain,0,255); Y=np.clip(col@np.array([.3,.59,.11],np.float32)/255,.02,1)[:,None]; col=np.clip(col*Y**(LIFT[k]-1),0,255); gy=(col@np.array([.3,.59,.11],np.float32))[:,None]; col=np.clip(gy+(col-gy)*SAT[k],0,255)
    T2=T.copy(); T2[m]=old*(1-w[:,None])+col*w[:,None]
    # 울퉁불퉁한 음영을 줄인다: 얼굴 법선만 부드럽게
    key=np.round(V/ (M['w']*.002)).astype(np.int64); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel(); nv=inv.max()+1; Nn=np.zeros((nv,3)); np.add.at(Nn,inv,N0.astype(float)); I=np.concatenate([inv[F[:,0]],inv[F[:,1]],inv[F[:,2]]]); Jj=np.concatenate([inv[F[:,1]],inv[F[:,2]],inv[F[:,0]]]); fw=np.concatenate([q[F[:,0]]*q[F[:,1]],q[F[:,1]]*q[F[:,2]],q[F[:,2]]*q[F[:,0]]])>0; A=csr_matrix((np.ones(fw.sum()*2),(np.r_[I[fw],Jj[fw]],np.r_[Jj[fw],I[fw]])),(nv,nv)); A.data[:]=1; dg=np.asarray(A.sum(1)).ravel()
    s=Nn/(np.linalg.norm(Nn,axis=1,keepdims=True)+1e-9); s0=s.copy()
    for _ in range(25): t=A@s; t=np.where(dg[:,None]>0,.4*s+.6*t/np.maximum(dg[:,None],1),s); s=t/(np.linalg.norm(t,axis=1,keepdims=True)+1e-9)
    front=(V[:,2]>zb[np.clip(p[:,1].astype(int),0,HH-1),np.clip(p[:,0].astype(int),0,S-1)]-M['w']*.12); ww=(q*normal*front)[:,None]; N2=N0*(1-ww)+s[inv]*ww; N2/=np.linalg.norm(N2,axis=1,keepdims=True)+1e-9
    ac=g.J['accessors'][g.pr['attributes']['NORMAL']]; v=g.J['bufferViews'][ac['bufferView']]; o=v.get('byteOffset',0)+ac.get('byteOffset',0); raw=N2.astype(np.float32).tobytes(); g.B[o:o+len(raw)]=raw
    bio=io.BytesIO(); Image.fromarray(np.clip(T2+.5,0,255).astype(np.uint8)).save(bio,'WEBP' if 'webp' in g.J['images'][g.im].get('mimeType','') else 'PNG',**({'quality':96,'method':6} if 'webp' in g.J['images'][g.im].get('mimeType','') else {})); d=bio.getvalue()
    im_=g.J['images'][g.im]; im_['mimeType']='image/webp' if 'webp' in im_.get('mimeType','') else 'image/png'
    nb=bytearray()
    for vi,vw in enumerate(g.J['bufferViews']):
        o=vw.get('byteOffset',0); x=d if vi==im_['bufferView'] else bytes(g.B[o:o+vw['byteLength']])
        while len(nb)%4: nb.append(0)
        vw['byteOffset']=len(nb); vw['byteLength']=len(x); nb+=x
    g.B=nb
    while len(g.B)%4: g.B.append(0)
    g.J['buffers'][0]['byteLength']=len(g.B); j=json.dumps(g.J,separators=(',',':')).encode(); j+=b' '*(-len(j)%4)
    open(out,'wb').write(b'glTF'+struct.pack('<II',2,28+len(j)+len(g.B))+struct.pack('<I',len(j))+b'JSON'+j+struct.pack('<I',len(g.B))+b'BIN\0'+bytes(g.B))
if __name__=='__main__':
    for k in (sys.argv[1:] or P): run(k,{'mage':'magen0','tamer':'tamern0','elem':'elemn0','mech':'mech0'}[k],f'../{k}f.glb')
