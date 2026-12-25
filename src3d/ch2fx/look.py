# 2장 영상을 1장처럼 가라앉은 필름 색으로 (채도↓ 그늘↑ 결) - 사전 계산한 층을 써서 빠르게
import cv2,numpy as np
W,H=1920,1080
cv2.setNumThreads(2)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); r=np.clip((np.hypot((xx-W/2)/W,(yy-H/2)/H)-.28)/.45,0,1)**1.6
V={}; R=np.random.default_rng(3)
G=[]
for _ in range(6):
    g=cv2.GaussianBlur(R.normal(0,1,(H+64,W+64)).astype(np.float32),(0,0),1.0); g=(g/g.std()*3.0).round().astype(np.int16); G.append(np.repeat(g[...,None],3,2))
def lut(k):
    x=np.arange(256)/255.; y=x**(1+.12*k)*(1-.10*k); w=np.clip(1-x*1.6,0,1)*.10*k; o=[]
    for t,c in zip((.13,.14,.11),(1-.07*k,1.,1-.015*k)): o.append(((y*(1-w)+w*t)*c*255).clip(0,255))
    return np.stack(o,1).round().astype(np.uint8)[:,None,:].transpose(1,0,2)
L={}
def look(f,k,n):   # k: 세기(0~1), n: 칸 번호
    if k<=0: return f
    q=round(k,2)
    if q not in L:
        s=1-.40*q; l=np.float32([.11,.59,.30]); L[q]=(lut(q),(np.eye(3,dtype=np.float32)*s+(1-s)*l[None,:]).astype(np.float32),(255*(1-.34*q*r)).round().astype(np.uint8)[...,None].repeat(3,2))
    a,m,v=L[q]
    b=cv2.GaussianBlur(f,(0,0),1.7); f=cv2.addWeighted(f,1-.45*q,b,.45*q,0)
    f=cv2.LUT(cv2.transform(f,m),a); f=cv2.multiply(f,v,scale=1/255.)
    g=G[(n//1)%6]; i,j=(n*37)%64,(n*53)%64
    return cv2.add(f,g[i:i+H,j:j+W],dtype=cv2.CV_8U)
