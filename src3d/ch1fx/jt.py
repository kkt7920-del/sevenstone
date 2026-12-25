import subprocess as sp,struct,json,os
R='/home/claude/ch1/'; T=R+'tmp/'
def run(*a): sp.run(['ffmpeg','-loglevel','error','-y',*a],check=True)
def frag(src,dst): run('-i',src,'-c','copy','-movflags','frag_keyframe+empty_moov+default_base_moof',dst); return open(dst,'rb').read()
def chunks(d):
    i=0;cut=[]
    while i<len(d):
        n,t=struct.unpack_from('>I4s',d,i)
        if n==1: n=struct.unpack_from('>Q',d,i+8)[0]
        if t==b'moof': cut.append(i)
        i+=n
    P=[];s=0
    for c in cut[1:]+[len(d)]:
        if c-s>=10_000_000 or c==len(d): P.append(d[s:c]); s=c
    return P,cut
d=frag(R+'truth_big.mp4',T+'f0.mp4'); P,cut=chunks(d); off=sum(map(len,P[:4])); k=cut.index(off)
pk=json.loads(sp.run(['ffprobe','-v','error','-select_streams','v','-show_entries','packet=pts_time,flags','-of','json',R+'truth_big.mp4'],capture_output=True,text=True).stdout)['packets']
key=[i for i,p in enumerate(pk) if 'K' in p['flags']]; f0=key[k]; print('조각',k,'시작 칸',f0,f0/30,'전체',len(pk))
run('-i',R+'truth_big.mp4','-frames:v',str(f0),'-map','0:v','-c','copy',T+'h.mp4')
X=['-c:v','libx264','-preset','slow','-b:v','2060k','-maxrate','8M','-bufsize','16M','-profile:v','high','-level','4.0','-pix_fmt','yuv420p','-g','60','-passlogfile','/tmp/pt_jt']
run('-ss',f'{(f0+.2)/30:.5f}','-i',R+'truth_big.mp4','-map','0:v','-c','copy',T+'s.mp4'); I=['-i',T+'s.mp4','-map','0:v','-fps_mode','passthrough','-frames:v',str(len(pk)-f0)]
run(*I,*X,'-pass','1','-f','null','-'); run(*I,*X,'-pass','2',T+'t.mp4')
open(T+'l.txt','w').write(f"file '{T}h.mp4'\nfile '{T}t.mp4'\n")
run('-f','concat','-safe','0','-i',T+'l.txt','-i',R+'truth_big.mp4','-map','0:v','-map','1:a','-c','copy','-movflags','+faststart',R+'truth_fit.mp4')
def avcc(f): b=open(f,'rb').read(); j=b.index(b'avcC'); n=struct.unpack_from('>I',b,j-4)[0]; return b[j:j+n-4]
print('머리말 같음',avcc(T+'h.mp4')==avcc(T+'t.mp4'))
e=frag(R+'truth_fit.mp4',T+'f1.mp4'); B=open('/dev/null'); print('앞 조각 같음',e[:off]==d[:off],'남은 크기',len(e)-off, 'frames',sp.run(['ffprobe','-v','error','-select_streams','v','-count_packets','-show_entries','stream=nb_read_packets,duration','-of','csv',R+'truth_fit.mp4'],capture_output=True,text=True).stdout)
print('moof cuts after', [c-off for c in chunks(e)[1] if c>=off])
