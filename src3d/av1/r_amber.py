import sys; ARG=sys.stdin.readline().split(); assert 'libsvtav1' in ARG; sys.argv=['x','video']; sys.path[:0]=['/home/claude/ch2b','/home/claude/ch2v','/home/claude/intro']
exec(open('/home/claude/ch2b/build_ch2b.py').read().split("if __name__=='__main__':")[0])
LK.G=[g*0 for g in LK.G]; ass(); os.makedirs(R+'/tmp',exist_ok=True); [c.prep() for _,_,c in S[1:] if not os.path.exists(c.q)]; print('prep',flush=True)
p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-vf',f'ass={R}/truth.ass,fade=t=out:st={TOTAL-1.3:.2f}:d=1.3',*ARG,'/home/claude/av1/amber.v.mp4'],stdin=subprocess.PIPE)
for n in range(int(round(TOTAL*F))): p.stdin.write(frame(n/F).tobytes())
p.stdin.close(); p.wait(); print('done')
