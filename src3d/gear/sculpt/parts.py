from relief import *
def grip(o,y0,y1,r,c1,c2,wire,n=9,sd=3):
    """감은 손잡이"""
    R,m,h,t,u,X,Y,rr,L=o.tube([(0,y0),(0,(y0+y1)/2),(0,y1)],[r*.92,r*1.06,r]); a=(Y-y0)/(y1-y0)*n+u*.32; f=np.mod(a,1); b=np.abs(f-.5)*2; w=fbm(*X.shape,24,3,1,sd)
    o.put(R,m,h-.0016*smooth(.72,1,b),mixc(np.broadcast_to(col(*c1),X.shape+(3,)),col(*c2),np.clip(smooth(.2,1,b)*.8+w*.4-.2,0,1))); 
    k=np.abs(np.mod(a+.5,1)-.5)<.085; o.put(R,m&k,h+.0018,gold(X,Y) if wire=='gold' else steel(X,Y))
def ring(o,y,r,t,mat,flat=1.,sd=1):
    R,m,h,tt,u,X,Y,rr,L=o.tube([(-r,y),(0,y-.0012),(r,y)],[t,t]); z=np.sqrt(np.clip(1-(X/(r+t))**2,0,1))*r; o.put(R,m,z+h*flat,mat(X,Y))
def gem(o,x,y,rx,ry,z,c0,c1,glow=1.,mat=None,rim=.006,facet=True):
    a=np.linspace(0,2*np.pi,90,endpoint=False)
    if mat: Q=np.stack([x+(rx+rim)*np.cos(a),y+(ry+rim)*np.sin(a)],1); r,m,d,X,Y=o.poly(Q); o.put(r,m,z+.75*np.sqrt(np.clip(rim*rim-(d-rim)**2,0,None))+.0001,mat(X,Y))
    Q=np.stack([x+rx*np.cos(a),y+ry*np.sin(a)],1); r,m,d,X,Y=o.poly(Q); e=np.hypot((X-x)/rx,(Y-y)/ry); k=np.clip(1-e,0,1); h=z+min(rx,ry)*.62*np.sqrt(np.clip(1-e*e,0,1))
    ang=np.arctan2(Y-y,X-x); fc=np.cos(ang*3+e*3)*.5+.5 if facet else 0; hi=np.exp(-(((X-x)/rx+.34)**2+((Y-y)/ry-.38)**2)/.035); lo=np.exp(-(((X-x)/rx-.25)**2+((Y-y)/ry+.45)**2)/.12)
    c=mixc(np.broadcast_to(col(*c1),X.shape+(3,)),col(*c0),np.clip(.15+.8*lo+.25*fc*k,0,1)); c=c+(1-c)*(hi*.95)[...,None]; o.put(r,m,h,np.clip(c,0,1),glow)
def horn(o,P,r0,r1,z,mat,rib=0,flat=1.,pw=.85,groove=0):
    R,m,h,t,u,X,Y,rr,L=o.tube(P,lambda t:r0+(r1-r0)*t**pw,z); c=mat(X,Y)
    if rib: b=np.abs(np.mod(t**.8*rib+np.abs(u)*.16,1)-.5)*2; k=smooth(.55,1,b)*(1-smooth(.75,1,t)); h=h-rr*.20*k; c=c*(1-.45*k)[...,None]
    if groove: h=h-rr*groove*np.exp(-(u/.16)**2)
    o.put(R,m,(h-z)*flat+z,c); return R,m,h,t,u,X,Y
def slab(o,P,tk,bev,mat,z=0.,hole=None,pw=1.,edge=None,ew=0.,glow=0.):
    """날: 가장자리로 갈수록 얇아진다"""
    r,m,d,X,Y=o.poly(P,hole); k=np.clip(d/bev,0,1); h=z+tk*(1-(1-k)**pw if pw!=1 else k); c=mat(X,Y)
    if edge is not None: e=1-smooth(ew*.82,ew,d); c=mixc(c,edge(X,Y),e); 
    o.put(r,m,h,c,glow); return r,m,d,X,Y,h
def puff(o,P,tk,rad,mat,z=0.):
    """부푼 덩어리"""
    r,m,d,X,Y=o.poly(P); k=np.clip(d/rad,0,1); h=z+tk*np.sqrt(np.clip(1-(1-k)**2,0,1)); o.put(r,m,h,mat(X,Y)); return r,m,d,X,Y,h
def mir(P): return [(-p[0],)+tuple(p[1:]) for p in P][::-1]
def both(P): return P+[p for p in mir(P) if abs(p[0])>1e-6]
