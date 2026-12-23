# 올린 자료 목록 파일에서 지문(sha256)으로 번호를 찾아 blobs.py 를 채운다: matchblob.py <목록파일> 키...
import sys,json,hashlib,subprocess
t=open(sys.argv[1]).read(); j=json.loads(t[t.index('{'):]) ; A=j['assets']; print('자료',len(A),'사용',{k:v for k,v in j.items() if k!='assets'}); m={a['sha256']:a['opaque_id'] for a in A}; out=[]
for k in sys.argv[2:]:
    h=hashlib.sha256(open('out/gear_gd.webp' if k=='gd' else 'out/gear_gb.webp' if k=='gb' else f'out/g_{k}.wasm','rb').read()).hexdigest(); assert h in m,k; out.append(f'{k}={m[h]}')
subprocess.run(['python3','setblob.py',*out],check=True); print('맞춤',len(out))
