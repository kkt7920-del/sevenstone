import sys,os; sys.path.insert(0,'/home/claude/gear3d/cls/face'); os.chdir('/home/claude/gear3d/cls/face'); from pview import *; import pk
cls,hat=sys.argv[1:3]; b=B(cls); pk.O='old/'; ob=B(cls+'_2'); pk.O=O
def comp(parts,cx,cy,w,S,yaw):
    ca,sa=np.cos(yaw),np.sin(yaw); out=np.full((S,S,3),(138,122,102),np.uint8); Zb=np.full((S,S),-1e9)
    for o,F in parts:
        L,U,C_=view(o,cx,cy,w,S,yaw,F=F); P=o.P@np.array([[ca,0,sa],[0,1,0],[-sa,0,ca]]).T; p=np.stack([(P[:,0]-cx)/w*S/2+S/2,(cy-P[:,1])/w*S/2+S/2],1); k=((p[F].min(1)<S)&(p[F].max(1)>0)).all(1); i,_,z=raster(p,P[:,2],F[k],S,S); m=(i>=0)&(z>Zb); out[m]=L[m]; Zb[m]=z[m]
    return out
def rg(o,i,n=None): a,c=o.r[i]; return o.F[a//3:(a+(n or c))//3]
bd=np.concatenate([rg(b,i) for i in range(4)]); hd=B('hd'+cls); h=B(hat) if hat!='-' else None
def run(yaws,w=.105,cy=.26,S=560):
    R=[]
    R.append(np.concatenate([comp([(ob,ob.F)],0,cy,w,S,y) for y in yaws],1)); R.append(np.concatenate([comp([(b,bd),(hd,hd.F)],0,cy,w,S,y) for y in yaws],1))
    if h: R.append(np.concatenate([comp([(b,bd),(hd,rg(hd,0,hd.M['hatn'])),(h,rg(h,3))],0,cy,w,S,y) for y in yaws],1))
    return np.concatenate(R)
Image.fromarray(run((0,-.7,.7,1.57))).save('/tmp/hv2.jpg',quality=91)
