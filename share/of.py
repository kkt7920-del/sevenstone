# 숲 합쳐 그리기 넣기 (다시 실행해도 된다)
p='index_new.html'; s=open(p,encoding='utf8').read(); body=open('of_body.js',encoding='utf8').read()
A='/* ===== 숲을 합쳐 두고 그리기 (2027-01-02) =====\n'; Z='/*OF_END*/\n'
if A in s: i=s.index(A); j=s.index(Z)+len(Z); s=s[:i]+s[j:]
k="/* ---------- 이야기 음성 ---------- */"; assert s.count(k)==1; s=s.replace(k,body+k)
def sub(a,z):
    global s
    if z in s: return
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,z)
sub("  const list = [];\n  for (const o of statics) {\n    const sx = isoX(o.x, o.y)","  const list = []; if (OF.on) try { ofPush(list); } catch (e) { console.warn('of', e); ofClear(); OF.on = 0; list.length = 0; }\n  for (const o of statics) { if (o.ofb) continue;\n    const sx = isoX(o.x, o.y)")
sub("      case 'terr': drawTerrOcc(ctx, it.o); break;\n      case 'tree'","      case 'of': ofDraw(ctx, it.o); break;\n      case 'terr': drawTerrOcc(ctx, it.o); break;\n      case 'tree'")
open(p,'w',encoding='utf8').write(s); print(len(s))
