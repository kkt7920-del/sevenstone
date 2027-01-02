# 정령 그림 한 장에 뼈대를 심어 움직이는 시트로 굽는다 (크레딧 없음)
import json,math,sys,os,numpy as np,cv2
from PIL import Image
from rigv import crop,M
N=20; PAD=16; D2=math.pi/180; S=math.sin
def rigs():
    R={};sec=None
    for l in open('rig.txt',encoding='utf8'):
        l=l.rstrip('\n')
        if not l or l[0]=='#': continue
        if ' ' not in l: sec=l; continue
        n,r=l.split(' ',1); q=r.split('|'); pt=lambda s:tuple(float(v) for v in s.split(',')); R[sec,n]=[pt(q[0])]+[None if z=='-' else [pt(a) for a in z.split(' ')] for z in q[1:]]
    return R
MS={'move':{'fire':52,'water':76,'wind':70,'thunder':44},'rest':{'fire':95,'water':125,'wind':115,'thunder':80}}
def seg(px,py,a,b):
    vx,vy=b[0]-a[0],b[1]-a[1]; L=vx*vx+vy*vy or 1e-6; t=np.clip(((px-a[0])*vx+(py-a[1])*vy)/L,0,1); return np.hypot(px-a[0]-vx*t,py-a[1]-vy*t)
def bake(act,kind,st,d):
    src='move' if act=='move' else 'atk'; K=f'ally_{kind}{st}_{src}_{d}'; im,m=crop(K,0); R=rigs()[f'{act}_{d}',f'{kind}{st}']; U=m['ay']/10.; ax,ay=m['ax']+PAD,m['ay']+PAD
    a=np.zeros((m['fh']+2*PAD,m['fw']+2*PAD,4),np.float32); g=np.asarray(im).astype(np.float32); a[PAD:PAD+m['fh'],PAD:PAD+m['fw']]=g; a[...,:3]*=a[...,3:]/255.
    H,W=a.shape[:2]; P=lambda p:(ax+p[0]*U,ay-p[1]*U); yy,xx=np.mgrid[:H,:W].astype(np.float32); al=a[...,3]>30; top=np.nonzero(al.any(1))[0][0]
    neck=P(R[0]); hips=[z for z in R[3:5] if z]; pel=P((sum(h[0][0] for h in hips)/len(hips),max(h[0][1] for h in hips)+.3)); ys,xs=np.nonzero(al&(yy<neck[1]-.3*U)); hx=float(xs.mean()) if len(xs) else neck[0]; hc=(hx,(neck[1]+top)/2); hr=max(1.1*U,(neck[1]-top)*.42)
    B=[('torso',None,pel,None,np.maximum(0,seg(xx,yy,pel,(neck[0],neck[1]+.5*U))-.75*U)+.05*U)]; hd=np.maximum(0,np.hypot(xx-hc[0],yy-hc[1])-hr); hd=np.minimum(hd,np.maximum(0,seg(xx,yy,(neck[0],neck[1]-.2*U),hc)-.35*U)); B.append(('head','torso',neck,None,hd+.05*U))
    for nm,z,par,r in (('L',R[1],'torso',.22),('R',R[2],'torso',.22),('A',R[3],'torso',.38),('B',R[4],'torso',.38)):
        if not z: continue
        p0,p1,p2=map(P,z); B.append((nm+'0',par,p0,None,np.maximum(0,seg(xx,yy,p0,p1)-r*U)+.05*U)); B.append((nm+'1',nm+'0',p1,None,np.maximum(0,seg(xx,yy,p1,p2)-r*U)+.05*U))
    w=np.stack([1/(b[4]/U+.06)**3.2 for b in B]); w/=w.sum(0); w=np.stack([cv2.GaussianBlur(q,(0,0),.16*U) for q in w]); w/=w.sum(0); names=[b[0] for b in B]
    headw=w[1]; tall=np.clip((neck[1]-yy)/(neck[1]-top+1e-3),0,1.1); low=np.clip((yy-pel[1]+1.2*U)/(3*U),0,1)*w[0]   # 머리카락·치마가 늦게 따라오는 물결
    OUT=[]
    for t in range(N):
        f=2*math.pi*t/N; k=kind; fl=act=='move'
        if fl:
            A={'torso':2.5*S(f-.4),'head':5*S(f-1.1),'L0':15*S(f),'L1':20*S(f-.9),'R0':-15*S(f+.25),'R1':-20*S(f-.7),'A0':7*S(f+1.2),'A1':13*S(f+.3),'B0':-10*S(f+1.2),'B1':-17*S(f+.3)}
            if d=='NE': A.update(L0=13*S(f),L1=18*S(f-.9),R0=-13*S(f+.25),R1=-18*S(f-.7))
            if k=='water': A={q:v*.8 for q,v in A.items()}
            if k=='thunder': A={q:v*1.05+1.6*S(3*f+len(q)) for q,v in A.items()}
            if k=='wind': A.update(L0=14*S(f)+7,L1=18*S(f-.9)+5,R0=-14*S(f+.1)-7,R1=-18*S(f-.8)-5,A0=-6*S(f+.9),A1=-11*S(f),B0=-6*S(f+.7),B1=-11*S(f-.2))   # 바람 정령은 팔을 늘어뜨린 자세라 벌려 날갯짓한다
        else:
            A={'torso':1.6*S(f),'head':4.5*S(f-.8)+2*S(2*f),'L0':4*S(f+.3),'L1':6*S(f-.5),'R0':-6*S(f+.1),'R1':-9*S(f-.7),'A0':3*S(f+2),'A1':5*S(f+1.2),'B0':-5*S(f+1.6),'B1':-8*S(f+.7)}
            if k=='fire': A.update(head=5*S(f-.8)+3*S(2*f+.5),R0=-9*S(f),R1=-13*S(f-.7))
            if k=='thunder': A.update({q:A.get(q,0)+1.5*S(3*f+i) for i,q in enumerate(A)})
        T={}   # 뼈마다 누적 회전
        def mat(c,deg,lift=0): c0,s0=math.cos(deg*D2),math.sin(deg*D2); return np.array([[c0,-s0,c[0]-c0*c[0]+s0*c[1]],[s0,c0,c[1]-s0*c[0]-c0*c[1]-lift],[0,0,1]])
        br=(0.10 if fl else .16)*U*S(f-.2)
        for nm,par,c,_,_ in B:
            q=mat(c,A.get(nm,0),br if nm in('head','L0','R0') else 0); T[nm]=q if par is None else T[par]@q
        dx=np.zeros((H,W),np.float32); dy=dx.copy()
        for i,nm in enumerate(names): q=T[nm]; dx+=w[i]*(q[0,0]*xx+q[0,1]*yy+q[0,2]-xx); dy+=w[i]*(q[1,0]*xx+q[1,1]*yy+q[1,2]-yy)
        ch=w[0]*np.clip((pel[1]-yy)/(pel[1]-neck[1]+1e-3),0,1); dy-=ch*br*.8   # 숨쉬기: 가슴이 오르내린다
        amp=(.30 if fl else .2)*U
        if k=='fire': dx+=headw*tall**1.4*amp*1.1*np.sin(2*f-(yy/U)*1.3); dy-=headw*tall**2*amp*.9*np.sin(2*f+1+(xx/U)*1.6)
        elif k=='thunder': dy-=headw*tall**2*amp*.5*np.sin(2*f+(xx/U)*2)
        else: out=np.clip((np.hypot(xx-hc[0],yy-hc[1])/U-1.2)/2.2,0,1); dx+=(headw*out+low*.9)*amp*1.2*np.sin(f*1-(yy/U)*.9-1); dy+=(headw*out+low*.8)*amp*1.0*np.sin(f*1-(xx/U)*.9)
        mx,my=xx.copy(),yy.copy()
        for _ in range(7): sx=cv2.remap(dx,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); sy=cv2.remap(dy,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); mx=.35*mx+.65*(xx-sx); my=.35*my+.65*(yy-sy)
        Z=2; MX=cv2.resize(mx,(W*Z,H*Z),interpolation=cv2.INTER_LINEAR); MY=cv2.resize(my,(W*Z,H*Z),interpolation=cv2.INTER_LINEAR); o=cv2.remap(a,MX,MY,cv2.INTER_CUBIC,borderValue=0); o=np.clip(cv2.resize(o,(W,H),interpolation=cv2.INTER_AREA),0,255); q=o[...,3:]; o[...,:3]=np.where(q>0,np.clip(o[...,:3]*255./np.maximum(q,1),0,255),0); o[q[...,0]<3]=0; OUT.append(Image.fromarray((o+.5).clip(0,255).astype(np.uint8),'RGBA'))
    bb=[g.getbbox() for g in OUT]; L,TT,RR,BB=max(0,min(b[0] for b in bb)-1),max(0,min(b[1] for b in bb)-1),min(W,max(b[2] for b in bb)+1),min(H,max(b[3] for b in bb)+1)
    return [g.crop((L,TT,RR,BB)) for g in OUT],{'n':N,'ms':MS[act][kind],'fw':RR-L,'fh':BB-TT,'ax':round(ax-L,1),'ay':round(ay-TT,1),'ds':m.get('ds',1)}
if __name__=='__main__':
    st=int(sys.argv[1]); Zm=2; CW,CH=int(150*Zm),int(160*Zm); F=[]; G={}
    for c,k in enumerate(('fire','water','wind','thunder')):
        for r,(act,d) in enumerate((('move','SE'),('move','NE'),('rest','SE'),('rest','NE'))): G[c,r]=bake(act,k,st,d)
    os.makedirs('/tmp/pv',exist_ok=True)
    for t in range(N*2):
        im=Image.new('RGB',(CW*8,CH*2),(72,84,62))
        for (c,r),(fr,m) in G.items():
            g=fr[t%N]; z=Zm*125/m['ay']; z=min(z,Zm*1.15); g=g.resize((int(g.width*z),int(g.height*z)),Image.LANCZOS); im.paste(g,(int((c*2+r%2)*CW+CW/2-m['ax']*z),int((r//2+1)*CH-14-m['ay']*z)),g)
        im.save(f'/tmp/pv/{st}_{t:02d}.png')
    im=Image.new('RGB',(CW*8//2,CH*2//2*4)); 
    for i,t in enumerate((0,5,10,15)): im.paste(Image.open(f'/tmp/pv/{st}_{t:02d}.png').resize((CW*4,CH)),(0,i*CH))
    im.save(f'/tmp/pv{st}.png')
