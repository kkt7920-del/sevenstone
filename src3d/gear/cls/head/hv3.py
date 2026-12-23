# 몸 + 새 머리(+머리 장비) 미리보기: hv3.py <머리> <몸> <장비들,>  → /tmp/hv3.jpg
import sys,os; sys.path[:0]=['/home/claude/gear3d/cls/face','/home/claude/gear3d/cls/head']; from pview import *; import pk
def comp(parts,cx,cy,w,S,yaw):
    ca,sa=np.cos(yaw),np.sin(yaw); out=np.full((S,S,3),(138,122,102),np.uint8); Zb=np.full((S,S),-1e9)
    for o,F in parts:
        L,U,C_=view(o,cx,cy,w,S,yaw,F=F); P=o.P@np.array([[ca,0,sa],[0,1,0],[-sa,0,ca]]).T; p=np.stack([(P[:,0]-cx)/w*S/2+S/2,(cy-P[:,1])/w*S/2+S/2],1); k=((p[F].min(1)<S)&(p[F].max(1)>0)).all(1); i,_,z=raster(p,P[:,2],F[k],S,S); m=(i>=0)&(z>Zb); out[m]=L[m]; Zb[m]=z[m]
    return out
def rg(o,i,n=None): a,c=o.r[i]; return o.F[a//3:(a+(c if n is None else n))//3]
if __name__=='__main__':
    R=[]; S=430; w=float(os.environ.get('W','.13')); cy=float(os.environ.get('CY','.235'))
    for a in sys.argv[1:]:
        k,bd,hats=(a.split(':')+[''])[:3]; b=B(bd); hd=B('hd'+k); hs=[x for x in hats.split(',') if x and x!='-']; base=[(b,np.concatenate([rg(b,i) for i in range(4)]))]; hf=rg(hd,0,hd.M['hatn']) if b.r[3][1] else hd.F
        row=[comp(base+[(hd,hf)],0,cy,w,S,y) for y in (0,-.7,.7,1.57,3.14)]
        for x in hs[:2]: h=B(x); row.append(comp(base+[(hd,rg(hd,0,hd.M['hatn'])),(h,rg(h,3))],0,cy,w,S,.5))
        while len(row)<7: row.append(np.zeros((S,S,3),np.uint8))
        R.append(np.concatenate(row,1))
    Image.fromarray(np.concatenate(R)).save('/tmp/hv3.jpg',quality=90)
