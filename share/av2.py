import re,subprocess
from ana import A,H,s
from av import un
t=s[s.index('const IV_PARTS'):s.index("const IV_MIME")]; ip=re.findall(r'[0-9a-f]{32}',t.split('\n')[0]); S={'lastguardian_intro':ip}
for m in re.finditer(r"url: 'intro/(\w+)\.mp4'.*?parts: \[([^\]]*)\]",t): S[m[1]]=re.findall(r'[0-9a-f]{32}',m[2])
tot=0
for k,p in S.items():
    b=b''.join(un(open(H[A[i]['sha256']],'rb').read()) for i in p); open(f'av/{k}.mp4','wb').write(b)
    # 앞머리에 목차를 둔 보통 mp4로 다시 담는다(그림·소리는 그대로)
    subprocess.run(['ffmpeg','-y','-v','error','-i',f'av/{k}.mp4','-c','copy','-movflags','+faststart',f'vid/{k}.mp4'],check=True)
    d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'vid/{k}.mp4'],capture_output=True,text=True).stdout); tot+=d; print(k,len(b),d)
print(tot)
