import subprocess,re
s=subprocess.run(['ffmpeg','-i','vo/orna.mp3','-af','silencedetect=n=-38dB:d=0.28','-f','null','-'],capture_output=True,text=True).stderr
D=float(re.search(r'time=(\d+):(\d+):([\d.]+)',s.split('\r')[-1]).group(3)) if 0 else float(subprocess.run('ffprobe -v error -show_entries format=duration -of csv=p=0 vo/orna.mp3',shell=True,capture_output=True,text=True).stdout)
st=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',s)]; en=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',s)]
t=0; S=[]
for a,b in zip(st,en+[D]):
    if a-t>.15: S.append((round(t,2),round(a,2)))
    t=b
if D-t>.15: S.append((round(t,2),round(D,2)))
exec(open('/tmp/asr/asr.py').read().split("N='/home")[0])
for x,y in S: print(x,y,a('vo/orna.mp3',max(0,x-.1),y+.15))
