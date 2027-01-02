# 아티팩트용: 새 시트로 바뀌어 안 쓰는 옛 정령 move/idle 그림을 묶음에서 뺀다 → cart/ + index_art.html 목록
import re,json,struct,os,hashlib
from ana import parse
OLD=re.compile(r'(a8/)?ally_(fire|water|wind|thunder)[1-4]_(move|idle)_'); os.makedirs('cart',exist_ok=True); s=open('index_art.html',encoding='utf8').read(); L=s.split('\n')
def leb(n):
    o=b''
    while 1:
        b=n&127; n>>=7
        if n: o+=bytes([b|128])
        else: return o+bytes([b])
sv=0
for i in (202,208,210,211,212,213,214,216):
    p=f'/home/claude/evenstone/c/{i}.wasm'; b=open(p,'rb').read(); h,base=parse(b); keep={}; data=b''
    for k,(o,n) in h.items():
        if OLD.match(k): continue
        keep[k]=[len(data),n]; data+=b[base+o:base+o+n]
    j=9
    def rd(j):
        r=q=0
        while 1:
            x=b[j]; j+=1; r|=(x&127)<<q; q+=7
            if x<128: return r,j
    _,j=rd(j); nl,j=rd(j); name=b[j:j+nl]; H=json.dumps(keep,separators=(',',':')).encode(); body=leb(len(name))+name+struct.pack('<I',len(H))+H+data; out=b[:9]+leb(len(body))+body; open(f'cart/{i}.wasm','wb').write(out); h2,b2=parse(out); assert h2==keep and all(out[b2+o:b2+o+4]==b'RIFF' for o,n in h2.values()); sv+=len(b)-len(out); print(i,len(h),'→',len(keep),len(b)//1024,'→',len(out)//1024)
    m=re.search(rf'(?<=[;"]){i}:a8:webp:([^;"]+)',L[5]); ks=[x for x in m[1].split(',') if not OLD.match(x)]; L[5]=L[5][:m.start(1)]+','.join(ks)+L[5][m.end(1):]
open('index_art.html','w',encoding='utf8').write('\n'.join(L)); print('줄인 KB',sv//1024)
