p='index_new.html'; s=open(p,encoding='utf8').read(); body=open('tu_body.js',encoding='utf8').read()
A='/* ===== 첫 걸음 연습 (2027-01-01) =====\n'; Z='/*TU_END*/\n'
if A in s: i=s.index(A); j=s.index(Z)+len(Z); s=s[:i]+s[j:]
k="/* ---------- 이야기 음성 ---------- */"; assert s.count(k)==1; s=s.replace(k,body+Z+k)
if 'tuWill()) later(1.6' not in s:
    a="if (P.spts > 0) later(1.6, () => toast("; assert s.count(a)==1; s=s.replace(a,"if (P.spts > 0 && !tuWill()) later(1.6, () => toast(")
    a="later(2.2, () => { if (P && curBar().every(v => v == null)) toast("; assert s.count(a)==1; s=s.replace(a,"later(2.2, () => { if (P && !tuWill() && curBar().every(v => v == null)) toast(")
open(p,'w',encoding='utf8').write(s); print(len(s))
