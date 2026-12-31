import cv2,numpy as np,sys
def on(p,s,rows=None):
    a=cv2.imread(p,-1).astype(np.float32); 
    if rows: a=a[:rows]
    bg=np.full(a.shape[:2]+(3,),(62,84,104),np.float32); k=a[...,3:]/255; o=bg*(1-k)+a[...,:3]*k; return cv2.resize(o.astype(np.uint8),None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
L=[on('fx/spike.png',.9),on('fx/vortex.png',.77,670),on('fx/burst.png',.40)]; w=max(x.shape[1] for x in L); cv2.imwrite('/tmp/sd1.jpg',np.vstack([np.pad(x,((0,0),(0,w-x.shape[1]),(0,0))) for x in L]),[1,88])
