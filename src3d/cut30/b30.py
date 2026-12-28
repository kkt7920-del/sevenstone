# 황옥 30초 판. 사용: b30.py still t,.. | video
import sys
s=open('/home/claude/ch4o/build_ch4o.py').read()
s=s.replace("R='/home/claude/ch4o'","R='/home/claude/s30/topaz'").replace('TOTAL=192.6','TOTAL=30.0')
i=s.index('S=[('); j=s.index('B.S=S')
s=s[:i]+'''S=[(0,.1,C('2n',3.4,2.4,2.4)),(2.1,.3,C('L3J',0,3.8,3.8)),(5.7,.2,C('N3',0,3.4,3.4)),(8.8,.3,C('5',4.6,4.6,4.6)),(12.9,.5,C('r3',1.2,7.2,6.5)),(19.0,.4,C('9',.45,2.6,2.6)),(21.4,.2,C('N12',0,3.5,3.5)),(24.4,.25,C('14',3.6,5.65,5.65))]
V=[('jo3',0,3.16,2.5),('n3',0,2.55,6.1),('orna',25.8,29.6,9.1),('bel',19.36,21.5,13.5),('bel',33.55,36.3,16.1),('n12',0,2.55,21.8),('orna',74.88,78.2,25.0)]
SUB=[(2.4,5.7,'요압:  당신이… 내 딸을 살렸소.'),(5.95,8.8,'아벨:  내가 아니오. 엘께서 하신 일이오.'),(9.0,13.0,'그날, 한순간에… 아벨의 능력이 사라졌다.'),(13.4,15.8,'회색 망토의 사내:  이것이 엘의 응답이다.'),(16.0,19.0,'이제 그대가 곧, 빛이 될 것이다.'),(21.7,24.5,'아벨:  엘의 능력으로, 내가 너를 살렸다.'),(24.9,28.5,'그를 신으로 만든 것은, 돌이 아니었다.')]
'''+s[j:]
i=s.index('KP=['); j=s.index('def frame(T)'); s=s[:i]+'KP=[(0,.35),(8.6,.35),(9.2,.3),(12.9,.15),(19,.15),(19.5,.3),(24.4,.15),(25,.2),(30,.2)]\n'+s[j:]
s=s.replace('if 121.0<T<123.4: a=np.exp(-((T-122.2)/.55)**2)','if 18.2<T<20.2: a=np.exp(-((T-19.2)/.35)**2)').replace('    if T>TOTAL-1.7:','    if T<.4: f=cv2.convertScaleAbs(f,alpha=sm(0,.4,T))\n    if T>TOTAL-1.2:').replace('sm(TOTAL-1.7,TOTAL-.1,T)','sm(TOTAL-1.2,TOTAL-.1,T)').replace('S[1:]','S').replace('/tmp/c4o.jpg','/home/claude/s30/topaz/sheet.jpg')
s=s.replace('-c:v libsvtav1 -preset 5 -crf 36 -g 90 -svtav1-params tune=0:enable-overlays=1:scd=1','-c:v libx264 -preset medium -crf 19 -g 90')
exec(s)
