import subprocess,numpy as np,cv2
p=subprocess.Popen(['ffmpeg','-v','error','-i','topaz2.mp4','-vf','scale=320:180','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE); pr=None; D=[]; K={}
want=[int(t*30) for t in (59.9,61,62.7,64,66,68,70,72,73.5,73.9,74.5,75.2)]
i=0
while 1:
    b=p.stdout.read(320*180*3)
    if len(b)<320*180*3: break
    f=np.frombuffer(b,np.uint8).reshape(180,320,3)
    if pr is not None: D.append(cv2.absdiff(f,pr).mean())
    if i in want: g=f.copy(); cv2.putText(g,f'{i/30:.1f}',(4,16),0,.5,(0,255,255),1); K[i]=g
    pr=f; i+=1
D=np.array(D); print('장',i,'크게 바뀌는 때',[(round((j+1)/30,2),round(D[j],1)) for j in np.where(D>9)[0]])
for t in (60,75): j=t*30-1; print(t,'이음매',D[j-2:j+3].round(2))
L=[K[w] for w in want]; cv2.imwrite('/tmp/chk.jpg',np.vstack([np.hstack(L[a:a+6]) for a in range(0,12,6)]))
