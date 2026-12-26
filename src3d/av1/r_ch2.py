# 2장 시작 영상(하울 장면을 뺀 판)을 입자 없이 다시 그려 AV1로 곧장 뽑는다
import sys; ARG=sys.stdin.readline().split(); assert 'libsvtav1' in ARG; sys.argv=['x','video']; sys.path[:0]=['/home/claude/ch2v','/home/claude/intro']
exec(open('/home/claude/ch2v/build_ch2.py').read().split("if __name__=='__main__':")[0])
LK.G=[g*0 for g in LK.G]; os.makedirs(R+'/tmp',exist_ok=True); ass(); keep=open(R+'/open.ass').read(); SUB[:]=SUB[1:]; ass(); open('/tmp/open_cut.ass','w').write(open(R+'/open.ass').read()); open(R+'/open.ass','w').write(keep)
c=S[1][2]; [x.prep() for _,_,x in S[1:] if not os.path.exists(x.q)]; F0=144; N=int(round(TOTAL*F)); print('prep',flush=True)
def fr(n):
    T=n/F; t0=S[1][0]
    if T<t0: return np.zeros((H,W,3),np.uint8)
    if T>=t0+.75: return frame(T)
    f=c.get((T-t0)/(S[2][0]+S[2][1]-t0),T-t0); f=LK.look(f,float(np.interp(T,*zip(*KP))),int(round(T*F))); w=min(1,(T-t0)/.75); w=w*w*(3-2*w); return cv2.convertScaleAbs(f,alpha=w)
p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-vf',f'setpts=PTS+{F0/F}/TB,ass=/tmp/open_cut.ass,fade=t=out:st={TOTAL-1.3:.2f}:d=1.3,setpts=PTS-{F0/F}/TB',*ARG,'/home/claude/av1/ch2.v.mp4'],stdin=subprocess.PIPE)
for n in range(F0,N): p.stdin.write(fr(n).tobytes())
p.stdin.close(); p.wait(); print('done',N-F0)
