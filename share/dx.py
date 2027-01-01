p='index_new.html'; s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("let DLG_MODE = '';","let DLG_MODE = ''; var DLG_AUTO = 0;")
# 저절로 뜨는 이야기 창 표시
rep("  showDialog(who, sub, d, s.ch ?","  DLG_AUTO = 1; showDialog(who, sub, d, s.ch ?"); rep("Q.choice[key] = k; showDialog(who, sub, o.reply, [next]);","Q.choice[key] = k; DLG_AUTO = 1; showDialog(who, sub, o.reply, [next]);")
rep("function c6Scene(title, html, fn) { DLG_MODE = 'npc';","function c6Scene(title, html, fn) { DLG_MODE = 'npc'; DLG_AUTO = 1;")
rep("  showDialog('초록 보석', '바르톨의 가슴에서","  DLG_AUTO = 2; showDialog('초록 보석', '바르톨의 가슴에서")
rep("  showDialog('오염된 보석',","  DLG_AUTO = 1; showDialog('오염된 보석',")
import re
n=0
for t in ["'족장 아자르', '제단 언덕 · 큰 제단'","'도적 두목 라칸', '도적 요새 · 두목의 자리'","'아벨', '대신전 지하 성소'","'니므', '탑 꼭대기'","'메샤르', '남보라 등대 꼭대기'","'회색 망토의 길', `${st.ch}","'LAST GUARDIAN', '프롤로그","CT_WHO, ZONE.name || '무역로 협곡', M.end[0]"]:
    k='showDialog('+t; c=s.count(k); print(c,t[:40]); i=s.index(k); pre=s[max(0,i-60):i]; print('   ',pre.replace('\n','⏎')[-60:])
    assert c==1; s=s.replace(k,'(DLG_AUTO = 1, showDialog)('+t)
rep("'마차 곁에서 함께 서쪽 끝까지 가세요', 'gold'); } }]); } return; }","'마차 곁에서 함께 서쪽 끝까지 가세요', 'gold'); } }, { label: '나중에', ghost: true, fn: () => { closeDialog(); CT.cool = time + 20; } }]); } return; }")
rep("const open = !$('dialog').hidden || !$('rsx').hidden; closeDialog(); rsxClose();","const open = !$('dialog').hidden || !$('rsx').hidden; if (!$('dialog').hidden) dlgX(); rsxClose();")
k="/* ---------- 이야기 음성 ---------- */"; rep(k,open('dx_body.js',encoding='utf8').read()+k); open(p,'w',encoding='utf8').write(s); print(len(s))
