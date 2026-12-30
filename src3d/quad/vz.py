import sys,json,struct,numpy as np
def load(f):
    d=open(f,'rb').read(); L=struct.unpack_from('<I',d,12)[0]; J=json.loads(d[20:20+L]); B=d[28+L:]; V=[]
    def acc(i):
        a=J['accessors'][i]; v=J['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); n={'VEC3':3,'SCALAR':1,'VEC2':2,'VEC4':4}[a['type']]; t={5126:np.float32,5123:np.uint16,5125:np.uint32,5121:np.uint8}[a['componentType']]; s=v.get('byteStride'); 
        if s and s!=n*t().nbytes: return np.stack([np.frombuffer(B,t,n,o+s*k) for k in range(a['count'])])
        return np.frombuffer(B,t,a['count']*n,o).reshape(-1,n)
    for n in J['nodes']:
        if 'mesh' in n:
            for p in J['meshes'][n['mesh']]['primitives']: V.append(acc(p['attributes']['POSITION']))
            print(f,'node',{k:n[k] for k in n if k in('translation','rotation','scale','matrix')})
    return np.concatenate(V)
if __name__=='__main__':
  f,yaw=sys.argv[1],float(sys.argv[2])*np.pi/180; P=load(f); c,s=np.cos(yaw),np.sin(yaw); P=np.stack([P[:,0]*c+P[:,2]*s,P[:,1],-P[:,0]*s+P[:,2]*c],1); print(len(P),P.min(0).round(2),P.max(0).round(2)); y0=P[:,1].min()
  G=P[P[:,1]<y0+.05]; print('바닥 가까운 점'); 
  from collections import Counter
  # 4 paws by kmeans
  zc=np.array([[.1,.25],[-.1,.25],[.1,-.3],[-.1,-.3]],float)
  for _ in range(30):
    a=np.argmin(((G[:,None,[0,2]]-zc[None])**2).sum(2),1); zc=np.array([G[a==k][:,[0,2]].mean(0) if (a==k).any() else zc[k] for k in range(4)])
  print('발',zc.round(3).tolist(),Counter(a.tolist()))
  for k in range(4):
    c=zc[k].copy(); out=[]
    for h in np.arange(.02,.6,.04):
      S=P[(P[:,1]>y0+h-.02)&(P[:,1]<y0+h+.02)]; q=S[(((S[:,[0,2]]-c)**2).sum(1)<.1**2)&(np.sign(S[:,0]-0)==np.sign(zc[k][0]))]
      if len(q)<5: break
      n=q[:,[0,2]].mean(0); w=np.ptp(q[:,2]); out.append((round(y0+h,2),round(n[0],3),round(n[1],3),round(w,2))); c=n
    print(k,out)
  print('등줄기'); 
  for z in np.arange(-.48,.5,.07):
    S=P[abs(P[:,2]-z)<.02]
    if len(S): print(round(z,2),'x',S[:,0].mean().round(3),'y',S[:,1].min().round(2),S[:,1].max().round(2),'폭',np.ptp(S[:,0]).round(2))
