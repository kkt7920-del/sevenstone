import subprocess as sp,struct,json
exec(open('jt.py').read().split("d=frag(")[0])
def leb(n):
    o=b''
    while 1:
        b=n&127; n>>=7; o+=bytes([b|(128 if n else 0)])
        if not n: return o
def walk(d,s,e):
    while s<e:
        n,t=struct.unpack_from('>I4s',d,s)
        yield t,s+8,s+n; s+=n
def trafs(d,a):
    n=struct.unpack_from('>I',d,a)[0]
    for t,x,y in walk(d,a+8,a+n):
        if t==b'traf':
            r={}
            for u,p,q in walk(d,x,y):
                if u==b'tfhd': r['id']=struct.unpack_from('>I',d,p+4)[0]
                if u==b'tfdt': r['dt']=p; r['v']=d[p]
                if u==b'trun': r['n']=struct.unpack_from('>I',d,p+4)[0]
            yield r
d=open('f0.mp4','rb').read(); P,cut=chunks(d); off=sum(map(len,P[:4])); g=lambda d,r:struct.unpack_from('>Q' if r['v'] else '>I',d,r['dt']+4)[0]
hd=[c for c in cut if c<off]; na=sum(r['n'] for c in hd for r in trafs(d,c) if r['id']==2); nv=sum(r['n'] for c in hd for r in trafs(d,c) if r['id']==1)
nxt={r['id']:g(d,r) for r in trafs(d,cut[len(hd)])}; print('앞 조각 영상 칸',nv,'소리 칸',na,'다음 시각',nxt)
run('-i',R+'truth_big.mp4','-map','0:a','-c','copy',T+'a.aac'); z=open(T+'a.aac','rb').read(); i=0; F=[]
while i<len(z): n=((z[i+3]&3)<<11)|(z[i+4]<<3)|(z[i+5]>>5); F.append(z[i:i+n]); i+=n
print('소리 전체 칸',len(F)); open(T+'a2.aac','wb').write(b''.join(F[na:]))
run('-i',T+'t.mp4','-i',T+'a2.aac','-map','0:v','-map','1:a','-c','copy','-bsf:a','aac_adtstoasc',T+'u.mp4')
e=bytearray(frag(T+'u.mp4',T+'fu.mp4')); Q,c2=chunks(bytes(e)); first={}
for c in c2:
    for r in trafs(e,c): first.setdefault(r['id'],g(e,r)); v=g(e,r)-first[r['id']]+nxt[r['id']]; struct.pack_into('>Q' if r['v'] else '>I',e,r['dt']+4,v)
e=bytes(e); print('소리 확인',sp.run(['ffprobe','-v','error','-count_packets','-show_entries','stream=codec_name,nb_read_packets,start_time','-of','csv',T+'u.mp4'],capture_output=True,text=True).stdout,first,len(e))
B=[c for c in c2 if c<=3_300_000][-1]; S=[P[0],P[1],P[2],P[3],e[:B],e[B:]]
for i,p in enumerate(S):
    body=leb(1)+b'v'+p; open(f'/home/claude/deploy3/iv/jade_{i}.wasm','wb').write(b'\0asm\1\0\0\0'+b'\0'+leb(len(body))+body)
import os; os.path.exists('/home/claude/deploy3/iv/jade_6.wasm') and os.remove('/home/claude/deploy3/iv/jade_6.wasm')
print([len(p) for p in S])
