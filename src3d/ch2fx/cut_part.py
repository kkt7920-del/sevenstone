import av,subprocess,struct
R='/home/claude/ch2v/'
def pk(p,k): c=av.open(p); s=getattr(c.streams,k)[0]; return c,s,[x for x in c.demux(s) if x.size]
c1,s1,O=pk('/tmp/open_old.mp4','video'); c2,s2,N=pk('/tmp/hde.mp4','video'); c3,s3,A=pk('/tmp/cut.m4a','audio')
print(len(O),len(N),O[235].is_keyframe,O[394].is_keyframe,A[0].pts,A[0].time_base,bytes(s1.codec_context.extradata)==bytes(s2.codec_context.extradata))
out=av.open('/tmp/h0.mp4','w',options={'movflags':'faststart','video_track_timescale':'15360'}); v=out.add_stream_from_template(s1); a=out.add_stream_from_template(s3); L=[]
for x in N: x.stream=v; L.append((x.dts/15360,x))
for x in O[235:]:   # 뒤까지 이어 붙여 두고(확인용) 첫 조각만 쓴다
    x.pts-=144*512; x.dts-=144*512; x.stream=v; L.append((x.dts/15360,x))
c4,s4,B=pk('/tmp/open_old.mp4','audio'); E0=630912   # 첫 조각의 소리 끝(조각 안 시각, 앞 여유 1024 포함)
n=(E0-230400)//1024; print('첫 조각 소리 칸',n,len(A),B[0].pts)
AA=A[:n]; k=n+225
for i,x in enumerate(AA): x.pts=x.dts=-1024+i*1024; 
for i,x in enumerate(B[k:]): x.pts=x.dts=-1024+(n+i)*1024
for x in AA+B[k:]: x.stream=a; L.append((x.dts/48000,x))
L.sort(key=lambda t:t[0])
for _,x in L: out.mux(x)
out.close()
