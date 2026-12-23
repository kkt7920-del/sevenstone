# 아이언봇 로켓 권갑: 격투가의 강철 권갑 모양에 등급 색을 새로 입힌다 → g_pf<등급>(오른손) · g_pg<등급>(왼손)
import sys; sys.path[:0]=['/home/claude/gear3d/cls/face']; from pk import *; import colorsys
import cv2; from PIL import ImageDraw
C=dict(N=((.52,.53,.55),(.10,.60,.80)),R=((.10,.22,.55),(.15,.55,1.)),E=((.32,.16,.52),(.80,.30,1.)),L=((.70,.46,.15),(1.,.42,.05)),M=((.17,.13,.15),(1.,.14,.06)),S=((.86,.88,.87),(.08,.95,.55)))
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def go(src,dst,k):
    b=B(src); T=b.T.astype(np.float32)/255; m,g=map(np.float32,C[k]); hi=T.max(2); lo=T.min(2); sat=(hi-lo)/np.maximum(hi,1e-3); hsv=cv2.cvtColor(T,cv2.COLOR_RGB2HSV); H=hsv[...,0]; lum=T@np.float32([.3,.59,.11])
    gold=(H>25)&(H<65)&(sat>.25)&(hi>.25) if src[2]=='B' else (sat<.35)&(hi>.30); red=((H<18)|(H>340))&(sat>.7)&(hi>.45); med=np.median(lum[gold]); q=np.clip(lum/med,.25,2.)[...,None]
    out=np.where(gold[...,None],np.clip(m*q+np.clip(q-1.35,0,1)*.35,0,1),np.where(red[...,None],np.clip(g*np.clip(lum/.3,.4,1.6)[...,None]+.15*np.clip(q-1.2,0,1),0,1),np.float32([.075,.078,.085])*np.clip(lum/.08,.5,2.2)[...,None])); a=cv2.GaussianBlur(out.astype(np.float32),(0,0),.6)
    settex(b,a*255,88); wr(b,O+f'g_{dst}.wasm')
for k in sys.argv[1:] or 'NRELMS':
    s='A' if k in 'NR' else 'B'; go('kg'+s,'pf'+k,k); go('kf'+s,'pg'+k,k)
