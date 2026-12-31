# 새로 만든 몸을 전사 뼈대에 옮긴다: 관절마다 방향을 돌리고 뼈 길이만큼 늘이거나 줄여 관절끼리 정확히 맞춘다
import sys; sys.path.insert(0,'/home/claude/gear3d/cls/face'); from lib import *
C='/home/claude/gear3d/cls/'; TG=G(C+'sword1b.glb'); ts=TG.J['skins'][0]; TN=[TG.J['nodes'][i]['name'] for i in ts['joints']]; TM=TG.acc(ts['inverseBindMatrices']).reshape(-1,4,4); TJ={n:np.linalg.inv(TM[i].T)[:3,3] for i,n in enumerate(TN)}
CH={'Pelvis':'Spine1','Spine1':'Spine3','Spine2':'Spine3','Spine3':'Neck','Neck':'Head'}
for s in 'LR': CH.update({s+'_Collar':s+'_Shoulder',s+'_Shoulder':s+'_Elbow',s+'_Elbow':s+'_Wrist',s+'_Hip':s+'_Knee',s+'_Knee':s+'_Ankle'})
def rot(a,b): a=a/np.linalg.norm(a); b=b/np.linalg.norm(b); v=np.cross(a,b); c=a@b; K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+K+K@K/(1+c)
def load(k):
    g=G(C+k+'.glb'); s=g.J['skins'][0]; nd=g.J['nodes']; par={c:i for i,n in enumerate(nd) for c in n.get('children',[])}; nm=[nd[i]['name'] for i in s['joints']]; M=g.acc(s['inverseBindMatrices']).reshape(-1,4,4); J={n:np.linalg.inv(M[i].T)[:3,3] for i,n in enumerate(nm)}
    def std(i):
        while nd[i]['name'] not in TN: i=par[i]
        return nd[i]['name']
    mp=np.array([TN.index(std(i)) for i in s['joints']]); V=g.at('POSITION').astype(float); N=g.at('NORMAL').astype(float); Jt=g.at('JOINTS_0').astype(int); W=g.at('WEIGHTS_0').astype(float); W/=W.sum(1,keepdims=True)
    D=np.zeros((len(V),22)); np.add.at(D,(np.repeat(np.arange(len(V)),4),mp[Jt].ravel()),W.ravel()); return g,J,D,V,N
def xfer(k,out,o={}):
    g,J,D,V,N=load(k); T=TJ
    if 'Spine2' not in J: J['Spine2']=J['Spine1']*.5+J['Spine3']*.5 if 'Spine1' in J else J['Pelvis']*.4+J['Spine3']*.6
    for a,b in (('Spine1','Pelvis'),('Spine3','Spine2')):
        if a not in J: J[a]=J[b]*.6+J['Neck']*.4 if a=='Spine3' else J['Pelvis']*.6+J['Spine2']*.4
    X=[]
    for n in TN:
        R=np.eye(3); S=np.eye(3); c=CH.get(n)
        if c and c in J:
            a=J[c]-J[n]; b=T[c]-T[n]; limb=n[0] in 'LR' and n[1]=='_' and n[2:]!='Collar'
            if limb: R=rot(a,b); u=b/np.linalg.norm(b); f=np.linalg.norm(b)/np.linalg.norm(a); th=o.get('arm',1.) if n[2:] in('Shoulder','Elbow') else o.get('leg',1.); S=th*np.eye(3)+(f-th)*np.outer(u,u)
            elif n in('Pelvis','Spine1','Spine2','Spine3','Neck'): f=abs(b[1])/max(abs(a[1]),1e-3); f=float(np.clip(f,.5,1.6)); th=o.get('body',1.); S=np.diag([th,f,th])
        if n[2:]=='Wrist': R=X[TN.index(n[:2]+'Elbow')][0] if False else rot(J[n]-J[n[:2]+'Elbow'],T[n]-T[n[:2]+'Elbow']); S=np.eye(3)*o.get('hand',1.)
        if n[2:] in('Ankle','Foot'): S=np.eye(3)*o.get('foot',1.)
        if n=='Head': S=np.eye(3)*o.get('head',1.)
        X.append((R,S,J[n],T[n]+(np.array([0,-o.get('nk',0),0]) if n=='Head' else 0)))
    A=np.array([x[1]@x[0] for x in X]); t=np.array([x[3]-A[i]@x[2] for i,x in enumerate(X)]); B=np.array([np.linalg.inv(a).T for a in A])
    # 등뼈 무게를 높이로 다시 나눈다
    sp=[TN.index(q) for q in('Spine1','Spine2','Spine3')]; tot=D[:,sp].sum(1); P=np.einsum('ij,jkl,il->ik',D,A,V)+D@t
    if o.get('spine',1): y=[T[q][1] for q in('Spine1','Spine2','Spine3')]; h=np.clip(P[:,1],y[0],y[2]); w=np.stack([np.interp(h,y,e) for e in np.eye(3)],1); D[:,sp]=w*tot[:,None]; P=np.einsum('ij,jkl,il->ik',D,A,V)+D@t
    N2=np.einsum('ij,jkl,il->ik',D,B,N); N2/=np.linalg.norm(N2,axis=1,keepdims=True)+1e-9
    if o.get('post'): P,N2,D=o['post'](P,N2,D)
    i4=np.argsort(-D,1)[:,:4]; w4=np.take_along_axis(D,i4,1); w4/=w4.sum(1,keepdims=True); i4[w4<=0]=0
    write(out,g,P,N2,i4,w4); return P,D
def write(out,g,P,N,i4,w4,F=None,UV=None):
    J=json.loads(json.dumps(TG.J)); F=(g.acc(g.pr['indices']) if F is None else F).astype(np.uint32).ravel(); UV=g.at('TEXCOORD_0').astype(np.float32) if UV is None else UV.astype(np.float32); g.tex(); im=g.J['images'][g.im]; bv=g.J['bufferViews'][im['bufferView']]; img=bytes(g.B[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']])
    ib=TG.acc(ts['inverseBindMatrices']).astype(np.float32).tobytes(); nb=bytearray(); vs=[]; ac=[]
    def add(b,ct=None,ty=None,n=0,**k):
        while len(nb)%4: nb.append(0)
        vs.append({'buffer':0,'byteOffset':len(nb),'byteLength':len(b)}); nb.extend(b)
        if ct: ac.append({'bufferView':len(vs)-1,'componentType':ct,'type':ty,'count':n,**k}); return len(ac)-1
        return len(vs)-1
    n=len(P); P=P.astype(np.float32); at={'POSITION':add(P.tobytes(),5126,'VEC3',n,min=P.min(0).tolist(),max=P.max(0).tolist()),'NORMAL':add(N.astype(np.float32).tobytes(),5126,'VEC3',n),'TEXCOORD_0':add(UV.tobytes(),5126,'VEC2',n),'JOINTS_0':add(i4.astype(np.uint16).tobytes(),5123,'VEC4',n),'WEIGHTS_0':add(w4.astype(np.float32).tobytes(),5126,'VEC4',n)}
    ix=add(F.tobytes(),5125,'SCALAR',len(F)); mm=add(ib,5126,'MAT4',22); iv=add(img)
    pr=J['meshes'][0]['primitives'][0]; pr['attributes']=at; pr['indices']=ix; pr['material']=0; J['meshes'][0]['primitives']=[pr]; J['skins'][0]['inverseBindMatrices']=mm; J['images']=[{'bufferView':iv,'mimeType':im.get('mimeType','image/png')}]; J['textures']=[{'source':0}]; J['materials']=[{'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.8}}]; J.pop('samplers',None); J.pop('animations',None); J['accessors']=ac; J['bufferViews']=vs; J['buffers']=[{'byteLength':len(nb)}]
    for q in('extensionsUsed','extensionsRequired'): J.pop(q,None)
    while len(nb)%4: nb.append(0)
    J['buffers'][0]['byteLength']=len(nb); j=json.dumps(J,separators=(',',':')).encode(); j+=b' '*(-len(j)%4); open(out,'wb').write(b'glTF'+struct.pack('<II',2,28+len(j)+len(nb))+struct.pack('<I',len(j))+b'JSON'+j+struct.pack('<I',len(nb))+b'BIN\0'+bytes(nb))
OPT={'alu':('alu0',dict(nk=.02)),'alc':('alc0',dict(nk=.02)),'mag':('magef',dict(nk=.02)),'tam':('tamerf',dict(nk=.02)),'elm':('elemf',dict(nk=.02)),'dru':('druid0',dict(nk=.0)),'mec':('mechf',dict(nk=.02)),'ibo':('ibot0',dict(nk=.02)),'war':('rwar0',dict(nk=.02)),'lan':('rlan0',dict(nk=.02)),'arc':('rarc0',dict(nk=.02)),'inq':('rinq0',dict(nk=.02)),'rng':('rrng0',dict(nk=.02))}
if __name__=='__main__':
    for k in sys.argv[1:] or OPT: P,_=xfer(OPT[k][0],C+f'x_{k}.glb',OPT[k][1]); print(k,P.min(0).round(3),P.max(0).round(3))
