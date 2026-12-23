import sys,os; sys.path[:0]=['/home/claude/gear3d/cls/face','/home/claude/gear3d/cls/head']; os.chdir('/home/claude/gear3d/cls/face'); from pview import *; import lm
S=360; R=[]
for k in sys.argv[1:]:
    b=B(k); a,n=b.r[3]; h=head(b); P=b.P[np.unique(h)]; y0,y1=P[:,1].min(),P[:,1].max(); cy=(y0+y1)/2; w=(y1-y0)/2*1.15; row=[view(b,0,cy,w,S,y,F=h)[0] for y in (0,-1.57,3.14)]+[view(b,0,cy,w,S,0)[0]]
    big=view(b,0,y1-.12,.14,900,0)[1]; l=lm.find(big); e=None if l is None else [(x-450)/450*.14 for x in (l[33,0],l[263,0],l[1,0],l[152,0])]+[y1-.12-(q-450)/450*.14 for q in (l[33,1],l[1,1],l[152,1])]; print(k,'범위',P.min(0).round(3),P.max(0).round(3),'hatn',b.M.get('hatn'),n,'cull',b.M.get('cull'),'눈·코·턱',None if e is None else np.round(e,4))
    r=np.concatenate(row,1); im=Image.fromarray(r); ImageDraw.Draw(im).text((5,5),k,(255,255,0)); R.append(np.asarray(im))
n=(len(R)+1)//2; R+= [np.zeros_like(R[0])]*(2*n-len(R)); Image.fromarray(np.concatenate([np.concatenate(R[:n]),np.concatenate(R[n:])],1)).save('/tmp/z3.jpg',quality=90)
