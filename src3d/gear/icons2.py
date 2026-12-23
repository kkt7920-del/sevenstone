# 뒤에 만든 여섯 직업의 그림 묶음 → out/gear_th2.webp (9칸 × 24줄, 한 칸 96). 직업마다 36칸: 무기 6 · 머리 7(NRELMS·기본) · 갑옷 7 · 장갑 7 · 신발 7
import sys; sys.path[:0]=['/home/claude/gear3d/cls/face','/home/claude/gear3d/cls/head']; from hv3 import *; import cv2
CS=96; OUT=Image.new('RGBA',(9*CS,24*CS),(0,0,0,0)); S=288
def wear(b,k): n,it=rd(O+f'g_{k}.wasm'); w=B.__new__(B); w.__dict__.update(b.__dict__); w.T=np.asarray(Image.open(io.BytesIO(it['webp'])).convert('RGB')); return w
def put(i,im): OUT.paste(im.resize((CS,CS),Image.LANCZOS),(i%9*CS,i//9*CS))
def shot(ps,cx,cy,w,yaw):
    a=comp(ps,cx,cy,w,S,yaw); m=(np.abs(a.astype(int)-[138,122,102]).sum(2)>3).astype(np.uint8)*255; m=cv2.GaussianBlur(m,(3,3),0); return Image.fromarray(np.dstack([a,m]))
def rel(name,rot,crop=None):
    im=Image.open(O+f'th/{name}_rel.png').convert('RGBA'); a=np.asarray(im)[:,:,[2,1,0,3]] if BGR else np.asarray(im); im=Image.fromarray(a.copy())
    if crop: im=im.crop(crop)
    im=im.rotate(rot,expand=True,resample=Image.BICUBIC); bb=im.getchannel('A').point(lambda v:255*(v>30)).getbbox(); im=im.crop(bb); k=max(im.size); o=Image.new('RGBA',(k+16,k+16),(0,0,0,0)); o.paste(im,((k+16-im.width)//2,(k+16-im.height)//2)); return o.resize((S,S),Image.LANCZOS)
BGR=0
C=[dict(b='mag',h='hdmag',z='mn',o='om',w=lambda t:rel('mg'+t,-38,(0,0,512,560)),cy=.235,cw=.125),
 dict(b='tam',h='hdtam',z='bn',o='ob',w=lambda t:rel('wh'+t,-30),cy=.225,cw=.105),
 dict(b='elm',h='hdelm',z='en',o='oe',w=lambda t:rel('bk'+t,-8),cy=.215,cw=.105),
 dict(b='mec',h='hdmec',z='kn',o=None,w=lambda t:rel('sn'+t,-40),cy=.24,cw=.115),
 dict(b='ibo',h=None,z='in',o=None,w='pf',cy=.225,cw=.115),
 dict(b='dru',h=None,z='dn',o='og',w='cl',cy=.27,cw=.150)]
def obj3(k,yaw=-.5): 
    o=B(k); c=(o.P.min(0)+o.P.max(0))/2; o.P=o.P-c; return shot([(o,o.F)],0,0,np.abs(o.P).max()*1.12,yaw)
CK=B('ckm')
for ci,c in enumerate(C):
    b=B(c['b']); hd=B(c['h']) if c['h'] else None; b0=ci*36; allb=np.concatenate([rg(b,i) for i in range(4)]); nohat=np.concatenate([rg(b,i) for i in range(3)])
    for i,t in enumerate('NRELMS'): put(b0+i,c['w'](t) if callable(c['w']) else obj3(c['w']+t))
    for i,t in enumerate('NRELMSB'):   # 머리 장비
        if t=='B' and c['b'] not in ('mag','ibo'): continue
        x=wear(b,c['z']+t) if t!='B' else b
        if c['b']=='mag': ps=[(b,nohat),(x,rg(b,3)),(hd,rg(hd,0,hd.M['hatn']))]
        elif c['b'] in ('tam','elm'): o=B(c['o']+t); ps=[(b,nohat),(hd,hd.F),(o,rg(o,3))]
        elif c['b']=='mec': k=wear(CK,'in'+t); ps=[(b,nohat),(k,CK.F)]
        elif c['b']=='ibo': ps=[(x,allb)]
        else: ps=[(b,allb)]
        if c['b'] in ('mag','dru') and t!='B':
            h=B('hc'+t); q,an=((np.array([-.004,.272,.052]),-.42),.20) if c['b']=='mag' else ((np.array([-.003,.345,.150]),-.62),.38); q,a_=q; ca,sa=np.cos(a_),np.sin(a_); R=np.array([[1,0,0],[0,ca,-sa],[0,sa,ca]]); h.P=h.P*an@R.T+q; h.N=h.N@R.T; ps.append((h,h.F))
        put(b0+6+i,shot(ps,0,c['cy'],c['cw'],.45))
    for i,t in enumerate(' NRELMS'):   # 옷 세 구역
        x=wear(b,c['z']+t) if t!=' ' else b; ps=[(x,nohat if c['b']!='dru' else nohat)]+([(hd,hd.F)] if hd and c['b']!='mag' else [(hd,rg(hd,0,hd.M['hatn']))] if hd else [])
        if c['b'] in('ibo','dru'): ps=[(x,allb)]
        if c['o'] and t!=' ': o=B(c['o']+t); ps.append((o,np.concatenate([rg(o,j) for j in range(3)])))
        if c['b']=='ibo': g=B('jw'+(t if t!=' ' else 'N')); g.P=g.P+np.array([0,.075,-.088]); ps.append((g,g.F))
        big=1.25 if c['b']=='dru' else 1.
        put(b0+13+i,shot(ps,0,.02 if big==1 else .06,.165*big,.4)); put(b0+20+i,shot([ps[0]],-.18*(1.08 if big>1 else 1),-.10,.085*big,.35)); put(b0+27+i,shot([p for p in ps if p[0] is not hd],0,-.39,.125*big,.4))
    print(c['b'],flush=True)
OUT.save(O+'gear_th2.webp',quality=86,method=6); print(os.path.getsize(O+'gear_th2.webp')); bg=Image.new('RGBA',OUT.size,(70,55,40,255)); bg.alpha_composite(OUT); bg.convert('RGB').save('/tmp/th2.jpg',quality=88)
