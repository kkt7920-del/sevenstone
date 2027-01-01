import pickle,re,json,struct,hashlib,collections
A,F,ids,ma,mf,H=pickle.load(open('inv.pkl','rb')); G=pickle.load(open('G.pkl','rb')); s=open('index.html',encoding='utf8').read()
BL=json.loads(re.search(r'BL=(\{[^}]*\}),GH',s)[1]); FP={q['path']:q for q in F}
def path(i):
    return H[A[BL[str(i)]]['sha256']] if str(i) in BL else H[FP['c/%03d.wasm'%i]['sha256']]
def parse(b):
    i=9
    def leb(i):
        r=s=0
        while 1:
            x=b[i]; i+=1; r|=(x&127)<<s; s+=7
            if x<128: return r,i
    _,i=leb(i); nl,i=leb(i); i+=nl; L=struct.unpack('<I',b[i:i+4])[0]; return json.loads(b[i+4:i+4+L]),i+4+L
if __name__=='__main__':
    T=collections.Counter(); C=collections.Counter(); seen={}; dup=0; over=0; tot=0; un=0; unused=collections.Counter(); IDX={}
    for i,g in G.items():
        for d,e,n in g:
            for x in n: IDX[f'{d}/{x}.{e}']=i
    for i in G:
        b=open(path(i),'rb').read(); h,base=parse(b); tot+=len(b); used=0
        for k,(o,n) in h.items():
            x=b[base+o:base+o+n]; used+=n
            if IDX.get(k)!=i: un+=n; unused[i]+=n
            t='other'
            if x[:4]==b'RIFF': 
                t=x[12:16].decode(); 
                if t=='VP8X': t='X+'+('ANIM' if b'ANMF' in x[:200] else 'VP8L' if b'VP8L' in x[:400000] and b'VP8 ' not in x else 'VP8')
            T[t]+=n; C[t]+=1; hh=hashlib.md5(x).digest()
            if hh in seen: dup+=n
            seen[hh]=k
        over+=len(b)-used
    print('총',tot/1e6,{k:(round(v/1e6),C[k]) for k,v in T.items()},'겹침',dup/1e6,'머리말',over/1e6,'목차에 없는 것',un/1e6,unused.most_common(15))
    alluse={i for i in G}; print('안 쓰는 묶음', len([k for k in BL if int(k) not in alluse]), sum(A[BL[k]]['size_bytes'] for k in BL if int(k) not in alluse)/1e6, sum(q['size'] for p,q in FP.items() if p.startswith('c/') and int(p[2:5]) not in alluse)/1e6)
