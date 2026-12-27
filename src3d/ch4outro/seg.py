import subprocess,re,sys
exec(open('/tmp/asr/asr.py').read().split("N='/home")[0])
for k in sys.argv[1:]:
    f=f'vo/{k}.mp3'; D=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
    s=subprocess.run(['ffmpeg','-i',f,'-af','silencedetect=n=-38dB:d=0.4','-f','null','-'],capture_output=True,text=True).stderr
    st=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',s)]; en=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',s)]; t=0; print('==',k,round(D,2))
    for x,y in zip(st+[D],en+[D]):
        if x-t>.2: print(' ',round(t,2),round(x,2),a(f,max(0,t-.05),x+.1))
        t=y
