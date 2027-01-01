p='index_new.html'; s=open(p,encoding='utf8').read(); body=open('mk_body.js',encoding='utf8').read(); A='/* ===== 경매장 · 1:1 거래 (2027-01-02) =====\n'; Z='/*AH_END*/\n'
if A in s: i=s.index(A); j=s.index(Z)+len(Z); s=s[:i]+s[j:]
k="/* ---------- 이야기 음성 ---------- */"; assert s.count(k)==1; s=s.replace(k,body+k); open(p,'w',encoding='utf8').write(s); print(len(s))
