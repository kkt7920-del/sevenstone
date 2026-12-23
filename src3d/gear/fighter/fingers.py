# 손가락 뼈(bone_10~12, 17~19)를 손목 뼈에 합쳐 전사와 같은 22개 뼈로 맞춘다 (fighter1.glb 를 고쳐 쓴다)
import json,struct,numpy as np
F='/home/claude/gear3d/cls/fighter1.glb'; b=open(F,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; g=json.loads(b[20:20+n]); B=bytearray(b[28+n:]); s=g['skins'][0]; nm=[g['nodes'][j]['name'] for j in s['joints']]
if len(nm)>22:
    par={'10':'L_Wrist','11':'L_Wrist','12':'L_Wrist','17':'R_Wrist','18':'R_Wrist','19':'R_Wrist'}; keep=[i for i,x in enumerate(nm) if not x.startswith('bone_')]; new=[nm[i] for i in keep]; mp=np.array([new.index(x) if x in new else new.index(par[x[5:]]) for x in nm])
    def rd(i): a=g['accessors'][i]; v=g['bufferViews'][a['bufferView']]; t={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']]; c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); assert v.get('byteStride') in (None,c*np.dtype(t).itemsize); return o,t,np.frombuffer(bytes(B[o:o+a['count']*c*np.dtype(t).itemsize]),t).reshape(-1,c)
    for p in g['meshes'][0]['primitives']: o,t,J=rd(p['attributes']['JOINTS_0']); J=mp[J].astype(t); B[o:o+J.nbytes]=J.tobytes()
    ai=s['inverseBindMatrices']; o,t,M=rd(ai); M=M[keep].copy(); B[o:o+M.nbytes]=M.tobytes(); g['accessors'][ai]['count']=len(keep); s['joints']=[s['joints'][i] for i in keep]
    J=json.dumps(g).encode(); J+=b' '*(-len(J)%4)
    while len(B)%4: B+=b'\0'
    open(F,'wb').write(struct.pack('<III',0x46546C67,2,28+len(J)+len(B))+struct.pack('<II',len(J),0x4E4F534A)+J+struct.pack('<II',len(B),0x004E4942)+bytes(B)); print('뼈',len(nm),'→',len(keep))
