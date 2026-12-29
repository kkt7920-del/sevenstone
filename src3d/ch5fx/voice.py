# 목소리 앞뒤와 안쪽의 긴 쉼을 줄여 vo/t/ 에 둔다
import subprocess,numpy as np,sys,os
os.makedirs('vo/t',exist_ok=True); SR=44100
def rd(p,a=0,b=999): return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-ss',str(a),'-to',str(b),'-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
def trim(x,mx,th=.012):
    h=441; e=np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0,len(x)-h,h)]); pk=np.percentile(e,95); v=e>max(th*0,pk*.045); i=np.where(v)[0]; x=x[max(0,i[0]*h-int(.05*SR)):min(len(x),(i[-1]+1)*h+int(.14*SR))]
    e=np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0,len(x)-h,h)]); q=e<=pk*.045; o=[]; k=0; M=int(mx*100)
    while k<len(q):
        if q[k]:
            j=k
            while j<len(q) and q[j]: j+=1
            n=j-k
            if n>M: a=M//2; o+=[x[k*h:(k+a)*h],x[(j-(M-a))*h:j*h]]
            else: o.append(x[k*h:j*h])
            k=j
        else: o.append(x[k*h:(k+1)*h]); k+=1
    return np.concatenate(o)
def wr(n,x,g=.12):
    e=np.sqrt((x[np.abs(x)>.01]**2).mean()); x=np.clip(x*g/e,-.98,.98); f=int(.012*SR); x[:f]*=np.linspace(0,1,f); x[-f*4:]*=np.linspace(1,0,f*4); subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','160k',f'vo/t/{n}.mp3'],input=x.astype(np.float32).tobytes()); print(n,round(len(x)/SR,2))
N={'n1':(0,5.25),'n2':(5.6,8.15),'n3':(8.55,14.3),'n4':(14.6,18.0),'n5':(18.3,22.25),'n6':(22.58,28.56)}
if __name__=='__main__':
    for k,(a,b) in N.items(): wr(k,trim(rd('vo/nar.mp3',a,b),.42))
    for n,m in dict(s1=.4,s3=.45,s4=.35,s5a=.2,s5b=.2,s6=.4,nimO7=.55,son1=.25,nimY1=.35,o2=.4,o2r=.4,o3a=.25,grey3=.4,o3c=.25,son4=.35,nimY6=.5,grey6=.5,nimY7=.4,nimO1=.75).items():
        if os.path.exists(f'vo/{n}.mp3'): wr(n,trim(rd(f'vo/{n}.mp3'),m))
