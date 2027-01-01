import shutil
p='index_new.html'; s=open(p,encoding='utf8').read(); body=open('ab_body.js',encoding='utf8').read()
A='/* ===== 첫 화면 게임 설명 (2027-01-01) =====\n'; Z='/*AB_END*/\n'
if A in s: i=s.index(A); j=s.index(Z)+len(Z); s=s[:i]+s[j:]
k="/* ---------- 이야기 음성 ---------- */"; assert s.count(k)==1; s=s.replace(k,body+Z+k); open(p,'w',encoding='utf8').write(s); print(len(s))
