p='index_new.html'; s=open(p,encoding='utf8').read(); body=open('fb_body.js',encoding='utf8').read()
A='/* ===== 스킬 표현이 겹칠 때 가볍게 (2027-01-01) =====\n'; Z='/*FB_END*/\n'
if A in s: i=s.index(A); j=s.index(Z)+len(Z); s=s[:i]+s[j:]
k="/* ---------- 이야기 음성 ---------- */"; assert s.count(k)==1; s=s.replace(k,body+k)
if 'fbParts(ctx);' not in s:
    i=s.index("  ctx.save(); ctx.globalCompositeOperation = 'lighter';\n  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';\n  for (const p of parts) { if (!p.glow) continue;"); e="ell(ctx, isoX(p.x, p.y), isoY(p.x, p.y) - p.z, s, s * .8); }\n  ctx.globalAlpha = 1;\n"; j=s.index(e,i)+len(e); assert j-i<1700; s=s[:i]+"  fbParts(ctx);\n"+s[j:]
    a="c.drawImage(spTex('smoke', p.col, p.vv), -sz / 2, -sz / 2, sz, sz * .7);"; assert s.count(a)==1; s=s.replace(a,"{ const o = fbSp('smoke', p.col, p.vv); c.drawImage(o.cv, o.x, o.y, o.w, o.h, -sz / 2, -sz / 2, sz, sz * .7); }")
def sub(a,z,n=1):
    global s
    if z in s: return
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,z)
sub("c.save(); try { c.globalAlpha = .6 * (1 - k); c.filter = 'sepia(1) hue-rotate(185deg) saturate(4) brightness(1.5)'; DP0.call(this, c); } catch (_) { } finally { c.restore(); P.spForm","c.save(); try { fbGhost(c, g, .6 * (1 - k), 'sepia(1) hue-rotate(185deg) saturate(4) brightness(1.5)', q => DP0.call(this, q)); } catch (_) { } finally { c.restore(); P.spForm")
sub("* .7; c.filter = 'sepia(1) saturate(3) hue-rotate(-12deg) brightness(1.5)';","* .7;")
sub("CUR_SKT = Math.min(.68, k * .7); drawPlayerAt(c, 'mage', 1, X, Y, sdx < 0, 0, time, 0, 0, 99, sdx, sdy); } catch (_) { } finally { CUR_SKT = s0; CUR_SKA = a0; } c.filter = 'none';","CUR_SKT = Math.min(.68, k * .7); fbOff(c, X, Y - 45, 120, q => drawPlayerAt(q, 'mage', 1, X, Y, sdx < 0, 0, time, 0, 0, 99, sdx, sdy), 'sepia(1) saturate(3) hue-rotate(-12deg) brightness(1.5)'); } catch (_) { } finally { CUR_SKT = s0; CUR_SKA = a0; }")
sub("c.globalAlpha = .55 * (1 - k); c.filter = 'sepia(1) saturate(2.6) hue-rotate(-12deg) brightness(1.45)';","c.globalAlpha = .55 * (1 - k);")
sub("CUR_SKT = t0 + q.t * 3.5; drawPlayerAt(c, 'mage', 1, X, Y, sdx < 0, 0, time, 0, 0, 99, sdx, sdy); }","CUR_SKT = t0 + q.t * 3.5; fbOff(c, X, Y - 45, 120, q => drawPlayerAt(q, 'mage', 1, X, Y, sdx < 0, 0, time, 0, 0, 99, sdx, sdy), 'sepia(1) saturate(2.6) hue-rotate(-12deg) brightness(1.45)'); }")
sub("c.filter = 'none'; c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y - 40, 40, rgb","c.globalCompositeOperation = 'lighter'; rgGlow(c, X, Y - 40, 40, rgb")
# 거인 곰: 몸을 한 번만 그려 빛 그림자와 두 겹의 붉은 기운을 그 한 장으로 낸다
i=s.find("c.save(); c.translate(x, y); c.scale(s, s); c.translate(-x, -y); const pu = .55 + Math.sin(time * 6) * .25; c.shadowColor")
if i>=0:
    j=s.index("c.save(); c.globalCompositeOperation = 'lighter'; rgGlow(c, x, y - 50 * s, 70 * s, DRC.red",i)
    s=s[:i]+'''const pu = .55 + Math.sin(time * 6) * .25, args = Array.from(arguments); let r;
      const o = fbCut(c, x, y - 50 * s, 150 * s, g => { g.translate(x, y); g.scale(s, s); g.translate(-x, -y); args[0] = g; r = DPA0.apply(this, args); });
      { FX2_PL = null; const q = FBO[1], g = fbSize(q, o.w, o.h); g.shadowColor = `rgba(255,50,20,${pu * k})`; g.shadowBlur = 26 * k; g.drawImage(o.k, 0, 0, o.w, o.h, 0, 0, o.w, o.h); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(q, 0, 0, o.w, o.h, o.L, o.T, o.w, o.h); c.restore(); }
      for (const [f, al, op] of [['blur(8px) brightness(.5) sepia(1) saturate(14) hue-rotate(-22deg) brightness(1.5)', .6, 'lighter'], ['brightness(.5) sepia(1) saturate(14) hue-rotate(-18deg) brightness(1.2)', .38, 'source-over']]) { c.save(); c.globalAlpha = al * k * (.75 + .25 * Math.sin(time * 6)); c.globalCompositeOperation = op; fbPut(c, o, f); c.restore(); }
      '''+s[j:]
i=s.find("const horse = (c, X, Y, t, al, f) => { c.save();")
if i>=0:
    e=s.index('\n',i); l=s[i:e]; assert l.endswith('};'); l=l.replace("const horse = (c, X, Y, t, al, f) => {","const horse = (c0, X, Y, t, al, f) => fbOff(c0, X, Y - 26, 80, c => {",1)[:-2]+"}, '', 1);"; s=s[:i]+l+s[e:]
sub("if (m.flash > 0) c.filter = 'brightness(1.6)'; c.drawImage(im, -w / 2, -h, w, h); }","c.drawImage(im, -w / 2, -h, w, h); if (m.flash > 0) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .6; c.drawImage(im, -w / 2, -h, w, h); } }")
sub("c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const an = q.sa + (i - 3) * .2, r0 = (3 + 16 * e) * q.s, r1 = r0 + (11 + 7 * (i % 2)) * q.s * (1 - k * .6);\n      c.strokeStyle = `rgba(255,${235 - i * 6},${190 - i * 12},${1 - k})`; c.lineWidth = (i === 3 ? 2.4 : 1.5) * Math.min(1.4, q.s); c.beginPath(); c.moveTo(X + Math.cos(an) * r0, Y + Math.sin(an) * r0); c.lineTo(X + Math.cos(an) * r1, Y + Math.sin(an) * r1); c.stroke(); } }","const B0 = c.getTransform(); for (let i = 0; i < 7; i++) { const an = q.sa + (i - 3) * .2, r0 = (3 + 16 * e) * q.s, r1 = r0 + (11 + 7 * (i % 2)) * q.s * (1 - k * .6);\n      fbLn(c, B0, X + Math.cos(an) * r0, Y + Math.sin(an) * r0, X + Math.cos(an) * r1, Y + Math.sin(an) * r1, (i === 3 ? 2.4 : 1.5) * Math.min(1.4, q.s), `255,${235 - i * 6},${190 - i * 12}`, 1 - k); } c.setTransform(B0); c.globalAlpha = 1; }")
sub("draw: (c, q) => { c.globalCompositeOperation = 'lighter'; c.lineWidth = 1.6; for (const p of q.L) { const t = q.t;","draw: (c, q) => { c.globalCompositeOperation = 'lighter'; const B0 = c.getTransform(); for (const p of q.L) { const t = q.t;")
sub("c.strokeStyle = `rgba(255,${200 + 40 * a | 0},${120 + 80 * a | 0},${a})`; c.beginPath(); c.moveTo(X2, Y2); c.lineTo(X, Y); c.stroke(); } } });","{ const q8 = Math.round(a * 8) / 8; fbLn(c, B0, X2, Y2, X, Y, 1.6, `255,${200 + 40 * q8 | 0},${120 + 80 * q8 | 0}`, a); } } c.setTransform(B0); c.globalAlpha = 1; } });")
sub("c.save(); c.lineCap = 'round';\n      for (const d of D) { if (d.land) continue; d.vy","c.save(); const B0 = c.getTransform();\n      for (const d of D) { if (d.land) continue; d.vy")
sub("c.strokeStyle = d.c; c.globalAlpha = .92; c.lineWidth = d.s; c.beginPath(); c.moveTo(X + d.x, Y + d.y); c.lineTo(X + d.x - d.vx * .028, Y + d.y - d.vy * .028); c.stroke(); }","fbLn(c, B0, X + d.x, Y + d.y, X + d.x - d.vx * .028, Y + d.y - d.vy * .028, d.s, fbRGB(d.c), .92); } c.setTransform(B0);")
sub("top: (c, e) => { c.lineCap = 'round'; for (const q of G) { const u = clamp((e.t - q.t0) / T","top: (c, e) => { const B0 = c.getTransform(); for (const q of G) { const u = clamp((e.t - q.t0) / T")
sub("c.globalAlpha = .9 * (1 - fin); c.strokeStyle = q.c; c.lineWidth = q.w; c.beginPath(); c.moveTo(o[0], o[1]); c.lineTo(p[0], p[1] + .4); c.stroke(); } c.globalAlpha = 1; }","fbLn(c, B0, o[0], o[1], p[0], p[1] + .4, q.w, fbRGB(q.c), .9 * (1 - fin)); } c.setTransform(B0); c.globalAlpha = 1; }")
i=s.find("        let g = c.createLinearGradient(bx - w, by, tx, ty); g.addColorStop(0, 'rgba(150,205,245,.22)')")
if 'fbSpike(c, bx, by, p, h)' not in s:
    j=s.index("        c.globalCompositeOperation = 'lighter'; const gl = .35",i); s=s[:i]+"        if (k < 1 || !fbSpike(c, bx, by, p, h)) {\n"+s[i:j]+"        }\n"+s[j:]
open(p,'w',encoding='utf8').write(s); print(len(s))
