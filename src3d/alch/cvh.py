# 동작 미리보기(머리 포함): python3 cvh.py 몸 동작:장면,…
import sys,os; sys.path.insert(0,'/home/claude/evenstone/src3d/gear/cls'); sys.path.insert(0,'/home/claude/gear3d/cls/face'); from cv import *
b=B(os.environ.get('B','alc')); h=B(os.environ.get('HD','hdalc')) if os.environ.get('HD')!='-' else None; C=Clip(sys.argv[1]); S=int(os.environ.get('S','230')); yaw=float(os.environ.get('Y','-.785')); rows=[]; W=float(os.environ.get('ZW','.72'))
for a in sys.argv[2:]:
    nm,fr=a.split(':'); r=[]
    for i in fr.split(','):
        M=C.f(nm,'skin',i); parts=[]
        for o in ([b] if os.environ.get('HD')=='-' else [b,h]): P,N=skin(o,M); parts.append((P,N,o.UV,o.F,o.T))
        im=Image.fromarray(shot(parts,0,.06,W,S,yaw)); ImageDraw.Draw(im).text((4,4),f'{nm} {i}',(255,255,0)); r.append(im)
    rows.append(r)
n=max(map(len,rows)); O_=Image.new('RGB',(n*S,len(rows)*S),(60,60,60)); [O_.paste(im,(i*S,j*S)) for j,r in enumerate(rows) for i,im in enumerate(r)]; O_.save('/tmp/cv.jpg',quality=88)
