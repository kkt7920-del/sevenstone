# 정령 시트(날기·쉬기 × 두 방향)를 정령·단계마다 한 장으로 묶고 목록(A8_MAN)에 넣는다
import json,os
from PIL import Image
from puppet import bake,N
os.makedirs('a8sp',exist_ok=True); ADD={}; C=5
for k in ('fire','water','wind','thunder'):
    for st in (1,2,3,4):
        S=[]
        for act in ('move','rest'):
            for d in ('SE','NE'): fr,m=bake(act,k,st,d); S.append((f'ally_{k}{st}_{act}_{d}',fr,m))
        rows=(N+C-1)//C; W=max(m['fw'] for _,_,m in S[:2])*C+max(m['fw'] for _,_,m in S[2:])*C; x2=max(m['fw'] for _,_,m in S[:2])*C; H=max(S[0][2]['fh']+S[1][2]['fh'],S[2][2]['fh']+S[3][2]['fh'])*rows; im=Image.new('RGBA',(W,H))
        for i,(K,fr,m) in enumerate(S):
            ox=x2 if i>1 else 0; oy=S[i-1][2]['fh']*rows if i%2 else 0
            for t,g in enumerate(fr): im.paste(g,(ox+t%C*m['fw'],oy+t//C*m['fh']))
            if m['ds']==1: m.pop('ds')
            ADD[K]={**m,'cols':C,'pack':f'ally_{k}{st}_pk','ox':ox,'oy':oy,'sp3':1}
        im.save(f'a8sp/ally_{k}{st}_pk.webp',quality=91,alpha_quality=95,method=6); print(k,st,im.size,os.path.getsize(f'a8sp/ally_{k}{st}_pk.webp')//1024,'KB')
json.dump(ADD,open('sp1/addman.json','w'))
