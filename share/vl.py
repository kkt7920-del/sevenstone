# 연금술사 병: 독약병·화염병·서리병 (다시 실행해도 된다)
p='index_new.html'; s=open(p,encoding='utf8').read()
if 'function alVial0(' not in s:
    s=s.replace("function alVial(c, X, Y, an, k, s = 1) {","function alVial0(c, X, Y, an, k, s = 1) {",1); assert 'function alVial0(' in s
    s=s.replace("const AL_SH = { spike:","const AL_SH = { vial: [112, 112, 12, 72], spike:",1)
new='''/*VL*/ function alVial(c, X, Y, an, k, s = 1) {   // 독약병(해골 딱지) · 화염병(불붙은 헝겊) · 서리병(얼음 돋은 수정병): 3D로 만든 병이 빙글 돌며 날아간다
  if (!alIm('vial')) return alVial0(c, X, Y, an, k, s); const n = ((Math.round(an / TAU * 24) % 24) + 24) % 24, a = n / 24 * TAU, w = 46 * s;
  if (k !== 'f') { c.save(); c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y, 20 * s, AL_LQ[k][2], k === 'i' ? .30 : .18); c.restore(); }
  alDraw(c, 'vial', 'pfi'.indexOf(k) * 24 + n, X, Y, w, .5, .5);
  if (k === 'f') { const tx = X + (.15 * Math.cos(a) + .45 * Math.sin(a)) * w, ty = Y + (.15 * Math.sin(a) - .45 * Math.cos(a)) * w, v = c.alV || [0, 0]; c.save(); c.globalCompositeOperation = 'lighter'; rgGlow(c, tx, ty, 24 * s, '255,120,30', .55);
    for (let i = 0; i < 7; i++) { const u = i / 6, q = time * 21 + i * 2.1, fx0 = tx - v[0] * u * 1.5 + Math.sin(q) * 2.6 * u * s, fy0 = ty - v[1] * u * 1.5 - 13 * u * s, r = (8.5 - 6 * u) * (.8 + .2 * Math.sin(q * 1.7)) * s; rgGlow(c, fx0, fy0, r, u < .3 ? '255,226,140' : u < .65 ? '255,140,40' : '226,60,16', .85 - .5 * u); } c.restore(); } }
'''
if '/*VL*/' in s: i=s.index('/*VL*/'); j=s.index('function alVial0(',i); s=s[:i]+new+s[j:]
else: s=s.replace("function alVial0(",new+"function alVial0(",1)
def sub(a,z):
    global s
    if z in s: return
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,z)
sub("c.strokeStyle = `rgba(${AL_LQ[k][2]},${.05 * i})`; c.lineWidth = i * .9;","c.strokeStyle = `rgba(${AL_LQ[k][2]},${.03 * i})`; c.lineWidth = i * .7;")
sub("alVial(c, X, Y, e.t * 15 * sp, k, o.s || 1.08); } }); }","c.alV = tr.length > 1 ? [X - tr[tr.length - 2][0], Y - tr[tr.length - 2][1]] : [0, 0]; alVial(c, X, Y, e.t * 13 * sp, k, o.s || 1.08); } }); }")
sub("i.src = 'art/al_' + k + '.webp?a6';","i.src = 'art/al_' + k + '.webp?a7';")
open(p,'w',encoding='utf8').write(s); print(len(s))
