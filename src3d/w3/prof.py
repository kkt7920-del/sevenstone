import struct,json,numpy as np,sys,os
S='/home/claude/w3src/out/'
for n in sys.argv[1:] or 'armet norman kettle corin hood nasal furhat great wing skull horn crown plume king halo dark wrap sallet'.split():
    if not os.path.exists(S+n+'.bin'): continue
    b=open(S+n+'.bin','rb').read(); l=struct.unpack('<I',b[:4])[0]; h=json.loads(b[4:4+l]); P=np.frombuffer(b,'<i2',h['n']*4,4+l).reshape(-1,4)[:,:3]*h['q']/32767
    print(n,'x',P[:,0].min().round(2),P[:,0].max().round(2),'y',P[:,1].min().round(2),P[:,1].max().round(2),'z',P[:,2].min().round(2),P[:,2].max().round(2)); r=[]
    for y in np.arange(.45,-.3,-.1):
        k=np.abs(P[:,1]-y)<.05; Q=P[k]
        if len(Q)<8: continue
        c=Q[np.abs(Q[:,0])<.08]; r.append('%.2f: x%.2f/%.2f z%s'%(y,np.percentile(np.abs(Q[:,0]),60),np.abs(Q[:,0]).max(),'%.2f~%.2f'%(c[:,2].min(),c[:,2].max()) if len(c) else '-'))
    print('   ',' | '.join(r))
