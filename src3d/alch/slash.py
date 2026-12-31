# 그림자 칼날 궤적: 먹처럼 번지는 검은 초승달 + 바깥 날의 강철빛 (12장) → fx/al_slash.webp. 중심 (44,215), 앞은 오른쪽
import numpy as np, sys; sys.argv=['x']; src=open('/home/claude/alch/poison.py').read(); exec(src[:src.index("W,H,CY,RX=")])
W,H,CX,CY,R=252,430,44,215,188; py,px=np.mgrid[0:H,0:W].astype(np.float32); dx,dy=px-CX,py-CY; r=np.hypot(dx,dy); th=np.arctan2(dy,dx); T0,T1=-1.50,1.50; u=(th-T0)/(T1-T0); S=[]; n=12
z=np.zeros_like(r)
for i in range(n):
    t=(i+.6)/n; h=1.12*(1-(1-min(1,t/.42))**2.0); age=h-u; ok=ss(age,-.002,.02)*ss(u,0,.05)*ss(-u,-1,-.93)
    late=np.clip((t-.36)/.64,0,1); tp=np.clip(np.sin(np.pi*np.clip(u,0,1)),0,1)**.55; wd=118*np.clip(np.sin(np.pi*np.clip(u*.94+.05,0,1)),0,1)**.62*(1-.25*late); wob=(fbm(u*5+3,z+1,z+t*1.2,3)-.5)*9*(.4+late); Ro=R-26*(1-tp)+wob*.8+late*10; v=(Ro-r)/np.maximum(wd,1)
    st=fbm(u*5.2+t*.5,v*4.2+(fbm(u*9,v*3,z+t*1.5,3)-.5)*1.6,z+4+t*1.1,5); fine=fbm(u*13,v*13,z+9+t,3)
    body=ss(v,-.02,.05)*ss(-v,-1.0,-.28); dis=late*.50+np.clip(age,0,1)*.12*(t>.2)+np.clip(v,0,1)**1.5*.26; k=body*ss(st*.8+fine*.2,dis+.08,dis+.30)*ok
    edge=np.exp(-((r-(Ro-1.6))/(2.1+1.0*(1-late)))**2)*ok*tp*np.clip(1-late*2.4,0,1)*(.35+.65*np.exp(-np.clip(age,0,2)*2.0)); edge2=np.exp(-((r-(Ro-wd*.34))/1.5)**2)*ok*np.clip(1-late*2.0,0,1)*ss(st,.46,.62)*.8
    glow=np.exp(-((r-(Ro+1))/8.0)**2)*ok*tp*np.clip(1-late*2.2,0,1)*.34; vio=ss(1-np.abs(st-.52)*11,.25,1)*k*(1-late*.75)*.48
    c=mix(C(14,9,22),C(44,28,66),(np.clip(v*1.2,0,1)*(.4+fine))[...,None]); c=mix(c,C(104,70,160),(vio*.75)[...,None]); a=k*.96
    for m,col in ((glow*.75,C(122,92,190)),(edge2,C(170,160,214)),(edge,C(236,241,252))): a2=a+m*(1-a); c=(c*(a*(1-m))[...,None]+col*m[...,None])/np.maximum(a*(1-m)+m,1e-4)[...,None]; a=np.clip(a*(1-m)+m,0,1)
    S.append((np.clip(np.concatenate([c,a[...,None]],-1),0,1)*255).astype(np.uint8))
exec(src[src.index("def save("):src.index("if __name__")]); save('slash',S,6)
b=Image.new('RGBA',(W*6,H),(118,86,60,255))
for j,i in enumerate((1,3,5,6,8,10)): x=Image.fromarray(S[i]); q=Image.new('RGBA',b.size); q.paste(x,(j*W,0)); b.alpha_composite(q)
b.convert('RGB').save('/tmp/f1.jpg',quality=92)
