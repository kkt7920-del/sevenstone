# 살아 있는 정령 넣기 (다시 실행해도 된다)
import json
p='index_new.html'; s=open(p,encoding='utf8').read(); body=open('sl_body.js',encoding='utf8').read(); ADD=json.load(open('sp1/addman.json'))
A='/* ===== 살아 있는 정령 (2027-01-02) =====\n'; Z='/*SL_END*/\n'
if A in s: i=s.index(A); j=s.index(Z)+len(Z); s=s[:i]+s[j:]
k="/* ---------- 이야기 음성 ---------- */"; assert s.count(k)==1; s=s.replace(k,body+k)
i=s.index('const A8_MAN = {'); j=s.index('\n',i); man=json.loads(s[i+15:j].rstrip(';'))
for K in list(man):
    if any(K.startswith(f'ally_{k}{st}_idle_') for k in('fire','water','wind','thunder') for st in(1,2,3,4)): del man[K]
man.update(ADD); s=s[:i]+'const A8_MAN = '+json.dumps(man,separators=(',',':'),ensure_ascii=False)+';'+s[j:]
def sub(a,z):
    global s
    if z in s: return
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,z)
sub("&& !A8_MAN['ally_' + a.kind + a.st + '_move_SE'].pack;","&& !(A8_MAN['ally_' + a.kind + a.st + '_move_SE'].pack && !A8_MAN['ally_' + a.kind + a.st + '_move_SE'].sp3);")
sub("function spBob(a) {","var spBob = function (a) {"); 
sub("""    } else {
      const k = allies.filter(b => b.kind === a.kind && !b.dead).indexOf(a), an = time * .9""","""    } else if (slOk(a)) { slMove(a, dt);
      if (a.cd <= 0) { const t = allyTarget(a, D.range * (a.rng || 1)); if (t) { a.cd = D.cd * (a.cdm || 1); allyShoot(a, t); spiritHit(a, t); if (a.sv) a.sv.tg = t; } }
      spiritTick(a, dt); continue;
    } else {
      const k = allies.filter(b => b.kind === a.kind && !b.dead).indexOf(a), an = time * .9""")
sub("mkDevDraw(c, a, base, x, y - z, D) : drawA8(c, base, atk ?","mkDevDraw(c, a, base, x, y - z, D) : a.sv && SLV.on ? slDraw(c, a, base, x, y - z, tints, D.size ? D.size / 60 : 1) : drawA8(c, base, atk ?")
sub("if (a && a.kind === 'water' && a.st === 4 && A8['ally_water4_idle_SE']","if (a && !a.sv && a.kind === 'water' && a.st === 4 && A8['ally_water4_idle_SE']")
open(p,'w',encoding='utf8').write(s); print(len(s))
