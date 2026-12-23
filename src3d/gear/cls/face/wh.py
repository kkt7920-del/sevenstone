import sys; sys.path.insert(0,'/home/claude/gear3d/cls/face')
from pview import *; from lib import *
g=G('/home/claude/gear3d/cls/sword1b.glb'); class_=type('X',(),{}); o=class_(); o.P=g.at('POSITION').astype(float); o.N=g.at('NORMAL').astype(float); o.UV=g.at('TEXCOORD_0').astype(float); o.F=g.acc(g.pr['indices']).reshape(-1,3).astype(int); o.T=np.asarray(g.tex())
J=g.at('JOINTS_0'); Wt=g.at('WEIGHTS_0').astype(float); print(J.dtype,Wt.dtype,Wt.max()); sk=[g.J['nodes'][i]['name'] for i in g.J['skins'][0]['joints']]; print(sk)
Wt=Wt/Wt.sum(1,keepdims=True); hw=(Wt*(J==sk.index('Head'))).sum(1); q=hw[o.F].mean(1)>.6; print('head tris',q.sum(),'verts',len(np.unique(o.F[q])), 'ymin',o.P[np.unique(o.F[q])][:,1].min())
L,U,C=view(o,0,.33,.19,700); W=Image.new('RGB',(2100,700)); [W.paste(Image.fromarray(x),(i*700,0)) for i,x in enumerate((L,U,C))]; W.save('/tmp/wh.jpg')
