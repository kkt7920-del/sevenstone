import sys,subprocess,re,json,glob,os; sys.path.insert(0,'/home/claude/vo_yh'); from f0 import an
from concurrent.futures import ThreadPoolExecutor
P=json.load(open('/home/claude/vo_yh/town_plan.json')); s=open('/home/claude/gun/game/c5_body.js').read()
tr='silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.06,areverse,silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.12,areverse'
def lufs(f,af='anull'):
    t=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af',af+',ebur128','-f','null','-'],capture_output=True,text=True).stderr; return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',t)[-1])
SM={}
for x in P:
    w=x['who']; f=f'/home/claude/vo_yh/smp/{w}.mp3'
    if w not in SM: SM[w]=an(f)['f0'] if os.path.exists(f) else None
def one(i):
    x=P[i]; h=x['h']; F=sorted(glob.glob(f'raw/tw_{i}_*.mp3'),key=lambda f:int(f.split('_')[-1][:-4])); n=len(F); inp=[]; fc=''
    for k,f in enumerate(F):
        inp+=['-i',f]; fc+=f'[{k}:a]{tr},aresample=44100,aformat=channel_layouts=mono,volume={-17-lufs(f,tr):.2f}dB,alimiter=limit=0.93:level=0,apad=pad_dur={.5 if k<n-1 else .15}[a{k}];'
    nm='q5_'+('' if f'["{h}"' in s else 'tw')+h
    subprocess.run(['ffmpeg','-y','-v','error',*inp,'-filter_complex',fc+''.join(f'[a{k}]' for k in range(n))+f'concat=n={n}:v=0:a=1','-b:a','80k',f'out/{nm}.mp3'],check=True)
    L=[]
    for k,f in enumerate(F): a=an(f); L.append((k,a.get('dur'),a.get('f0'),a.get('range'),a.get('voiced')))
    return i,x['who'],nm,sum(map(len,x['segs'])),SM[x['who']],L
with ThreadPoolExecutor(2) as e: R=list(e.map(one,([18,24] if len(sys.argv)>1 else range(len(P)))))
if len(sys.argv)<2: json.dump([(r[0],r[1],r[2]) for r in R],open('names.json','w'))
for i,w,nm,c,sf,L in R:
    d=sum(a[1] for a in L); fl=''
    if not 3<c/d<8.5: fl+=f' !!속도{c/d:.1f}'
    for a in L:
        if sf and a[2] and not .68<a[2]/sf<1.5: fl+=f' !!음높이{a[2]/sf:.2f}'
    print(i,w,nm,c,round(d,1),sf,L,fl)
