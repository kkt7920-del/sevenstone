# 남은 직업의 신화 스킬에 나오는 큰 물건들(종·향로·바퀴·단두대·곰 앞발·턱·로켓·드릴·포탄·주먹·깃날·전차·성당…)을 거리장으로 찍는다 → out/sfr2.webp
import sys,re
src=open('/home/claude/svx/sdf/sdf.py').read().split("E_=.42")[0]; exec(src)
def cyl(p,c,r,h,ax=1):   # 원기둥(축 ax)
    q=p-np.array(c,np.float32); o=[i for i in range(3) if i!=ax]; d1=np.sqrt(q[...,o[0]]**2+q[...,o[1]]**2)-r; d2=np.abs(q[...,ax])-h; return np.minimum(np.maximum(d1,d2),0)+np.sqrt(np.maximum(d1,0)**2+np.maximum(d2,0)**2)
def tor(p,c,R,r,ax=1): q=p-np.array(c,np.float32); o=[i for i in range(3) if i!=ax]; d1=np.sqrt(q[...,o[0]]**2+q[...,o[1]]**2)-R; return np.sqrt(d1**2+q[...,ax]**2)-r
def sph(p,c,r): return np.linalg.norm(p-np.array(c,np.float32),axis=-1)-r
def rev(p,pts):   # 옆선(반지름,높이)을 돌린 모양
    rr=np.sqrt(p[...,0]**2+p[...,2]**2); y=p[...,1]; ys=np.array([q[1] for q in pts]); rs=np.array([q[0] for q in pts]); R=np.interp(y,ys,rs); return np.maximum((rr-R)*.8,np.maximum(ys[0]-y,y-ys[-1]))
U=np.minimum; X=np.maximum
def bell(p):
    d=rev(p,[(.98,-.95),(.90,-.86),(.74,-.66),(.60,-.3),(.54,.1),(.50,.42),(.40,.62),(.18,.74),(.02,.78)]); d=X(d,-rev(p+np.array([0,.06,0],np.float32),[(.90,-1.05),(.80,-.8),(.62,-.6),(.5,-.2),(.45,.3),(.02,.6)]))
    for y,r in((-.80,.86),(-.6,.70),(.40,.505),(.30,.52)): d=U(d,tor(p,[0,y,0],r,.03))
    d=smin(d,tor(p,[0,.92,0],.14,.05,2),.04); d=U(d,U(cap(p,[0,.5,0],[0,-.9,0],.03),sph(p,[0,-1.0,0],.15))); return d
def censer(p):
    d=np.abs(sph(p,[0,-.1,0],.72))-.05; an=np.arctan2(p[...,2],p[...,0]); k=np.pi/4; q=((an+k/2)%k)-k/2; rr=np.sqrt(p[...,0]**2+p[...,2]**2); sl=np.sqrt((rr*np.sin(q)/.10)**2+((p[...,1]-.18)/.24)**2)-1; d=X(d,-(sl*.1)); sl=np.sqrt((rr*np.sin(q)/.11)**2+((p[...,1]+.40)/.16)**2)-1; d=X(d,-(sl*.1)); d=U(d,sph(p,[0,-.1,0],.5))
    d=U(d,tor(p,[0,-.1,0],.76,.055)); d=U(d,rev(p-np.array([0,.55,0],np.float32),[(.42,-.08),(.36,.05),(.16,.2),(.1,.36),(.02,.5)])); d=U(d,tor(p,[0,1.12,0],.11,.035,2)); d=U(d,rev(p+np.array([0,.92,0],np.float32),[(.02,-.3),(.12,-.1),(.3,.1)]))
    for i in range(8): a=i*np.pi/4+np.pi/8; d=U(d,cap(p,[np.cos(a)*.74,-.1,np.sin(a)*.74],[np.cos(a)*.95,-.1,np.sin(a)*.95],.06,.005))
    return d
def wheel(p):   # 축 z
    d=X(np.abs(np.sqrt(p[...,0]**2+p[...,1]**2)-.92)-.09,np.abs(p[...,2])-.13); d=U(d,X(np.abs(np.sqrt(p[...,0]**2+p[...,1]**2)-1.03)-.03,np.abs(p[...,2])-.16)); d=U(d,cyl(p,[0,0,0],.2,.2,2)); an=np.arctan2(p[...,1],p[...,0]); k=np.pi/4; a=((an+k/2)%k)-k/2; r=np.sqrt(p[...,0]**2+p[...,1]**2); q=np.stack([r*np.cos(a),r*np.sin(a),p[...,2]],-1); d=U(d,box(q,[.5,0,0],[.42,.045,.05],.015)); a2=((an)%k)-k/2; q=np.stack([r*np.cos(a2),r*np.sin(a2),p[...,2]],-1); d=U(d,cap(q,[1.02,0,0],[1.24,0,0],.07,.005)); return d
def gframe(p):
    d=U(box(p,[-.62,0,0],[.075,1.5,.085],.015),box(p,[.62,0,0],[.075,1.5,.085],.015)); d=U(d,box(p,[0,1.52,0],[.82,.09,.12],.015)); d=U(d,box(p,[0,-1.48,0],[.85,.09,.4],.015)); d=U(d,box(p,[0,-.98,0],[.58,.2,.06],.01)); d=X(d,-cyl(p,[0,-.85,0],.17,.3,2)); 
    for s in(-1,1): d=U(d,cap(p,[s*.62,-.9,0],[s*.62,-1.42,.4],.05)); d=U(d,cap(p,[s*.62,1.1,0],[s*.3,1.48,0],.045))
    return d
def gblade(p): y=p[...,1]; x=p[...,0]; e=-.42+x*.42; th=np.clip((y-e)*.12,0,.05); d=X(X(X(np.abs(x)-.56,y-.42),(e-y)*.92),np.abs(p[...,2])-th); return U(d*.9,box(p,[0,.52,0],[.56,.12,.1],.02))
def axe(p):   # 자루 +x 쪽이 날
    d=cap(p,[-1.5,0,0],[1.05,0,0],.045); x=p[...,0]-.72; y=p[...,1]
    for s in(1,-1): yy=y*s; w=.16+.30*np.clip(yy/.7,0,1)**1.5; edge=.74-.5*(x/.62)**2*.35; th=np.clip((edge-yy)*.16,0,.075); d=U(d,X(X(X(np.abs(x)-w,-yy),yy-edge),np.abs(p[...,2])-th)*.85)
    d=U(d,cap(p,[1.05,0,0],[1.35,0,0],.06,.005)); d=U(d,sph(p,[-1.52,0,0],.075)); return U(d,box(p,[.72,0,0],[.18,.1,.09],.02))
def brand(p): d=box(p,[0,0,0],[.12,.62,.1],.02); d=U(d,box(p,[0,.18,0],[.44,.12,.1],.02)); d=U(d,tor(p,[0,0,0],.78,.07,2)); return U(d,cap(p,[0,0,.05],[0,0,1.0],.06))
def paw(p):   # 곰 앞발: 아래에서 솟아 앞(+z)으로 굽은 손
    d=cap(p,[0,-1.5,-.25],[0,-.2,-.12],.46,.36); d=smin(d,cap(p,[0,0,0],[0,.42,.1],.44,.42),.2); C=[]
    for i,x in enumerate((-.36,-.18,0,.18,.36)):
        y=.72-.35*abs(x)*abs(x)*3; d=smin(d,cap(p,[x*.9,.5,.12],[x*1.12,y,.28],.15,.135),.05); C.append(cap(p,[x*1.12,y+.02,.36],[x*1.18,y-.02,.62],.055,.04)); C.append(cap(p,[x*1.18,y-.02,.62],[x*1.16,y-.26,.80],.04,.006))
    fur=(fbm(p*np.array([9,2.6,9],np.float32),3)-.5)*.13; global PAWC; c=C[0]
    for q in C[1:]: c=U(c,q)
    return U((d-fur)*.7,c*.9)
def jaw(p):   # 아래턱: 이빨이 위로
    x,z=p[...,0],p[...,2]; r=np.sqrt((x/1.0)**2+((z+.35)/1.35)**2); arch=np.abs(r-.72)-.16; d=X(X(arch*.8,np.abs(p[...,1]+.02)-.07),-z-.55); d=d-.06
    for i in range(13):
        a=np.pi*(.03+.94*i/12); tx=np.cos(a)*.72; tz=np.sin(a)*.97-.35; h=.5+(.42 if i in(4,8) else .0)+(.08 if i%2 else 0); d=smin(d,cap(p,[tx,.05,tz],[tx*.94,.1+h,tz*.92],.13 if i in(4,8) else .10,.01),.03)
    return (d-(fbm(p*6)-.5)*.03)*.8
def boulder(p): return (np.linalg.norm(p*np.array([1,1.12,1.05],np.float32),axis=-1)-.86-(.5-cell(p,1.7))*.26-(fbm(p*4)-.5)*.1)*.72
def rocket(p): d=rev(p[...,[1,0,2]]*np.array([1,1,1],np.float32),[(.20,-1.0),(.25,-.9),(.25,.45),(.19,.75),(.09,.97),(.0,1.05)]); an=np.arctan2(p[...,2],p[...,1]); k=np.pi/2; a=((an+k/2)%k)-k/2; r=np.sqrt(p[...,1]**2+p[...,2]**2); f=X(X(np.abs(r*np.sin(a))-.02,r-.5-.35*np.clip(-p[...,0]-.7,-.3,.3)),np.abs(p[...,0]+.78)-.2); d=U(d,f); d=U(d,tor(p,[.4,0,0],.25,.02,0)); return U(d,tor(p,[-.55,0,0],.25,.02,0))
def shell(p): d=rev(p[...,[1,0,2]],[(.38,-.8),(.40,-.7),(.40,.2),(.33,.52),(.18,.82),(.02,.98)]); return U(d,U(tor(p,[-.45,0,0],.40,.03,0),tor(p,[.12,0,0],.40,.02,0)))
def drill(p):
    y=p[...,1]; r=np.sqrt(p[...,0]**2+p[...,2]**2); an=np.arctan2(p[...,2],p[...,0]); R=.62*np.clip((1.1-y)/1.7,0,1)**.9; g=np.cos(2*an+y*13)*.5+.5; d=X((r-R*(.74+.30*g**1.6))*.5,-y-.55); d=U(d,cyl(p,[0,-.72,0],.62,.2)); d=U(d,tor(p,[0,-.56,0],.6,.06)); return d
def rfist(p):   # 옆에서 본 로켓 주먹 (+x 앞)
    d=box(p,[.52,0,0],[.30,.32,.30],.10); 
    for i in range(4): y=-.27+i*.18; d=U(d,box(p,[.86,y,.02],[.15,.06,.26],.04))
    d=U(d,box(p,[.62,-.02,.40],[.24,.09,.06],.05)); d=smin(d,cyl(p,[.0,0,0],.33,.22,0),.05); d=U(d,cyl(p,[-.45,0,0],.42,.32,0)-.03); d=U(d,tor(p,[-.16,0,0],.42,.05,0)); d=U(d,tor(p,[-.72,0,0],.40,.05,0)); d=X(d,-cyl(p,[-1.0,0,0],.30,.35,0))
    for a in range(4): t=a*np.pi/2+.78; d=U(d,box(rot(p,'x',t),[-.55,.48,0],[.22,.12,.035],.015))
    return d
def featherblade(p): x=p[...,0]; w=.24*np.clip((x+1)/.35,0,1)**.6*np.clip((1.15-x)/1.3,0,1)**.7; y=p[...,1]-.10*(x*x-.5); d=X(np.abs(y)-w,np.abs(p[...,2])-.045*np.clip(1-np.abs(y)/np.maximum(w,.01),0,1)-.004)*.8; return U(d,X(cap(p,[-1.2,.1,0],[1.0,.03,0],.035,.01),-x-1.2))
def wing(p):   # 떨어져 나온 기계 날개(포대): 앞(+x)에 포구 셋
    d=box(p,[-.1,0,0],[.5,.14,.2],.06)
    for i,(y,l) in enumerate(((.18,.95),(.0,1.15),(-.18,.95))): d=U(d,cyl(p,[l/2,y,0],.065,l/2,0)); d=U(d,tor(p,[l-.03,y,0],.075,.025,0))
    for i in range(4): a=.5+i*.28; b=np.array([-.45-np.cos(a)*.15,.1+i*.05,0]); e=b+np.array([-np.cos(a)*(1.0-.1*i),np.sin(a)*(1.0-.1*i),0]); q=cap(p*np.array([1,1,3.5],np.float32),b*[1,1,3.5],e*[1,1,3.5],.13,.03)/3.5; d=U(d,q)
    return d
def chariot(p):
    d=X(box(p,[0,.15,0],[.62,.42,.42],.06),-box(p,[-.12,.36,0],[.62,.5,.33],.04)); d=X(d,(p[...,1]-.65+ (p[...,0]-.6)*-.55)); d=U(d,cap(p,[.5,-.2,0],[1.7,.05,0],.05)); d=U(d,tor(p,[.66,.62,0],.12,.04,2)); q=p-np.array([-.12,-.38,.55],np.float32); d=U(d,wheel(q/.56)*.56); return d
def church(p):
    d=box(p,[0,-.3,0],[.62,.75,.5],.01); g=X(X((p[...,1]-.95+np.abs(p[...,0])*1.25)*.62,np.abs(p[...,2])-.5),.4-p[...,1]); d=U(d,g)
    for s in(-1,1): d=U(d,box(p,[s*.74,-.05,.34],[.17,1.0,.17],.01)); q=np.abs(p-np.array([s*.74,1.0,.34],np.float32)); h=np.clip((p[...,1]-.95)/.95,0,1); d=U(d,X(X(q[...,0],q[...,2])-.21*(1-h),X(.95-p[...,1],p[...,1]-1.9))*.8); d=U(d,U(box(p,[s*.74,2.0,.34],[.02,.14,.02],.005),box(p,[s*.74,2.04,.34],[.08,.02,.02],.005)))
    d=X(d,-X(X(np.abs(p[...,0])-.2,p[...,1]+.55-.0*p[...,0]),.35-p[...,2])); d=X(d,-cyl(p,[0,-.55,.5],.2,.15,2)); d=X(d,-cyl(p,[0,.28,.5],.24,.08,2)); d=U(d,tor(p,[0,.28,.5],.25,.03,2))
    an=np.arctan2(p[...,1]-.28,p[...,0]); k=np.pi/4; a=((an+k/2)%k)-k/2; r=np.sqrt(p[...,0]**2+(p[...,1]-.28)**2); d=U(d,box(np.stack([r*np.cos(a),r*np.sin(a),p[...,2]],-1),[.12,0,.46],[.12,.012,.015],.004))
    for s in(-1,1): d=X(d,-X(X(np.abs(p[...,0]-s*.74)-.06,np.abs(p[...,1]-.3)-.28),.42-p[...,2])); d=X(d,-X(X(np.abs(p[...,0]-s*.42)-.06,np.abs(p[...,1]+.4)-.22),.42-p[...,2]))
    return d
def mat(base,sp0=.5,sh=24,tone=1.5,wear=.25,env=.35):
    b0=np.array(base)
    def f(P,N,dif,rim,up,sp,ao):
        n=fbm(P*6)[...,None]; b=b0*(1-wear+wear*2*n); r=np.clip(N[...,1:2]*.5+.5,0,1); e=np.power(np.clip(1-np.abs(r-.62)*5,0,1),1.5)*env
        return np.power(np.clip(b*(dif[...,None]*np.array([1.45,1.36,1.2])+up[...,None]*np.array([.26,.31,.38])*ao[...,None]+rim[...,None]*np.array([.35,.4,.5])+e)*(.35+.65*ao[...,None])+(sp**sh*sp0)[...,None]*np.array([1.,.95,.85]),0,None),1/tone)
    return f
bronze=mat([.52,.36,.15],.7,30,1.55,.3,.5); iron=mat([.20,.19,.19],.55,26,1.5,.4,.5); steel=mat([.36,.38,.42],.9,36,1.55,.2,.7); wood=mat([.25,.15,.08],.06,10,1.55,.45,0); arm=mat([.42,.07,.05],.8,40,1.5,.15,.45); gun=mat([.24,.26,.30],.8,34,1.5,.2,.6); stone=mat([.40,.36,.33],.05,10,1.6,.35,0); gold2=mat([.80,.54,.18],.9,34,1.6,.2,.7); bone=mat([.55,.47,.34],.3,20,1.55,.3,.1)
def cens(P,N,*a): o=iron(P,N,*a); k=(np.linalg.norm(P-np.array([0,-.1,0]),axis=-1)<.56)[...,None]; n=fbm(P*7)[...,None]; return np.where(k,np.array([1.5,.62,.16])*(.45+.9*n)+np.array([.4,.3,.05])*np.clip(n-.45,0,1)*3,o)
def hot(P,N,dif,rim,up,sp,ao): n=fbm(P*5)[...,None]; return np.where(P[...,2:3]>.2,.25,1.)*(np.array([1.25,.42,.10])*(.55+.7*n)+np.array([.4,.35,.15])*dif[...,None])+np.where(P[...,2:3]>.2,.15,0.)
def gfm(P,N,*a): return wood(P,N,*a)*(1-.25*np.clip(np.sin(P[...,1:2]*60+fbm(P*4)[...,None]*9),0,1)*.6)
def gbm(P,N,*a): o=steel(P,N,*a); b=np.clip((fbm(P*5)[...,None]-.36-np.clip(P[...,1:2]+.35-P[...,0:1]*.42,0,1)*.8)*6,0,1); o=o*(1-b)+np.array([.34,.03,.03])*b; return np.where(P[...,1:2]>.38,wood(P,N,*a),o)
def axm(P,N,*a): return np.where((np.abs(P[...,1:2])<.055)&(P[...,0:1]<.5),wood(P,N,*a),steel(P,N,*a))
def pawm(P,N,dif,rim,up,sp,ao):
    n=fbm(P*np.array([11,2.8,11],np.float32),3)[...,None]; b=np.array([.17,.095,.05])*(1-n)+np.array([.42,.26,.14])*n; o=np.power(b*(dif[...,None]*1.6+up[...,None]*.45*ao[...,None]+rim[...,None]*.9)*(.3+.7*ao[...,None]),1/1.6); c=(P[...,2:3]>.44)
    k=np.power(np.array([.16,.13,.10])*(dif[...,None]*1.8+up[...,None]*.4)+(sp**22*.55)[...,None],1/1.5); return np.where(c,k,o)
def jawm(P,N,*a): g=np.power(np.array([.32,.05,.05])*(a[0][...,None]*1.3+a[2][...,None]*.4)+(a[3]**20*.3)[...,None],1/1.5); return np.where(P[...,1:2]>.16,bone(P,N,*a),g)
def rkm(P,N,*a): return np.where(P[...,0:1]>.48,arm(P,N,*a),np.where(P[...,0:1]<-.62,iron(P,N,*a),steel(P,N,*a)))
def shm(P,N,*a): return np.where(P[...,0:1]>.2,gun(P,N,*a),bronze(P,N,*a))
def rfm(P,N,*a): k=(P[...,0:1]<-.12)|((P[...,0:1]>.2)&(P[...,0:1]<.68)&(P[...,1:2]>.1)); return np.where(k,arm(P,N,*a),gun(P,N,*a))
def wgm(P,N,*a): return np.where(P[...,0:1]>.42,gun(P,N,*a),np.where(np.abs(P[...,1:2])<.22,arm(P,N,*a),steel(P,N,*a)))
def chm(P,N,*a): return np.where((P[...,2:3]>.42)&(P[...,1:2]<.24),bronze(P,N,*a),gold2(P,N,*a))
def cum(P,N,*a): o=stone(P,N,*a); w=((np.abs(P[...,0:1])<.24)&(np.abs(P[...,1:2]-.28)<.25)&(P[...,2:3]<.44+.02))|((np.abs(P[...,0:1])<.2)&(P[...,1:2]<-.33)&(P[...,2:3]<.40))|((np.abs(np.abs(P[...,0:1])-.74)<.07)&(P[...,2:3]<.46)&(np.abs(P[...,1:2]-.3)<.29))|((np.abs(np.abs(P[...,0:1])-.42)<.07)&(P[...,2:3]<.45)&(np.abs(P[...,1:2]+.4)<.23)); n=fbm(P*6)[...,None]; return np.where(w&(N[...,2:3]>.5),np.array([1.4,.6,.16])*(.5+.8*n),o)
def ki(P,N,dif,rim,up,sp,ao):   # 기로 된 손발: 가운데는 짙게 비치고 가장자리가 빛난다
    v=np.clip(N@KV,0,1); fr=((1-v)**1.7)[...,None]; n=fbm(P*np.array([5,9,5],np.float32))[...,None]; ve=np.clip(1-np.abs(fbm(P*3.2,3)[...,None]-.47)*16,0,1)
    b=np.array([.34,.15,.03])*(.4+1.1*n)*(.35+dif[...,None]*1.5)*(.4+.6*ao[...,None])+np.array([1.,.62,.20])*fr*1.15+np.array([1.,.75,.35])*ve*.30+np.array([1,.9,.6])*(sp**18*.35)[...,None]; return np.power(np.clip(b,0,None),1/1.55)
KV=np.array([0,.6,.8],np.float32)
J=[('bel',bell,230,240,112,(0,0,0),.12,.2,bronze),('cen',censer,220,260,104,(0,.08,0),.18,.2,cens),('whe',wheel,240,240,92,(0,0,0),.0,.0,gfm),('gfr',gframe,200,300,88,(0,0,0),.12,-.32,gfm),('gbl',gblade,130,120,92,(0,.08,0),.12,-.32,gbm),
   ('axe',axe,330,170,104,(-.05,0,0),.0,.0,axm),('brd',brand,180,180,96,(0,0,0),.12,.18,hot),('paw',paw,240,320,120,(0,-.25,.2),.12,-.3,pawm),('jaw',jaw,300,200,118,(0,.3,0),.40,.0,jawm),('bld',boulder,190,190,88,(0,0,0),.4,.4,rock),
   ('rkt',rocket,210,110,92,(0,0,0),.2,-.12,rkm),('shl',shell,180,90,92,(0,0,0),.2,-.1,shm),('drl',drill,160,220,100,(0,.1,0),.25,.0,steel),('rfs',rfist,230,150,104,(0,0,0),.15,-.18,rfm),('fth',featherblade,250,90,100,(0,0,0),.0,.0,steel),
   ('wng',wing,270,170,96,(-.15,.12,0),.12,-.15,wgm),('crt',chariot,300,190,100,(.35,-.05,0),.18,-.2,chm),('plm',palmsdf,520,330,225,(.05,0,0),-.49,.55,ki),('fot',footsdf,400,360,200,(.1,.2,0),-.39,.55,ki),('chu',church,240,330,104,(0,.42,0),.12,-.25,cum)]
pick=sys.argv[1].split(',') if len(sys.argv)>1 else [j[0] for j in J]; DIR='/home/claude/gear3d/out/sdf2/'; os.makedirs(DIR,exist_ok=True)
for k,f,W,H,sc,c,e,yw,m in [j if j[0] in('bel','brd') else (*j[:6],-j[6]*1.6,*j[7:]) for j in J]:
    if k in('plm','fot'):
        if k in pick:
            KV[:]=rot(rot(np.array([0,0,1],np.float32)[None],'x',e),'y',yw)[0]; o=render(f,W*2,H*2,sc*2,c,e,yw,m); l=o[...,:3].max(-1)/255; o[...,3]*=np.clip(l*1.25,.42,1); down(o).save(DIR+k+'.png'); print(k)
    elif k in pick: down(render(f,W*2,H*2,sc*2,c,e,yw,m)).save(DIR+k+'.png'); print(k,flush=True)
