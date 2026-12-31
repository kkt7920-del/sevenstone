# 어둠의 베기: 거대한 검은 초승달(10장) → fx/al_cleave.webp · 갈라진 허공(14장) → fx/al_rift.webp
import numpy as np, sys; sys.argv=['x']; src=open('/home/claude/alch/poison.py').read(); exec(src[:src.index("W,H,CY,RX=")])
W,H,CX,CY,R=404,680,70,340,300; py,px=np.mgrid[0:H,0:W].astype(np.float32); dx,dy=px-CX,py-CY; r=np.hypot(dx,dy); th=np.arctan2(dy,dx); T0,T1=-1.50,1.50; u=(th-T0)/(T1-T0); S=[]; n=10
z=np.zeros_like(r)
for i in range(n):
    t=(i+.6)/n; h=1.12*(1-(1-min(1,t/.36))**2.0); age=h-u; ok=ss(age,-.002,.02)*ss(u,0,.05)*ss(-u,-1,-.93)
    late=np.clip((t-.34)/.66,0,1); tp=np.clip(np.sin(np.pi*np.clip(u,0,1)),0,1)**.55; wd=205*np.clip(np.sin(np.pi*np.clip(u*.94+.05,0,1)),0,1)**.62*(1-.25*late); wob=(fbm(u*5+3,z+1,z+t*1.2,3)-.5)*9*(.4+late); Ro=R-42*(1-tp)+wob*.8+late*10; v=(Ro-r)/np.maximum(wd,1)
    st=fbm(u*7+t*.5,v*6+(fbm(u*9,v*3,z+t*1.5,3)-.5)*1.6,z+4+t*1.1,5); fine=fbm(u*20,v*20,z+9+t,3)
    body=ss(v,-.02,.05)*ss(-v,-1.0,-.28); dis=late*.50+np.clip(age,0,1)*.12*(t>.2)+np.clip(v,0,1)**1.5*.26; k=body*ss(st*.8+fine*.2,dis+.08,dis+.30)*ok
    edge=np.exp(-((r-(Ro-1.6))/(3.4+1.6*(1-late)))**2)*ok*tp*np.clip(1-late*2.4,0,1)*(.35+.65*np.exp(-np.clip(age,0,2)*2.0)); edge2=np.exp(-((r-(Ro-wd*.34))/2.2)**2)*ok*np.clip(1-late*2.0,0,1)*ss(st,.46,.62)*.8
    glow=np.exp(-((r-(Ro+1))/13.0)**2)*ok*tp*np.clip(1-late*2.2,0,1)*.34; vio=ss(1-np.abs(st-.52)*11,.25,1)*k*(1-late*.75)*.48
    c=mix(C(14,9,22),C(44,28,66),(np.clip(v*1.2,0,1)*(.4+fine))[...,None]); c=mix(c,C(104,70,160),(vio*.75)[...,None]); a=k*.96
    for m,col in ((glow*.75,C(122,92,190)),(edge2,C(170,160,214)),(edge,C(236,241,252))): a2=a+m*(1-a); c=(c*(a*(1-m))[...,None]+col*m[...,None])/np.maximum(a*(1-m)+m,1e-4)[...,None]; a=np.clip(a*(1-m)+m,0,1)
    S.append((np.clip(np.concatenate([c,a[...,None]],-1),0,1)*255).astype(np.uint8))
exec(src[src.index("def save("):src.index("if __name__")]); save('cleave',S,5); CL=S
# 갈라진 허공: 가느다란 금이 벌어졌다가 오므라들며 닫힌다. 속은 빛 없는 검정, 가장자리는 찢긴 보랏빛과 강철빛
W,H=600,170; py,px=np.mgrid[0:H,0:W].astype(np.float32); X=(px-W/2)/(W/2-12); Y=py-H/2; z=np.zeros_like(X); Q=[]; n=14
for i in range(n):
    t=i/(n-1); op=(1-(1-min(1,t/.22))**3)*(1-ss(np.float32(t),.62,.97)); L=.30+.70*min(1,t/.12); q=np.clip(1-(X/L)**2,0,1); cur=-15*(1-X**2)+(fbm(X*2.4+3,z+1,z,3)-.5)*22; jag=(fbm(X*9,z+4,z+t*.8,4)-.5)*1.5+(fbm(X*28,z+7,z+t*.5,3)-.5)*.9
    y=Y-cur; hf=(3+38*op)*q**.8*(1+jag*np.where(y>0,1,.8))+.2; hf2=(3+38*op)*q**.8*(1+(fbm(X*9+40,z+9,z+t*.8,4)-.5)*1.5+(fbm(X*28+40,z+2,z+t*.5,3)-.5)*.9)+.2; h=np.where(y>0,hf,hf2); d=(np.abs(y)-h); on=ss(q,0,.03)
    core=ss(-d,-1.2,1.0)*on; rim=np.exp(-(d/2.3)**2)*on; out=np.exp(-np.clip(d,0,99)/13)*on*(d>-2)*ss(-np.abs(Y),-80,-52); wis=ss(fbm(X*7+t,y*.05-t*np.sign(y)*2.2,z+3,4),.46,.72)*np.exp(-np.clip(d,0,99)/20)*on*(d>0)*ss(-np.abs(Y),-80,-52)
    ins=fbm(X*6+(fbm(X*4,y*.04,z+t,3)-.5)*3,y*.06,z+t*1.6,5); fade=1-ss(np.float32(t),.90,1.0)*.9
    c=mix(C(4,2,9),C(46,24,84),(ss(ins,.50,.80)*.8)[...,None]); a=core
    for m,col in ((wis*.75,C(18,11,30)),(out*.34,C(104,70,176)),(rim*.95,C(214,206,240))):
        keep=1-m; nA=a*keep+m; c=(c*(a*keep)[...,None]+col*m[...,None])/np.maximum(nA,1e-4)[...,None]; a=np.clip(nA,0,1)
    Q.append((np.clip(np.concatenate([c,(a*fade)[...,None]],-1),0,1)*255).astype(np.uint8))
save('rift',Q,3)
b=Image.new('RGBA',(404*4,680+170),(118,86,60,255))
for j,i in enumerate((1,3,4,6)): b.alpha_composite(Image.fromarray(CL[i]),(j*404,0))
for j,i in enumerate((1,4,10)): b.alpha_composite(Image.fromarray(Q[i]).crop((0,0,530,170)),(j*535,680))
b.convert('RGB').save('/tmp/f1.jpg',quality=90)
