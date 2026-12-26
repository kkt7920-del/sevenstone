# AV1 영상을 약 10MB씩 wasm 껍데기에 담는다: split.py 키 [첫조각한도]
import subprocess,struct,sys
K=sys.argv[1]; L0=int(sys.argv[2]) if len(sys.argv)>2 else 10_000_000; SRC='/home/claude/ch3v/av1.mp4' if K=='ch3' else f'/home/claude/av1/{K}.mp4'; O='/home/claude/deploy3/iv'
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',SRC,'-c','copy','-movflags','frag_keyframe+empty_moov+default_base_moof','/tmp/frag.mp4'],check=True)
d=open('/tmp/frag.mp4','rb').read(); i=0; cut=[]
while i<len(d):
    n,t=struct.unpack_from('>I4s',d,i)
    if n==1: n=struct.unpack_from('>Q',d,i+8)[0]
    if t==b'moof': cut.append(i)
    i+=n
E=cut[1:]+[len(d)]; P=[]; s=0
for j,c in enumerate(E):
    nx=E[j+1] if j+1<len(E) else c
    if c==len(d) or nx-s>(L0 if not P else 10_000_000): P.append(d[s:c]); s=c
def leb(n):
    o=b''
    while 1:
        b=n&127; n>>=7; o+=bytes([b|(128 if n else 0)])
        if not n: return o
n0='v' if K=='intro' else K+'_'
for k,p in enumerate(P):
    body=leb(1)+b'v'+p; open(f'{O}/av_{K}_{k}.wasm','wb').write(b'\0asm\1\0\0\0'+b'\0'+leb(len(body))+body)
print(K,len(P),[len(p) for p in P],sum(map(len,P)))
