import av
from fractions import Fraction
R='/home/claude/ch2b/'
def pk(p): c=av.open(p); return c,[x for x in c.demux(c.streams.video[0]) if x.size]
co,O=pk(R+'truth_big.mp4'); ca,A=pk(R+'azv/Ae.mp4'); cb,B=pk(R+'azv/Be.mp4'); au=av.open(R+'truth_az.mp4')
print([(x.pts,x.dts,x.time_base) for x in (O[0],O[1],A[0],A[1])], len(O))
out=av.open(R+'truth_new.mp4','w',options={'movflags':'faststart','video_track_timescale':'15360'})
v=out.add_stream_from_template(co.streams.video[0]); s=out.add_stream_from_template(au.streams.audio[0])
L=[]
for L0,f0,off in ((O[:641],0,0),(A,0,641),(O[761:1451],0,0),(B,0,1451),(O[1857:],0,0)):
    for x in L0: x.pts+=off*512; x.dts+=off*512; x.stream=v; L.append((x.dts/15360,x))
for x in au.demux(au.streams.audio[0]):
    if x.size: L.append((float(x.dts*x.time_base),x)); x.stream=s
L.sort(key=lambda t:t[0])
for _,x in L: out.mux(x)
out.close()
