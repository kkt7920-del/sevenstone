# 연금술사·정령사 소리 연결 (다시 실행해도 된다)
p='index_new.html'; s=open(p,encoding='utf8').read(); body=open('sn_body.js',encoding='utf8').read()
A='/* ===== 연금술사·정령사 소리 (2027-01-02) =====\n'; Z='/*SN_END*/\n'
if A in s: i=s.index(A); j=s.index(Z)+len(Z); s=s[:i]+s[j:]
k="/* ---------- 이야기 음성 ---------- */"; assert s.count(k)==1; s=s.replace(k,body+k)
def sub(a,z,n=1):
    global s
    if z in s: return
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,z)
for nm,ev,gap in (('alSnd','e_sand',90),('alThud','e_thud',80),('alClang','e_clang',60),('alDarkS','e_dark',120),('alGlass','e_shatter',90)):
    a=f"const {nm} = "+("(d, v)" if nm=='alSnd' else 'v')+" => { try {"; sub(a,a.replace("{ try {","{ if (snEv('%s', v%s, %d)) return; try {"%(ev,' * .45' if nm=='alGlass' else '',gap)))
sub("const alClawSnd = () => { try {","const alClawSnd = () => { if (snEv('e_claw', .9, 60)) return; try {")
sub("const [a, b, rgb] = AL_LQ[k]; alGlass(1);","const [a, b, rgb] = AL_LQ[k]; if (!snEv('e_' + k, n <= 9 ? .42 : 1, 60)) alGlass(1);")
sub("function alToxic(q, mul) { q.until = 0;","function alToxic(q, mul) { q.until = 0; if (!snMuted() && snPlay('e_toxic', 1, 120)) snQuiet(.12);")
sub("const alShieldBreak","const alShieldBreak") if 0 else sub("function alShieldBreak() {","function alShieldBreak() { if (snPlay('e_shbreak', 1, 200)) snQuiet(.15);")
sub("alGrit(P.x, P.y, 14, .8); alSnd(.3, .5); }","alGrit(P.x, P.y, 14, .8); snEv('e_shup', 1, 400) || alSnd(.3, .5); }")
sub("const fire = (q, m) => { q.st = 1;","const fire = (q, m) => { snPlay('e_shard', .8, 60); q.st = 1;")
sub("later(t0, () => { if (!P.alive || P.alS !== K) return; alMo('merge'); alDarkS(1.2);","snQuiet(t0 + .05); later(t0, () => { if (!P.alive || P.alS !== K) return; if (snPlay('e_merge', 1, 500)) snQuiet(1.2); alMo('merge'); alDarkS(1.2);")
sub("function spSnd(fn) { try {","function spSnd(fn) { if (snReady()) return; try {")
sub("// the crystals break apart\n","// the crystals break apart\n    snEv('e_shatter', .3 + .25 * s, 160);\n")
sub("  later(.26, () => {\n    if (!P.alive || !t.alive) return; P.spOrbT = time + .32;","  later(.26, () => {\n    if (!P.alive || !t.alive) return; snPlay('s_' + el, 1.3, 60); P.spOrbT = time + .32;")
sub("later(tt, () => { if (!t.alive) return; const rgb = SP_RGB2[el];","later(tt, () => { if (!t.alive) return; snPlay('h_' + el, .75, 70); const rgb = SP_RGB2[el];")
# 병 던지기(기본 공격)
i=s.index("function alToss(t) {"); j=s.index("later(.14, () => { if (!P.alive) return;",i); z="later(.14, () => { if (!P.alive) return;"
if not s[j+len(z):].startswith(" snPlay('e_toss'"): s=s[:j]+z+" snPlay('e_toss', .9, 60);"+s[j+len(z):]
# 정령 필살기
i=s.index("function spUltNew(a, t, pw = 1) {"); z="function spUltNew(a, t, pw = 1) {"
if not s[i+len(z):].startswith(" if (a"): s=s[:i]+z+" if (a && a.kind !== 'fire') snPlay('e_u' + a.kind, .85, 200);"+s[i+len(z):]
sub("later(T, () => { spiStrike(a, x, y, 2.4, 2.6 * pw, { burn: P.power * .5 }); realExplosion(","later(T, () => { if (snPlay('e_ufire', .85, 200)) snQuiet(.12); spiStrike(a, x, y, 2.4, 2.6 * pw, { burn: P.power * .5 }); realExplosion(")
open(p,'w',encoding='utf8').write(s); print(len(s))
