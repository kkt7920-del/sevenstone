# 드루이드 발톱 두 짝: 손등 판 + 긴 발톱 넷 → g_cl<등급>(오른손) g_cq?는 못 쓰니 g_cm… 대신 g_kl<등급>(왼손)
import sys; sys.path.insert(0,'/home/claude/gear3d/fighter'); sys.argv=[sys.argv[0]]+sys.argv[1:]
import gear as G; from gear import *
D2=read_wasm(O+'g_dru.wasm'); M2=json.loads(D2['man']); P2=np.frombuffer(D2['pos'],'<i2').reshape(-1,4)[:,:3]/32767*M2['q']; J2=np.frombuffer(D2['J'],'u1').reshape(-1,4); W2=np.frombuffer(D2['W'],'u1').reshape(-1,4)/255.
def paw(s): j=JP(s+'_Wrist'); g=np.vstack([np.array(M2['grip'][s]).reshape(3,4),[0,0,0,1]]); q=(np.c_[P2-j,np.ones(len(P2))]@np.linalg.inv(g).T)[:,:3]; w=(W2*(J2==BO.index(s+'_Wrist'))).sum(1); return q[w>.6]
def claws(k,sd):
    P=paw(sd); m=MB(); cells(m,k); b=-1. if sd=='R' else 1.; x0,x1=P[:,0].min(),P[:,0].max(); y0,y1=np.percentile(P[:,1],[4,96]); cy=(y0+y1)/2; hy=(y1-y0)/2; 
    if k=='N' : print(sd,'x',x0.round(3),x1.round(3),'y',y0.round(3),y1.round(3),'z',P[:,2].min().round(3),P[:,2].max().round(3))
    top=lambda x,y:np.percentile(P[np.hypot(P[:,0]-x,P[:,1]-y)<.020][:,2]*b,92) if (np.hypot(P[:,0]-x,P[:,1]-y)<.020).any() else np.percentile(P[:,2]*b,80)
    mx=(x0+x1)/2; zc=top(mx,cy); back=lambda x,y,z:np.array([x,y,b*(zc+.003+z-7*(y-cy)**2-4*max(0,x-mx)**2)])
    L=[(-.052,.0),(-.030,-.030),(.004,-.040),(.034,-.034),(.046,.0),(.034,.034),(.004,.040),(-.030,.030)]; m.slab([(mx+x*.86-.012,cy+y*.86) for x,y in L],back,.0065,.16,'me'); m.slab([(mx+x*.62,cy+y*.60) for x,y in L],lambda x,y,z:back(x,y,z+.0070),.0045,.2,'ac'); m.gem(back(mx,cy,.0125),(.0135,0,0),(0,.0135,0),(0,0,b*.0090),'gm')
    ln={'N':.062,'R':.074,'E':.080,'L':.088,'M':.094,'S':.086}[k]; mat={'N':'me','R':'me','E':'cr','L':'cw','M':'cw','S':'ac'}[k]
    for i,u in enumerate((-.78,-.27,.27,.78)):
        y=cy+u*hy*.86; sx=x1-.030-.010*abs(u); q=np.abs(P[:,1]-y)<.014; zf=np.median(P[q&(P[:,0]>x1-.035)][:,2]) if (q&(P[:,0]>x1-.035)).any() else 0; zs=b*(top(sx,y)+.002)
        m.tube([(sx-.022,y,zs),(sx-.006,y,zs+b*.003),(sx+.008,y,zs)],[.0095,.0105,.0085],'dk' if k!='S' else 'me',8)
        t=np.linspace(0,1,10); m.tube([(sx+ln*v,y+u*.010*v,zs+b*(.012*np.sin(v*2.3)-.044*v*v)) for v in t],[.0082*(1-v)**.65+.0003 for v in t],mat,8,.75,up=(0,1,0))
        if k in 'LM': m.tube([(sx+.004,y,zs+b*.008),(sx-.006,y,zs+b*.020),(sx-.020,y,zs+b*.026)],[.0050,.0036,.0003],'cw',6)
    if k in 'RS':
        for i in range(5): v0=(i-2)*.30; l=.052-.006*abs(i-2); t=np.linspace(0,1,7); m.tube([back(mx-.034-l*v*np.cos(v0),cy+.030*(i-2)*.35+l*v*np.sin(v0),.006+.005*np.sin(v*2.4)+.0012*(i%2)) for v in t],[.0075*np.sin(np.pi*min(.98,.18+v*.82))**.7+.0003 for v in t],'fe',6,.28,up=(0,0,1))
    if k=='E': [m.tube([back(mx-.026,cy+s*.018,.004),back(mx-.046,cy+s*(.022+.004*j),.014+.005*j),back(mx-.066+.010*j,cy+s*(.026+.007*j),.020+.006*j)],[.0070,.0076,.0003],'cr',6,flat=True) for s in (1,-1) for j in (0,1)]
    m.save(('cl' if sd=='R' else 'kl')+k,False)
if __name__=='__main__': [claws(k,s) for k in (sys.argv[1:] or 'NRELMS') for s in 'RL']
