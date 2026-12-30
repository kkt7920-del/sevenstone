# 칸 번호 → 모양·색 표를 만든다 → w3t_body.js
import json,sys; sys.path.insert(0,'/home/claude/icon2')
import map as M_; from map import *
P=json.load(open('/home/claude/w3src/map.json'))
for r,nm in ((1,'J1'),(2,'J2')):
    for i in range(4):
        m,s,t,_=pal(X('z114',r,i)); P['%s_%d'%(nm,i)]=[('corin','strap','rune','fold')[i] if r==1 else ('corin','plate','plate','plate')[i],list(map(float,m)),s is not None and list(map(float,s)) or None,t is not None and list(map(float,t)) or None]
def hx(s): return [int(s[i:i+2],16)/255 for i in (0,2,4)]
OVR={ # 눈으로 보고 고친 색: 바탕, 천(또는 가슴판), 테두리
 'kM0_1':('5c5c60','d8cfbc','a03028'),'kM1_1':('5c5c60','d8cfbc','3a66a8'),'kM2_1':('5c5c60','d8cfbc','6a3a90'),'kM5_1':('5c5c60','d8cfbc','1f7f80'),'kM3_1':('5c5c60','cfc4aa','b08a3c'),'kM4_1':('4a4a4e','8a2424','b08a3c'),
 'kK0_1':('8a8c90','8a8c90','a8aab0'),'kK1_1':('8a8c94','8a8c94','3a66b0'),'kK2_1':('8a8890','8a8890','7a3aa8'),'kK3_1':('8a8c90','8a8c90','b8924a'),'kK4_1':('8a8c90','a01c20','b8924a'),'kK5_1':('8a8c90','1a8068','b8924a'),
 'z61_1':('9a9ca4','2458b8','d0d0d4'),'z67_1':('5c3490','5c3490','d8c070'),'z60_1':('d0ccc4','d0ccc4','b8924a'),
 'kB0_1':('6a5240','8a7a66','a08050'),'kB1_1':('78787c','4a6680','c0b8a0'),'kB2_1':('54443e','6a4c80','b0a8b8'),'kB3_1':('a8682c','7a4a28','d8b070'),'kB4_1':('2c2a2c','a02420','c8a060'),'kB5_1':('d0ccc8','2a7a78','c8b080'),
 'kD0_0':('3c5a48','2c2a28','8a7048'),'kD1_0':('3a5878','2c2a28','8a7048'),'kD2_0':('5a3c70','2c2a28','8a7048'),'kD3_0':('a07838','4a3420','c8a050'),'kD4_0':('8a2424','2c2020','a08048'),'kD5_0':('2c7a60','2c2a28','a08048'),
 'kD4_1':('702424','2c2020','8a7048'),'kD0_1':('3c5a48','3c3a30','6a5a40'),
 'kW4_1':('d8d6d2','d8d6d2','b84030'),'kW5_1':('d8d6d2','d8d6d2','1f8070'),'kW3_1':('d8d6d2','d8d6d2','c8c8cc'),'kW3_3':('d8d6d2','a03028','b04030'),'kW4_3':('d8d6d2','a03028','b04030'),'kW5_3':('d8d6d2','1f8070','1f8070'),
 'kR0_1':('3a3458','3c5ca8','b0b0c0'),'kR1_1':('3a3458','3c5ca8','b0b0c0'),'kR2_1':('40305c','6a48a0','b0b0c0'),'kR3_1':('6a6258','343a58','b09868'),'kR4_1':('6a6258','702c28','b09868'),'kR5_1':('6a6258','2c4c3c','b09868'),
 'kR0_0':('8a8a98','4a3a70','b0b0c4'),'kR1_0':('8a8a98','3c5ca8','b0b0c4'),'kR2_0':('8a8a98','6a48a0','b0b0c4'),'kR3_0':('7a6a48','3a58a0','c8a050'),'kR4_0':('7a6a48','a02c2c','c8a050'),'kR5_0':('7a6a48','c8c8d0','c8a050'),
 'b5_0':('2c3c6c','2c3c6c','b0b4c0'),'b5_1':('2c3c6c','2c3c6c','a8a8b4'),'b3_1':('d8d0c0','d8d0c0','c0963c'),'b4_1':('9a9ca0','2c4c90','b0b2b8'),'b6_0':('4a4054','8a3cd0','a050f0'),'b6_1':('443a50','8a3cd0','a050f0'),'b6_2':('4a4054','8a3cd0','a050f0'),'b6_3':('443a50','8a3cd0','a050f0'),
 'b0_1':('4a504c','1f4030','4f7a5c'),'b1_1':('8a6440','6a1c1c','a87844'),'b2_1':('3e3a3c','5c1c1e','7a3030'),'b0_0':('34383a','1f4030','a08848'),'b1_0':('9a7448','6a1c1c','c09050'),'b2_0':('4a2426','30181a','8a5a40'),
 'z113_1':('5c5c62','6a48a0','8a50c8'),'z113_0':('66666c','6a48a0','8a50c8'),'z59_1':('9a5a44','2c2c34','c08860'),'z89_1':('46464a','46464a','b06c4c'),'z85_1':('3c4854','5aa0b8','6ab8d0'),'z85_0':('34424e','5aa0b8','6ab8d0'),
 'z42_1':('a02830','c8c4bc','b8b8bc'),'z48_1':('a8823c','8a2424','c03030'),'z49_1':('28262a','28262a','b8924a'),'z49_2':('28262a','28262a','b8924a'),'z34_1':('38383c','38383c','b0704c'),'z33_1':('303236','303236','b8924a'),'z14_1':('54565a','54565a','8a8c90'),
 'z68_1':('8a7040','5c3a78','b8985c'),'z114_1':('8a7850','5c3a78','b8a070'),'z112_1':('4a443c','5c3a78','b08a4c'),'z46_1':('4a4440','6a5c4c','8a7a60'),'z69_1':('8a6a4c','8c8e92','a0a0a4'),'z79_1':('48484c','44464c','505258'),
 'z103_1':('c4bcac','8a5a34','a07040'),'z104_1':('8e8c8a','9a6034','a86c3c'),'z110_1':('8c8c8e','a07428','b0b0b0'),'z57_1':('94969a','2c4478','30508c'),'z96_1':('a04a38','3c3c40','4a4a4e'),'z88_1':('9a9c9e','b08830','c89838'),
}
for t in range(6): P['kB%d_0'%t][2]=[.74,.67,.54]
for k,v in OVR.items(): P[k][1:]=[hx(c) for c in v]
VS={'f_fold':1,'beast':1,'knight':1}   # 칠한 자리가 있는 모양: 천 색이 없으면 바탕색
R={}
def cell(n,k):
    for i in range(4):
        sh,m,s,t=P['%s_%d'%(k,i)]
        nm=('sallet','haul','g_haul','f_haul')[i] if sh=='H' else ('','','g_','f_')[i]+sh
        if s is None or (nm=='f_fold' and s is not None and False): s=[c for c in m] if nm in VS else [c*.62 for c in m]
        if nm=='skull' and False: pass
        if t is None: t=[min(1,c*1.25+.06) for c in m]
        R[n+i]=(nm,''.join('%02x'%max(0,min(255,round(c*255))) for q in (m,s,t) for c in q))
for z in range(115): cell(5000+z*4 if z<103 else 8000+(z-103)*4,'z%d'%z)
for f,k in enumerate('KBDRMW'):
    for t in range(6): cell(f*24+t*4,'k%s%d'%(k,t)); 
    if k=='M':
        for t in range(6): cell(2000+t*4,'kM%d'%t)
for b in range(6): cell(8400+b*4,'b%d'%b)
cell(8544,'b6')
TF=dict(H=[0,7,'H'],A=[17,26,22],C=[35,43,42],T=[52,61,60],G=[69,75,78],N=[86,88,95]); TD=dict(H=[10,14,15],A=[27,28,33],C=[45,50,49],T=[65,67,68],G=[79,84,85],N=[97,98,101])
for d,T_ in enumerate((TF,TD)):
    for f,k in enumerate('HACTGN'):
        for lv,z in enumerate(T_[k]): cell(3000+d*72+f*12+lv*4,'H2' if z=='H' else 'z%d'%z)
for lv,(a,b) in enumerate([('z103','z111'),('z108','z113'),('J1','J2')]): cell(8048+lv*4,a); cell(8060+lv*4,b)
N=sorted(set(v[0] for v in R.values())); PL=sorted(set(v[1] for v in R.values())); print(len(R),len(N),len(PL),N)
M={n:[N.index(v[0]),PL.index(v[1])] for n,v in sorted(R.items())}
open('/home/claude/gun/game/w3t_body.js','w').write('/* ===== 입은 모습 표: 가방 그림 칸 번호 → 3D 모양과 색 (w3src/gen.py 가 만든다) ===== */\nconst W3N = '+json.dumps(N,separators=(',',':'))+', W3P = "'+' '.join(PL)+'".split(" "), W3M = '+json.dumps(M,separators=(',',':')).replace('"','')+';\n')
