# 첫 장면(하울의 새벽)을 뺀다: 4.8초(144칸)를 덜어 내고 지도에서 시작, 검은 화면에서 밝아짐. 옛 144~235칸만 다시 그린다
import sys; sys.argv=['x','video']; sys.path[:0]=['/home/claude/ch2v']
exec(open('/home/claude/ch2v/build_ch2.py').read().split("if __name__=='__main__':")[0])
os.makedirs(R+'/tmp',exist_ok=True); SUB[:]=SUB[1:]; ass(); os.rename(R+'/open.ass','/tmp/open_cut.ass'); c=S[1][2]; c.prep(); F0,F1=144,235
def fr(n):
    T=n/F; t0=S[1][0]
    if T<t0: return np.zeros((H,W,3),np.uint8)
    f=c.get((T-t0)/(S[2][0]+S[2][1]-t0),T-t0); f=LK.look(f,float(np.interp(T,*zip(*KP))),int(round(T*F))); w=min(1,(T-t0)/.75); w=w*w*(3-2*w)
    return f if w>=1 else cv2.convertScaleAbs(f,alpha=w)
p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-vf',f'setpts=PTS+{F0/F}/TB,ass=/tmp/open_cut.ass,setpts=PTS-{F0/F}/TB','-c:v','libx264','-preset','veryfast','-crf','6','-pix_fmt','yuv420p','/tmp/hd.mp4'],stdin=subprocess.PIPE)
for n in range(F0,F1): p.stdin.write(fr(n).tobytes())
p.stdin.close(); p.wait()
X='-c:v libx264 -preset slow -b:v 6250k -maxrate 14M -bufsize 20M -profile:v high -level 4.0 -pix_fmt yuv420p -g 60 -passlogfile /tmp/pt_hd -video_track_timescale 15360'.split()
subprocess.run(['ffmpeg','-loglevel','error','-y','-i','/tmp/hd.mp4',*X,'-pass','1','-an','-f','null','-'],check=True); subprocess.run(['ffmpeg','-loglevel','error','-y','-i','/tmp/hd.mp4',*X,'-pass','2','-an','/tmp/hde.mp4'],check=True); print('ok')
