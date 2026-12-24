import subprocess,numpy as np,cv2,sys
def tone(b): 
    rgb=b[...,:3]; rgb=rgb*.95; y=(rgb*(2.51*rgb+.03))/(rgb*(2.43*rgb+.59)+.14); return np.clip(y,0,1)**(1/2.2),np.clip(b[...,3],0,1)
def run(*a): W,H=int(a[1]),int(a[2]); return np.frombuffer(subprocess.run(['./dragon']+[str(x) for x in a],capture_output=True).stdout,np.float32).reshape(H,W,4)
if __name__=='__main__':
    O=[]
    for y in (0,45,90):
        t,al=tone(run(0,360,300,2,y,30,200,0,0)); bg=np.array([.17,.15,.13]); im=t+bg*(1-al[...,None]); O.append((im[...,::-1]*255).clip(0,255).astype(np.uint8))
    cv2.imwrite('/tmp/drg.jpg',np.hstack(O),[1,92])
