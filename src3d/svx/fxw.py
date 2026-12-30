import sys; sys.path[:0]=['/home/claude/gear3d/cls/face','/home/claude/gear3d/cls/head']; from hv3 import *; import cv2
def load(k):
    b=B(k); P=b.P-b.P.mean(0); w,v=np.linalg.eigh(np.cov(P.T)); R=np.stack([v[:,2],v[:,1],v[:,0]]); 
    if np.linalg.det(R)<0: R[2]*=-1
    P=P@R.T; b.N=b.N@R.T; c=(P.min(0)+P.max(0))/2; b.P=P-c; return b
def flip(b,ax):
    R=np.diag({'y':[-1,1,-1],'x':[1,-1,-1],'z':[-1,-1,1]}[ax]).astype(float); b.P=b.P@R.T; b.N=b.N@R.T; return b
def shot(b,S=512,m=1.04,yaw=0):
    w=np.abs(b.P[:,:2]).max()*m; a=comp([(b,b.F)],0,0,w,S*2,yaw); 
    k=(np.abs(a.astype(int)-[138,122,102]).sum(2)>3).astype(np.uint8)*255; k=cv2.morphologyEx(k,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8)); o=np.dstack([a,k]).astype(np.float32); o[...,:3]*=k[...,None]/255.; o=cv2.resize(o,(S,S),interpolation=cv2.INTER_AREA); al=np.maximum(o[...,3:],1)/255.; o[...,:3]=np.clip(o[...,:3]/al,0,255); return Image.fromarray(o.astype(np.uint8))
if __name__=='__main__':
    L=sys.argv[1].split(','); im=Image.new('RGB',(6*256,((len(L)+5)//6)*150),(90,84,74)); from PIL import ImageDraw
    for i,k in enumerate(L):
        try: s=shot(load(k),256)
        except Exception as e: print(k,e); continue
        s=s.crop((0,53,256,203)); im.paste(s,(i%6*256,i//6*150),s); ImageDraw.Draw(im).text((i%6*256+4,i//6*150+4),k,fill='yellow')
    im.save('/tmp/fxw.jpg',quality=88)
