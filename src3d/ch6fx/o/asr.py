import sherpa_onnx,subprocess,numpy as np,glob
m=glob.glob('m/sherpa*/')[0]; R=sherpa_onnx.OfflineRecognizer.from_sense_voice(model=m+'model.int8.onnx',tokens=m+'tokens.txt',language='ko',use_itn=False,num_threads=2)
for f in sorted(glob.glob('vo/*')):
    if 'mus' in f: continue
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32); s=R.create_stream(); s.accept_waveform(16000,x); R.decode_stream(s)
    # 음높이 어림
    fr=[];
    for i in range(0,len(x)-800,400):
        w=x[i:i+800]
        if np.sqrt((w*w).mean())<.02: continue
        a=np.correlate(w-w.mean(),w-w.mean(),'full')[799:]; lo,hi=40,230; k=lo+a[lo:hi].argmax()
        if a[k]>.45*a[0]: fr.append(16000/k)
    print(f,round(len(x)/16000,2),'pitch',round(float(np.median(fr))) if fr else None,s.result.text)
