import sys,subprocess,re,json; sys.path.insert(0,'/home/claude/vo_q'); from yh_plan import L
from f0 import an
OFF={'6b61dff9_0':-3,'68e45fa7_1':-1.5,'cs_ya1_0':-1.5,'cs_ya2_0':-1.5,'70f9b8d2_0':1,'70f9b8d2_2':-1,'73af4709_1':-1}
def lufs(f,af):
    s=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af',af+',ebur128','-f','null','-'],capture_output=True,text=True).stderr; return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',s)[-1])
R={}
for w,h,P in L:
    tr='silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.06,areverse,silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.12,areverse'
    inp=[];fc='';n=len(P)
    for i in range(n):
        f=f'raw/{h}_{i}.mp3'; g=-17+OFF.get(f'{h}_{i}',0)-lufs(f,tr); inp+=['-i',f]; fc+=f'[{i}:a]{tr},aresample=44100,aformat=channel_layouts=mono,volume={g:.2f}dB,alimiter=limit=0.93:level=0'+(',apad=pad_dur=0.55' if i<n-1 else ',apad=pad_dur=0.15')+f'[a{i}];'
    name=h if h.startswith('cs') else 'q5_'+('' if w=='hiram' and h not in('7a2b896d','ebc7be72') else 'yh')+h
    o=f'out/{name}.mp3'; subprocess.run(['ffmpeg','-y','-v','error',*inp,'-filter_complex',fc+''.join(f'[a{i}]' for i in range(n))+f'concat=n={n}:v=0:a=1','-b:a','96k',o],check=True); R[name]=an(o); print(name,{k:float(v) for k,v in R[name].items()},lufs(o,'anull'))
