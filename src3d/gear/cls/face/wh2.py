exec(open('/tmp/wh.py').read().split('L,U,C=')[0]); import time
HF=o.F[q]; vis=np.zeros(len(HF),bool); S=900; t0=time.time()
for k in range(26):
    y=1-2*(k+.5)/26; y=max(y,-.45) ; r=np.sqrt(1-y*y); a=k*2.399963; d=np.array([r*np.cos(a),y,r*np.sin(a)]); x=np.cross([0,1,0],d); x/=np.linalg.norm(x); u=np.cross(d,x); c=np.array([0,.33,0]); Q=o.P-c; p=np.stack([(Q@x)/.2*S/2+S/2,S/2-(Q@u)/.2*S/2],1); idx,_,_=raster(p,Q@d,HF,S,S); vis[np.unique(idx[idx>=0])]=1
    if k%6==0: print(k,vis.sum(),round(time.time()-t0),flush=True)
np.save('/tmp/war_vis.npy',vis); print(vis.mean())
