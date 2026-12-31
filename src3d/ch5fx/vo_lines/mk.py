import json,subprocess,re
def lufs(f,af='anull'):
    s=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af',af+',ebur128','-f','null','-'],capture_output=True,text=True).stderr; return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',s)[-1])
VO='/home/claude/gun/game/srv/vo/'; ref=lufs(VO+'c5v_bel3.mp3'); print('망토 기준',ref)
KEY={'nimr1':'…조용하구먼. 이 탑이 조용한 건, 사십 년 만이오.','n7':'언제 또 그 비가 쏟아질지 모른다. 한 층만 더.'}
OFF={'nimr1_0':-2,'nimr1_2':-1,'nat1_2':-1}; GAP={'n':.8,'nimr1':.95}
E=[]
for k,w,S in json.load(open('plan.json')):
    tr='silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.06,areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.14,areverse'; inp=[];fc='';n=len(S); gap=GAP.get(k,GAP['n'] if w=='narr' else .6)
    for i in range(n):
        f=f'raw/{k}_{i}.mp3'; g=(ref if w=='bel' else -17)+OFF.get(f'{k}_{i}',0)-lufs(f,tr); inp+=['-i',f]; fc+=f'[{i}:a]{tr},aresample=44100,aformat=channel_layouts=mono,volume={g:.2f}dB,alimiter=limit=0.93:level=0,apad=pad_dur={gap if i<n-1 else .15}[a{i}];'
    o='c5v_bel4b' if w=='bel' else 'q5_e5'+k; subprocess.run(['ffmpeg','-y','-v','error',*inp,'-filter_complex',fc+''.join(f'[a{i}]' for i in range(n))+f'concat=n={n}:v=0:a=1','-b:a','96k',f'out/{o}.mp3'],check=True)
    subprocess.run(['cp',f'out/{o}.mp3',VO]); d=subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'out/{o}.mp3'],capture_output=True,text=True).stdout.strip(); print(o,d,lufs(f'out/{o}.mp3'))
    if w!='bel': E.append(['e5'+k,KEY.get(k,S[0][0])])
s=open('/home/claude/gun/game/c5_body.js').read(); i=s.index('const Q5V = ')+12; j=s.index(']];',i)+2; V=[v for v in json.loads(s[i:j]) if not v[0].startswith('e5')]+E; s=s[:i]+json.dumps(V,ensure_ascii=False)+s[j:]; open('/home/claude/gun/game/c5_body.js','w').write(s); print(len(E))
