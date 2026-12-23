import sys,os; sys.path[:0]=['/home/claude/gear3d/cls/face','/home/claude/gear3d/cls/head']; from pview import *
R=[]
for k in sys.argv[1:]:
    b=B(k); c=(b.P.min(0)+b.P.max(0))/2; w=np.abs(b.P-c).max()*1.05; print(k,b.r,b.P.min(0).round(3),b.P.max(0).round(3)); R.append(np.concatenate([view(b,c[0] if y==0 else 0,c[1],w,340,y)[0] for y in (0,-.8,1.57,3.14)],1))
n=(len(R)+1)//2; R+=[np.zeros_like(R[0])]*(2*n-len(R)); Image.fromarray(np.concatenate([np.concatenate(R[:n]),np.concatenate(R[n:])],1)).save('/tmp/hel.jpg',quality=88)
