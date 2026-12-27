import cv2,numpy as np,sys
for n in sys.argv[1:]:
    c=cv2.VideoCapture(f'vid/{n}.mp4'); F=[]
    while 1:
        ok,f=c.read()
        if not ok: break
        F.append(cv2.resize(f,(480,274),interpolation=cv2.INTER_AREA))
    D=np.array([cv2.absdiff(a,b).mean() for a,b in zip(F,F[1:])]); m=np.median(D)
    print(n,len(F),round(c.get(5),1),'중앙',m.round(2),'최대',D.max().round(2),int(D.argmax()),'끊김 의심',[(round((i+1)/24,2),round(d/m,1)) for i,d in enumerate(D) if d>2.5*m and d>4])
    k=np.linspace(0,len(F)-1,12).astype(int); cv2.imwrite(f'/tmp/z_{n}.jpg',np.vstack([np.hstack([F[i] for i in k[j:j+4]]) for j in (0,4,8)]))
