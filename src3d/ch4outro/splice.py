import struct,subprocess,sys
def ivf(p):
    subprocess.run(['ffmpeg','-v','error','-y','-i',p,'-c:v','copy','-an','-f','ivf','/tmp/_a.ivf'],check=True); b=open('/tmp/_a.ivf','rb').read(); h=b[:32]; i=32; L=[]
    while i<len(b): n=struct.unpack('<I',b[i:i+4])[0]; L.append(b[i+12:i+12+n]); i+=12+n
    return h,L
h,P=ivf('av.mp4'); print(len(P)); assert len(P)==5778
for a,b,o in((9,33,'s1'),(84,90,'s2'),(153,162,'s3'),(171,180,'s4'),(60,78,'s5'),(78,102,'s6'),(102,123,'s7'),(129,135,'s8'),(162,168,'s9')): _,q=ivf(o+'.mp4'); assert len(q)==(b-a)*30,(o,len(q)); P[a*30:b*30]=q
with open('/tmp/_b.ivf','wb') as f:
    f.write(h[:16]+struct.pack('<III',30,1,len(P))+h[28:])
    for i,p in enumerate(P): f.write(struct.pack('<IQ',len(p),i)+p)
subprocess.run(['ffmpeg','-v','error','-y','-r','30','-i','/tmp/_b.ivf','-i','truth.m4a','-map','0:v','-map','1:a','-c','copy','-video_track_timescale','15360','-movflags','+faststart','topaz2.mp4'],check=True)
