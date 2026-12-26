# 길갈 장신구: 선돌이 둥글게 둘러선 자리에 보석, 밀 이삭과 삼줄
import jewel as JW
from jewel import *
from town7 import ear,slab
_e=JW.emblem
def emJ(m,t,lv,dg=0):
    m.lathe([(0,-.08,PAINT),(.56,-.08,PAINT),(.62,.0,PAINT),(.54,.08,TRIM),(.44,.08,TRIM),(.42,.04,FRAME)],26)
    n=12 if lv else 7   # 둘러선 선돌
    for i,a in enumerate(pi/2+np.arange(n)*2*pi/n): m.box((.60*math.cos(a),.60*math.sin(a),.06),(.17 if lv else .24,.26+.05*(i%2),.22),(PAINT,ALT if not lv else PAINT)[i%2],.05,r=(0,0,a-pi/2))
    cab(m,.36,(0,0,.08))
    if lv: [ear(m,(s*.50,-.62,.02),1.35,(s*.72,1,.0),TRIM) for s in (1,-1)]; m.lathe([(0,-.10,TRIM),(.13,.02,TRIM),(0,.30,TRIM)],6,(0,.80,.04),(-pi/2,0,0),1)
    if dg: [shard(m,(.56*math.cos(a),.56*math.sin(a),.08),(.78 if i%2==0 else .52),.12,(math.cos(a),math.sin(a),.25)) for i,a in enumerate((pi/2,pi/2+.75,pi/2-.75,pi/2+1.5,pi/2-1.5))]; [root(m,[(s*.30,-.70,.10),(s*.78,-.50,.16),(s*.92,.0,.10),(s*.66,.34,.18)],.075) for s in (1,-1)]
JW.emblem=emJ
it={};man={}
for k in ('ring','neck','ear','belt'):
    for lv in (0,1):
        for dg in (0,1): K=k+str(lv)+str(dg); it[K],it[K+'i'],man[K]=packt(JW.jewel('N',k,lv,dg),.7,.7)
print(save('jw_J',it,man)//1024)
