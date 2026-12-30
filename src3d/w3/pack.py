# 낱개(.bin) → 묶음 파일(w3_키.wasm). 자주 함께 쓰이는 둘을 한 파일에 담는다
import sys,os,struct,json; sys.path.insert(0,'/home/claude/deploy3'); from bundle import bin_to_wasm
S='/home/claude/w3src/out/'; D='/home/claude/deploy2/anim/gear/'
PK={k:[k] for k in 'plate brig gamb scale lamel fur surco knight beast dragon rune lord demon range strap haul'.split()}
PK.update(ha=['armet','sallet'],hb=['norman','corin'],hc=['kettle','furhat'],hd=['hood','wrap'],he=['nasal','great'],hf=['wing','horn'],hg=['skull','crown'],hh=['plume','king'],hi=['halo','dark'],
 ga=['g_plate','f_plate'],gb=['g_leat','f_fold'],gc=['g_fur','f_fur'],gd=['g_scale','f_scale'],ge=['g_rune','f_rune'],gf=['g_demon','f_demon'],gg=['g_haul','f_haul'],gh=['g_lam','f_ride'],gi=['g_beast','f_cuff'])
F={n:(k,i) for k,v in PK.items() for i,n in enumerate(v)}
if __name__=='__main__':
    for f in os.listdir(D):
        if f.startswith('w3_') and f[3:-5] not in PK: os.remove(D+f)
    tot=0
    for k,v in PK.items():
        B=[open(S+n+'.bin','rb').read() if os.path.exists(S+n+'.bin') else b'' for n in v]; B=[b+b'\0'*(-len(b)%4) for b in B]; open('/dev/shm/w3/_p','wb').write(struct.pack('<I',len(B))+b''.join(struct.pack('<I',len(b)) for b in B)+b''.join(B)); bin_to_wasm('/dev/shm/w3/_p',D+'w3_%s.wasm'%k); tot+=os.path.getsize(D+'w3_%s.wasm'%k)
    print(len(PK),tot//1024,'KB',[n for n in F if not os.path.exists(S+n+'.bin')])
