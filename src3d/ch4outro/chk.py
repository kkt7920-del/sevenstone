import subprocess,numpy as np,cv2
p=subprocess.Popen(['ffmpeg','-v','error','-i','topaz2.mp4','-vf','scale=320:180','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE); pr=None; D=[]; K={}
want=[int(t*30) for t in (61.5,68,73.3,73.9,74.4,77,79,79.6,81,83.9,85,87.9,91.4,96,97.3,99,101.2,107,110.1,112,113.1,117.6,121.5,122.6)]
i=0
while 1:
    b=p.stdout.read(320*180*3)
    if len(b)<320*180*3: break
    f=np.frombuffer(b,np.uint8).reshape(180,320,3)
    if pr is not None: D.append(cv2.absdiff(f,pr).mean())
    if i in want: g=f.copy(); cv2.putText(g,f'{i/30:.1f}',(4,16),0,.5,(0,255,255),1); K[i]=g
    pr=f; i+=1
D=np.array(D); print('장',i,'크게 바뀌는 때',[(round((j+1)/30,2),round(D[j],1)) for j in np.where(D>9)[0]])
for t in (60,78,102,123): j=t*30-1; print(t,'이음매',D[j-2:j+3].round(2))
L=[K[w] for w in want]; cv2.imwrite('/tmp/chk.jpg',np.vstack([np.hstack(L[a:a+6]) for a in range(0,24,6)]))
