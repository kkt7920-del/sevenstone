import json,struct,io,sys,numpy as np; from PIL import Image
sys.path.insert(0,'/home/claude/deploy3'); O='/home/claude/gear3d/out/'
def rd(p):
    d=open(p,'rb').read(); i=9
    def leb(i):
        r=s=0
        while 1:
            b=d[i]; i+=1; r|=(b&127)<<s; s+=7
            if not b&128: return r,i
    _,i=leb(i); n,i=leb(i); nm=d[i:i+n]; i+=n; L=struct.unpack_from('<I',d,i)[0]; h=json.loads(d[i+4:i+4+L]); b=d[i+4+L:]; return nm,{k:b[o:o+n] for k,(o,n) in h.items()}
class B:
    def __init__(s,k):
        s.nm,s.it=rd(O+f'g_{k}.wasm'); s.M=json.loads(s.it['man']); n=s.M['n']; s.P=np.frombuffer(s.it['pos'],np.int16).reshape(n,-1)[:,:3]/32767*s.M['q']; s.N=np.frombuffer(s.it['nor'],np.int8).reshape(n,-1)[:,:3]/127.; s.UV=np.frombuffer(s.it['uv'],np.uint16).reshape(n,2)/65535.; s.F=np.frombuffer(s.it['idx'],np.uint16).reshape(-1,3).astype(np.int64); s.T=np.asarray(Image.open(io.BytesIO(s.it['webp'])).convert('RGB'))
        s.r=s.M['ranges']
def wr(b,out=None):
    """고친 몸을 같은 형식으로 다시 묶는다"""
    from bundle import write_bin,bin_to_wasm
    import os; write_bin(O+'t.bin',b.it); bin_to_wasm(O+'t.bin',out); os.remove(O+'t.bin'); print(out,os.path.getsize(out))
def settex(b,T,q=90):
    bio=io.BytesIO(); Image.fromarray(np.clip(T+.5,0,255).astype(np.uint8)).save(bio,'WEBP',quality=q,method=6); b.it['webp']=bio.getvalue(); b.T=np.clip(T+.5,0,255).astype(np.uint8)
def setnor(b,N):
    n=np.frombuffer(b.it['nor'],np.int8).reshape(len(N),4).copy(); n[:,:3]=np.round(np.clip(N,-1,1)*127); b.it['nor']=n.tobytes(); b.N=N
