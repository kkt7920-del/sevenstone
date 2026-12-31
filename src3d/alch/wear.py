# 연금술사 등급 옷: 같은 코트를 등급마다 다른 천·쇠붙이로 → out/g_bn{N,R,E,L,M,S}.wasm (그림만 든 묶음)
import sys; sys.path[:0]=['/home/claude/gear3d/cls/face','/home/claude/gear3d/cls/head','/home/claude/alch']; from pk import *; import cv2; from bundle import write_bin,bin_to_wasm
b=B('alc'); T0=cv2.resize(b.T,(1536,1536),interpolation=cv2.INTER_AREA).astype(np.float32)/255.; hsv=cv2.cvtColor(T0,cv2.COLOR_RGB2HSV); H,S,V=[hsv[...,i] for i in range(3)]
ss=lambda x,a,c:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(c-a),0,1)); bl=lambda m:cv2.GaussianBlur(m.astype(np.float32),(0,0),1.6)[...,None]
W_=T0.shape[0]; ps=np.zeros((W_,W_),np.float32)-9; pz=ps.copy(); from lib import raster
idx,bc,_=raster(b.UV*W_,np.zeros(len(b.P)),b.F,W_,W_,both=True); m=idx>=0; f=b.F[idx[m]]; q=bc[m][...,None]; X=(b.P[f]*q).sum(1); ps[m]=X[:,1]; ax=np.zeros((W_,W_),np.float32); ax[m]=np.abs(X[:,0])
hair=(ps>.03)&(((H<28)|(H>345))&(S>.62))&(ps>.12)|((H<22)&(S>.72)&(ps>.02)&(ax<.075))
green=(H>75)&(H<185)&(S>.18)&~hair; blue=(H>185)&(H<262)&(S>.20)&~hair; cream=(S<.42)&(V>.45)&(H<62)&(ps<.155)&~hair; brass=(H>28)&(H<52)&(S>.38)&(V>.22)&(ax>.10)&(ps<.05); leather=(H<30)&(S>.40)&~hair&~brass&(ps<.155); fur=(S<.20)&(V>.38)&(ps>.10)&(ps<.19)
hx=lambda s:np.array([int(s[i:i+2],16) for i in (0,2,4)],np.float32)/255.
def dye(T,mask,c,k=1.,g=1.):   # 밝기 무늬는 그대로, 색만
    L=T.mean(2); med=np.median(L[mask]) if mask.any() else .4; n=(L/max(med,.05))[...,None]; c=hx(c); hi=np.clip(n-1.5,0,2)*.18; new=np.clip(c*np.minimum(n,1.7)**g+hi,0,1); w=bl(mask)*k; return T*(1-w)+new*w
G={'N':dict(g='5e6b4a',b='4a5262',c='b8a88c',m='8a6a3c',l='5a3c26',f='9a9288'),
   'R':dict(g='274f86',b='1c2c50',c='cdd3dc',m='aab6c8',l='3c3230',f='c8d2e0'),
   'E':dict(g='5b2f86',b='2f1a4e',c='c9bcd6',m='9a86c4',l='33242e',f='b9a4d2'),
   'L':dict(g='8c2a1c',b='4c1414',c='ecd9ac',m='e2ac3e',l='4c2c16',f='e6cf96'),
   'M':dict(g='26222a',b='16131a',c='70626a',m='b03024',l='241a1c',f='7a2420'),
   'S':dict(g='1f7a5c',b='123f38',c='eef0e6',m='d8c078',l='4a3a28',f='f2f4ee')}
for t,c in G.items():
    T=T0.copy()
    for k,mk in (('g',green),('b',blue),('c',cream),('l',leather),('m',brass),('f',fur)): T=dye(T,mk,c[k],.92)
    if t in 'LMS': e=(cv2.Canny((T0*255).astype(np.uint8),60,140)>0)&(green|blue); T=dye(T,cv2.dilate(e.astype(np.uint8),np.ones((2,2),np.uint8))>0,c['m'],.75)      # 자수·깃 테두리
    ok,wb=cv2.imencode('.webp',(np.clip(T,0,1)*255).astype(np.uint8)[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,90]); it={'webp':wb.tobytes(),'man':json.dumps({'texOnly':1}).encode()}; write_bin('/dev/shm/c6/t.bin',it); bin_to_wasm('/dev/shm/c6/t.bin',f'/home/claude/alch/g_bn{t}.wasm'); Image.fromarray((np.clip(T,0,1)*255).astype(np.uint8)).save(f'/dev/shm/c6/bn{t}.png'); print(t,len(wb)//1024,'K')
