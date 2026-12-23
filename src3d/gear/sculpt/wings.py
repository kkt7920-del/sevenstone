# 아이언봇 날개 6종 → out/g_jw<등급>.wasm. 등판 가운데 = (0,.55)
from tools import *
CC=.55
def blade_(o,s,x0,y0,an,l,w,z,mat,gl=None):   # 기계 깃 한 장
    c,n=np.cos(an),np.sin(an); f=lambda u,v:(s*(x0+c*u-n*v),y0+n*u+c*v); P=[f(0,-w*.6),f(l*.55,-w),f(l*.86,-w*.55),f(l,w*.35),f(l*.60,w*.85),f(0,w*.6)]
    slab(o,[(p[0],p[1],1) for p in (P if s>0 else P[::-1])],.012,.010,mat,z=z,pw=1.5)
    if gl:
        g1,g2=gl; Q=[f(l*.16,-w*.10),f(l*.74,-w*.18),f(l*.84,w*.10),f(l*.16,w*.16)]; r,m,d,X,Y=o.poly([(p[0],p[1],1) for p in (Q if s>0 else Q[::-1])]); k=np.clip(d/(w*.12),0,1); o.put(r,m,z+.0135,np.clip(col(*g2)*(1-k[...,None])+col(*g1)*k[...,None],0,1),glow=1.,force=True)
def root(o,mat,gl):
    slab(o,both([(0,CC-.105,1),(.050,CC-.070),(.066,CC),(.050,CC+.075),(0,CC+.105,1)]),.034,.020,mat,z=.012,pw=1.6); gem(o,0,CC+.01,.026,.032,.048,gl[0],gl[1],1.,mat,.008)
    for s in (1,-1): horn(o,[(.02*s,CC+.02),(.075*s,CC+.045),(.120*s,CC+.055)],.026,.020,.014,mat)
GLW=dict(N=((.75,1.,1.),(.05,.50,.75)),R=((.80,.95,1.),(.08,.30,.95)),E=((1.,.80,1.),(.55,.10,.95)),L=(AMB,FIRE),M=((1.,.60,.35),(.85,.05,.02)),S=((.80,1.,.90),(.03,.75,.42)))
def W(k):
    o=Relief(); gl=GLW[k]; A={'N':lambda X,Y:steel(X,Y,(.72,.73,.75),7),'R':lambda X,Y:steel(X,Y,(.14,.27,.62),7),'E':EM,'L':G2,'M':lambda X,Y:steel(X,Y,(.19,.15,.17),7),'S':lambda X,Y:steel(X,Y,(.86,.88,.88),7,.08)}[k]; B_={'N':IRN,'R':SV,'E':lambda X,Y:steel(X,Y,(.26,.15,.36),9),'L':lambda X,Y:steel(X,Y,(.50,.09,.05),9),'M':ED,'S':GD}[k]
    for s in (1,-1):
        if k=='N': [blade_(o,s,.10,CC+.05-.030*i,.62-.52*i,.195-.030*i,.030,.004+.003*(2-i),A,gl if i<2 else None) for i in range(3)]
        if k=='R': [blade_(o,s,.10,CC+.06-.026*i,.95-.36*i,.235-.022*i,.028,.004+.003*(4-i),A if i%2==0 else B_,gl if i%2==0 else None) for i in range(5)]
        if k=='E':
            [cryst(o,s*(.10+.012*i),CC+.05-.030*i,(1.571-s*(.55+.40*i)),.245-.026*i,.030-.002*i,.004+.004*(4-i),i+3) for i in range(5)]
        if k=='L':
            flame(o,[(s*.10,CC+.02,1),(s*.16,CC+.12),(s*.15,CC+.27,1),(s*.215,CC+.17),(s*.27,CC+.24,1),(s*.265,CC+.11),(s*.318,CC+.11,1),(s*.265,CC+.02),(s*.29,CC-.06,1),(s*.20,CC-.05),(s*.20,CC-.14,1),(s*.14,CC-.07)],.002,3 if s>0 else 5,(CC-.15,CC+.30))
            for P in ([(.09,CC+.05),(.17,CC+.17),(.165,CC+.285)],[(.09,CC+.04),(.21,CC+.12),(.285,CC+.245)],[(.09,CC+.02),(.23,CC+.05),(.322,CC+.105)],[(.09,CC-.0),(.20,CC-.03),(.29,CC-.075)]): horn(o,[(x*s,y) for x,y in P],.0165,.002,.016,A,rib=8)
        if k=='M':
            mem=[(s*.09,CC+.05,1),(s*.15,CC+.25,1),(s*.21,CC+.14),(s*.30,CC+.20,1),(s*.26,CC+.05),(s*.31,CC-.02,1),(s*.21,CC-.04),(s*.21,CC-.16,1),(s*.10,CC-.05)]; r,m,d,X,Y=o.poly(mem if s>0 else mem[::-1]); g=smooth(.35,.8,cracks(X,Y,46,91,.040)); o.put(r,m,.004+.004*np.clip(d/.01,0,1),np.clip(col(.20,.03,.035)*(.6+.7*fbm(*X.shape,40,4,1,4))[...,None]*(1-g[...,None])+col(1.,.20,.06)*g[...,None],0,1),glow=g*.9)
            for P in ([(.08,CC+.04),(.12,CC+.16),(.150,CC+.285)],[(.09,CC+.05),(.20,CC+.13),(.312,CC+.225)],[(.09,CC+.03),(.22,CC+.03),(.322,CC-.02)],[(.09,CC+.0),(.17,CC-.06),(.21,CC-.185)]): horn(o,[(x*s,y) for x,y in P],.0175,.0012,.012,BT,rib=9)
        if k=='S':
            for i in range(9): feather(o,s*(.09+.012*min(i,4)),CC+.075-.024*i,-s*(.42+.215*i),.255-.016*i,.0300,.002+.0012*i,i,tint=.6)
            for i in range(6): feather(o,s*(.085),CC+.06-.022*i,-s*(.62+.22*i),.150-.012*i,.0240,.016+.0010*i,i+9,tint=.1)
    root(o,B_ if k in 'NRE' else A if k!='S' else GD,gl); return o.finish()
if __name__=='__main__':
    for k in sys.argv[1:] or 'NRELMS': o=W(k); o.look(f'/tmp/jw{k}.jpg'); packs('jw'+k,o,0,CC,.92,3600)
