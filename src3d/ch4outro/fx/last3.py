# 아벨의 마지막 말 3판: 문단마다 따로 녹음한 것을 쉼을 넣어 잇는다 (B는 사용자가 고른 맛보기)
import numpy as np,subprocess,os
SR=44100; T='/home/claude/ch4o/vo/try/'; V='/home/claude/gun/game/srv/vo/'
rd=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
rms=lambda x:np.sqrt((x[np.abs(x)>.01]**2).mean()); Z=lambda s:np.zeros(int(s*SR),np.float32); out=[Z(.25)]; t=.25; tb=[]
#      파일, 크기, [문단 안에 넣는 쉼 (자리, 길이)], 뒤의 쉼
for n,g,G,aft in (('p1',.80,[(1.95,.35),(3.2,.3)],1.0),('p2',.88,[(2.6,.2),(6.9,.35)],1.1),('p3',.95,[(6.7,.4),(9.6,.25)],1.2),('p4',1.,[(3.8,.35),(5.4,.2)],.55),('B',1.,[(1.6,.2),(4.3,.9),(7.0,.7),(8.2,.3)],1.7),('p6',.72,[(1.3,.2),(2.15,.35)],.8)):
    x=rd(T+n+'.mp3'); x=x*(g*.15/rms(x)); p=0; o=[]
    for a,b in G: o+=[x[p:int(a*SR)],Z(b)]; p=int(a*SR)
    y=np.concatenate(o+[x[p:]]); tb.append((n,round(t,1))); out+=[y,Z(aft)]; t+=len(y)/SR+aft
y=np.tanh(np.concatenate(out)*1.1)/1.1; o=V+'q5_ab4last3.mp3'
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','1','-ar',str(SR),'-i','-','-c:a','libmp3lame','-b:a','80k',o],input=y.astype(np.float32).tobytes(),check=True); print(round(len(y)/SR,1),tb,rms(y),rms(rd(V+'q5_922d1914.mp3')))
