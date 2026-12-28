import sys,json,os
sys.path.insert(0,'/home/claude/deploy3'); from bundle import write_bin,bin_to_wasm,read_wasm
# 쥐는 자리를 주먹 가운데로: 이름 옆(x)·앞(z) 옮김
src,dst,sd,dx,dz=sys.argv[1],sys.argv[2],sys.argv[3],float(sys.argv[4]),float(sys.argv[5])
it=read_wasm(src); m=json.loads(it['man']); g=m['grip'][sd]
for i in range(3): g[i*4+3]+=g[i*4]*dx+g[i*4+2]*dz
it['man']=json.dumps(m).encode(); write_bin('/tmp/t.bin',it); bin_to_wasm('/tmp/t.bin',dst); os.remove('/tmp/t.bin')
