# addb.py N file1 file2 ...  : srv 파일들로 c/NNN.wasm 묶음을 만들고 shim.html 의 IDX 에(그다음 build_index.py) 경로를 올린다 (BL 은 올린 뒤 따로)
import sys, re
sys.path.insert(0,'/home/claude/deploy3'); import bundle
n=int(sys.argv[1]); paths=sys.argv[2:]
bundle.add_wasm(n, paths)
h=open('/home/claude/deploy3/shim.html').read()
for p in paths:
    h=re.sub(r'"'+re.escape(p)+r'":\d+,?','',h)
h=h.replace('var IDX={','var IDX={'+''.join(f'"{p}":{n},' for p in paths),1)
open('/home/claude/deploy3/shim.html','w').write(h); print('idx',n,len(paths))
