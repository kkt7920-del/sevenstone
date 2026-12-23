import sys,os; sys.path[:0]=['/home/claude/gear3d/cls/face']; from pview import *; from lib import G
def load(p): g=G(p); o=type('X',(),{})(); o.P=g.at('POSITION').astype(float); o.N=g.at('NORMAL').astype(float); o.UV=g.at('TEXCOORD_0').astype(float); o.F=g.acc(g.pr['indices']).reshape(-1,3).astype(int); o.T=np.asarray(g.tex()); o.g=g; return o
if __name__=='__main__':
    R=[]
    for k in sys.argv[1:]:
        o=load(f'/home/claude/gear3d/cls/x_{k}.glb'); a=o.P[:,0]; R.append(np.concatenate([view(o,0,-.09,.47,620,0)[0],view(o,0,-.09,.47,620,3.14)[0]]+[np.concatenate([view(o,o.P[(a*s>.15)][:,0].mean()+.06*s,o.P[(a*s)>.22][:,1].mean(),.075,310,0)[0],view(o,0,o.P[(a*s)>.22][:,1].mean(),.075,310,-1.57*s)[0]]) for s in (-1,1)],1)); print(k,o.P.min(0).round(3),o.P.max(0).round(3),o.T.shape,len(o.F))
    Image.fromarray(np.concatenate(R)).save('/tmp/xv.jpg',quality=88)
