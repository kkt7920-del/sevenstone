import subprocess,numpy as np
V='/home/claude/evenstone/vo/'; R=44100
def ld(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',V+f,'-ac','2','-ar',str(R),'-f','f32le','-'],stdin=subprocess.DEVNULL,capture_output=True).stdout,np.float32).reshape(-1,2).copy()
N,B=ld('q5_522340b8.mp3'),ld('q5_obbmap.mp3')*10**(2.6/20)
def cut(x,a,b):
    y=x[int(a*R):int(b*R)].copy(); n=int(.03*R); w=np.linspace(0,1,n)[:,None]; y[:n]*=w; y[-n:]*=w[::-1]; return y
gap=lambda s:np.zeros((int(s*R),2),np.float32)
y=np.concatenate([cut(N,0,9.95),gap(.25),cut(B,0,9.0),gap(.35),cut(N,18.4,20.35),gap(.25),cut(B,9.12,len(B)/R),gap(.3),cut(N,26.5,len(N)/R)])
print(len(y)/R,abs(y).max())
p=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','2','-i','-','-af','alimiter=limit=.93','-b:a','128k','/home/claude/deploy3/vo/q5_mapbt.mp3'],input=y.astype(np.float32).tobytes())
