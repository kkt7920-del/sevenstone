# 궁수 활 6종: 일반 사냥 목궁 · 희귀 푸른 날개 · 에픽 자수정 · 전설 황금 용 · 신화 심연의 눈 · 세트 수호천사 → out/g_bw<N|R|E|L|M|S>.wasm
# 옆에서 본 모양을 앞뒤 대칭으로 새긴다. +X = 화살이 나가는 쪽, 시위는 게임이 직접 그린다(당기면 활도 휘므로). 쥐는 곳 = (GX, CY)
from others import *
import mesh,json,os
CY=.45; GX=.085; O='/home/claude/gear3d/out/'
V_=lambda s,P:[(x,CY+s*y)+tuple(r) for x,y,*r in P]
def limb(o,s,P,r0,r1,mat,z=0.,rib=0,pw=.85,groove=0): return horn(o,V_(s,P),r0,r1,z,mat,rib=rib,pw=pw,groove=groove)
REC=[(.085,.0),(.108,.10),(.098,.22),(.040,.36),(-.050,.465),(-.098,.525),(-.082,.575),(-.035,.600)]   # 끝이 앞으로 되감긴 활
TIP=(-.098,.525)
def wrap(o,s,ys,mat,P=REC,w=.012,r=.021):
    Q=spline(P,40,False)
    for y in ys:
        i=np.argmin(abs(Q[:,1]-y)); a=Q[max(0,i-1)]; b=Q[min(len(Q)-1,i+1)]; t=(b-a)/np.linalg.norm(b-a); n=np.array([-t[1],t[0]]); c=Q[i]
        for k in range(4): e=c+t*w*(k-1.5)*.58; horn(o,V_(s,[tuple(e-n*r*.86),tuple(e+n*r*.86)]),w*.34,w*.34,.012+.004*(1 if k in (1,2) else 0),mat)
def hold(o,c1,c2,wire,r=.0225,h=.075):
    """감은 손잡이 (활대 굽이를 따라)"""
    R,m,H,t,u,X,Y,rr,L=o.tube([(.1045,CY-h),(.0900,CY),(.1045,CY+h)],[r*.94,r*1.06,r*.94],z=.004); a=t*9+u*.32; b=np.abs(np.mod(a,1)-.5)*2; w=fbm(*X.shape,24,3,1,3)
    o.put(R,m,H-.0016*smooth(.72,1,b),mixc(np.broadcast_to(col(*c1),X.shape+(3,)),col(*c2),np.clip(smooth(.2,1,b)*.8+w*.4-.2,0,1)),force=True); k=np.abs(np.mod(a+.5,1)-.5)<.085; o.put(R,m&k,H+.0018,wire(X,Y),force=True)
def cap(o,s,mat,y=.082,r=.027,t=.0062): horn(o,V_(s,[(.1055-r,y-.004),(.1055,y),(.1055+r,y+.001)]),t,t,.014,mat)
def N_():
    o=Relief(); wd=lambda X,Y:np.clip(col(.40,.235,.115)*(.55+.55*fbm(*X.shape,16,4,16,6)+.45*fbm(*X.shape,5,2,30,7))[...,None],0,1); hn=lambda X,Y:np.clip(steel(X,Y,(.74,.66,.50),61),0,1); lt=lambda X,Y:dark(X,Y,(.27,.155,.085),5); sn=lambda X,Y:np.clip(col(.72,.62,.44)*(.7+.6*fbm(*X.shape,6,2,1,8))[...,None],0,1)
    for s in (1,-1):
        limb(o,s,REC[:7],.0215,.0090,wd,pw=1.1); limb(o,s,[(-.072,.492),(-.098,.527),(-.082,.575),(-.030,.603)],.0125,.0030,hn,z=.003,rib=0); wrap(o,s,(.135,.30,.455),sn,r=.0195); cap(o,s,lt)
    hold(o,(.20,.105,.055),(.42,.245,.13),lt); return o.finish()
def R_():
    o=Relief(); en=lambda X,Y:np.clip(dark(X,Y,(.10,.21,.46),31)*(1+.35*fbm(*X.shape,60,3,1,4))[...,None],0,1)
    for s in (1,-1):
        for i in range(5): f=V_(s,[(.112-.013*i,.150+.052*i)])[0]; feather(o,f[0],f[1],-(.52+.14*i) if s>0 else -(math.pi-.52-.14*i),.235-.022*i,.0195,.002+.0009*i,i+3,tint=0)
        limb(o,s,REC,.0225,.0050,SV,z=.004,pw=1.); limb(o,s,[(.104,.112),(.094,.225),(.038,.355),(-.044,.452)],.0110,.0042,en,z=.020,pw=1.); wrap(o,s,(.300,.462),GD,r=.0185,w=.010); cap(o,s,GD)
        gem(o,*V_(s,[TIP])[0],.0135,.0165,.016,(.55,.85,1.),(.05,.30,.85),1.,GD,.0045)
    hold(o,(.07,.10,.20),(.17,.25,.44),SV); gem(o,.127,CY,.0190,.0265,.022,(.55,.85,1.),(.05,.30,.85),1.,GD,.006); return o.finish()
def shard(o,s,x,y,a,l,w,z,i):
    c=np.array(V_(s,[(x,y)])[0]); u=np.array([math.cos(a),s*math.sin(a)]); v=np.array([-u[1],u[0]]); P=[c-v*w*.55,c+u*l*.55-v*w,c+u*l,c+u*l*.55+v*w,c+v*w*.55]; r,m,d,X,Y=o.poly(np.array(P)); q=((X-c[0])*v[0]+(Y-c[1])*v[1]); f=np.clip(d/(w*.9),0,1); g=.55+.45*(q>0)+.25*fbm(*X.shape,30,2,1,i+7); o.put(r,m,z+.018*f,np.clip(col(.50,.27,.78)*g[...,None]+col(.42,.36,.46)*(smooth(.60,1.,((X-c[0])*u[0]+(Y-c[1])*u[1])/l))[...,None],0,1),.35)
def E_():
    o=Relief(); DK=lambda X,Y:np.clip(dark(X,Y,(.20,.15,.27),31),0,1); MT=lambda X,Y:steel(X,Y,(.56,.48,.66),9)
    for s in (1,-1):
        for i,(x,y,a,l,w) in enumerate([(.105,.135,.55,.120,.0170),(.108,.180,.95,.165,.0190),(.092,.235,.70,.140,.0175),(.070,.285,1.10,.190,.0200),(.040,.335,.80,.125,.0165),(.010,.385,1.25,.170,.0180),(-.030,.430,1.0,.110,.0140),(-.060,.470,1.35,.135,.0145)]): shard(o,s,x,y,a,l,w,.001+.001*(i%3),i)
        limb(o,s,REC,.0225,.0040,DK,z=.004,rib=9,pw=1.); limb(o,s,[(.098,.130),(.090,.225),(.034,.352),(-.046,.448)],.0052,.0024,lambda X,Y:np.broadcast_to(col(.80,.50,1.),X.shape+(3,)),z=.023,pw=1.); wrap(o,s,(.120,.462),MT,r=.0190,w=.010); cap(o,s,MT)
        for i,(x,y,a,l,w) in enumerate([(.106,.150,.15,.060,.0110),(.086,.262,.20,.066,.0115),(.026,.362,.45,.060,.0105)]): shard(o,s,x,y,a,l,w,.016,i+20)
    hold(o,(.10,.07,.15),(.28,.20,.38),MT); gem(o,.127,CY,.0200,.0285,.022,(.95,.70,1.),(.45,.08,.80),1.,MT,.006); return o.finish()
def L_():
    o=Relief()
    for s in (1,-1):
        for P,z,sd in (([(.098,.118,1),(.135,.120),(.178,.150),(.205,.205),(.262,.262,1),(.222,.262),(.188,.250),(.190,.300,1),(.150,.262),(.112,.250,1)],.000,3),([(.098,.225,1),(.132,.240),(.158,.290),(.160,.345),(.205,.425,1),(.160,.400),(.138,.380),(.128,.432,1),(.098,.370),(.060,.345,1)],.002,6),([(.045,.330,1),(.078,.360),(.090,.410),(.078,.455),(.098,.548,1),(.060,.500),(.036,.470),(.020,.515,1),(.000,.460),(-.020,.430,1)],.003,9)): flame(o,V_(s,P),z,sd,V_(s,[P[0]])[0][:2])
        r,m,h,t,u,X,Y=limb(o,s,REC[:7],.0265,.0100,G,z=.004,pw=1.); sc,iv=scales(X,Y,.0150,up=s); k=m&(t>.17); o.put(r,k,h+.0026*sc,np.clip(G2(X,Y)*(1-.45*(1-sc))[...,None]*(.88+.24*iv)[...,None],0,1),force=True)
        horn(o,V_(s,[(-.090,.500),(-.112,.545),(-.080,.600),(-.010,.612)]),.0165,.0010,.004,IV,rib=9); horn(o,V_(s,[(-.070,.475),(-.140,.500),(-.185,.560)]),.0115,.0008,.003,G2,rib=6); horn(o,V_(s,[(.080,.255),(.020,.275),(-.020,.320)]),.0105,.0008,.012,G2,rib=5); horn(o,V_(s,[(.105,.110),(.160,.098),(.215,.128)]),.0135,.0008,.010,G2,rib=6); wrap(o,s,(.465,),G2,r=.0170,w=.010); cap(o,s,G2,r=.031,t=.0075)
    hold(o,(.20,.05,.025),(.44,.13,.05),G2,r=.0235); gem(o,.132,CY,.0235,.0330,.020,AMB,FIRE,1.,G2,.0075); return o.finish()
def M_():
    o=Relief(); TP=lambda X,Y:np.clip(mixc(BN(X,Y),steel(X,Y,(.62,.56,.55),19),smooth(.11,.20,X)),0,1); TB=lambda X,Y:np.clip(mixc(BN(X,Y),steel(X,Y,(.62,.56,.55),19),smooth(.04,-.10,X)),0,1)
    for s in (1,-1):
        for P,r in (([(.100,.150),(.170,.165),(.235,.240)],.0190),([(.090,.235),(.155,.270),(.195,.360)],.0175),([(.050,.325),(.110,.375),(.125,.465)],.0155),([(-.005,.400),(.040,.465),(.030,.545)],.0130)): horn(o,V_(s,P),r,.0008,.002,TP,rib=8)
        for P,r in (([(.090,.200),(.040,.215),(.005,.265)],.0120),([(.040,.330),(-.020,.345),(-.055,.395)],.0110)): horn(o,V_(s,P),r,.0008,.002,TB,rib=5)
        r,m,h,t,u,X,Y=limb(o,s,REC[:7],.0295,.0110,BK,z=.004,rib=7,pw=1.); g=smooth(.30,.8,cracks(X,Y,44,91+(s>0),.035))*(np.abs(u)<.80); o.put(r,m&(g>.12)&(t>.16),h+.0006,core(X,Y,92),g,force=True)
        horn(o,V_(s,[(-.088,.495),(-.118,.545),(-.095,.605),(-.150,.655)]),.0170,.0008,.004,lambda X,Y:np.clip(mixc(BN(X,Y),steel(X,Y,(.62,.56,.55),19),smooth(.52,.64,np.abs(Y-CY))),0,1),rib=10); horn(o,V_(s,[(-.090,.520),(-.045,.560),(.000,.625)]),.0110,.0008,.003,TB,rib=6); cap(o,s,ED,r=.030,t=.0070)
    hold(o,(.085,.030,.035),(.26,.075,.075),ED,r=.0235); eye(o,.134,CY,.0420,.020,ang=0.,lid=.0125); return o.finish()
def S_():
    o=Relief(); WH=lambda X,Y:steel(X,Y,(.80,.82,.82),7,.08)
    for s in (1,-1):
        for i in range(8): f=V_(s,[(.112-.006*i-.0016*i*i,.125+.044*i)])[0]; a=.42+.105*i; feather(o,f[0],f[1],-a if s>0 else -(math.pi-a),.300-.024*i,.0225-.0008*i,.002+.0009*i,i,tint=.7)
        for i in range(5): f=V_(s,[(.106-.008*i,.115+.046*i)])[0]; a=.55+.13*i; feather(o,f[0],f[1],-a if s>0 else -(math.pi-a),.135-.012*i,.0165,.014+.0008*i,i+15,tint=.2)
        limb(o,s,REC,.0235,.0040,WH,z=.008,pw=1.); limb(o,s,[(.100,.118),(.092,.225),(.036,.352),(-.044,.450)],.0062,.0030,GD,z=.027,pw=1.); wrap(o,s,(.245,.465),GD,r=.0190,w=.011); cap(o,s,GD,r=.030,t=.0070)
        crystal(o,V_(s,[(-.098,.488,1),(-.080,.522),(-.098,.572,1),(-.116,.522)]),.020)
    hold(o,(.62,.60,.54),(.86,.85,.80),GD,r=.0235); crystal(o,[(.136,CY+.062,1),(.163,CY),(.136,CY-.062,1),(.109,CY)],.026); return o.finish()
def pack(k,o):
    f0=mesh.simp
    def sh(name,P,N,V,I,t): P,N,V,R=f0(name,P,N,V,I,t); P=P.copy(); P[:,0]-=GX; P[:,1]-=CY; return P,N,V,R
    mesh.simp=sh; mesh.build('bw'+k,cv2.resize(o.H,(TW,TH),interpolation=cv2.INTER_AREA),o.tex,o.alpha,4300); mesh.simp=f0
    im=np.dstack([cv2.imread(f'/tmp/bw_{k}.jpg'),(np.clip(o.alpha,0,1)*255).astype(np.uint8)]); p=lambda s:(int((TIP[0]-X0)*S0),int((Y1-(CY+s*TIP[1]))*S0)); q=np.zeros_like(im); cv2.line(q,p(1),p(-1),(196,212,222,255),6,cv2.LINE_AA); a=q[...,3:]/255.*(im[...,3:]<128); im=(im*(1-a)+q*a).astype(np.uint8); cv2.imwrite(O+f'th/bw{k}_rel.png',cv2.resize(im,(512,1024),interpolation=cv2.INTER_AREA))
if __name__=='__main__':
    import sys
    for k in sys.argv[1:] or 'NRELMS': o=globals()[k+'_'](); o.look(f'/tmp/bw_{k}.jpg'); pack(k,o)
