# 사제 전투 망치 6종 → g_hm<N|R|E|L|M|S>.wasm · 방패 6종 → g_ps<…>.wasm.  위 = +y, 상아색 판과 금테, 백합 문장
from others import *
from guns import pan,glow,cut,tube,box,M as MT,DKM
import json,os,mesh,shields as SHD
from bundle import write_bin,bin_to_wasm
O='/home/claude/gear3d/out/'; K=.53; GY=.045   # 크기 · 쥐는 높이
IVO=lambda X,Y:np.clip(steel(X,Y,(.80,.775,.70),61,.08)*(1-.10*fbm(*X.shape,40,3,1,5))[...,None],0,1)
def fleur(o,x,y,s,z,h,mat,g=None):
    """백합 문장 (높이 약 2s)"""
    P=lambda L:[(x+a*s,y+b*s)+((1,) if len(c) else ()) for a,b,*c in L]
    for e in (1,-1):
        r,m,d,X,Y=o.poly(P([(.10*e,-.18),(.20*e,.18),(.48*e,.50),(.78*e,.42),(.88*e,.10),(.72*e,-.12),(.56*e,-.02),(.62*e,.14),(.50*e,.20),(.36*e,.02),(.26*e,-.30)])); o.put(r,m,z+h*.80*np.sqrt(np.clip(1-(1-np.clip(d/(.12*s),0,1))**2,0,1)),mat(X,Y))
        r,m,d,X,Y=o.poly(P([(.10*e,-.42),(.22*e,-.62),(.46*e,-.78),(.40*e,-.92),(.16*e,-.80),(.04*e,-.60)])); o.put(r,m,z+h*.75*np.sqrt(np.clip(1-(1-np.clip(d/(.09*s),0,1))**2,0,1)),mat(X,Y))
    r,m,d,X,Y=o.poly(P([(0,1.0,1),(.20,.56),(.27,.22),(.15,-.20),(.12,-.60),(0,-.98,1),(-.12,-.60),(-.15,-.20),(-.27,.22),(-.20,.56)])); u=np.abs(X-x)/s; o.put(r,m,z+h*np.sqrt(np.clip(1-(1-np.clip(d/(.17*s),0,1))**2,0,1))+h*.12*np.exp(-(u/.03)**2),mat(X,Y))
    r,m,d,X,Y=o.poly(P([(-.40,-.26),(.40,-.26),(.40,-.42),(-.40,-.42)])); o.put(r,m,z+h*1.12*np.sqrt(np.clip(1-(1-np.clip(d/(.08*s),0,1))**2,0,1)),mat(X,Y))
    if g: gem(o,x,y+.24*s,.105*s,.17*s,z+h*.95,tuple(min(1,c*.5+.5) for c in g),g,1.,mat,.035*s)
G_={'N':(1.,.74,.26),'R':(.05,.32,1.),'E':(.70,.18,1.),'L':(1.,.33,.03),'M':(1.,.10,.05),'S':(.04,.92,.50)}
T_={'N':dict(a=IVO,b=MT((.42,.42,.43),5),t=GD,l=DKM((.27,.16,.095),5)),'R':dict(a=DKM((.060,.160,.420)),b=IVO,t=MT((.80,.83,.88),7),l=DKM((.06,.08,.16),5)),'E':dict(a=DKM((.180,.100,.290)),b=MT((.30,.26,.36),5),t=MT((.70,.60,.82),7),l=DKM((.10,.06,.15),5)),
    'L':dict(a=DKM((.150,.085,.065)),b=DKM((.42,.075,.035),5),t=G2,l=DKM((.26,.055,.030),5)),'M':dict(a=DKM((.130,.095,.105)),b=DKM((.075,.055,.062),5),t=MT((.56,.42,.42),19),l=DKM((.17,.030,.035),5)),'S':dict(a=lambda X,Y:np.clip(steel(X,Y,(.86,.88,.87),7,.05),0,1),b=MT((.16,.46,.35),5),t=GD,l=DKM((.10,.26,.20),5))}
def cryst(o,x,y,a,l,w,z,i,c=(.60,.22,.95)):
    u=np.array([-math.sin(a),math.cos(a)]); v=np.array([math.cos(a),math.sin(a)]); p=np.array([x,y]); P=[p-v*w*.55,p+u*l*.55-v*w,p+u*l,p+u*l*.55+v*w,p+v*w*.55]; r,m,d,X,Y=o.poly(np.array(P)); t=((X-x)*v[0]+(Y-y)*v[1]); f=np.clip(d/(w*.9),0,1); g=.55+.45*(t>0)+.25*fbm(*X.shape,30,2,1,i+7); o.put(r,m,z+.018*f,np.clip(col(*c)*g[...,None]+col(.42,.36,.46)*(smooth(.60,1.,((X-x)*u[0]+(Y-y)*u[1])/l))[...,None],0,1),.35)
def hammer(k):
    o=Relief(); T=T_[k]; g=G_[k]; A,B,TR,LE=T['a'],T['b'],T['t'],T['l']; hy=.850
    # 등급 장식 (머리 뒤로)
    if k=='R': [pan(o,[(s*(.060+.028*i),hy+.090),(s*(.120+.052*i),hy+.205-.020*i),(s*(.150+.056*i),hy+.190-.030*i),(s*(.100+.030*i),hy+.070)],.004+.003*i,.026+.003*i,TR,.008,A,.003) for s in (1,-1) for i in range(3)]
    if k=='E': [cryst(o,x_,hy+.080,a_,l_,.024,.012+.003*i,i) for i,(x_,a_,l_) in enumerate(((-.085,.62,.145),(.085,-.62,.145),(-.050,.30,.185),(.050,-.30,.185),(.0,.0,.215)))]
    if k=='L': [horn(o,[(s*.070,hy+.085),(s*.130,hy+.140),(s*.150,hy+.225)],.0280,.0010,.020,TR,rib=9) for s in (1,-1)]
    if k=='M': [horn(o,[(s*(.060+.055*i),hy+.090),(s*(.092+.062*i),hy+.140),(s*(.080+.066*i),hy+.205-.035*i)],.0230-.003*i,.0010,.018,TR,rib=7) for s in (1,-1) for i in range(3)]
    if k=='S': [feather(o,s*(.050+.018*i),hy+.075-.006*i,-s*(.30+.30*i),.190-.022*i,.0230,.004+.0014*i,i,tint=.45) for s in (1,-1) for i in range(4)]
    # 자루: 쇠심 + 가죽 감은 손잡이 + 금고리
    tube(o,[(0,-.140),(0,.30),(0,.760)],[.0205,.0195,.0225],B)
    r,m,H,t,u,X,Y,rr,L=o.tube([(0,-.105),(0,.05),(0,.235)],[.0265,.0280,.0265]); w=np.mod((Y+u*.022)/.030,1); o.put(r,m,H*(1-.10*np.exp(-((w-.5)/.10)**2)),np.clip(LE(X,Y)*(1-.55*np.exp(-((w-.5)/.10)**2))[...,None],0,1))
    for y in (-.115,.245,.470,.700): r,m,H,t,u,X,Y,rr,L=o.tube([(0,y-.013),(0,y),(0,y+.013)],[.0320,.0350,.0320]); o.put(r,m,H,TR(X,Y))
    for q in range(3): glow(o,[(-.0075,.300+.050*q),(0,.316+.050*q),(.0075,.300+.050*q),(0,.284+.050*q)],.022,g)
    for q in range(3): glow(o,[(-.0075,.530+.050*q),(0,.546+.050*q),(.0075,.530+.050*q),(0,.514+.050*q)],.023,g)
    pan(o,[(0,-.200),(.040,-.165),(.034,-.128),(-.034,-.128),(-.040,-.165)],.006,.036,TR,.014); gem(o,0,-.158,.0150,.0160,.034,tuple(min(1,c*.5+.5) for c in g),g,1.,TR,.004)
    # 머리: 두꺼운 가운데 덩이 + 양쪽으로 벌어진 때리는 면
    pan(o,[(-.050,.700),(.050,.700),(.074,.752),(-.074,.752)],.006,.050,TR,.016)
    for s in (1,-1):
        pan(o,[(s*.070,hy-.072),(s*.142,hy-.082),(s*.142,hy+.082),(s*.070,hy+.072)],.006,.076,A,.020,TR,.007)
        for e in (1,-1): glow(o,[(s*.092,hy+e*.050),(s*.130,hy+e*.055),(s*.130,hy+e*.044),(s*.092,hy+e*.040)],.0770,tuple(c*.9 for c in g))
        pan(o,[(s*.092,hy-.026),(s*.128,hy-.028),(s*.128,hy+.028),(s*.092,hy+.026)],.070,.084,B,.006,TR,.003)
        pan(o,[(s*.138,hy-.090),(s*.162,hy-.108),(s*.162,hy+.108),(s*.138,hy+.090)],.006,.088,TR,.012)
        pan(o,[(s*.158,hy-.112),(s*.208,hy-.128),(s*.222,hy-.112),(s*.222,hy+.112),(s*.208,hy+.128),(s*.158,hy+.112)],.006,.094,B if k!='N' else A,.018,TR,.006)
        for e in (-1,0,1): cut(o,[(s*.180,hy+e*.066-.018),(s*.188,hy+e*.066-.018),(s*.188,hy+e*.066+.018),(s*.180,hy+e*.066+.018)],.082)
    pan(o,[(-.082,hy-.100),(.082,hy-.100),(.092,hy-.080),(.092,hy+.080),(.082,hy+.100),(-.082,hy+.100),(-.092,hy+.080),(-.092,hy-.080)],.006,.092,A,.022,TR,.008)
    if k=='L': r,m,d,X,Y=o.poly(np.array(box(-.064,.064,hy-.074,hy+.074))); sc,iv=scales(X,Y,.0170,up=-1); o.put(r,m,.0900+.004*sc,np.clip(G2(X,Y)*(1-.5*(1-sc))[...,None]*(.86+.24*iv)[...,None]*.75,0,1),force=True)
    if k=='M': eye(o,0,hy,.0500,.140,lid=.012)
    else: fleur(o,0,hy-.004,.072,.090,.020,TR,g)
    # 꼭대기
    pan(o,[(-.040,hy+.094),(.040,hy+.094),(.026,hy+.122),(-.026,hy+.122)],.006,.050,TR,.010)
    if k in 'NRLS': pan(o,both([(0,hy+.215),(.014,hy+.165),(.026,hy+.150),(.012,hy+.118)]),.006,.034,TR,.012); gem(o,0,hy+.152,.0090,.0110,.034,tuple(min(1,c*.5+.5) for c in g),g,1.,TR,.003)
    return o.finish()
def pk(k=1.): return both([(0,.47+(.850-.47)*k),(.110*k,.47+(.826-.47)*k),(.232*k,.47+(.842-.47)*k,1),(.246*k,.47+(.640-.47)*k),(.222*k,.47+(.400-.47)*k),(.130*k,.47+(.155-.47)*k),(0,.47+(-.030-.47)*k,1)])
def shield(k):
    o=Relief(); SHD.wood(o); T=T_[k]; g=G_[k]; TR=T['t']; F1=T['a']; F2={'N':DKM((.10,.24,.52),9),'R':IVO,'E':DKM((.075,.045,.120),9),'L':DKM((.40,.070,.035),9),'M':DKM((.36,.030,.032),9),'S':DKM((.075,.36,.27),9)}[k]
    if k=='R': [pan(o,[(s*.200,.745-.095*i),(s*(.300-.012*i),.860-.100*i),(s*(.322-.014*i),.800-.105*i),(s*.215,.655-.095*i)],.004+.002*i,.024+.002*i,TR,.008,F1,.003) for s in (1,-1) for i in range(4)]
    if k=='E':
        for s in (1,-1):
            for i,(y_,a_,l_) in enumerate(((.805,.62,.150),(.690,.95,.120),(.560,1.15,.105),(.420,1.35,.095),(.285,1.60,.090))): cryst(o,s*(.205-.028*max(0,i-1)),y_,-s*a_,l_,.024,.010,i)
    if k=='L': [horn(o,P,r_,.0010,.012,TR,rib=n_) for s in (1,-1) for P,r_,n_ in (([(s*.170,.800),(s*.250,.870),(s*.262,.990)],.0330,11),([(s*.225,.560),(s*.290,.590),(s*.318,.670)],.0230,7),([(s*.185,.310),(s*.245,.320),(s*.280,.390)],.0200,6))]
    if k=='M': [horn(o,P,r_,.0010,.012,TR,rib=n_) for s in (1,-1) for P,r_,n_ in (([(s*.150,.800),(s*.215,.880),(s*.200,.985)],.0310,10),([(s*.220,.700),(s*.290,.745),(s*.316,.850)],.0260,8),([(s*.220,.500),(s*.285,.505),(s*.318,.580)],.0230,7),([(s*.165,.260),(s*.225,.235),(s*.272,.285)],.0190,6))]
    if k=='S': [feather(o,s*(.150+.010*i),.740-.052*i,-s*(.46+.17*i),.245-.020*i,.0230,.003+.0011*i,i,tint=.55) for s in (1,-1) for i in range(6)]
    # 판: 네 칸으로 나눈 두 빛깔 + 금테 + 십자 띠
    r,m,d,X,Y=o.poly(pk()); q=((X>0)^(Y>.545)); f=mixc(F1(X,Y),F2(X,Y),q.astype(np.float32)); ln=np.exp(-((np.mod((X+Y)*26,1)-.5)/.06)**2)*.10+np.exp(-((np.mod((X-Y)*26,1)-.5)/.06)**2)*.10; f=np.clip(f*(1-ln)[...,None],0,1); kk=smooth(.031,.029,d); z=.022+.024*np.sqrt(np.clip(1-(np.clip(d/.030,0,1)*2-1)**2,0,1))*kk; o.put(r,m,z,mixc(f,TR(X,Y),kk))
    P=spline(pk(.945)); L=np.r_[0,np.cumsum(np.hypot(*np.diff(np.vstack([P,P[:1]]),axis=0).T))]
    for i in range(24): j=np.searchsorted(L,L[-1]*(i+.5)/24)%len(P); SHD.rvt(o,P[j][0],P[j][1],.0080,.042,T['b'])
    r,m,d,X,Y=o.poly(pk(.875),[pk(.850)]); o.put(r,m,np.full_like(d,.0245),np.broadcast_to(col(*g),X.shape+(3,)),1.,force=True)
    pan(o,[(-.020,.800),(.020,.800),(.024,.545),(.016,.070),(0,.050),(-.016,.070),(-.024,.545)],.024,.040,TR,.008); pan(o,[(-.216,.568),(.216,.568),(.214,.522),(-.214,.522)],.024,.040,TR,.008)
    # 가운데 원판과 백합
    r,m,d,X,Y=o.poly(circ(0,.545,.112)); o.put(r,m,.030+.026*np.sqrt(np.clip(1-(1-np.clip(d/.018,0,1))**2,0,1)),mixc(F1(X,Y) if k not in 'R' else F1(X,Y),TR(X,Y),smooth(.020,.018,d)),force=True)
    r,m,d,X,Y=o.poly(circ(0,.545,.088),[circ(0,.545,.081)]); o.put(r,m,np.full_like(d,.0575),np.broadcast_to(col(*g),X.shape+(3,)),1.,force=True)
    if k=='M': eye(o,0,.545,.060,.080,lid=.013)
    else: fleur(o,0,.545,.074,.054,.022,TR,g)
    if k in 'RELS':
        for s in (1,-1): fleur(o,s*.118,.690,.040,.023,.012,TR if k!='R' else TR); fleur(o,s*.105,.370,.040,.023,.012,TR)
    return o.finish()
def pack(k,o):
    f0=mesh.simp
    def sh(name,P,N,V,I,t): P,N,V,R=f0(name,P,N,V,I,t); q=P.copy(); q[:,1]-=GY; q[:,2]*=1.10; return (q*K).astype(np.float32),N,V,R
    mesh.simp=sh; mesh.build('hm'+k,cv2.resize(o.H,(TW,TH),interpolation=cv2.INTER_AREA),o.tex,o.alpha,4300); mesh.simp=f0
    im=np.dstack([cv2.imread(f'/tmp/hm_{k}.jpg'),(np.clip(o.alpha,0,1)*255).astype(np.uint8)]); cv2.imwrite(O+f'th/hm{k}_rel.png',cv2.resize(im,(512,1024),interpolation=cv2.INTER_AREA))
def packs(k,o):   # 견습기사 방패와 같은 방법으로 묶고 이름만 바꾼다
    keep=open(O+f'g_sh{k}.wasm','rb').read(); kt=open(O+f'th/sh{k}_rel.png','rb').read(); os.rename(f'/tmp/ps_{k}.jpg',f'/tmp/sh_{k}.jpg'); SHD.pack(k,o,.54,2800); os.rename(f'/tmp/sh_{k}.jpg',f'/tmp/ps_{k}.jpg'); os.replace(O+f'g_sh{k}.wasm',O+f'g_ps{k}.wasm'); os.replace(O+f'th/sh{k}_rel.png',O+f'th/ps{k}_rel.png'); open(O+f'g_sh{k}.wasm','wb').write(keep); open(O+f'th/sh{k}_rel.png','wb').write(kt)
if __name__=='__main__':
    import sys
    for k in sys.argv[1:] or 'NRELMS':
        o=hammer(k); o.look(f'/tmp/hm_{k}.jpg'); pack(k,o); o=shield(k); o.look(f'/tmp/ps_{k}.jpg'); packs(k,o)
