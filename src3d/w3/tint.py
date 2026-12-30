import numpy as np
# 약속한 색(회색 바탕 · 벽돌색 천 · 금 테두리 · 갈색 끈)을 읽어 장비 색으로 바꾼다. 자바스크립트 쪽과 같은 식
def masks(a):
    mx=a.max(-1); mn=a.min(-1); d=mx-mn; s=d/np.maximum(mx,.02); r,g,b=a[...,0],a[...,1],a[...,2]; h=(g-b)/np.maximum(d,1e-4)*60   # 붉은 쪽만 쓴다(도)
    warm=(r>=g-.004)&(g>=b-.01); ss=lambda e0,e1,x:(lambda t:t*t*(3-2*t))(np.clip((x-e0)/(e1-e0),0,1))
    sat=ss(.26,.44,s)*warm; gold=sat*ss(22,29,h); red=sat*(1-ss(10,17,np.maximum(h,0)))*ss(.42,.58,s); brown=np.clip(sat-gold-red,0,1); return gold,red,brown
def tint(a,main,sec,trim,lum=(.38,.42,.62)):
    main=np.array(main,np.float32); trim=main*1.25+.06 if trim is None else np.array(trim,np.float32); sec=main*.62 if sec is None else np.array(sec,np.float32)
    g,r,b=masks(a); y=(a*[.3,.55,.15]).sum(-1); m=1-np.clip(g+r+b,0,1); out=np.zeros_like(a)
    for w,c,l in ((m,main,lum[0]),(r,sec,lum[1]*.62),(g,trim,lum[2])):
        c=np.minimum(c,.92); cy=(c*[.3,.55,.15]).sum(); k=y/l; hi=np.clip(k-1.25,0,3)[...,None]; out+=w[...,None]*(c*np.minimum(k,1.25)[...,None]+(1-c)*hi*.45)
    bc=np.array([.24,.16,.11]); out+=b[...,None]*(a*.7+.3*bc*(y/.22)[...,None]); return np.clip(out,0,1)
