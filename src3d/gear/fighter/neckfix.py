# 격투가 목: 전사 뼈대로 옮기며 0.043 늘어난 목(목뼈~머리뼈)을 원래 길이로 줄인다. 얼굴·머리카락은 모양 그대로 내려오고, 목 살과 깃만 그 사이에서 줄어든다
import sys,json,io,os,numpy as np
from PIL import Image
sys.path.insert(0,'/home/claude/deploy3'); from bundle import read_wasm,write_bin,bin_to_wasm
O='/home/claude/gear3d/out/'; f=O+'g_fit.wasm'; r=dict(read_wasm(f)); m=json.loads(r['man'])
if m.get('nk'): print('이미 고침'); sys.exit()
P=np.frombuffer(r['pos'],'<i2').reshape(-1,4).copy(); p=P[:,:3]/32767*m['q']; U=np.frombuffer(r['uv'],'<u2').reshape(-1,2)/65535; T=np.array(Image.open(io.BytesIO(r['webp'])).convert('RGB')).astype(float); S=T.shape[0]; c=T[np.clip((U[:,1]*S).astype(int),0,S-1),np.clip((U[:,0]*S).astype(int),0,S-1)]
N=json.load(open(O+'bind_war.json'))['o']; J=np.frombuffer(r['J'],'u1').reshape(-1,4); W=np.frombuffer(r['W'],'u1').reshape(-1,4)/255; wh=(W*(J==N.index('Head'))).sum(1)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
D=float(sys.argv[1]) if len(sys.argv)>1 else .040; Y0,Y1=.118,float(sys.argv[2]) if len(sys.argv)>2 else .212
hair=(c.max(1)<78)&(wh>.4); near=((np.hypot(p[:,0],p[:,2]+.01)<.085)|(wh>.3)|(p[:,1]>.17))&(p[:,1]>Y0)
d=np.where(hair,1.,sm(Y0,Y1,p[:,1]))*near*D; print('머리카락',hair.sum(),'목',int((near&~hair&(d>.001)&(d<D*.98)).sum()),'턱 아래',Y1)
p=p.copy(); p[:,1]-=d; q=float(abs(p).max()); P[:,:3]=np.round(p/q*32767); r['pos']=P.tobytes(); m['q']=q; m['nk']=D; r['man']=json.dumps(m).encode(); write_bin(O+'t.bin',r); bin_to_wasm(O+'t.bin',f); os.remove(O+'t.bin')
