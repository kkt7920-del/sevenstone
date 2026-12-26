# 인트로 영상을 조각 mp4로 바꾸고 약 10MB씩 wasm 껍데기에 담는다
import subprocess,struct,os,glob
R='/home/claude/ch3v'; O='/home/claude/deploy3/iv'; import sys; SRC,KEY=sys.argv[1:3]
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'{R}/{SRC}.mp4','-c','copy','-movflags','frag_keyframe+empty_moov+default_base_moof',f'{R}/frag.mp4'],check=True)
d=open(f'{R}/frag.mp4','rb').read(); i=0; cut=[]
while i<len(d):
    n,t=struct.unpack_from('>I4s',d,i); 
    if n==1: n=struct.unpack_from('>Q',d,i+8)[0]
    if t==b'moof': cut.append(i)
    i+=n
P=[]; s=0
for c in cut[1:]+[len(d)]:
    e=[x for x in cut[1:]+[len(d)] if x>c]; nx=e[0] if e else c
    if c==len(d) or nx-s>(7_350_000 if not P else 7_350_000): P.append(d[s:c]); s=c
def leb(n):
    o=b''
    while 1:
        b=n&127; n>>=7; o+=bytes([b|(128 if n else 0)])
        if not n: return o
for k,p in enumerate(P):
    body=leb(1)+b'v'+p; open(f'{O}/{KEY}_{k}.wasm','wb').write(b'\0asm\1\0\0\0'+b'\0'+leb(len(body))+body)
print(len(P),[len(p) for p in P],sum(map(len,P)))
