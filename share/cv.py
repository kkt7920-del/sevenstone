# 캐릭터 보관실 넣기 (다시 실행해도 된다)
p='index_new.html'; s=open(p,encoding='utf8').read(); body=open('cv_body.js',encoding='utf8').read()
A='/* ===== 캐릭터 보관실 (2027-01-02) =====\n'; Z='/*CV_END*/\n'
if A in s: i=s.index(A); j=s.index(Z)+len(Z); s=s[:i]+s[j:]
k="function boot(data) {\n"; assert s.count(k)==1; s=s.replace(k,body+k)
def sub(a,z):
    global s
    if z in s: return
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,z)
sub("P ? { [P.cls]: saveData() } : {}), cur: P ? P.cls : null, running: started","P && CV.cur != null ? { [CV.cur]: saveData() } : {}), cur: P ? CV.cur : null, running: started")
sub("if (data && data.saves) { Object.assign(SAVES, data.saves); cur = data.cur; }","if (data && data.saves) { for (const k in data.saves) { const v = data.saves[k]; if (!cvOk(v)) continue; let i = k; if (CLASSES[k]) { i = Object.keys(SAVES).find(q => SAVES[q].cls === k); if (i == null) i = cvFree(); } if (i == null) continue; SAVES[i] = v; if (k === String(data.cur)) cur = i; } }")
sub("{ SAVES[data.save.cls] = data.save; cur = data.save.cls; }","{ cur = cvAdopt(data.save); }")
sub("if (data && data.running && cur && SAVES[cur])","if (data && data.running && cur != null && SAVES[cur])")
open(p,'w',encoding='utf8').write(s); print(len(s))
