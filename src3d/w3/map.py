# 가방 그림(칸) → 3D 모양과 세 가지 색(바탕·천·테두리)
import sys,json; sys.path.insert(0,'/home/claude/icon2'); from build import *; from cs import L
from PIL import ImageDraw,ImageFont
T=lambda s:s.split()
HZ=T("""armet H kettle nasal H furhat armet armet hood norman norman norman armet armet armet king armet wrap kettle norman norman corin corin nasal wrap norman furhat wrap norman dark norman norman norman norman norman H great kettle armet furhat kettle hood kettle hood norman H furhat norman kettle kettle armet kettle corin norman armet corin H armet hood armet wing plume nasal armet great armet dark armet great furhat hood norman corin armet wrap H armet H dark hood H great armet armet armet dark kettle norman kettle armet kettle kettle norman norman norman corin armet norman armet hood corin dark kettle H norman corin norman armet great great great furhat corin dark corin""")
BZ=T("""plate brig gamb surco lord fur brig plate plate plate plate gamb scale plate plate knight lord range scale brig scale dragon plate plate lamel lamel fur lamel lamel lamel plate scale scale scale plate brig range knight knight fur gamb gamb plate range scale knight beast knight strap strap strap plate plate plate plate plate plate knight lord knight knight knight surco plate plate knight plate knight strap beast range gamb plate plate plate H H H plate surco surco brig plate brig H demon gamb plate plate plate brig strap strap brig scale plate plate scale brig range plate plate plate plate plate gamb gamb gamb knight plate knight fur strap demon strap""")
GZ_=T("""plate leat leat plate plate fur plate plate leat plate lam leat plate plate plate plate scale plate lam lam lam leat rune leat plate scale fur plate plate plate plate scale fur scale plate leat leat plate plate fur leat leat plate leat leat plate fur plate rune rune plate plate leat plate H H H plate leat plate plate plate leat plate plate plate plate plate plate beast plate leat plate leat plate plate plate leat plate leat plate plate plate plate rune demon leat leat plate plate leat lam plate lam scale plate plate scale plate plate H plate plate plate plate plate leat leat plate plate plate fur rune demon rune""")
FZ=T("""fold fold fold fold fold fur fold plate fold ride fold ride fold fold fold plate scale ride fold fold rune scale plate ride ride ride fur H H H ride ride ride scale fold fold fold fold fold fur ride fold cuff fold fold fold fur fold rune rune rune fold cuff fold cuff cuff fold plate ride plate plate cuff fold plate plate plate H H H fold fold rune fold fold fold cuff cuff fold plate ride ride fold plate cuff plate demon fold fold cuff cuff fold fold ride fold fold fold ride scale ride fold plate cuff cuff cuff cuff fold fold fold cuff fold cuff fur fold fur fold""")
K6=dict(K=['plume']*3+['armet']*3,B=['skull']*6,D=['horn']*6,R=['crown']*6,M=['great']*6,W=['wing']*6)
KB=dict(K=['knight']*6,B=['beast']*6,D=['dragon']*6,R=['rune']*6,M=['surco']*6,W=['plate']*3+['knight']*3); KG=dict(K='plate',B='beast',D='scale',R='rune',M='plate',W='plate'); KF=dict(K='plate',B='fur',D='scale',R='rune',M='plate',W='plate')
def shape(k,i):
    if k[0]=='z': return (HZ,BZ,GZ_,FZ)[i][int(k[1:])]
    if k[0]=='k': f,t=k[1],int(k[2]); return (K6[f][t],KB[f][t],KG[f],KF[f])[i]
    if k[0]=='b': b=int(k[1]); return ((T('king king hood halo halo halo dark'),T('lord lord lord H H H demon'),T('demon demon demon H H H demon'),T('demon demon demon plate plate plate demon'))[i])[b]
    return 'H'
assert all(len(x)==115 for x in (HZ,BZ,GZ_,FZ)),[len(x) for x in (HZ,BZ,GZ_,FZ)]
def rgb2hsv(c):
    mx=c.max(-1); mn=c.min(-1); d=mx-mn; s=np.where(mx>0,d/np.maximum(mx,1e-5),0); r,g,b=c[...,0],c[...,1],c[...,2]; dd=np.maximum(d,1e-5); h=np.where(mx==r,((g-b)/dd)%6,np.where(mx==g,(b-r)/dd+2,(r-g)/dd+4))/6; return h,s,mx
from sklearn.cluster import KMeans
def pal(o):
    a=np.asarray(o.convert('RGBA').resize((96,96))).astype(np.float32)/255; p=a[a[...,3]>.8][:,:3]; h,s,v=rgb2hsv(p); q=p[(v>.075)&(v<.97)]
    if len(q)<200: q=p
    y=q.mean(1,keepdims=True); f=np.concatenate([(q-y)*2.2/np.maximum(y,.18)**.5,y*.55],1); km=KMeans(6,n_init=3,random_state=0).fit(f); C=np.array([q[km.labels_==i].mean(0) for i in range(6)]); N=np.array([(km.labels_==i).sum() for i in range(6)])/len(q); H,S,V=rgb2hsv(C)
    chroma=lambda c:(c-c.mean())/max(.12,c.mean())
    # 빛깔이 비슷한 덩어리를 묶는다
    G=[]; 
    for i in np.argsort(-N):
        for g in G:
            if np.linalg.norm(chroma(C[i])-chroma(C[g[0]]))<.30: g.append(i); break
        else: G.append([i])
    w=lambda g:N[g].sum(); col=lambda g:(C[g]*N[g][:,None]).sum(0)/N[g].sum(); G.sort(key=lambda g:-w(g)); main=col(G[0]); gold=lambda c:(lambda h,s,v:.065<h<.18 and s>.27 and v>.32)(*[float(x) for x in rgb2hsv(c)])
    R=[g for g in G[1:] if w(g)>.035]; tr=[g for g in R if gold(col(g))] if not gold(main) else []; trim=None
    if tr: g=max(tr,key=w); trim=C[max(g,key=lambda i:V[i])]
    R=[g for g in R if g not in tr]; sec=col(R[0]) if R and w(R[0])>.06 else None
    return main,sec,trim,[(round(float(w(g)),2),col(g).round(2).tolist()) for g in G]
if __name__=='__main__':
    P={}
    for k,f in L:
        for i in range(4):
            try: m,s,t,_=pal(f(i))
            except Exception as e: print(k,i,e); continue
            P['%s_%d'%(k,i)]=[shape(k,i)]+[None if c is None else [round(float(x),3) for x in c] for c in (m,s,t)]
    NS=set('armet kettle norman corin nasal great plate knight dragon strap wing halo dark'.split()); sat=lambda c:(max(c)-min(c))/max(max(c),.02)
    SW='z49_1 z49_2 z49_3 z47_1 z65_1 z61_1 z42_1 z16_1'.split()
    for k,q in P.items():
        sh,m,s,t=q; part=int(k[-1]); 
        if k in SW and s: m,s=s,m
        if (sh in NS and part<2 or sh in('plate','scale') and part>1) and s and not t: t=s
        if k in ('z61_1','z42_1'): t=s
        if k[:-2] in ('z3','z79','z80','z62') and part==1: t=[v*1.06 for v in (s or m)]
        P[k]=[sh,m,s,t]
    json.dump(P,open('/home/claude/w3src/map.json','w')); print(len(P))
