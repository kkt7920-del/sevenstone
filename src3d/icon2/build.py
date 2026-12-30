import sys,os; sys.path.insert(0,'/home/claude/icon2'); from cut import *
import colorsys, functools
R='/dev/shm/ic/raw/'; D='/home/claude/deploy2/anim/gear/'; O='/dev/shm/ic/out/'; os.makedirs(O,exist_ok=True)
@functools.lru_cache(None)
def G(n,cols=4,rows=3): return cut(R+n+'.webp',cols,rows)
@functools.lru_cache(None)
def M(n): return matte(Image.open(R+n+'.webp'))
def box(n,x0,y0,x1,y1):   # 0~1 비율 자리의 물건만
    rgb,al=M(n); H,W=al.shape; A=np.zeros_like(al); lab,k=nd.label(nd.binary_dilation(al>.3,iterations=1)); com=nd.center_of_mass(al>.3,lab,range(1,k+1)); keep=[i+1 for i,c in enumerate(com) if x0<c[1]/W<x1 and y0<c[0]/H<y1]; A=np.where(np.isin(lab,keep),al,0); ys,xs=np.where(A>.1); q=np.dstack([rgb,A*255])[ys.min():ys.max()+1,xs.min():xs.max()+1].clip(0,255).astype('uint8'); g=Image.fromarray(q,'RGBA'); s=int(max(g.size)*1.06); o=Image.new('RGBA',(s,s),(0,0,0,0)); o.paste(g,((s-g.width)//2,(s-g.height)//2)); return o
def hsv(o,f):
    a=np.asarray(o).astype(np.float32); c=a[...,:3]/255; mx=c.max(2); mn=c.min(2); d=mx-mn; s=np.where(mx>0,d/np.maximum(mx,1e-5),0); r,g,b=c[...,0],c[...,1],c[...,2]; dd=np.maximum(d,1e-5); h=np.where(mx==r,((g-b)/dd)%6,np.where(mx==g,(b-r)/dd+2,(r-g)/dd+4))/6; h,s,v=f(h,s,mx); s=np.clip(s,0,1); v=np.clip(v,0,1); i=np.floor(h*6).astype(int)%6; ff=h*6-np.floor(h*6); p=v*(1-s); q=v*(1-ff*s); t=v*(1-(1-ff)*s); T=np.choose(i[...,None],[np.stack(x,2) for x in [(v,t,p),(q,v,p),(p,v,t),(p,q,v),(t,p,v),(v,p,q)]]); a[...,:3]=T*255; return Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA')
def tint(o,hue,sat,k=1.,w=.7):   # 전체 빛깔을 옮긴다
    return hsv(o,lambda h,s,v:(np.full_like(h,hue),s*(1-w)+sat*w,v*k))
def gem(o,g):   # 붉은 보석만 다른 빛깔로
    if g==0: return o
    H,S,V=[None,(.60,1,1.05),(.40,.95,.95),(.125,.92,1.55),(.775,.80,1.12)][g]
    def f(h,s,v):
        m=np.clip((s-.45)/.18,0,1)*(((h<.045)|(h>.90)).astype(np.float32)); m=nd.gaussian_filter(m,.7)*(m>0); return np.where(m>.5,H,h),np.where(m>.0,s*(1-m)+s*S*m,s),np.where(m>0,v*(1-m)+np.clip(v*V+(.10 if g==3 else 0)*(v>.2),0,1)*m,v)
    return hsv(o,f)
Zr={21:5}   # 다섯 칸으로 그려진 판
def P(z,i):  # 지역 z, 부위 i(0 투구 1 갑옷 2 장갑 3 신발)
    b=z//3*3; r=z%3
    if (z,i) in OV: v=OV[(z,i)]; return v() if callable(v) else X(*v)
    return X('z%d'%b,r,i)
def X(n,r,c,cols=4,rows=3): 
    o=G(n,cols,rows)[r][c]; assert o is not None,(n,r,c); return o
OV={(1,2):('z87',0,2),(5,2):('z111',0,2),(12,1):lambda:X('z30',2,1),(13,1):lambda:tint(X('z12',1,1),.07,.42,.9,.55),
 (15,1):('z15',0,2),(15,2):('z15',0,3),(15,3):('z78',0,3),(16,1):('z15',1,2),(16,2):('z15',1,3),(16,3):('z96',1,3),(17,1):('z15',2,2),(17,2):('z24',0,2),(17,3):('z15',2,3),
 (21,0):('z21',0,1,5),(21,1):lambda:box('z21',.36,.0,.52,.30),(21,2):lambda:tint(X('z33',2,2),.0,.6,.95,.3),(21,3):('z21',0,4,5),(22,0):('z21',1,0,5),(22,1):('z21',1,1,5),(22,2):('b2',0,2),(22,3):('z21',1,3,5),(23,0):('z21',2,0,5),(23,1):('z21',2,1,5),(23,2):('z51',1,2),(23,3):('z21',2,3,5),
 (30,2):('z27',0,2),(31,2):('z96',1,2),(32,2):('z39',0,2),(40,2):('z105',1,2),(41,2):('z6',2,2),
 **{(42+r,c):('z42b',r,c) for r in range(3) for c in range(4)},
 (46,0):lambda:hsv(X('z39',0,0),lambda h,s,v:(h,s*.6,v*.55)),(46,1):('z45',1,0),(46,2):('z111',0,2),(46,3):lambda:hsv(X('kB1',0,3),lambda h,s,v:(h,s*.8,v*.75)),
 (53,0):lambda:hsv(X('z9',2,0),lambda h,s,v:(h,s*.5,v*1.18)),(57,1):('z57',0,2),(57,2):('z81',1,2),(58,1):('z57',1,1),(58,2):('orng1',0,2),(59,1):('z57',2,1),(59,2):('z87',2,2),
 (64,0):('oinq2',2,0),(65,1):('z45',2,1),(66,1):('kW1',2,1),(67,1):('z66',1,2),(67,2):lambda:hsv(X('kW1',2,2),lambda h,s,v:(h,s*1.5,v*.72)),(68,1):('z114',0,1),(68,2):('z63',0,2),
 (70,0):lambda:hsv(X('orogA',1,0),lambda h,s,v:(h*0+.56,s*.55,v*.95)),(70,1):('z69',1,1),(71,0):('z69',2,2),(71,1):('z69',2,0),(71,2):('z105',1,2),(73,0):('z72',1,2),(73,1):('z72',1,0),(73,2):('z33',2,2),(74,0):('z72',2,2),(74,1):('z72',2,0),(74,2):('z36',1,2),
 (75,1):('z75',0,2),(75,2):('kK1',1,2),(76,2):('z36',2,2),(77,2):('z51',1,2),(84,2):('b2',0,2),(85,2):('z78',0,2),(86,2):('oarc1',1,2),
 (90,2):('z90',0,3),(90,3):('z75',2,3),(91,2):('z90',1,3),(91,3):('z93',1,3),(92,0):('z45',0,0),(92,2):('z48',2,2),
 (99,1):('z99',0,2),(99,2):('z33',1,2),(100,0):('z54',1,0),(100,1):('z99',1,2),(100,2):('z54',1,2),(101,2):('kK1',2,2),(104,0):lambda:hsv(X('z9',2,0),lambda h,s,v:(h,s*.8,v*1.1)),(106,3):('z36',1,3),(112,0):('z114',2,0),(112,1):('z114',2,1),(112,2):('z114',2,2),(112,3):('z114',2,3)}
class Sheet:
    def __init__(s,c,r,q,base=None): s.c,s.q=c,q; s.im=Image.new('RGBA',(c*q,r*q),(0,0,0,0)) if base is None else base
    def put(s,n,o):
        x,y=n%s.c*s.q,n//s.c*s.q; s.im.paste((0,0,0,0),(x,y,x+s.q,y+s.q)); g=rs(o,s.q); s.im.paste(g,(x,y))
    def save(s,n,q=88): s.im.save(O+n,quality=q,method=6,exact=False); print(n,s.im.size,os.path.getsize(O+n)//1024,'KB',flush=True)
GK_WK='gs ax mc sp bw dg pd kg pf hm cs mg sh ps cl sn gn sg wh bk'.split()
def W(n,k):
    j=GK_WK.index(k); g=lambda r,c:X(n,r,c,5,4)
    if k=='pd': return g(1,0).transpose(Image.ROTATE_90).transpose(Image.FLIP_TOP_BOTTOM).transpose(Image.ROTATE_90) if 0 else g(1,0).transpose(Image.FLIP_LEFT_RIGHT)
    if k=='pf': return g(1,2).transpose(Image.FLIP_LEFT_RIGHT)
    if n=='v5' and k in('ps','cl'): return g(2,4) if k=='ps' else g(2,3)
    if n=='v5' and k=='sh': return g(2,4)
    if n=='wTd' and k=='hm': return g(1,3)
    if n=='H_wp' and k=='cl': return X('wNf',2,4,5,4)
    return g(j//5,j%5)
OV[(44,0)]=('z30',1,0)
def gold(o): return hsv(o,lambda h,s,v:(np.where(s<.45,.118,h),np.where(s<.45,.62,s),np.where(s<.45,v*1.06,v)))
BL1={k:('belt1',i//4,i%4) for i,k in enumerate(['Hf','Af','Cf','Tf','Gf','Nf','Jf','Hd','Ad','Cd','Td','Gd'])}; BL1.update({k:('belt2',i//4,i%4) for i,k in enumerate(['Nd','Jd','K','B','D','R','M','W'])})
def J(t,lv,k):   # 장신구: 주제, 단계, 부위(0 반지 1 목걸이 2 귀걸이 3 벨트)
    n='j'+t
    if k==3 and lv==2: return X(*BL1[t])
    if t=='B': return X(n,lv,[0,1,2,4][k],5)
    if t=='M' and k in(1,2): y=lv/3; return box(n,.18,y,.40,y+.34) if k==1 else box(n,.50 if lv<2 else .40,y,.70,y+.34)
    if t=='W' and k in(1,2): y=lv/3; return box(n,.20,y,.42,y+.34) if k==1 else box(n,.44,y,.66,y+.34)
    if k==0 and (t,lv) in {('W',1),('W',2),('M',2),('Jf',2)}: b={'W':0,'M':1,'Jf':1}[t]; o=X(n,b,0); return gold(o) if lv==2 else o
    return X(n,lv,k)
def main(what):
    q=128
    if 'gz' in what:
        s=Sheet(20,21,q)
        for z in range(103):
            for i in range(4): s.put(z*4+i,P(z,i))
        s.save('gear_gz.webp',86)
    TF=dict(H=[0,7,'H'],A=[17,26,22],C=[35,43,42],T=[52,61,60],G=[69,75,78],N=[86,88,95]); TD=dict(H=[10,14,15],A=[27,28,33],C=[45,50,49],T=[65,67,68],G=[79,84,85],N=[97,98,101])
    if 'gt' in what:
        s=Sheet(12,12,q)
        for d,T in enumerate((TF,TD)):
            for f,k in enumerate('HACTGN'):
                for lv,z in enumerate(T[k]):
                    for i in range(4): s.put(d*72+f*12+lv*4+i,X('H_arm',2,i) if z=='H' else P(z,i))
        s.save('gear_gt.webp',86)
    if 'gv' in what:
        s=Sheet(16,24,q); UP=['gs','ax','mc','sp','bw','dg','pd','hm','cs','mg','sn']
        for d in (0,1):
            for f,k in enumerate('HACTGN'):
                n='H_wp' if k=='H' and not d else 'w'+k+'fd'[d]
                for j,w in enumerate(GK_WK):
                    o=W(n,w); s.put(d*120+j*6+f,o)
                    if w in UP: s.put(240+d*66+UP.index(w)*6+f,o)
        s.save('gear_gv.webp',86)
    if 'gj' in what:
        s=Sheet(24,24,112)
        for d in (0,1):
            for f,k in enumerate('HACTGN'):
                for lv in range(3):
                    b=d*288+f*48+lv*16
                    for a in range(3):
                        o=J(k+'fd'[d],lv,a); o=rs(o,224)
                        for g in range(5): s.put(b+a*5+g,gem(o,g))
                    s.put(b+15,J(k+'fd'[d],lv,3))
        s.save('gear_gj.webp',86)
    if 'gl' in what:
        s=Sheet(24,13,112)
        for f,k in enumerate('KBDRMW'):
            for lv in range(3):
                b=f*48+lv*16
                for a in range(3):
                    o=rs(J(k,lv,a),224)
                    for g in range(5): s.put(b+a*5+g,gem(o,g))
                s.put(b+15,J(k,lv,3))
        for i in range(15): s.put(288+i,X('belt2',2,{1:1,6:0,10:3}[i]) if i in(1,6,10) else X('jboss',i//5,i%5,5,3))
        s.save('gear_gl.webp',86)
    if 'gd' in what:
        s=Sheet(16,17,128,Image.open(D+'gear_gd.webp').convert('RGBA')); m=Sheet(8,6,128,Image.open(D+'gear_gb.webp').convert('RGBA'))
        for f,k in enumerate('KBDRMW'):
            for t in range(6):
                for i in range(4):
                    o=X('k%s%d'%(k,t//3+1),t%3,i); s.put(f*24+t*4+i,o)
                    if k=='M': m.put(t*4+i,o)
        s.save('gear_gd.webp',86); m.save('gear_gb.webp',86)
    if 'g7' in what:
        s=Sheet(20,6,q)
        for z in range(103,115):
            for i in range(4): s.put((z-103)*4+i,P(z,i))
        for lv,(a,b) in enumerate([(103,111),(108,113),(('z114',1),('z114',2))]):
            for i in range(4): s.put(48+lv*4+i,P(a,i) if lv<2 else X(a[0],a[1],i)); s.put(60+lv*4+i,P(b,i) if lv<2 else X(b[0],b[1],i))
        for j,w in enumerate(GK_WK): s.put(72+j,W('wJf',w)); s.put(92+j,W('wJd',w))
        for i in range(4): s.put(112+i,X('z111',1,i))
        s.save('gear_g7.webp',86)
        s=Sheet(24,4,112)
        for d in (0,1):
            for lv in range(3):
                b=d*48+lv*16
                for a in range(3):
                    o=rs(J('J'+'fd'[d],lv,a),224)
                    for g in range(5): s.put(b+a*5+g,gem(o,g))
                s.put(b+15,J('J'+'fd'[d],lv,3))
        s.save('gear_g8.webp',86)
        s=Sheet(20,9,q)
        for b in range(7):
            for i in range(4): s.put(b*4+i if b<6 else 144+i,X('b%d'%(b//3+1),b%3,i) if b<6 else X('z111',1,i))
            for j,w in enumerate(GK_WK): s.put((24+b*20 if b<6 else 148)+j,W('v%d'%(b+1),w))
        s.save('gear_g9.webp',86)
    if 'th' in what:
        a=Sheet(9,45,96,Image.open(D+'gear_th.webp').convert('RGBA')); b=Sheet(9,24,96,Image.open(D+'gear_th2.webp').convert('RGBA'))
        C={'pri':(322,301),'rog':(361,340),'fig':(395,374),'mag':(1006,1013),'tam':(1042,1049),'elm':(1078,1085),'mec':(1114,1121),'ibo':(1150,1157),'dru':(1186,1193),'arc':(156,135),'lan':(189,168),'rng':(222,201),'inq':(249,228),'spr':(282,261)}
        for k,(h,at) in C.items():
            nm=lambda p:{'rog':'orogA orogB','mag':'omagA omagB'}.get(k,f'o{k}1 o{k}2').split()[p]
            for t in range(6):
                for c in range(4):
                    if k in('mec','ibo') and c<2: continue
                    r=t%3; o=X(nm(t//3),r,c)
                    if k=='pri' and t>2 and c==2: o=X('kK2',r,2)
                    if k=='mag' and t<3 and c==2: o=tint(X('omagB',0,2),[.07,.60,.77][r],[.5,.6,.45][r],[.75,.85,.8][r],.9)
                    if k=='arc' and t>2 and c==2: o=X('orng2',r,2)
                    i=h+t if c==0 else at+(c-1)*7+1+t; S=b if i>=1000 else a; S.put(i%1000,o)
                    if t==0 and c: S.put((i-1)%1000,o)
        a.save('gear_th.webp',88); b.save('gear_th2.webp',88)
if __name__=='__main__': main(sys.argv[1].split(','))
