# 도적 몸의 팔을 전사 뼈 방향에 맞춘다. 팔을 벌린 자세로 만든 몸을 옮길 때 관절 자리만 맞춰 팔 살이 뼈와 39도 어긋나 있던 것을 바로잡는다
#   body 를 새로 만들었으면 다시 돌린다.  g_rog.wasm, g_ov?.wasm (어깨판 등 보호구) 를 고쳐 쓴다. man.af = 고친 표시
import sys,json,struct,os,shutil,numpy as np
sys.path.insert(0,'/home/claude/deploy3'); from bundle import read_wasm,write_bin,bin_to_wasm
O='/home/claude/gear3d/out/'; BK=json.load(open(O+'bind_war.json')); N=BK['o']; JW={n:np.linalg.inv(np.array(BK['b'][n]).reshape(4,4).T)[:3,3] for n in N}
def joints(p):
    d=open(p,'rb').read(); n=struct.unpack('<I',d[12:16])[0]; j=json.loads(d[20:20+n]); b=d[28+n:]; s=j['skins'][0]; a=j['accessors'][s['inverseBindMatrices']]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); M=np.frombuffer(b[o:o+64*a['count']],'<f4').reshape(-1,4,4); return {j['nodes'][k]['name']:np.linalg.inv(M[i].T)[:3,3] for i,k in enumerate(s['joints'])}
JR=joints('/home/claude/gear3d/cls/rogue1.glb'); u=lambda J,a,b:(lambda d:d/np.linalg.norm(d))(J[b]-J[a])
def rot(a,b): v=np.cross(a,b); c=a@b; K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+K+K@K/(1+c)
R={n:np.eye(3) for n in N}
for s in 'RL': R[s+'_Shoulder']=rot(u(JR,s+'_Shoulder',s+'_Elbow'),u(JW,s+'_Shoulder',s+'_Elbow')); R[s+'_Elbow']=R[s+'_Wrist']=rot(u(JR,s+'_Elbow',s+'_Wrist'),u(JW,s+'_Elbow',s+'_Wrist'))
for s in 'RL': print(s,'위팔',round(np.degrees(np.arccos((np.trace(R[s+'_Shoulder'])-1)/2))),'아래팔',round(np.degrees(np.arccos((np.trace(R[s+'_Elbow'])-1)/2))),'도')
RM=np.array([R[n] for n in N]); T=np.array([JW[n]-R[n]@JW[n] for n in N])
for k in ['rog']+['ov'+c for c in 'NRELMS']:
    f=O+f'g_{k}.wasm'; r=read_wasm(f); m=json.loads(r['man'])
    if m.get('af'): print(k,'이미 고침'); continue
    shutil.copy(f,f'/tmp/{os.path.basename(f)}.before'); r=dict(r); P=np.frombuffer(r['pos'],'<i2').reshape(-1,4).copy(); Q=np.frombuffer(r['nor'],'i1').reshape(-1,4).copy(); J=np.frombuffer(r['J'],'u1').reshape(-1,4); W=np.frombuffer(r['W'],'u1').reshape(-1,4)/255.; W=W/W.sum(1,keepdims=True)
    p=P[:,:3]*(m['q']/32767); n=Q[:,:3]/127.; p2=np.einsum('ij,ijkl,il->ik',W,RM[J],p)+np.einsum('ij,ijk->ik',W,T[J]); n2=np.einsum('ij,ijkl,il->ik',W,RM[J],n); n2/=np.linalg.norm(n2,axis=1,keepdims=True)+1e-9
    q=float(max(abs(p2).max(),1e-6)); P[:,:3]=np.round(p2/q*32767); Q[:,:3]=np.round(n2*127); r['pos']=P.tobytes(); r['nor']=Q.tobytes(); m['q']=q; m['af']=1
    if 'grip' in m:
        for s in 'RL': g=np.array(m['grip'][s]).reshape(3,4); m['grip'][s]=(R[s+'_Wrist']@g).reshape(-1).tolist()
    r['man']=json.dumps(m).encode(); write_bin(O+'t.bin',r); bin_to_wasm(O+'t.bin',f); os.remove(O+'t.bin'); print(k,os.path.getsize(f),'움직인 점',int((np.linalg.norm(p2-p,axis=1)>.002).sum()))
