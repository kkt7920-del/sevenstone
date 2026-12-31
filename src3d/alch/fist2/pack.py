from PIL import Image; import numpy as np, cv2, json
from scipy import ndimage
fr=[]
for y in range(8):
    im=Image.open(f'/dev/shm/hand/h{y}.png').convert('RGBA')
    for k in range(9):
        a=np.asarray(im.crop((k%3*580,k//3*580,k%3*580+580,k//3*580+580))).astype(np.float32)/255; rgb=a[...,:3]; al=a[...,3:]
        rgb=np.clip(rgb+(rgb-cv2.GaussianBlur(rgb,(0,0),1.5))*.35,0,1); rgb=np.clip((rgb-.52)*1.14+.49,0,1); a=np.concatenate([rgb,al],2); ys,xs=np.where(al[...,0]>.03); b=(xs.min(),ys.min(),xs.max()+1,ys.max()+1)
        fr.append(((a[b[1]:b[3],b[0]:b[2]]*255).astype(np.uint8),290-b[0],290-b[1]))
o=sorted(range(72),key=lambda i:-fr[i][0].shape[0]); W=2040; x=y=h=0; M=[None]*72
for i in o:
    a,ox,oy=fr[i]; H,w=a.shape[:2]
    if x+w>W: x=0;y+=h+2;h=0
    M[i]=[x,y,w,H,int(ox),int(oy)]; x+=w+2; h=max(h,H)
A=np.zeros((y+h,W,4),np.uint8)
for i in range(72): a=fr[i][0]; m=M[i]; A[m[1]:m[1]+m[3],m[0]:m[0]+m[2]]=a
Image.fromarray(A).save('/home/claude/alch/fx/al_hammer.webp',quality=92,method=6); json.dump(M,open('hammer.json','w'),separators=(',',':')); print(A.shape,M[8],M[17])
