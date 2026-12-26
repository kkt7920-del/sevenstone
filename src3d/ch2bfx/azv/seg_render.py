import sys; NAME,F0,F1=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); sys.argv=['x','video']
src=open('/home/claude/ch2b/build_ch2b.py').read().split("if __name__=='__main__':")[0]; exec(src)
ass(); os.makedirs(R+'/tmp',exist_ok=True); PA,PB=F0/F,F1/F
for t0,_,c in S[1:]:
    if t0<PB and t0>PA-12 and not os.path.exists(c.q): c.prep()
p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-vf',f'setpts=PTS+{PA}/TB,ass={R}/truth.ass,setpts=PTS-{PA}/TB','-c:v','libx264','-preset','veryfast','-crf','8','-pix_fmt','yuv420p',f'{R}/azv/{NAME}.mp4'],stdin=subprocess.PIPE)
for n in range(F0,F1): p.stdin.write(frame(n/F).tobytes())
p.stdin.close(); p.wait(); print(NAME,'done',flush=True)
