import re,subprocess
from ana import A,H
S={'ch4_open':['ec046da7e0e977c1cf9fc09e14d11c4b'],'ch4_truth':['77b0091295aea6f94194a4082edf6448'],'ch5_open':['da5002fb04dfe834ed0807e42df25409'],'ch5_truth':['678d70c7bf2fad27e615b9e7545c64e7','17f57daa3dc55304e3080f494fe49923','bd6f6034f6269204b6b6864c19ab25ea'],'ch6_open':['26a5cc168d88d422126bce686670e4ad'],'ch1_open':['5df248a641c62fdfd1561bad78ed42fe']}
def un(b):
    i=9
    while b[i]&128: i+=1
    i+=1; return b[i+1+b[i]:]
for k,p in S.items():
    open(f'av/{k}.mp4','wb').write(b''.join(un(open(H[A[i]['sha256']],'rb').read()) for i in p)); print(k,subprocess.run(['ffprobe','-v','error','-show_entries','stream=codec_name,width,height,r_frame_rate,nb_read_packets:format=duration','-count_packets','-of','csv=p=0',f'av/{k}.mp4'],capture_output=True,text=True).stdout.replace('\n',' | '))
