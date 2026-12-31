# 연금술사 몸을 정령사와 같은 체형으로: 뼈대는 이미 같으므로 몸통·팔·다리·손발의 굵기를 정령사에게 잰 값에 맞춘다 (코트·소매가 있는 만큼만 조금 여유)
#   python3 slimfit.py bdalc  → out/g_bdalc.wasm 을 고쳐 쓴다 (bodytex.py 다음에)
import sys; sys.path[:0]=['/home/claude/gear3d/cls/face','/home/claude/gear3d']; from pk import *; from twist import IX,JP
def ld(k): b=B(k); b.J=np.frombuffer(b.it['J'],np.uint8).reshape(-1,4); b.W=np.frombuffer(b.it['W'],np.uint8).reshape(-1,4)/255.; b.W=b.W/b.W.sum(1,keepdims=True); return b
wt=lambda b,n:np.where(np.isin(b.J,[IX[q] for q in n]),b.W,0).sum(1)
ss=lambda x,a,c:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(c-a),0,1))
C0=np.array([-.0017,0,.002])
def torso(b,y0,y1,n=16):
    t=wt(b,['Pelvis','Spine1','Spine2','Spine3']); ys=np.linspace(y0,y1,n); o=[]
    for y in ys: m=(t>.55)&(abs(b.P[:,1]-y)<.022); o.append([np.percentile(abs(b.P[m,0]-C0[0]),90),np.percentile(b.P[m,2],93),-np.percentile(b.P[m,2],7)] if m.sum()>15 else [np.nan]*3)
    o=np.array(o); return ys,np.array([np.interp(ys,ys[~np.isnan(c)],c[~np.isnan(c)]) for c in o.T]).T
def limb(b,s,a,c,own,n=7,trim=.2):
    p,q=np.array(JP[s+a]),np.array(JP[s+c]); d=q-p; L=np.linalg.norm(d); d=d/L; m=wt(b,[s+x for x in own])>.6; x=b.P[m]-p; u=x@d/L; r=np.linalg.norm(x-(x@d)[:,None]*d,axis=1); us=np.linspace(0,1,n); o=np.array([np.percentile(r[abs(u-v)<.12],78) if (abs(u-v)<.12).sum()>8 else np.nan for v in us]); k=~np.isnan(o); return us,np.interp(us,us[k],o[k]),p,d,L
def fit(name,ref='bdelm',ease=1.06,coat=1.02,claw=0):
    b=ld(name); e=ld(ref); P=b.P.copy(); D=np.zeros_like(P); tw=wt(b,['Pelvis','Spine1','Spine2','Spine3','L_Collar','R_Collar'])
    ys,A=torso(b,-.20,.11); _,E=torso(e,-.20,.11); E[:,0]=np.minimum(E[:,0],np.interp(ys,[-.2,-.12,-.05,.02,.08],[.068,.070,.058,.066,.068])); E[:,1]=np.minimum(E[:,1],np.interp(ys,[-.2,-.05,.04,.1],[.060,.056,.072,.055])); K=np.clip(E/A*coat,.5,1.02); f=lambda y,j:np.interp(y,ys,K[:,j]); x=P-C0; kx=f(P[:,1],0); kz=np.where(x[:,2]>0,f(P[:,1],1),f(P[:,1],2)); up=ss(P[:,1],.105,.150); kx=kx*(1-up)+up*np.maximum(kx,.94); kz=kz*(1-up)+up*np.maximum(kz,.94); hd=wt(b,['Head','Neck']); D+=((np.c_[x[:,0]*kx,x[:,1],x[:,2]*kz]+C0)-P)*tw[:,None]; print('몸통 배율',K.round(2)[::3].tolist())
    for s in ('L_','R_'):
        for a,c,own in (('Shoulder','Elbow',['Shoulder']),('Elbow','Wrist',['Elbow']),('Hip','Knee',['Hip']),('Knee','Ankle',['Knee'])):
            us,r1,p,d,L=limb(b,s,a,c,own); _,r0,_,_,_=limb(e,s,a,c,own); r0=np.interp(us,[0,.3,.6,1],[.050,.051,.047,.040]) if a=='Hip' else np.interp(us,[0,.3,.6,1],[.038,.041,.034,.028]) if a=='Knee' else r0; lo=.026 if a in('Shoulder','Elbow') else .034; k=np.clip(np.maximum(r0*ease,lo)/r1,.5,1.); w=wt(b,[s+x for x in own]); q=P-p; u=np.clip(q@d/L,0,1); ax=p+(q@d)[:,None]*d; D+=((ax+(P-ax)*np.interp(u,us,k)[:,None])-P)*w[:,None]; print(s+a,k.round(2))
        w=wt(b,[s+'Wrist']); h=JP[s+'Wrist']; mm=lambda z:(lambda m:(z.P[m].max(0)-z.P[m].min(0)))(wt(z,[s+'Wrist'])>.7); k=float(np.clip((mm(e)/mm(b)).mean()*1.05,.6,1)); f_=np.array(JP[s+'Wrist'])-np.array(JP[s+'Elbow']); f_/=np.linalg.norm(f_); q_=P-h; al_=(q_@f_)[:,None]*f_; D+=(((np.array(h)+q_*k) if not claw else np.array(h)+al_*1.10+(q_-al_)*.80)-P)*w[:,None]; print('손',round(k,2))
        w=wt(b,[s+'Ankle',s+'Foot']); h=np.array(JP[s+'Ankle']); mm=lambda z:(lambda m:(z.P[m].max(0)-z.P[m].min(0)))(wt(z,[s+'Ankle',s+'Foot'])>.7); k=np.clip(mm(e)/mm(b),.7,1.05); k[1]=1; k[0]=max(k[0],.80); D+=((h+(P-h)*k)-P)*w[:,None]; print('발',k.round(2))
    P2=P+D; b.P=P2; q=np.abs(P2).max(); b.M['q']=float(q); b.it['pos']=np.concatenate([np.round(P2/q*32767).astype('<i2'),np.zeros((len(P2),1),'<i2')],1).tobytes(); b.it['man']=json.dumps(b.M).encode(); wr(b,O+f'g_{name}.wasm')
if __name__=='__main__': fit(sys.argv[1]) if sys.argv[1]!='bdalu' else fit('bdalu',ease=1.16,coat=1.16,claw=1)
