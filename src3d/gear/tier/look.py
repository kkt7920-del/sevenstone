import sys; sys.path[:0]=['/home/claude/gear3d/cls/face']; from pview import *
R=[]; S=430
for k in sys.argv[2:]:
    b=B(k); row=[view(b,0,-.13,.40,S,0)[0]]
    t=np.load(f'/tmp/tx/mask_{k}.npz')['T'] if sys.argv[1]=='mask' else None
    if t is not None: row+=[view(b,0,-.13,.40,S,y,tex=t)[1] for y in (0,3.14)]
    else:
        for x in sys.argv[1]: w=B.__new__(B); w.nm,w.it=rd(O+f"g_{dict(war='xn',lan='ln',arc='ra',iqb='qn',rng='rn',mag='mn',tam='bn',elm='en',mec='kn',ibo='in',dru='dn')[k]}{x}.wasm"); tx=np.asarray(Image.open(io.BytesIO(w.it['webp'])).convert('RGB')); row.append(view(b,0,-.13,.40,S,.4,tex=tx)[0])
    R.append(np.concatenate([r[:,60:-60] for r in row],1))
if sys.argv[1]=='mask': R=[np.concatenate(R[:3],1),np.concatenate(R[3:]+[np.zeros_like(R[0])]*(6-len(R)),1)]
Image.fromarray(np.concatenate(R)).save('/tmp/look.jpg',quality=88)
