# 얼굴 다시 입히기: 원본 그림의 얼굴을 3D 얼굴 위에 맞춰 투영한다
import json, struct, numpy as np, io
from PIL import Image
CT={5121:np.uint8,5123:np.uint16,5125:np.uint32,5126:np.float32}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
class G:
    def __init__(s,p):
        d=open(p,'rb').read(); n=struct.unpack('<I',d[12:16])[0]; s.J=json.loads(d[20:20+n]); s.B=bytearray(d[28+n:]); s.pr=s.J['meshes'][0]['primitives'][0]
    def acc(s,i):
        a=s.J['accessors'][i]; v=s.J['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); c=NC[a['type']]; t=CT[a['componentType']]; st=v.get('byteStride',0)
        assert st in (0,c*np.dtype(t).itemsize),'stride'; r=np.frombuffer(bytes(s.B[o:o+a['count']*c*np.dtype(t).itemsize]),t); return r.reshape(-1,c) if c>1 else r
    def at(s,k): return s.acc(s.pr['attributes'][k])
    def tex(s):
        J=s.J; m=J['materials'][s.pr['material']]; t=J['textures'][m['pbrMetallicRoughness']['baseColorTexture']['index']]; i=t.get('source',t.get('extensions',{}).get('EXT_texture_webp',{}).get('source')); s.im=i; v=J['bufferViews'][J['images'][i]['bufferView']]; return Image.open(io.BytesIO(bytes(s.B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]))).convert('RGB')
def raster(P2,Z,F,W,H,both=False):
    """P2 (n,2) 픽셀좌표, Z 깊이(클수록 앞). 삼각형 번호와 무게중심 좌표를 돌려준다"""
    idx=np.full((H,W),-1,np.int32); zb=np.full((H,W),-1e9); bc=np.zeros((H,W,3),np.float32)
    for t,f in enumerate(F):
        a,b,c=P2[f]; x0=max(int(min(a[0],b[0],c[0])),0); x1=min(int(max(a[0],b[0],c[0]))+2,W); y0=max(int(min(a[1],b[1],c[1])),0); y1=min(int(max(a[1],b[1],c[1]))+2,H)
        if x0>=x1 or y0>=y1: continue
        d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-12: continue
        X,Y=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5); u=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d; v=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d; w=1-u-v
        e=-.02 if both else -1e-6; m=(u>=e)&(v>=e)&(w>=e); z=w*Z[f[0]]+u*Z[f[1]]+v*Z[f[2]]; m&=z>zb[y0:y1,x0:x1]
        if m.any():
            idx[y0:y1,x0:x1][m]=t; zb[y0:y1,x0:x1][m]=z[m]; q=np.stack([w,u,v],-1); bc[y0:y1,x0:x1][m]=q[m]
    return idx,bc,zb
