# 게임 본문에 '끊김 없는 불러오기'를 넣는다 → index_new.html
import json,re
s=open('index.html',encoding='utf8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
# 1) 공유 주소에서는 대사 소리를 낱개 파일로 (대사 하나 때문에 11MB 묶음을 통째로 받던 것)
rep("window.__IDX=IDX;var __z,B={};","window.__IDX=IDX;var __z,B={};if(/github\\.io$|^127\\.|^localhost$/.test(location.hostname))for(__z in IDX)if(/\\.mp3$/.test(__z)&&IDX[__z]!==386)delete IDX[__z];")
# 2) 뒤에서 천천히 받는 그림은, 눈앞에 필요한 그림을 다 받을 때까지 기다린다
a="function ldPump() { if (!LD.rel) return; const mob = A8_PAR() < 10, par = mob ? 2 : 6;"
rep(a,"const ldBusy = () => A8_RUN > 0 || LD.wait.size > 0;\nfunction ldPump() { if (!LD.rel) return; const mob = A8_PAR() < 10, hot = ldBusy(), par = hot ? 1 : mob ? 2 : 6; clearTimeout(LD.pt); if (hot && LD.q.length) LD.pt = setTimeout(ldPump, 300);   /* 2027-01-01: 몬스터·스킬 그림이 먼저, 나머지는 조용할 때 */")
rep("if (e.st || (mob && e.spr)) continue; ldGo(e, 1); }","if (e.st || (mob && e.spr)) continue; if (hot && !/^anim\\/(prc|fx_)/.test(e.p)) break; try { e.im.fetchPriority = 'low'; } catch (_) { } ldGo(e, 1); }")
# 3) 영상: AV1을 못 트는 기기(아이폰 등)에는 다른 형식
rep("  else v.src = IV_SRC[key].url;","  else { const av = v.canPlayType(IV_AV) || (window.MediaSource && MediaSource.isTypeSupported && MediaSource.isTypeSupported(IV_AV)); v.src = av ? IV_SRC[key].url : IV_SRC[key].url.replace('.mp4', '_h.mp4'); }")
# 4) 미리 받기 + 저장해 두기
Z=json.load(open('zb.json')); ZB={z:r[3] for z,r in Z.items() if r[0]==z and r[3]}
body=open('net_body.js',encoding='utf8').read().replace('__ZB__',json.dumps(ZB,separators=(',',':')))
k="/* ---------- 이야기 음성 ---------- */"; rep(k,body+"\n"+k)
open('index_new.html','w',encoding='utf8').write(s); print(len(s))
