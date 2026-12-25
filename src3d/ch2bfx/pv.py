import sys,os; PA,PB=float(sys.argv[1]),float(sys.argv[2]); sys.argv=['x','video']
src=open('/home/claude/ch2b/build_ch2b.py').read().split("if __name__=='__main__':")[0]; exec(src)
ass(); os.makedirs(R+'/tmp',exist_ok=True)
for t0,_,c in S[1:]:
    if t0<PB and t0>PA-7.2 and not os.path.exists(c.q): c.prep()
if len(sys.argv)>9: pass
p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-ss',str(PA),'-t',str(PB-PA),'-i',R+'/truth.wav','-vf',f'setpts=PTS+{PA}/TB,ass={R}/truth.ass,setpts=PTS-{PA}/TB','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart','/tmp/2장 손에 떨어지는 방울.mp4'],stdin=subprocess.PIPE)
for n in range(int(round(PA*F)),int(round(PB*F))): p.stdin.write(frame(n/F).tobytes())
p.stdin.close(); p.wait()
