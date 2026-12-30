import numpy as np, json
# 관절 자리: 등뼈·꼬리는 (y,z)로 적고, 다리는 높이만 정하면 그 높이의 살 가운데를 찾아 쓴다
A={
 'wolf':dict(yaw=0,x0=0,mid=.08,sp=[(.08,-.1),(.09,.03),(.08,.2),(.13,.29),(.16,.35),(.15,.385),(.09,.48)],ear=(.21,.39,.055),fh=(.05,.24,.045),fe=(-.04,-.01),fy=(-.15,-.205),hh=(.07,-.11,.045),hk=(-.03,.02),hy=(-.145,-.2),tail=[(.09,-.2),(.02,-.25),(-.06,-.32),(-.115,-.4),(-.165,-.49)],q=dict(st=.1,rs=.15,lift=.05,bob=.008)),
 'dog':dict(yaw=-22,x0=-.041,mid=.03,sp=[(.05,-.16),(.055,-.02),(.05,.16),(.1,.26),(.14,.33),(.165,.385),(.1,.5)],ear=(.23,.41,.06),fh=(.03,.23,.055),fe=(-.075,-.012),fy=(-.17,-.225),hh=(.05,-.16,.05),hk=(-.045,.02),hy=(-.125,-.22),tail=[(.06,-.23),(-.0,-.3),(-.035,-.37),(-.05,-.44),(-.055,-.53)],tx=.04,q=dict(st=.1,rs=.155,lift=.05,bob=.008)),
 'ddog':dict(yaw=-22,x0=-.013,mid=.03,sp=[(.08,-.16),(.08,-.01),(.08,.15),(.12,.26),(.15,.34),(.15,.4),(.1,.51)],ear=(.23,.43,.065),fh=(.04,.2,.08),fe=(-.08,-.015),fy=(-.18,-.23),hh=(.06,-.17,.075),hk=(-.04,.02),hy=(-.14,-.22),tail=[(.08,-.26),(.02,-.32),(-.015,-.38),(-.035,-.45),(-.045,-.53)],q=dict(st=.1,rs=.15,lift=.05,bob=.009)),
 'shound':dict(yaw=0,x0=0,mid=.05,sp=[(.07,-.12),(.09,.02),(.07,.2),(.16,.29),(.22,.35),(.25,.39),(.19,.49)],ear=(.32,.37,.055),fh=(.05,.22,.06),fe=(-.07,-.01),fy=(-.23,-.295),hh=(.05,-.12,.06),hk=(-.06,.02),hy=(-.18,-.29),tail=[(.07,-.2),(-.0,-.25),(-.08,-.31),(-.135,-.39),(-.17,-.48)],q=dict(st=.135,rs=.2,lift=.065,bob=.01)),
 'yak':dict(yaw=0,x0=0,mid=-.03,sp=[(.07,-.24),(.06,-.05),(.07,.15),(.1,.24),(.11,.3),(.12,.35),(.02,.48)],ear=(.2,.37,.15),fh=(.0,.17,.085),fe=(-.13,-.01),fy=(-.22,-.265),hh=(.03,-.27,.08),hk=(-.1,.02),hy=(-.18,-.255),tail=[(.14,-.37),(.1,-.41),(.02,-.44),(-.07,-.46),(-.17,-.48)],q=dict(st=.135,rs=.17,lift=.05,bob=.008,boar=1,rad=.09)),
}
out={}
for k,a in A.items():
    W=np.load(f'/dev/shm/{k}.npy'); y0=W[:,1].min(); m=a['mid']
    def cen(y,s,fr,top=None):
        S=W[(abs(W[:,1]-y)<.014)&(np.sign(W[:,0])==s)&((W[:,2]>m)==fr)&(W[:,2]>-.36 if True else 1)]
        lo=W[(W[:,1]<y0+.03)&(np.sign(W[:,0])==s)&((W[:,2]>m)==fr)]; zc=lo[:,2].mean()
        S=S[abs(S[:,2]-zc)<.13]; return (S[:,0].min()+S[:,0].max())/2,(np.percentile(S[:,2],4)+np.percentile(S[:,2],96))/2,S[:,2].max(),S[:,2].min()
    J={}; x0=a['x0']; P=lambda i,p,x,y,z: J.__setitem__(i,[p,round(float(x+x0),3),round(float(y),3),round(float(z),3)])
    for i,(y,z) in enumerate(a['sp']): P(i,None if i==0 else i-1,0,y,z)
    ey,ez,ex=a['ear']; P(7,5,ex,ey,ez); P(8,5,-ex,ey,ez)
    for s,base,toe in ((1,10,18),(-1,14,19)):
        y,z,x=a['fh']; e=a['fe']; cx,cz,_,_=cen(e[0],s,True); P(base,2,s*x,y,z); P(base+1,base,s*max(x*.95,min(abs(cx),x*1.25)),e[0],cz+e[1])
        for j,yy in enumerate(a['fy']): cx,cz,_,_=cen(yy,s,True); P(base+2+j,base+1+j,cx,yy,cz)
        cx,cz,mx,_=cen(y0+.015,s,True); P(toe,base+3,cx,y0+.02,mx-.012)
    for s,base,toe in ((1,20,28),(-1,24,29)):
        y,z,x=a['hh']; e=a['hk']; cx,cz,mx,mn=cen(e[0],s,False); P(base,0,s*x,y,z); P(base+1,base,s*max(x*.95,min(abs(cx),x*1.25)),e[0],cz+e[1])
        for j,yy in enumerate(a['hy']): cx,cz,_,_=cen(yy,s,False); P(base+2+j,base+1+j,cx,yy,cz)
        cx,cz,mx,_=cen(y0+.015,s,False); P(toe,base+3,cx,y0+.02,mx-.012)
    for i,(y,z) in enumerate(a['tail']): P(30+i,0 if i==0 else 29+i,a.get('tx',0)*min(1,(i+.5)/2),y,z)
    N=lambda *b:['bone_%d'%i for i in b]
    out[k]=dict(legs=[N(10,11,12,13),N(14,15,16,17),N(20,21,22,23),N(24,25,26,27)],sp=N(1,2),neck=N(3,4),head='bone_5',jaw=None,tail=N(30,31,32,33),run='gallop',yaw=a['yaw'],J=J,**a['q'])
    print(k,{i:J[i][1:] for i in (11,12,13,18,15,17,21,22,23,28,25,27)})
s=open('beasts.js').read(); L='/*Q5*/'; body=L+'Object.assign(Q,'+json.dumps(out,separators=(',',':'))+');'+L
import re
if L in s: s=re.sub(r'/\*Q5\*/.*?/\*Q5\*/',lambda m:body,s,flags=re.S)
else: s=s.replace('const smo=x=>',body+'\nconst smo=x=>',1)
open('beasts.js','w').write(s)
