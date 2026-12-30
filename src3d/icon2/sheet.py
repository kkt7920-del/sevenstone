import sys; sys.path.insert(0,'/home/claude/icon2'); from cut import *
import glob
R='/dev/shm/ic/raw/'
def sheet(names,cols,rows,out,s=92,per=2):
    P=[]
    for n in names:
        a=cut(R+n+'.webp',cols,rows); P.append(bag([c for r in a for c in r],cols,s))
    w,h=P[0].size; H=-(-len(P)//per); I=Image.new('RGB',(w*per,h*H)); [I.paste(p,(i%per*w,i//per*h)) for i,p in enumerate(P)]; I.save(out,quality=88); print(I.size)
if __name__=='__main__':
    n=sys.argv[4].split(','); sheet(n,int(sys.argv[1]),int(sys.argv[2]),sys.argv[3],int(sys.argv[5]) if len(sys.argv)>5 else 92,int(sys.argv[6]) if len(sys.argv)>6 else 2)
