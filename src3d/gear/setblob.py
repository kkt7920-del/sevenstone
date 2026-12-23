# 올린 자료 번호를 blobs.py 에 적는다: setblob.py 키=번호 ...  (크기는 이 컴퓨터의 파일에서 읽는다)
import sys,re,os
p='/home/claude/gear3d/blobs.py'; b=open(p).read()
for a in sys.argv[1:]:
    k,i=a.split('='); assert re.fullmatch('[0-9a-f]{32}',i); s=os.path.getsize('/home/claude/gear3d/out/'+('gear_gd.webp' if k=='gd' else 'gear_gb.webp' if k=='gb' else f'g_{k}.wasm')); l=f'{k} {i} {s}'
    if re.search(rf'^(A=""")?{k} \w+ \d+',b,flags=re.M): b=re.sub(rf'^((?:A=""")?){k} \w+ \d+',lambda m:m[1]+l,b,count=1,flags=re.M)
    else: b=re.sub(r'^th ',l+'\nth ',b,count=1,flags=re.M)
open(p,'w').write(b)
